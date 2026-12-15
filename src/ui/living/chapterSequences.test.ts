// @vitest-environment happy-dom
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  BEAR_ENTRY_TITLE, bearEntryLines, bearEntryVariantOf, type BearEntryBoisClair, type BearEntryLionOutcome,
} from '../../campaign/plateaux/bear/bearEntrySequence';
import { BEAR_STATIC_DIALOGUES } from '../../campaign/plateaux/bear/bearDialogues';
import { DRAGON_STATIC_DIALOGUES } from '../../campaign/plateaux/dragon/dragonDialogues';
import { SCORPION_STATIC_DIALOGUES } from '../../campaign/plateaux/scorpion/scorpionDialogues';
import { LivingTableauPlayer } from './LivingTableauPlayer';
import { bearEntrySequence, chapterEntryFor, postDemoEntrySequence } from './chapterSequences';
import { entryLines, entrySpecOf, entryVariantOf, type EntryPlateau, type EntryVariant } from '../../campaign/plateaux/postDemoEntrySequences';

class TestImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  naturalWidth = 16;
  naturalHeight = 16;
  set src(_value: string) { queueMicrotask(() => this.onload?.()); }
}

const LIONS: readonly BearEntryLionOutcome[] = ['honour', 'force'];
const BOIS: readonly BearEntryBoisClair[] = ['saved', 'greed', 'none'];
const VARIANTS = LIONS.flatMap(lion => BOIS.map(boisClair => ({ lion, boisClair })));

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

describe('Bear entry words (approved word for word on 2026-12-14)', () => {
  it('says the Seal and the Lion outcome first, then what it changed, the road, the threshold and the title', () => {
    const honour = bearEntryLines({ lion: 'honour', boisClair: 'saved' });
    expect(honour.closing).toEqual(['Le Sceau du Lion est obtenu.', 'Alaric a reconnu la compagnie, et le général des Serpents est tombé.']);
    expect(honour.changes).toEqual(['Le Clan du Lion est son allié. Les Serpents sont ses ennemis.', 'À Bois-Clair, les captifs ont été ramenés.']);
    const force = bearEntryLines({ lion: 'force', boisClair: 'greed' });
    expect(force.closing[1]).toBe('Le Sceau a été pris par l’épreuve, selon la loi du Lion.');
    expect(force.changes).toEqual(['Le Clan du Lion reste neutre. Les Serpents sont ses ennemis.', 'À Bois-Clair, les coffres ont été emportés.']);
    expect(honour.road).toEqual(['La route monte vers les Montagnes de la Résilience.']);
    expect(honour.threshold).toEqual(['Le Clan de l’Ours garde ces pentes.']);
    expect(honour.title).toEqual([BEAR_ENTRY_TITLE]);
  });

  it('adds a Bois-Clair line only when one of its two readings is recorded', () => {
    expect(bearEntryLines({ lion: 'honour', boisClair: 'none' }).changes).toHaveLength(1);
    expect(bearEntryLines({ lion: 'force', boisClair: 'saved' }).changes).toHaveLength(2);
  });

  it('carries no semicolon in any variant (OD-2026-12-03-B)', () => {
    for (const variant of VARIANTS) for (const lines of Object.values(bearEntryLines(variant))) for (const line of lines) expect(line, line).not.toContain(';');
  });

  it('never says what the audience says first: the mines, the Raven or the request', () => {
    for (const variant of VARIANTS) {
      const text = Object.values(bearEntryLines(variant)).flat().join(' ').toLowerCase();
      for (const word of ['corbeau', 'mine', 'requête', 'borin', 'galerie']) expect(text, word).not.toContain(word);
    }
  });

  it('reads the variant from RunSystem’s recorded facts, in Borin’s own order', () => {
    expect(bearEntryVariantOf({ serpentGeneralDefeated: true, missionSuccess: true })).toEqual({ lion: 'honour', boisClair: 'saved' });
    expect(bearEntryVariantOf({ lionTrialWon: true, missionGreed: true })).toEqual({ lion: 'force', boisClair: 'greed' });
    expect(bearEntryVariantOf({ lionTrialWon: true, missionSuccess: true, missionGreed: true })?.boisClair).toBe('saved');
    expect(bearEntryVariantOf({ lionTrialWon: true })).toEqual({ lion: 'force', boisClair: 'none' });
  });

  it('selects no variant, so nothing plays, when the Lion’s outcome is not recorded', () => {
    expect(bearEntryVariantOf({})).toBeNull();
    expect(bearEntryVariantOf({ missionSuccess: true, missionGreed: true })).toBeNull();
  });
});

