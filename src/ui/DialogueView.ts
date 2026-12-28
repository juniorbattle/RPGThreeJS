import { applyScreenEnvironment } from '../render/screenBackgroundRegistry';
import { hasReadLine, markLineRead } from './ReadLines';
import { tr, trSegments } from '../i18n/i18n';
import { segmentNarrativeText } from '../cinematics/DialogueStagingDirector';
import { provisionalMark } from '../game/postDemoContent';
import { assets } from '../render/assetManifest';
import type { Contest, DialogueChoice, DialogueSequence, DialogueStep, GameState, NarrativeEffect } from '../game/types';
import { resolveContestOutcome } from '../game/contestResolution';
import type { NarrativeDialogueResolver, NarrativeDialogueStepPresentation } from '../cinematics/NarrativeDialogueAdapter';
import type { NarrativeChoiceScreenLane } from '../cinematics/NarrativeTableau';
import { createCampaignIcon, decorateCampaignButton, decorateCampaignFrame, type CampaignIcon } from './design-system/CampaignUi';
import { resolveDialoguePortrait } from './DialoguePortrait';
import { prefersReducedMotion } from './ReducedMotion';
import type { UiSoundFeedback } from './UiSoundPlayer';

interface DialogueViewOptions {
  root: HTMLElement;
  getState: () => GameState;
  applyEffects: (effects: NarrativeEffect[]) => Promise<void>;
  onSound?: UiSoundFeedback;
}

export type DialoguePresentationMode = 'default' | 'cinematic-overlay' | 'narrative-stage';

export interface DialoguePlayOptions {
  mode?: DialoguePresentationMode;
  root?: HTMLElement;
  stepPresentation?: NarrativeDialogueResolver;
  beforeStepChange?: (step: DialogueStep, presentation: NarrativeDialogueStepPresentation) => Promise<void> | void;
  onStepChange?: (step: DialogueStep, presentation: NarrativeDialogueStepPresentation) => void;
  reducedMotion?: boolean;
}

type OutcomeTone = 'gain' | 'loss' | 'risk' | 'help' | 'neutral';

interface CharacterAssetProfile {
  dialogue: string;
  dialogueScale: number;
  dialogueSideOffset: string;
}

interface OutcomeDescriptor {
  icon: string;
  label: string;
  tone: OutcomeTone;
}

function signedAmount(amount: number): string {
  return amount > 0 ? `+${amount}` : `${amount}`;
}

function formatItemId(itemId: string): string {
  return itemId.replace(/[-_]/g, ' ');
}

export function resolveDialogueBackdrop(sequence: DialogueSequence): string {
  if (sequence.sceneArtId) {
    const dialogueScenes = assets.dialogueScenes as Record<string, string>;
    const scene = dialogueScenes[sequence.sceneArtId];
    if (scene) return scene;
  }
  if (sequence.backdrop) return sequence.backdrop;
  const context = `${sequence.id} ${sequence.title ?? ''} ${sequence.sceneArtId ?? ''}`.toLowerCase();
  if (/bois-clair|valmir|village|marchand|coffre|réserve|reserve|cedric|recrut/.test(context)) return assets.screens.travel.backdrops.city;
  if (/chef|alaric|serment|sceau|jugement|finale|épilogue|epilogue|chroniqueur|lion/.test(context)) return assets.screens.travel.backdrops.castle;
  return assets.screens.travel.backdrops.default;
}

function dialoguePortrait(step: DialogueStep): string {
  const profile = dialogueActorProfile(step);
  if (profile) return profile.dialogue;
  if (step.actorId) {
    const dialogueActors = assets.dialogueActors as Record<string, string>;
    const actor = dialogueActors[step.actorId];
    if (actor) return actor;
  }
  return step.portrait;
}

function dialogueActorProfile(step: DialogueStep): CharacterAssetProfile | undefined {
  if (!step.actorId) return undefined;
  const profiles = assets.characterProfiles as Record<string, CharacterAssetProfile>;
  return profiles[step.actorId];
}

/**
 * The dialogue box sits above the list of choices whatever its height (long English lines, a second row of outcomes):
 * dialogue-alignment.css reads the height given here, and keeps its own place for the shorter lists.
 */
