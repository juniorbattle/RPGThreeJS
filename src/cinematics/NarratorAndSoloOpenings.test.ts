// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { resolveGameDialogue } from '../game/contextualDialogueContent';
import { createInitialState } from '../game/store';
import { DialogueView } from '../ui/DialogueView';
import { applyFinalDialoguePresentationPlan } from './DialoguePresentationSegments';
import { createNarrativeDialogueResolver } from './NarrativeDialogueAdapter';
import { isNarration, NARRATION_LINES } from './NarrationLines';
import { resolveNarrativeDialogueTableau } from './NarrativeTableau';
import { SOLO_OPENING_DIALOGUES, SOLO_SEGMENT_SUFFIX } from './SoloOpenings';

/** OD-2026-12-03-B: narrator lines belong to no character, and a monologue opens on its speaker alone. */
const play = (id: string) => {
  const sequence = resolveGameDialogue(id, createInitialState())!.sequence;
  const tableau = resolveNarrativeDialogueTableau(id, sequence)!;
  const resolve = createNarrativeDialogueResolver(sequence, tableau, { mediaMode: 'STILL', hasMovingMedia: false });
  return { sequence, phases: applyFinalDialoguePresentationPlan(sequence, tableau).phases!, resolve };
};
const castOf = (id: string, stepId: string) => {
  const { sequence, resolve } = play(id);
  return resolve(sequence.steps.find((step) => step.id === stepId)!).visibleStaticCast;
};

describe('narrator lines and solo openings (OD-2026-12-03-B)', () => {
  it('lists only steps that exist', () => {
    for (const key of NARRATION_LINES) {
      const [id, stepId] = key.split(':') as [string, string];
      expect(play(id).sequence.steps.map((step) => step.id), key).toContain(stepId);
    }
  });

  it('opens a told scene on its backdrop alone, then brings the company in', () => {
    const told = [...NARRATION_LINES].map((key) => key.split(':') as [string, string])
      .filter(([id, stepId]) => play(id).sequence.steps[0]!.id === stepId);
    expect(told.length).toBeGreaterThan(30);
    for (const [id] of told) {
      const { sequence, phases, resolve } = play(id);
      expect(phases[0]!.id.endsWith(SOLO_SEGMENT_SUFFIX), id).toBe(true);
      expect(phases[0]!.staticCast, id).toHaveLength(0);
      const first = resolve(sequence.steps[0]!);
      expect(first.narration, id).toBe(true);
      expect(first.visibleStaticCast, id).toEqual([]);
      const spoken = sequence.steps.find((step) => !isNarration(id, step.id) && !phases[0]!.stepIds.includes(step.id));
      if (spoken) expect(resolve(spoken).visibleStaticCast!.length, id).toBeGreaterThan(0);
    }
  });

  it('keeps the company on stage when the narrator speaks mid-scene', () => {
    expect(isNarration('bear_dark_vein', 'shattered')).toBe(true);
    expect(castOf('bear_dark_vein', 'shattered')!.length).toBeGreaterThan(0);
  });

  it('opens a chosen monologue on its speaker alone, at the same place as in the conversation', () => {
    for (const id of SOLO_OPENING_DIALOGUES) {
      const { sequence, phases, resolve } = play(id);
      const opening = sequence.steps[0]!;
      expect(isNarration(id, opening.id), id).toBe(false);
      expect(phases[0]!.id.endsWith(SOLO_SEGMENT_SUFFIX), id).toBe(true);
      expect(phases[0]!.staticCast.map((actor) => actor.actorId), id).toEqual([opening.actorId]);
      expect(resolve(opening).visibleStaticCast, id).toEqual([opening.actorId]);
      const together = phases[1];
      if (!together) continue;
      expect(together.staticCast.length, id).toBeGreaterThan(1);
      const stays = together.staticCast.find((actor) => actor.actorId === opening.actorId);
      expect(stays?.screenPosition, id).toBe(phases[0]!.staticCast[0]!.screenPosition);
      expect(together.staticCast.filter((actor) => actor !== stays).every((actor) => actor.entryEffect === 'FADE_IN'), id).toBe(true);
    }
  });

  it('leaves the other openings with their whole cast', () => {
    for (const id of ['acte_ouverture', 'ate_maelor_seal_analysis', 'finale_epilogue_respect', 'roadside_peddler']) {
      expect(play(id).phases[0]!.id.endsWith(SOLO_SEGMENT_SUFFIX), id).toBe(false);
    }
  });

  it('shows no name, tag or portrait on a narrator line, and brings them back for speech', () => {
    const { sequence, resolve } = play('mystery_troll_crossing');
    const root = document.createElement('div');
    const view = new DialogueView({ root, getState: createInitialState, applyEffects: async () => undefined });
    void view.play(sequence, { mode: 'narrative-stage', stepPresentation: resolve, reducedMotion: true });
    const overlay = root.querySelector('.dialogue')!;
    expect(overlay.classList.contains('dialogue--narration')).toBe(true);
    expect(root.querySelector('.dialogue__speaker')!.textContent).toBe('');
    expect(root.querySelector<HTMLElement>('.dialogue__tag')!.hidden).toBe(true);
    expect(root.querySelector('.dialogue__card-portrait img')).toBeNull();
    view.close();
    const spoken = play('pre_serpent_patrol');
    void view.play(spoken.sequence, { mode: 'narrative-stage', stepPresentation: spoken.resolve, reducedMotion: true });
    expect(root.querySelector('.dialogue')!.classList.contains('dialogue--narration')).toBe(false);
    expect(root.querySelector('.dialogue__speaker')!.textContent).toBe('Kestrel');
    view.close();
  });
});