describe('Bear entry sequence script', () => {
  it.each(VARIANTS)('runs about 26 seconds over five plans, each with words before half a second ($lion, $boisClair)', (variant) => {
    const script = bearEntrySequence(variant);
    expect(script.shots).toHaveLength(5);
    const total = script.shots.reduce((sum, shot) => sum + shot.seconds, 0);
    expect(total).toBeGreaterThanOrEqual(24);
    expect(total).toBeLessThanOrEqual(30);
    for (const shot of script.shots) {
      expect(shot.lines?.length, shot.id).toBeGreaterThan(0);
      expect(shot.lines![0]!.at, shot.id).toBeLessThanOrEqual(0.5);
      // No gap over four seconds without a new line or movement (OD-2026-11-14-A): each shot's last line starts well inside it.
      for (const line of shot.lines!) expect(line.at, line.text).toBeLessThan(shot.seconds - 2);
    }
  });

  it('uses only paintings that already exist, and plays the company on them with at most four approved actors', () => {
    const script = bearEntrySequence({ lion: 'honour', boisClair: 'none' });
    for (const shot of script.shots) expect(existsSync(`public${shot.image}`), shot.image).toBe(true);
    expect(script.sheets).toEqual(['alistair', 'marian']);
    expect(script.portraits).toEqual(['sage_seraphine', 'maelor']);
  });

  it('has a painter for every plan', () => {
    const script = bearEntrySequence({ lion: 'force', boisClair: 'greed' });
    for (const shot of script.shots) expect(typeof script.painter(shot.id, new Map())).toBe('function');
  });
});

describe('living tableau player with words', () => {
  it('shows each line from its second, and all of a shot’s lines under reduced motion', async () => {
    vi.stubGlobal('Image', TestImage);
    const script = bearEntrySequence({ lion: 'honour', boisClair: 'saved' });
    const root = document.createElement('div');
    document.body.append(root);
    const player = new LivingTableauPlayer(root);
    const done = player.open(script, { reducedMotion: true });
    await player.ready;
    player.start();
    const line = root.querySelector<HTMLElement>('[data-line]');
    expect(line).not.toBeNull();
    expect(line!.textContent).toBe('Le Sceau du Lion est obtenu. Alaric a reconnu la compagnie, et le général des Serpents est tombé.');
    player.close();
    await done;
  });

  it('keeps the words out of the other living tableaux', () => {
    const root = document.createElement('div');
    document.body.append(root);
    const player = new LivingTableauPlayer(root);
    void player.open({ ...bearEntrySequence({ lion: 'honour', boisClair: 'none' }), shots: [{ ...bearEntrySequence({ lion: 'honour', boisClair: 'none' }).shots[0]!, lines: undefined }] });
    expect(root.querySelector('[data-line]')).toBeNull();
    player.close();
  });
});

describe('chapter entry selection (set 1.25.0)', () => {
  it('names the Bear’s sequence and the scene it precedes from one frozen snapshot of the facts', () => {
    const flags = { serpentGeneralDefeated: true, missionSuccess: true };
    const entry = chapterEntryFor('bear', flags);
    expect(entry?.followingDialogueId).toBe('bear_arrival');
    expect(entry?.script.id).toBe('chapter_bear_entry_honour_saved');
    expect(flags).toEqual({ serpentGeneralDefeated: true, missionSuccess: true });
    expect(chapterEntryFor('bear', { lionTrialWon: true, missionGreed: true })?.script.id).toBe('chapter_bear_entry_force_greed');
  });

  it('plays none when no fact selects a variant, and none for the Lion, which opens no sequence', () => {
    expect(chapterEntryFor('bear', {})).toBeNull();
    expect(chapterEntryFor('lion', { serpentGeneralDefeated: true })).toBeNull();
    // The Bear's facts do not select the Dragon's entry before the Bear's outcome is recorded.
    for (const plateau of ['dragon', 'scorpion', 'finale']) expect(chapterEntryFor(plateau, { serpentGeneralDefeated: true, bearMinesAbandoned: true })).toBeNull();
  });

  it('names the three later entries and the first scene each precedes', () => {
    expect(chapterEntryFor('dragon', { bearMasterSpyDefeated: true, bearMinesRestored: true })).toMatchObject({ followingDialogueId: 'dragon_arrival', script: { id: 'chapter_dragon_entry_honour_A' } });
    expect(chapterEntryFor('scorpion', { dragonTrialWon: true, dragonWolfAlliance: true })).toMatchObject({ followingDialogueId: 'scorpion_arrival', script: { id: 'chapter_scorpion_entry_force_pact_C' } });
    expect(chapterEntryFor('finale', { scorpionTrialWon: true })).toMatchObject({ followingDialogueId: 'finale_arrival', script: { id: 'chapter_finale_entry_force_none' } });
  });
});