function keepBoxAboveChoices(overlay: HTMLElement): void {
  const choices = overlay.querySelector<HTMLElement>('.dialogue__choices');
  if (!choices || typeof ResizeObserver === 'undefined') return;
  new ResizeObserver(() => overlay.style.setProperty('--dialogue-choices-height', `${choices.offsetHeight}px`)).observe(choices);
}

export class DialogueView {
  private overlay: HTMLElement | null = null;
  private sequence: DialogueSequence | null = null;
  private current: DialogueStep | null = null;
  private resolvePlay: (() => void) | null = null;
  private playOptions: DialoguePlayOptions = {};
  private readonly appliedStepIds = new Set<string>();
  private choiceLocked = false;
  private typingTimer = 0;
  private displaySegments: readonly string[] = [];
  private displaySegmentIndex = 0;
  private choiceScreenLanes: readonly NarrativeChoiceScreenLane[] = [];
  private stepTransitionInFlight = false;
  /** Whether the current line had been shown on this device before this visit (OD-2026-11-11-E, final audit B9). */
  private currentWasRead = false;
  private fastForwarding = false;

  constructor(private readonly options: DialogueViewOptions) {}

  async play(sequence: DialogueSequence, options: DialoguePlayOptions = {}): Promise<void> {
    this.close();
    this.sequence = sequence;
    this.playOptions = options;
    this.appliedStepIds.clear();
    this.choiceLocked = false;
    this.overlay = document.createElement('section');
    const cinematicOverlay = options.mode === 'cinematic-overlay' || options.mode === 'narrative-stage';
    const narrativeStage = options.mode === 'narrative-stage';
    this.overlay.className = `dialogue ui-screen${cinematicOverlay ? ' dialogue--cinematic' : ''}${narrativeStage ? ' dialogue--narrative' : ''}`;
    this.overlay.dataset.dialogueSequence = sequence.id;
    if (!cinematicOverlay) applyScreenEnvironment(this.overlay, 'dialogue');
    this.overlay.setAttribute('role', 'dialog');
    this.overlay.setAttribute('aria-modal', 'true');
    this.overlay.setAttribute('aria-label', sequence.title ?? 'Dialogue narratif');
    if (!cinematicOverlay) {
      this.overlay.style.setProperty('--dialogue-bg-image', `url("${resolveDialogueBackdrop(sequence)}")`);
    }
    // Set 1.20.0: a post-demo scene says its images are provisional, and that it is a draft until its plateau is approved.
    const mark = provisionalMark(sequence.id);
    const draft = mark ? `<div class="dialogue__draft" data-provisional-art="true">${mark}</div>` : '';
    const brandText = sequence.title ?? "Chroniques d'Élyndra";
    const brandClass = sequence.title ? 'dialogue__brand dialogue__brand--ate' : 'dialogue__brand';
    this.overlay.innerHTML = `
      <div class="dialogue__painted" aria-hidden="true"></div>
      <div class="dialogue__backdrop" aria-hidden="true"></div>
      <div class="ui-environment-layer ui-environment-layer--fog" aria-hidden="true"></div>
      <div class="${brandClass}" aria-hidden="true"><span>${brandText}</span></div>
      ${draft}
      <div class="dialogue__stage" aria-hidden="true">
        <div class="dialogue__portrait dialogue__portrait--left"></div>
        <div class="dialogue__portrait dialogue__portrait--right"></div>
        <div class="dialogue__portrait dialogue__portrait--center"></div>
      </div>
      <div class="dialogue__choices" aria-label="Choix de dialogue"></div>
      <button class="dialogue__box ui-panel ui-panel--dialogue" type="button">
        <span class="dialogue__card-portrait" aria-hidden="true"></span>
        <span class="dialogue__speaker-block">
          <span class="dialogue__speaker"></span>
          <span class="dialogue__tag"></span>
        </span>
        <span class="dialogue__divider campaign-ui-divider campaign-ui-divider--horizontal-compact" aria-hidden="true"></span>
        <span class="dialogue__text"><span class="dialogue__text-reveal"></span></span>
        <span class="dialogue__outcomes" aria-label="Conséquences"></span>
        <span class="dialogue__continue">Continuer ◆</span>
      </button>
      <button class="dialogue__skip" type="button" hidden>Avance rapide ›› <span class="dialogue__skip-hint">répliques déjà lues</span></button>
    `;
    const card = this.overlay.querySelector<HTMLButtonElement>('.dialogue__box');
    if (card) decorateCampaignFrame(card, 'compact');
    (options.root ?? this.options.root).append(this.overlay);
    keepBoxAboveChoices(this.overlay);
    this.overlay.querySelector<HTMLButtonElement>('.dialogue__box')?.addEventListener('click', () => {
      void this.advancePresentation();
    });
    this.overlay.querySelector<HTMLButtonElement>('.dialogue__skip')?.addEventListener('click', () => {
      void this.fastForward();
    });
    const completion = new Promise<void>((resolve) => {
      this.resolvePlay = resolve;
    });
    await this.showStep(sequence.steps[0]!.id);
    return completion;
  }

