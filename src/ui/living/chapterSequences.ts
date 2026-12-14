import { BEAR_PROVISIONAL_SCENES } from '../../campaign/plateaux/bear/bearPresentation';
import { bearEntryLines, bearEntryVariantOf, type BearEntryVariant } from '../../campaign/plateaux/bear/bearEntrySequence';
import type { LivingScript, LivingShot } from './LivingTableauPlayer';
import { hallPainter } from './lionJudgement';
import { celestialGlow, driftingPuffs } from './livingAtmosphere';
import { momentPainter, POST_DEMO_FRAME, type MomentScene } from './postDemoScenes';

/**
 * The chapter-entry sequences (proposed set 1.25.0), built as a mock-up first: the Bear's, seen from the QA lab only until
 * the operator judges it in motion and approves the amendment. Between the end panel of the plateau that closes and the
 * first scene of the one that opens, it closes what was accomplished and introduces what comes. Existing approved paintings
 * only (the Lion's hall, the Bear's mountain path), light, camera and words: no figure, no generated image, no video.
 * Presentation only: it reads RunSystem's facts through `bearEntryVariantOf` and writes nothing.
 */
const LION_HALL = '/assets/generated/lion-phase/environments/demo-environment-pack-v1/tableau/lion-judgement-tableau.webp';
const BEAR_PATH = BEAR_PROVISIONAL_SCENES.bear_arrival!.image!;

/** Cold daylight on the mountain path: the sequence shows no figure, so this only completes the scene's shape. */
const MOUNTAIN_SCENE: MomentScene = {
  image: BEAR_PATH,
  depth: () => 1,
  light: { top: [236, 240, 255], middle: [196, 204, 226], bottom: [104, 110, 136], rim: [255, 244, 224], rimAlpha: 0.3, rimOffset: [0, -1], shadowFrom: { x: 900, y: 200 }, shadowReach: 0.3, shadowAlpha: 0.2 },
  weather: (seed) => [
    celestialGlow(1250, 140, 240, [255, 238, 214], 0.18),
    driftingPuffs({ seed: seed + 1, count: 8, region: { x0: 300, x1: 1536, y0: 20, y1: 190 }, size: [120, 240], speed: 7, color: [236, 240, 252], alpha: 0.16 }),
    driftingPuffs({ seed: seed + 2, count: 9, region: { x0: 760, x1: 1500, y0: 250, y1: 400 }, size: [150, 300], speed: 5, color: [214, 222, 240], alpha: 0.13, rise: 5 }),
  ],
  motes: { count: 60, color: [240, 244, 255], amount: 0.55 },
};

const at = (lines: readonly string[], seconds: readonly number[]) => lines.map((text, index) => ({ at: seconds[index] ?? 0, text }));

/**
 * The Bear's entry: about 26 seconds, five plans. Closing and consequences on the Lion's hall, the road up, the Bear's
 * threshold and the title on the mountain path. A line shows from 0.4 s into each plan, so there is movement and words
 * before the black curtain has settled (OD-2026-11-14-A).
 */
export function bearEntrySequence(variant: BearEntryVariant): LivingScript {  const words = bearEntryLines(variant);
  const shots: readonly LivingShot[] = [
    { id: 'entry_closing', image: LION_HALL, seconds: 6, from: { x: 836, y: 300, zoom: 1.36 }, to: { x: 836, y: 400, zoom: 1.16 }, vanishing: { x: 836, y: 560 }, lines: at(words.closing, [0.4, 3.2]) },
    { id: 'entry_changes', image: LION_HALL, seconds: 6.5, from: { x: 836, y: 650, zoom: 1.14 }, to: { x: 836, y: 580, zoom: 1.0 }, vanishing: { x: 836, y: 560 }, lines: at(words.changes, [0.4, 3.4]) },
    { id: 'entry_road', image: BEAR_PATH, seconds: 5, from: { x: 760, y: 880, zoom: 1.3 }, to: { x: 900, y: 540, zoom: 1.1 }, vanishing: { x: 900, y: 420 }, frame: POST_DEMO_FRAME, lines: at(words.road, [0.4]) },
    { id: 'entry_threshold', image: BEAR_PATH, seconds: 5, from: { x: 1090, y: 430, zoom: 1.5 }, to: { x: 1180, y: 330, zoom: 1.25 }, vanishing: { x: 1000, y: 420 }, frame: POST_DEMO_FRAME, lines: at(words.threshold, [0.4]) },
    { id: 'entry_title', image: BEAR_PATH, seconds: 4, from: { x: 768, y: 520, zoom: 1.08 }, to: { x: 768, y: 500, zoom: 1 }, vanishing: { x: 768, y: 420 }, frame: POST_DEMO_FRAME, lines: at(words.title, [0.5]) },
  ];
  return {
    id: `chapter_bear_entry_${variant.lion}_${variant.boisClair}`,
    label: 'Entrée dans les Montagnes de la Résilience',
    shots,
    sheets: [],
    portraits: [],
    painter(shotId, sheets) {
      return shotId === 'entry_closing' || shotId === 'entry_changes'
        ? hallPainter(sheets, [], 9101)
        : momentPainter(MOUNTAIN_SCENE, sheets, [], [], 9111);
    },
  };
}

/** The chapter-entry sequence of a plateau and the scene it precedes (its mood and part), or null when none is registered. */
export interface ChapterEntry {
  readonly script: LivingScript;
  /** The first scene of the plateau: the sequence takes its mood and music part, through the existing tables. */
  readonly followingDialogueId: string;
}

/**
 * Picks the sequence of the plateau the campaign enters, from one read-only snapshot of RunSystem's recorded facts
 * (set 1.25.0). It returns null when the plateau has no sequence yet or when no fact selects a variant: nothing plays.
 * Only the Bear's is built; the Dragon, the Scorpion and the final act follow once their words are approved.
 */
export function chapterEntryFor(plateauId: string, flags: Readonly<Record<string, boolean>>): ChapterEntry | null {
  const snapshot = Object.freeze({ ...flags });
  if (plateauId === 'bear') {
    const variant = bearEntryVariantOf(snapshot);
    return variant ? { script: bearEntrySequence(variant), followingDialogueId: 'bear_arrival' } : null;
  }
  return null;
}