describe('chapter entry wiring', () => {
  const source = readFileSync('src/game/GameApp.ts', 'utf8');
  const continuation = source.slice(source.indexOf('private async continueIntoNextPlateau'), source.indexOf('private async handleJourneySecondary'));

  it('starts only from the single point where the campaign continues, after the automatic save and before the next scene', () => {
    expect(source.match(/this\.playChapterEntry\(\)/g)).toHaveLength(1);
    expect(continuation).toContain('this.playChapterEntry()');
    expect(continuation.indexOf('saveAuto')).toBeGreaterThanOrEqual(0);
    expect(continuation.indexOf('saveAuto')).toBeLessThan(continuation.indexOf('playChapterEntry'));
    expect(continuation.indexOf('playChapterEntry')).toBeLessThan(continuation.indexOf('resolveRunNode'));
    expect(continuation.indexOf('playChapterEntry')).toBeLessThan(continuation.indexOf('enterCampaignPresentation'));
  });

  it('is reachable elsewhere only from the dev QA lab, never in the production build', () => {
    const uses = [...source.matchAll(/bearEntrySequence\(|chapterEntryFor\(/g)].map(match => match.index ?? 0);
    expect(uses).toHaveLength(2);
    for (const index of uses) {
      const before = source.slice(Math.max(0, index - 900), index);
      const inLab = before.includes('import.meta.env.DEV') && before.includes('data-qa-chapter-entry');
      const inEntry = before.includes('private async playChapterEntry');
      expect(inLab || inEntry).toBe(true);
    }
  });

  it('adds no field to the save', () => {
    const entry = readFileSync('src/ui/living/chapterSequences.ts', 'utf8') + readFileSync('src/campaign/plateaux/bear/bearEntrySequence.ts', 'utf8');
    expect(entry).not.toMatch(/state\.|saveAuto|saveManual|localStorage/);
  });
});

describe('living tableau player surfaces for a chapter entry', () => {
  async function open(options: { reducedMotion?: boolean } = {}) {
    vi.stubGlobal('Image', TestImage);
    const root = document.createElement('div');
    document.body.append(root);
    const player = new LivingTableauPlayer(root);
    const done = player.open(bearEntrySequence({ lion: 'honour', boisClair: 'none' }), options);
    await player.ready;
    player.start();
    return { root, player, done };
  }

  it('leaves at once on Passer, so the next scene opens on its first step', async () => {
    const { root, done } = await open();
    root.querySelector<HTMLElement>('[data-skip]')!.click();
    expect(await done).toBe('skipped');
  });

  it('leaves on Escape, the gamepad’s back being a dispatched Escape', async () => {
    const { done } = await open();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(await done).toBe('skipped');
  });

  it('advances a plan on Enter, the gamepad’s confirm being a dispatched Enter', async () => {
    const { root, player, done } = await open();
    const shot = () => root.querySelector<HTMLElement>('[data-living-tableau]')!.dataset.shot;
    expect(shot()).toBe('entry_closing');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(shot()).toBe('entry_changes');
    player.close();
    await done;
  });

  it('holds the camera and joins each plan’s lines under reduced motion', async () => {
    const { root, player, done } = await open({ reducedMotion: true });
    expect(root.querySelector<HTMLElement>('[data-living-tableau]')!.dataset.reducedMotion).toBe('true');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(root.querySelector('[data-line]')!.textContent).toBe('Le Clan du Lion est son allié. Les Serpents sont ses ennemis.');
    player.close();
    await done;
  });

  it('ends at once, without delay, when a painting is missing', async () => {
    class MissingImage { onload: (() => void) | null = null; onerror: (() => void) | null = null; set src(_value: string) { queueMicrotask(() => this.onerror?.()); } }
    vi.stubGlobal('Image', MissingImage);
    const root = document.createElement('div');
    document.body.append(root);
    const player = new LivingTableauPlayer(root);
    const done = player.open(bearEntrySequence({ lion: 'force', boisClair: 'none' }));
    await player.ready;
    player.start();
    expect(await done).toBe('missing');
  });
});

const PLATEAUX: readonly EntryPlateau[] = ['dragon', 'scorpion', 'finale'];
const FACTS: Readonly<Record<EntryPlateau, { honour: string; force: string; pact: string; reminders: readonly string[] }>> = {
  dragon: { honour: 'bearMasterSpyDefeated', force: 'bearTrialWon', pact: 'bearMinesAbandoned', reminders: ['bearMinesRestored', 'bearMinesSeized', 'bearMinesAbandoned'] },
  scorpion: { honour: 'dragonShadowShamanDefeated', force: 'dragonTrialWon', pact: 'dragonWolfAlliance', reminders: ['dragonCrystalRecovered', 'dragonCrystalKept', 'dragonWolfAlliance'] },
  finale: { honour: 'scorpionShadowProphetDefeated', force: 'scorpionTrialWon', pact: 'scorpionCodexProtected', reminders: ['scorpionCodexDelivered', 'scorpionCodexKept', 'scorpionCodexProtected'] },
};
const ENTRY_VARIANTS: readonly EntryVariant[] = PLATEAUX.flatMap((plateau) => [
  ...(['A', 'B', 'C', null] as const).map((reminder) => ({ plateau, outcome: 'honour' as const, pact: false, reminder })),
  ...(['A', 'B', 'C', null] as const).map((reminder) => ({ plateau, outcome: 'force' as const, pact: false, reminder })),
  { plateau, outcome: 'force' as const, pact: true, reminder: 'C' as const },
]);

describe('Dragon, Scorpion and final act entry words (approved word for word on 2026-12-14)', () => {
  it('says the Seal and the outcome first, then the relations, the road, the threshold and the title', () => {
    const dragon = entryLines({ plateau: 'dragon', outcome: 'honour', pact: false, reminder: 'A' });
    expect(dragon.closing).toEqual(['Le Sceau de l’Ours est obtenu.', 'Borin a scellé l’alliance de l’Ours avec la compagnie, et le Maître Espion du Corbeau est tombé.']);
    expect(dragon.changes).toEqual(['Le Clan de l’Ours est son allié. Le Corbeau est son ennemi.', 'Dans les mines sacrées, les galeries ont été rendues à l’Ours.']);
    expect([dragon.road, dragon.threshold, dragon.title]).toEqual([['La route monte vers les Pics Célestes.'], ['Le Clan du Dragon garde ici des savoirs anciens.'], ['Les Pics Célestes']]);
    const scorpion = entryLines({ plateau: 'scorpion', outcome: 'force', pact: true, reminder: 'C' });
    expect(scorpion.closing[1]).toBe('Le Sceau a été pris par l’épreuve, et les Pics l’ont vu.');
    expect(scorpion.changes).toEqual(['Le Clan du Dragon est son ennemi. Le Loup est son allié.', 'Sur les Pics, le Cristal d’Écho a été laissé au Loup.']);
    expect(scorpion.road).toEqual(['La route mène aux Déserts Arides.']);
    const finale = entryLines({ plateau: 'finale', outcome: 'force', pact: false, reminder: 'B' });
    expect(finale.closing[1]).toBe('Le Sceau a été pris par l’épreuve, et les érudits du Scorpion l’ont consigné.');
    expect(finale.changes).toEqual(['Le Clan du Scorpion est son ennemi. Le Phénix l’est aussi.', 'Au temple du Phénix, le codex a été gardé par la compagnie.']);
    expect([finale.road, finale.threshold, finale.title]).toEqual([['La route du Tournoi des Grands est ouverte.'], ['Chaque clan croisé se souviendra de la manière dont elle a été gagnée.'], ['L’acte final']]);
  });

  it('shows the pact’s own relation under the force outcome, never a rival that is no longer an enemy', () => {
    for (const plateau of PLATEAUX) {
      const pact = entryLines({ plateau, outcome: 'force', pact: true, reminder: 'C' }).changes[0]!;
      const plain = entryLines({ plateau, outcome: 'force', pact: false, reminder: 'A' }).changes[0]!;
      expect(pact).toMatch(/est son allié\.$/);
      expect(plain).toMatch(/l’est aussi\.$/);
    }
  });

  it('carries no semicolon, and no word of the first scenes, the arena, the Seals count or the ending', () => {
    for (const variant of ENTRY_VARIANTS) {
      const text = Object.values(entryLines(variant)).flat().join(' ');
      expect(text).not.toContain(';');
      for (const word of ['Deux Sceaux', 'Trois Sceaux', 'Quatre Sceaux', 'Arène', 'requête', 'mandat', 'brèche', 'Maelor', 'trahison']) expect(text, word).not.toContain(word);
    }
  });

  it('has an English text for every line of every variant', () => {
    const catalog: Record<string, string> = Object.assign({}, ...readdirSync('src/i18n/en').filter(file => file.endsWith('.json')).map(file => JSON.parse(readFileSync(`src/i18n/en/${file}`, 'utf8'))));
    const bear = (['honour', 'force'] as const).flatMap((lion) => (['saved', 'greed', 'none'] as const).map((boisClair) => Object.values(bearEntryLines({ lion, boisClair })).flat()));
    for (const line of [...bear.flat(), ...ENTRY_VARIANTS.flatMap((variant) => Object.values(entryLines(variant)).flat())]) {
      expect(catalog[line], line).toBeTruthy();
      expect(catalog[line], line).not.toBe(line);
    }
  });
});

describe('Dragon, Scorpion and final act variants read RunSystem’s recorded facts', () => {
  it.each(PLATEAUX)('%s: names honour or force from the plateau just closed, and nothing without them', (plateau) => {
    const facts = FACTS[plateau];
    expect(entryVariantOf(plateau, {})).toBeNull();
    expect(entryVariantOf(plateau, { [facts.reminders[0]!]: true })).toBeNull();
    expect(entryVariantOf(plateau, { [facts.honour]: true, [facts.reminders[0]!]: true })).toEqual({ plateau, outcome: 'honour', pact: false, reminder: 'A' });
    expect(entryVariantOf(plateau, { [facts.force]: true, [facts.reminders[1]!]: true })).toEqual({ plateau, outcome: 'force', pact: false, reminder: 'B' });
    expect(entryVariantOf(plateau, { [facts.force]: true, [facts.pact]: true, [facts.reminders[2]!]: true })).toEqual({ plateau, outcome: 'force', pact: true, reminder: 'C' });
    expect(entryVariantOf(plateau, { [facts.force]: true })).toEqual({ plateau, outcome: 'force', pact: false, reminder: null });
    expect(entrySpecOf(plateau).title).toBeTruthy();
  });
});

describe('Dragon, Scorpion and final act entry scripts', () => {
  const SHAPE: Readonly<Record<EntryPlateau, { shots: number; min: number; max: number }>> = {
    dragon: { shots: 3, min: 18, max: 22 }, scorpion: { shots: 3, min: 25, max: 29 }, finale: { shots: 5, min: 31, max: 35 },
  };

  it.each(ENTRY_VARIANTS)('has its own length and plans, never over 35 seconds, always moving ($plateau $outcome $reminder)', (variant) => {
    const script = postDemoEntrySequence(variant);
    const shape = SHAPE[variant.plateau];
    expect(script.shots).toHaveLength(shape.shots);
    const total = script.shots.reduce((sum, shot) => sum + shot.seconds, 0);
    expect(total).toBeGreaterThanOrEqual(shape.min);
    expect(total).toBeLessThanOrEqual(shape.max);
    for (const shot of script.shots) {
      // A visible camera move from the first frame, and words in each plan (atmosphere always moves: weather and light).
      expect(shot.from === shot.to || (shot.from.x === shot.to.x && shot.from.y === shot.to.y && shot.from.zoom === shot.to.zoom), shot.id).toBe(false);
      // Words in each plan, but for the one where the company stands and the camera rises to the banners.
      expect(shot.lines?.length, shot.id).toBeGreaterThanOrEqual(shot.id === 'entry_company' ? 0 : 1);
      for (const line of shot.lines!) expect(line.at, line.text).toBeLessThan(shot.seconds - 2);
    }
    // The company plays on the paintings: at most four approved actors, no extra, each with its sheet or portrait.
    const cast = [...script.sheets, ...script.portraits];
    expect(cast.length).toBeGreaterThanOrEqual(3);
    expect(cast.length).toBeLessThanOrEqual(4);
    for (const shot of script.shots) expect(typeof script.painter(shot.id, new Map())).toBe('function');
  });

  it('gives each entry its own manner: echo for the Dragon, ink for the Scorpion, banners for the final act', () => {
    const dragon = postDemoEntrySequence({ plateau: 'dragon', outcome: 'honour', pact: false, reminder: 'A' });
    expect(dragon.shots.map(shot => shot.lineStyle)).toEqual(['echo', 'echo', 'echo']);
    expect(dragon.shots.map(shot => shot.cut ?? 'dip')).toEqual(['dip', 'dissolve', 'dissolve']);
    const scorpion = postDemoEntrySequence({ plateau: 'scorpion', outcome: 'honour', pact: false, reminder: 'A' });
    expect(scorpion.shots.map(shot => shot.lineStyle ?? 'plain')).toEqual(['ink', 'ink', 'plain']);
    const archive = scorpion.shots[0]!.lines!, wind = scorpion.shots[1]!.lines!;
    expect(archive.map(line => line.text)).toEqual(entryLines({ plateau: 'scorpion', outcome: 'honour', pact: false, reminder: 'A' }).closing.concat(entryLines({ plateau: 'scorpion', outcome: 'honour', pact: false, reminder: 'A' }).changes));
    // What the wind wipes is what the archive wrote, already written, and each goes before the road is written.
    expect(wind.filter(line => line.until !== undefined).map(line => line.text)).toEqual(archive.map(line => line.text));
    expect(wind.filter(line => line.until !== undefined).every(line => line.written && line.until! < wind.find(other => other.until === undefined)!.at)).toBe(true);
    const finale = postDemoEntrySequence({ plateau: 'finale', outcome: 'honour', pact: false, reminder: 'A', relations: { lion: 'ally', raven: 'enemy' } });
    expect(finale.shots.map(shot => shot.id)).toEqual(['entry_closing', 'entry_road', 'entry_banners', 'entry_company', 'entry_title']);
    // The banners light up before the camera comes down on the company; the light is painted over the plate, so the cut into them is a dip, never a dissolve.
    const cuts = Object.fromEntries(finale.shots.map(shot => [shot.id, shot.cut ?? 'dip']));
    expect(cuts).toMatchObject({ entry_banners: 'dip', entry_company: 'dissolve', entry_title: 'dissolve' });
    // The camera of the descent starts where the banners' pan ends, and ends where the title starts.
    const [banners, company, title] = ['entry_banners', 'entry_company', 'entry_title'].map(id => finale.shots.find(shot => shot.id === id)!);
    expect(company!.from).toEqual(banners!.to);
    expect(title!.from).toEqual(company!.to);
    // Under reduced motion the camera holds, so the banners' plan holds a framing that shows all eight cloths, not just the last ones of the pan.
    expect(banners!.held).toBeDefined();
    expect(banners!.held!.x - 1536 / (2 * banners!.held!.zoom)).toBeLessThan(237);
    expect(banners!.held!.x + 1536 / (2 * banners!.held!.zoom)).toBeGreaterThan(1299);
    // The relations are read on the banners, not said: no line of the final act speaks of a clan's standing.
    const spoken = finale.shots.flatMap(shot => shot.lines ?? []).map(line => line.text).join(' ');
    expect(spoken).not.toMatch(/allié|ennemi|neutre/);
  });

  it('uses only paintings that already exist, those of the plateau that closes then of the one that opens', () => {
    const images = (plateau: EntryPlateau) => [...new Set(postDemoEntrySequence({ plateau, outcome: 'honour', pact: false, reminder: null }).shots.map(shot => shot.image))];
    for (const plateau of PLATEAUX) for (const image of images(plateau)) expect(existsSync(`public${image}`), image).toBe(true);
    expect(images('dragon')).toEqual(['/assets/generated/post-demo/bear/scenes/bear_epilogue.webp', '/assets/generated/post-demo/dragon/scenes/dragon_arrival.webp']);
    expect(images('scorpion')).toEqual(['/assets/generated/post-demo/dragon/scenes/dragon_epilogue.webp', '/assets/generated/post-demo/scorpion/scenes/scorpion_arrival.webp']);
    expect(images('finale')).toEqual(['/assets/generated/post-demo/scorpion/scenes/scorpion_epilogue.webp', '/assets/generated/post-demo/finale/scenes/finale_arrival.webp']);
  });
});

describe('the title card and the first line of the plateau', () => {
  it('never repeat each other: the title names the place, the first line of the arrival does not say it again', () => {
    const firstLine = (dialogues: readonly { id: string; steps: readonly { text: string }[] }[], id: string) => dialogues.find(sequence => sequence.id === id)!.steps[0]!.text;
    const titleOf = (plateau: EntryPlateau) => entryLines({ plateau, outcome: 'honour', pact: false, reminder: null }).title[0]!;
    const cases: readonly (readonly [string, string, string])[] = [
      ['Bear', BEAR_ENTRY_TITLE, firstLine(BEAR_STATIC_DIALOGUES, 'bear_arrival')],
      ['Dragon', titleOf('dragon'), firstLine(DRAGON_STATIC_DIALOGUES, 'dragon_arrival')],
      ['Scorpion', titleOf('scorpion'), firstLine(SCORPION_STATIC_DIALOGUES, 'scorpion_arrival')],
    ];
    for (const [name, title, line] of cases) {
      expect(line.toLowerCase().startsWith(title.replace(/[.]$/, '').toLowerCase()), name).toBe(false);
      expect(line.length, name).toBeGreaterThan(20);
    }
  });
});

describe('living tableau player manners (set 1.25.0)', () => {
  async function play(variant: EntryVariant, options: { reducedMotion?: boolean } = {}) {
    vi.stubGlobal('Image', TestImage);
    const root = document.createElement('div');
    document.body.append(root);
    const player = new LivingTableauPlayer(root);
    const done = player.open(postDemoEntrySequence(variant), options);
    await player.ready;
    player.start();
    return { root, player, done };
  }
  const press = (key: string) => document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  const scorpion: EntryVariant = { plateau: 'scorpion', outcome: 'honour', pact: false, reminder: 'A' };

  it('writes the Scorpion’s ledger one row per line, hidden until its second', async () => {
    const { root, player, done } = await play(scorpion);
    const rows = [...root.querySelectorAll<HTMLElement>('.living-tableau__entry')];
    expect(rows).toHaveLength(4);
    expect(rows.every(row => row.dataset.state === undefined || row.dataset.state === 'hidden')).toBe(true);
    expect(root.querySelector('[data-line]')!.textContent).toBe('');
    player.close();
    await done;
  });

  it('shows the whole ledger at once under reduced motion, and leaves out what the wind wipes in the next plan', async () => {
    const { root, player, done } = await play(scorpion, { reducedMotion: true });
    const rows = () => [...root.querySelectorAll<HTMLElement>('.living-tableau__entry')];
    expect(rows().map(row => row.dataset.state)).toEqual(['written', 'written', 'written', 'written']);
    expect(rows()[0]!.textContent).toBe('Le Sceau du Dragon est obtenu.');
    press('Enter');
    expect(root.querySelector<HTMLElement>('[data-living-tableau]')!.dataset.shot).toBe('entry_wind');
    // Only the road and the threshold: the four wiped entries were shown in the plan before.
    expect(rows().map(row => row.textContent)).toEqual(['La route mène aux Déserts Arides.', 'Le Clan du Scorpion garde ici des secrets anciens.']);
    player.close();
    await done;
  });

  it('dissolves between the Dragon’s plans instead of dipping to black, and rings each line in the echo', async () => {
    const { root, player, done } = await play({ plateau: 'dragon', outcome: 'force', pact: true, reminder: 'C' });
    const living = root.querySelector<HTMLElement>('[data-living-tableau]')!;
    expect(living.dataset.cut).toBe('dip');
    press('Enter');
    expect(living.dataset.shot).toBe('entry_road');
    expect(living.dataset.cut).toBe('dissolve');
    player.close();
    await done;
  });

  it('reads no relation on the final act’s opening plan, and carries the recorded relations only to the banners', async () => {
    const { root, player, done } = await play({ plateau: 'finale', outcome: 'force', pact: true, reminder: 'C', relations: { raven: 'ally', lion: 'neutral' } }, { reducedMotion: true });
    expect(root.querySelector('[data-ledger]')).toBeNull();
    expect(root.querySelector('[data-line]')!.textContent).toBe('Le Sceau du Scorpion est obtenu. Le Sceau a été pris par l’épreuve, et les érudits du Scorpion l’ont consigné.');
    player.close();
    await done;
  });
});