  close(): void {
    window.clearInterval(this.typingTimer);
    this.overlay?.remove();
    this.overlay = null;
    this.sequence = null;
    this.current = null;
    this.playOptions = {};
    this.appliedStepIds.clear();
    this.choiceLocked = false;
    this.displaySegments = [];
    this.displaySegmentIndex = 0;
    this.choiceScreenLanes = [];
    this.stepTransitionInFlight = false;
    this.currentWasRead = false;
    this.fastForwarding = false;
    this.resolvePlay?.();
    this.resolvePlay = null;
  }

  private async showStep(id: string): Promise<void> {
    const step = this.sequence?.steps.find((candidate) => candidate.id === id);
    if (!step || !this.overlay) {
      this.close();
      return;
    }
    const overlay = this.overlay;
    const presentation = this.playOptions.stepPresentation?.(step) ?? {
      mode: 'HELD_DIALOGUE',
      showPortrait: !overlay.classList.contains('dialogue--cinematic'),
    };
    if (this.playOptions.beforeStepChange) {
      this.stepTransitionInFlight = true;
      overlay.classList.add('dialogue--preparing-step');
      overlay.dataset.dialoguePreparingStep = step.id;
      try {
        await this.playOptions.beforeStepChange(step, presentation);
      } finally {
        if (this.overlay === overlay) {
          overlay.classList.remove('dialogue--preparing-step');
          delete overlay.dataset.dialoguePreparingStep;
          this.stepTransitionInFlight = false;
        }
      }
    }
    if (this.overlay !== overlay || this.sequence?.steps.find((candidate) => candidate.id === id) !== step) return;
    this.current = step;
    this.choiceLocked = false;
    this.currentWasRead = this.sequence ? hasReadLine(this.sequence.id, step.id) : false;
    if (this.sequence) markLineRead(this.sequence.id, step.id);
    const left = this.overlay.querySelector<HTMLElement>('.dialogue__portrait--left');
    const right = this.overlay.querySelector<HTMLElement>('.dialogue__portrait--right');
    const center = this.overlay.querySelector<HTMLElement>('.dialogue__portrait--center');
    const speaker = this.overlay.querySelector<HTMLElement>('.dialogue__speaker');
    const tag = this.overlay.querySelector<HTMLElement>('.dialogue__tag');
    const text = this.overlay.querySelector<HTMLElement>('.dialogue__text');
    const outcomes = this.overlay.querySelector<HTMLElement>('.dialogue__outcomes');
    const choices = this.overlay.querySelector<HTMLElement>('.dialogue__choices');
    const continueLabel = this.overlay.querySelector<HTMLElement>('.dialogue__continue');
    const box = this.overlay.querySelector<HTMLButtonElement>('.dialogue__box');
    const cardPortrait = this.overlay.querySelector<HTMLElement>('.dialogue__card-portrait');
    if (!left || !right || !center || !speaker || !tag || !text || !outcomes || !choices || !continueLabel || !box || !cardPortrait) return;

    const cinematicOverlay = this.overlay.classList.contains('dialogue--cinematic');
    const narrativeStage = this.overlay.classList.contains('dialogue--narrative');
    this.choiceScreenLanes = presentation.choiceScreenLanes ?? [];
    const showLegacyStagePortrait = presentation.showPortrait && !narrativeStage;
    const portrait = showLegacyStagePortrait ? dialoguePortrait(step) : '';
    const profile = showLegacyStagePortrait ? dialogueActorProfile(step) : undefined;
    this.overlay.dataset.speakerSide = step.side;
    this.overlay.dataset.dialogueMode = presentation.mode;
    this.overlay.dataset.dialogueStep = step.id;
    this.overlay.dataset.dialogueActor = step.actorId ?? '';
    this.overlay.dataset.narrativeLayout = presentation.layoutProfile ?? '';
    this.overlay.dataset.narrativePlacement = presentation.layoutPlacement ?? '';
    this.overlay.dataset.narrativeSpeakerPosition = presentation.speakerScreenPosition ?? '';
    this.overlay.dataset.narrativeSpeakerAssociation = presentation.speakerAssociation ?? '';
    this.overlay.dataset.narrativeSceneMode = presentation.dialogueSurfaceMode ?? '';
    this.overlay.dataset.narrativeStrategy = presentation.presentationStrategy ?? '';
    this.overlay.dataset.narrativePhase = presentation.phaseId ?? '';
    this.overlay.dataset.narrativeCastOwnership = presentation.castOwnership ?? '';
    if (presentation.anchorId) this.overlay.dataset.narrativeAnchor = presentation.anchorId;
    else delete this.overlay.dataset.narrativeAnchor;
    for (const mode of ['SPEAKER_CARD', 'CINEMATIC_SUBTITLE', 'HELD_DIALOGUE', 'SPATIAL_CHOICE'] as const) {
      this.overlay.classList.toggle(`dialogue--${mode.toLowerCase().replace('_', '-')}`, narrativeStage && presentation.mode === mode);
    }
    this.overlay.classList.toggle('dialogue--has-choices', Boolean(step.choices?.length));
    this.overlay.classList.remove('dialogue--choice-active');
    this.overlay.dataset.narrativeAgencyState = step.choices?.length ? 'SETUP' : 'NONE';
    this.overlay.dataset.narrativeSpeakerCardPolicy = presentation.speakerCardPolicy ?? 'VISIBLE';
    box.hidden = false;
    box.disabled = false;
    this.overlay.classList.remove('dialogue--portrait-beat');
    const narration = Boolean(presentation.narration);
    this.overlay.classList.toggle('dialogue--narration', narration);
    this.setCardPortrait(cardPortrait, narration ? undefined : step.actorId);
    this.setPortrait(left, step.side === 'left' ? portrait : '', step.expression, step.side === 'left' ? profile : undefined);
    this.setPortrait(right, step.side === 'right' ? portrait : '', step.expression, step.side === 'right' ? profile : undefined);
    this.setPortrait(center, step.side === 'center' ? portrait : '', step.expression, step.side === 'center' ? profile : undefined);
    left.classList.toggle('is-visible', showLegacyStagePortrait && step.side === 'left');
    right.classList.toggle('is-visible', showLegacyStagePortrait && step.side === 'right');
    center.classList.toggle('is-visible', showLegacyStagePortrait && step.side === 'center');
    // OD-2026-11-15-C: the box is translated whole here, before the typewriter, so its accessible name reads one language.
    speaker.textContent = narration ? '' : tr(step.speaker);
    tag.textContent = narration ? '' : tr(step.tag);
    tag.hidden = narration || !step.tag;
    choices.replaceChildren();
    outcomes.replaceChildren(...this.createOutcomeBadges(this.describeEffects(step.effects)));
    outcomes.hidden = outcomes.childElementCount === 0;
    this.displaySegments = trSegments(presentation.displaySegments?.length
      ? presentation.displaySegments
      : [presentation.displayText ?? step.text], (text) => segmentNarrativeText(text, presentation.maxCharactersPerSegment || 168));
    this.displaySegmentIndex = 0;
    this.overlay.dataset.dialogueSegment = `1/${this.displaySegments.length}`;
    const stagedChoiceSequence = narrativeStage && Boolean(step.choices?.length);
    continueLabel.hidden = Boolean(step.choices?.length) && !stagedChoiceSequence;
    continueLabel.textContent = tr(this.displaySegments.length > 1
      ? 'Lire la suite ◆'
      : stagedChoiceSequence
        ? 'Choisir ◆'
        : 'Continuer ◆');
    this.typeText(text, this.displaySegments[0]!);
    this.updateAccessibleLabel(box);
    this.syncFastForward();
    this.playOptions.onStepChange?.(step, presentation);

    if (step.effects.length && !this.appliedStepIds.has(step.id)) {
      this.appliedStepIds.add(step.id);
      void this.options.applyEffects(step.effects);
    }
    if (!stagedChoiceSequence) {
      choices.replaceChildren(...(step.choices ?? []).map((choice, index) => this.createChoice(choice, this.choiceScreenLanes[index])));
    }
    if (cinematicOverlay) {
      const target = choices.querySelector<HTMLButtonElement>('button:not([disabled])') ?? box;
      target.focus();
    }
  }

  private setPortrait(element: HTMLElement, portrait: string, expression = 'neutral', profile?: CharacterAssetProfile): void {
    const isImage = portrait.startsWith('/');
    element.dataset.expression = expression;
    element.textContent = isImage ? '' : portrait;
    element.style.backgroundImage = isImage ? `url("${portrait}")` : '';
    element.style.setProperty('--dialogue-actor-height', `${Math.round((profile?.dialogueScale ?? 1) * 112)}%`);
    element.style.setProperty('--dialogue-actor-offset-x', profile?.dialogueSideOffset ?? '0px');
    element.classList.toggle('has-image', isImage);
  }

  private setCardPortrait(frame: HTMLElement, actorId: string | undefined): void {
    const portrait = resolveDialoguePortrait(actorId);
    frame.replaceChildren();
    frame.hidden = !portrait;
    frame.dataset.portraitState = portrait ? 'loading' : 'fallback';
    if (!portrait) return;
    frame.style.setProperty('--dialogue-crop-x', portrait.cropX);
    frame.style.setProperty('--dialogue-crop-y', portrait.cropY);
    frame.style.setProperty('--dialogue-crop-scale', `${portrait.scale}`);
    const image = document.createElement('img');
    image.src = portrait.src;
    image.alt = '';
    image.draggable = false;
    image.addEventListener('load', () => {
      if (frame.firstElementChild === image) frame.dataset.portraitState = 'ready';
    });
    image.addEventListener('error', () => {
      if (frame.firstElementChild !== image) return;
      frame.replaceChildren();
      frame.hidden = true;
      frame.dataset.portraitState = 'fallback';
    });
    frame.append(image);
  }

  private createChoice(choice: DialogueChoice, screenLane?: NarrativeChoiceScreenLane): HTMLButtonElement {
    const button = document.createElement('button');
    button.className = 'dialogue-choice ui-panel ui-panel--dense';
    button.classList.add(this.choiceToneClass(choice));
    button.type = 'button';
    if (screenLane) button.dataset.narrativeChoiceLane = screenLane;
    const state = this.options.getState();
    const availableGold = state.gold;
    const blockedByGold = choice.requiresGold !== undefined && availableGold < choice.requiresGold;
    const blockedByFlag = choice.requiresFlag !== undefined && !state.flags[choice.requiresFlag];
    const blockedByExcludesFlag = choice.excludesFlag !== undefined && !!state.flags[choice.excludesFlag];
    const blockedByReputationMin = choice.requiresReputationMin !== undefined && state.reputation < choice.requiresReputationMin;
    const blockedByReputationMax = choice.requiresReputationMax !== undefined && state.reputation > choice.requiresReputationMax;
    const isBlocked = blockedByGold || blockedByFlag || blockedByExcludesFlag || blockedByReputationMin || blockedByReputationMax;
    const isContestable = !!choice.contest;
    button.disabled = isBlocked && !isContestable;
    button.classList.toggle('is-blocked', button.disabled);
    button.classList.toggle('dialogue-choice--contest', isContestable);
    decorateCampaignButton(button, button.disabled ? 'disabled' : 'secondary');

    const icon = document.createElement('span');
    icon.className = 'dialogue-choice__icon';
    icon.append(createCampaignIcon(this.choiceIcon(choice)));

    const body = document.createElement('span');
    body.className = 'dialogue-choice__body';

    const label = document.createElement('strong');
    label.textContent = tr(choice.text);
    body.append(label);

    const meta = document.createElement('span');
    meta.className = 'dialogue-choice__meta';

    if (isContestable) {
      meta.append(...this.createOutcomeBadges(this.contestBadges(choice.contest!)));
    } else {
      const preview = choice.outcomePreview;
      const mode = preview?.mode ?? 'exact';

      if (mode === 'soft') {
        const hintDescriptors = (preview?.hints ?? []).map((h) => ({ icon: '◇', label: h, tone: 'neutral' as const }));
        meta.append(...this.createOutcomeBadges(hintDescriptors));
        this.appendRequirementBadges(meta, choice, availableGold, blockedByGold, blockedByFlag, blockedByExcludesFlag, blockedByReputationMin, blockedByReputationMax);
      } else if (mode === 'hidden') {
        this.appendRequirementBadges(meta, choice, availableGold, blockedByGold, blockedByFlag, blockedByExcludesFlag, blockedByReputationMin, blockedByReputationMax);
      } else {
        const descriptors = this.describeEffects(choice.effects, choice.requiresGold);
        if (choice.requiresGold !== undefined) descriptors.unshift({ icon: '●', label: `${availableGold} or disponible`, tone: blockedByGold ? 'loss' : 'neutral' });
        if (choice.requiresFlag !== undefined && blockedByFlag) descriptors.unshift({ icon: '◇', label: 'Condition requise', tone: 'loss' });
        if (choice.requiresReputationMin !== undefined) descriptors.unshift({ icon: '♜', label: `Réputation ≥ ${choice.requiresReputationMin}`, tone: blockedByReputationMin ? 'loss' : 'neutral' });
        if (choice.requiresReputationMax !== undefined) descriptors.unshift({ icon: '♜', label: `Réputation ≤ ${choice.requiresReputationMax}`, tone: blockedByReputationMax ? 'loss' : 'neutral' });
        meta.append(...this.createOutcomeBadges(descriptors));
        if (blockedByGold) meta.append(this.createOutcomeBadge({ icon: '!', label: 'Or insuffisant', tone: 'loss' }));
        if (blockedByFlag && choice.blockedText) {
          meta.append(this.createOutcomeBadge({ icon: '!', label: choice.blockedText, tone: 'loss' }));
        }
        if (blockedByExcludesFlag && choice.blockedText) {
          meta.append(this.createOutcomeBadge({ icon: '!', label: choice.blockedText, tone: 'loss' }));
        }
      }
    }
    if (meta.childElementCount > 0) body.append(meta);

    button.append(icon, body);
    button.addEventListener('click', async () => {
      if (this.choiceLocked) return;
      const outcome = resolveContestOutcome(choice, this.options.getState());
      if (outcome.type === 'blocked') { this.options.onSound?.('refused'); return; }
      this.choiceLocked = true;
      this.options.onSound?.('confirm');
      for (const candidate of this.overlay?.querySelectorAll<HTMLButtonElement>('.dialogue-choice') ?? []) candidate.disabled = true;
      await this.options.applyEffects(outcome.effects);
      await this.advance(outcome.next);
    });
    return button;
  }

  private appendRequirementBadges(
    meta: HTMLElement,
    choice: DialogueChoice,
    availableGold: number,
    blockedByGold: boolean,
    blockedByFlag: boolean,
    blockedByExcludesFlag: boolean,
    blockedByReputationMin: boolean,
    blockedByReputationMax: boolean,
  ): void {
    if (choice.requiresGold !== undefined) {
      meta.append(this.createOutcomeBadge({ icon: '●', label: `${availableGold} or disponible`, tone: blockedByGold ? 'loss' : 'neutral' }));
    }
    if (choice.requiresFlag !== undefined && blockedByFlag) {
      meta.append(this.createOutcomeBadge({ icon: '◇', label: 'Condition requise', tone: 'loss' }));
    }
    if (blockedByGold) meta.append(this.createOutcomeBadge({ icon: '!', label: 'Or insuffisant', tone: 'loss' }));
    if (blockedByFlag && choice.blockedText) {
      meta.append(this.createOutcomeBadge({ icon: '!', label: choice.blockedText, tone: 'loss' }));
    }
    if (blockedByExcludesFlag && choice.blockedText) {
      meta.append(this.createOutcomeBadge({ icon: '!', label: choice.blockedText, tone: 'loss' }));
    }
  }

  private contestBadges(contest: Contest): OutcomeDescriptor[] {
    const badges: OutcomeDescriptor[] = [];
    const riskLabels: Record<string, string> = {
      low: 'Risque : faible',
      moderate: 'Risque : modéré',
      high: 'Risque : élevé',
      extreme: 'Risque : extrême',
    };
    badges.push({ icon: '⚠', label: riskLabels[contest.risk] ?? 'Risque : modéré', tone: 'risk' });
    if (contest.gainHint) {
      const gainLabels: Record<string, string> = {
        minor: 'Gain possible : mineur',
        moderate: 'Gain possible : modéré',
        important: 'Gain possible : important',
      };
      const gainLabel = gainLabels[contest.gainHint];
      if (gainLabel) badges.push({ icon: '◆', label: gainLabel, tone: 'gain' });
    }
    if (contest.hint) {
      badges.push({ icon: '◇', label: contest.hint, tone: 'loss' });
    }
    return badges;
  }

  private choiceIcon(choice: DialogueChoice): CampaignIcon {
    if (choice.effects.some((effect) => effect.type === 'startCombat')) return 'combat';
    if (choice.effects.some((effect) => effect.type === 'recruitUnit')) return 'clan';
    if (choice.effects.some((effect) => effect.type === 'addGold' && effect.amount > 0)) return 'gold';
    if (choice.effects.some((effect) => effect.type === 'addReputation')) return 'reputation';
    if (choice.effects.some((effect) => effect.type === 'addItem')) return 'reward';
    return 'dialogue';
  }

  private choiceToneClass(choice: DialogueChoice): string {
    if (choice.effects.some((effect) => effect.type === 'startCombat')) return 'dialogue-choice--risk';
    if (choice.effects.some((effect) => effect.type === 'addGold' && effect.amount > 0) || choice.effects.some((effect) => effect.type === 'addItem')) return 'dialogue-choice--reward';
    if (choice.effects.some((effect) => effect.type === 'addReputation' || effect.type === 'setFlag' || effect.type === 'recruitUnit')) return 'dialogue-choice--moral';
    if (choice.requiresGold !== undefined) return 'dialogue-choice--cost';
    return 'dialogue-choice--neutral';
  }

  private describeEffects(effects: readonly NarrativeEffect[], requiresGold?: number): OutcomeDescriptor[] {
    const descriptors: OutcomeDescriptor[] = [];
    for (const effect of effects) {
      switch (effect.type) {
        case 'addReputation':
          descriptors.push({ icon: '♜', label: `Réputation ${signedAmount(effect.amount)}`, tone: effect.amount >= 0 ? 'gain' : 'loss' });
          break;
        case 'addGold':
          if (requiresGold !== undefined && effect.amount === -requiresGold) break;
          descriptors.push({ icon: '●', label: `Or ${signedAmount(effect.amount)}`, tone: effect.amount >= 0 ? 'gain' : 'loss' });
          break;
        case 'addItem':
          descriptors.push({ icon: '▣', label: `Butin ${formatItemId(effect.itemId)} ×${effect.quantity}`, tone: 'gain' });
          break;
        case 'recruitUnit':
          descriptors.push({ icon: '♙', label: `Secours ${formatItemId(effect.unitId)}`, tone: 'help' });
          break;
        case 'startCombat':
          descriptors.push({ icon: '⚔', label: 'Risque combat', tone: 'risk' });
          break;
        case 'finishChapter':
          descriptors.push({ icon: '◇', label: 'Chapitre conclu', tone: 'neutral' });
          break;
      }
    }
    return descriptors;
  }

  private createOutcomeBadges(descriptors: readonly OutcomeDescriptor[]): HTMLElement[] {
    return descriptors.map((descriptor) => this.createOutcomeBadge(descriptor));
  }

  private createOutcomeBadge(descriptor: OutcomeDescriptor): HTMLElement {
    const badge = document.createElement('span');
    badge.className = `dialogue-outcome dialogue-outcome--${descriptor.tone}`;
    const icon = document.createElement('b');
    icon.textContent = descriptor.icon;
    const label = document.createElement('span');
    label.textContent = tr(descriptor.label);
    badge.append(icon, label);
    return badge;
  }

  /** The fast-forward control shows on a line already read that leads on without a choice. */
  private syncFastForward(): void {
    const skip = this.overlay?.querySelector<HTMLButtonElement>('.dialogue__skip');
    if (!skip) return;
    skip.hidden = !(this.currentWasRead && this.current && !this.current.choices?.length);
  }

  /**
   * Skips the lines already read, up to the next choice, the next unread line or the end of the scene. Each skipped
   * line still goes through showStep, so its effects apply exactly as when it is read.
   */
  private async fastForward(): Promise<void> {
    if (this.fastForwarding || !this.overlay) return;
    this.fastForwarding = true;
    this.options.onSound?.('confirm');
    try {
      for (let guard = 0; guard < 400; guard += 1) {
        const step = this.current;
        if (!this.overlay || !step || !this.currentWasRead || step.choices?.length || this.stepTransitionInFlight) break;
        await this.advance(step.next ?? null);
        if (this.current === step) break;
      }
    } finally {
      this.fastForwarding = false;
      this.syncFastForward();
      const target = this.overlay?.querySelector<HTMLButtonElement>('.dialogue__choices button:not([disabled])')
        ?? this.overlay?.querySelector<HTMLButtonElement>('.dialogue__box');
      target?.focus({ preventScroll: true });
    }
  }

  private async advance(next: string | null): Promise<void> {
    if (!next) {
      this.close();
      return;
    }
    await this.showStep(next);
  }

  private async advancePresentation(): Promise<void> {
    if (!this.current || !this.overlay || this.stepTransitionInFlight || this.overlay.classList.contains('dialogue--choice-active')) return;
    this.options.onSound?.('confirm');
    if (this.displaySegmentIndex < this.displaySegments.length - 1) {
      this.displaySegmentIndex += 1;
      const text = this.overlay.querySelector<HTMLElement>('.dialogue__text');
      const choices = this.overlay.querySelector<HTMLElement>('.dialogue__choices');
      const continueLabel = this.overlay.querySelector<HTMLElement>('.dialogue__continue');
      if (!text || !choices || !continueLabel) return;
      this.typeText(text, this.displaySegments[this.displaySegmentIndex]!);
      const finalSegment = this.displaySegmentIndex === this.displaySegments.length - 1;
      this.overlay.dataset.dialogueSegment = `${this.displaySegmentIndex + 1}/${this.displaySegments.length}`;
      continueLabel.hidden = false;
      continueLabel.textContent = tr(finalSegment
        ? this.current.choices?.length ? 'Choisir ◆' : 'Continuer ◆'
        : 'Lire la suite ◆');
      const box = this.overlay.querySelector<HTMLButtonElement>('.dialogue__box');
      if (box) this.updateAccessibleLabel(box);
      return;
    }
    if (this.current.choices?.length) {
      if (!this.overlay.classList.contains('dialogue--narrative')) return;
      this.activateChoices();
      return;
    }
    await this.advance(this.current.next ?? null);
  }

  private activateChoices(): void {
    if (!this.current?.choices?.length || !this.overlay) return;
    const choices = this.overlay.querySelector<HTMLElement>('.dialogue__choices');
    const box = this.overlay.querySelector<HTMLButtonElement>('.dialogue__box');
    if (!choices || !box) return;
    choices.replaceChildren(...this.current.choices.map((choice, index) => this.createChoice(choice, this.choiceScreenLanes[index])));
    box.disabled = true;
    this.overlay.classList.add('dialogue--choice-active');
    this.overlay.dataset.narrativeAgencyState = 'ACTIVE';
    choices.querySelector<HTMLButtonElement>('button:not([disabled])')?.focus();
  }

  private typeText(element: HTMLElement, value: string): void {
    window.clearInterval(this.typingTimer);
    const reveal = element.querySelector<HTMLElement>('.dialogue__text-reveal');
    if (!reveal) return;
    element.dataset.finalText = value;
    const reducedMotion = prefersReducedMotion(this.playOptions.reducedMotion);
    if (reducedMotion) {
      reveal.textContent = value;
      return;
    }
    let index = 0;
    reveal.textContent = '';
    this.typingTimer = window.setInterval(() => {
      index += 1;
      reveal.textContent = value.slice(0, index);
      if (index >= value.length) window.clearInterval(this.typingTimer);
    }, 15);
  }

  private updateAccessibleLabel(box: HTMLButtonElement): void {
    const continuation = box.querySelector<HTMLElement>('.dialogue__continue');
    // The visual typewriter must not shorten the focused control's accessible name.
    box.setAttribute('aria-label', [
      box.querySelector('.dialogue__speaker')?.textContent,
      box.querySelector('.dialogue__tag')?.textContent,
      this.displaySegments[this.displaySegmentIndex],
      ...Array.from(box.querySelectorAll('.dialogue-outcome span'), (label) => label.textContent),
      continuation?.hidden ? '' : continuation?.textContent,
    ].filter(Boolean).join(' '));
  }
}
