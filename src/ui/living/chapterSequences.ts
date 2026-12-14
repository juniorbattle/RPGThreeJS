import { BEAR_PROVISIONAL_SCENES } from '../../campaign/plateaux/bear/bearPresentation';
import { DRAGON_PROVISIONAL_SCENES } from '../../campaign/plateaux/dragon/dragonPresentation';
import { SCORPION_PROVISIONAL_SCENES } from '../../campaign/plateaux/scorpion/scorpionPresentation';
import { FINALE_PROVISIONAL_SCENES } from '../../campaign/plateaux/finale/finalePresentation';
import { entryLines, entryVariantOf, type EntryPlateau, type EntryVariant } from '../../campaign/plateaux/postDemoEntrySequences';
import type { Rgb } from '../opening/openingLayer';
import type { CameraKey } from '../opening/openingShots';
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
 * The Bear's, the Dragon's, the Scorpion's and the final act's entries are built.
 */
export function chapterEntryFor(plateauId: string, flags: Readonly<Record<string, boolean>>): ChapterEntry | null {
  const snapshot = Object.freeze({ ...flags });
  if (plateauId === 'bear') {
    const variant = bearEntryVariantOf(snapshot);
    return variant ? { script: bearEntrySequence(variant), followingDialogueId: 'bear_arrival' } : null;
  }
  if (plateauId === 'dragon' || plateauId === 'scorpion' || plateauId === 'finale') {
    const variant = entryVariantOf(plateauId, snapshot);
    return variant ? { script: postDemoEntrySequence(variant), followingDialogueId: `${plateauId}_arrival` } : null;
  }
  return null;
}

// ---- The Dragon's, the Scorpion's and the final act's entries (set 1.25.0) --------------------------------------------
// Same plans as the Bear's: the plateau that closes on its own epilogue painting, the one that opens on its arrival painting.

const sky = (image: string, weather: MomentScene['weather'], motes?: MomentScene['motes'], sway?: MomentScene['sway']): MomentScene =>
  ({ image, depth: () => 1, light: MOUNTAIN_SCENE.light, weather, motes, sway });
const SUN: Rgb = [255, 214, 150];

const BEAR_EPILOGUE_SCENE = sky(BEAR_PROVISIONAL_SCENES.bear_epilogue!.image!, (seed) => [
  celestialGlow(1225, 210, 260, SUN, 0.3),
  driftingPuffs({ seed: seed + 1, count: 8, region: { x0: 700, x1: 1536, y0: 250, y1: 520 }, size: [140, 280], speed: 6, color: [236, 240, 252], alpha: 0.14 }),
], { count: 50, color: [240, 244, 255], amount: 0.5 });
const DRAGON_ARRIVAL_SCENE = sky(DRAGON_PROVISIONAL_SCENES.dragon_arrival!.image!, (seed) => [
  celestialGlow(1020, 60, 240, [255, 246, 222], 0.16),
  driftingPuffs({ seed: seed + 1, count: 10, region: { x0: 760, x1: 1536, y0: 300, y1: 700 }, size: [160, 320], speed: 6, color: [248, 248, 255], alpha: 0.22 }),
], { count: 30, color: [255, 248, 226], amount: 0.35 });
const DRAGON_EPILOGUE_SCENE = sky(DRAGON_PROVISIONAL_SCENES.dragon_epilogue!.image!, (seed) => [
  celestialGlow(1135, 222, 280, SUN, 0.3),
  driftingPuffs({ seed: seed + 1, count: 10, region: { x0: 250, x1: 1500, y0: 380, y1: 600 }, size: [160, 320], speed: 5, color: [255, 226, 214], alpha: 0.2 }),
]);
const SCORPION_ARRIVAL_SCENE = sky(SCORPION_PROVISIONAL_SCENES.scorpion_arrival!.image!, (seed) => [
  celestialGlow(1130, 45, 300, [255, 240, 200], 0.26),
  driftingPuffs({ seed: seed + 1, count: 9, region: { x0: 0, x1: 1536, y0: 300, y1: 520 }, size: [180, 340], speed: 9, color: [244, 214, 150], alpha: 0.12 }),
], { count: 70, color: [236, 200, 140], amount: 0.5 });
const SCORPION_EPILOGUE_SCENE = sky(SCORPION_PROVISIONAL_SCENES.scorpion_epilogue!.image!, (seed) => [
  celestialGlow(1127, 160, 260, [255, 196, 120], 0.3),
  driftingPuffs({ seed: seed + 1, count: 9, region: { x0: 0, x1: 1536, y0: 300, y1: 560 }, size: [180, 340], speed: 8, color: [244, 206, 140], alpha: 0.12 }),
], { count: 60, color: [236, 200, 140], amount: 0.45 });
const FINALE_BANNERS = [236, 358, 490, 645, 806, 946, 1086, 1240].map((x) => ({ x, y: 125, width: 58, height: 125, amplitude: 3 }));
const FINALE_ARRIVAL_SCENE = sky(FINALE_PROVISIONAL_SCENES.finale_arrival!.image!, (seed) => [
  driftingPuffs({ seed: seed + 1, count: 9, region: { x0: 220, x1: 1320, y0: 20, y1: 200 }, size: [140, 280], speed: 6, color: [236, 238, 248], alpha: 0.16 }),
], { count: 40, color: [236, 214, 170], amount: 0.4 }, FINALE_BANNERS);

interface EntryPlan {
  readonly label: string;
  readonly closing: MomentScene;
  readonly opening: MomentScene;
  /** Camera of the five plans: closing, what it changed, the road, the threshold, the title. */
  readonly cameras: readonly [readonly [CameraKey, CameraKey], readonly [CameraKey, CameraKey], readonly [CameraKey, CameraKey], readonly [CameraKey, CameraKey], readonly [CameraKey, CameraKey]];
  readonly vanishing: { readonly closing: { x: number; y: number }; readonly opening: { x: number; y: number } };
}

const k = (x: number, y: number, zoom: number): CameraKey => ({ x, y, zoom });
const TITLE_CAMERA = [k(768, 520, 1.08), k(768, 500, 1)] as const;
const ENTRY_PLANS: Readonly<Record<EntryPlateau, EntryPlan>> = {
  dragon: {
    label: 'Entrée dans les Pics Célestes', closing: BEAR_EPILOGUE_SCENE, opening: DRAGON_ARRIVAL_SCENE,
    cameras: [[k(520, 380, 1.5), k(600, 470, 1.25)], [k(1050, 280, 1.45), k(880, 460, 1.12)], [k(480, 860, 1.3), k(640, 560, 1.1)], [k(1050, 380, 1.5), k(1000, 430, 1.25)], TITLE_CAMERA],
    vanishing: { closing: { x: 700, y: 700 }, opening: { x: 640, y: 480 } },
  },
  scorpion: {
    label: 'Entrée dans les Déserts Arides', closing: DRAGON_EPILOGUE_SCENE, opening: SCORPION_ARRIVAL_SCENE,
    cameras: [[k(1000, 260, 1.5), k(900, 380, 1.2)], [k(420, 420, 1.4), k(640, 520, 1.1)], [k(700, 880, 1.3), k(850, 560, 1.1)], [k(1000, 260, 1.5), k(1100, 330, 1.25)], TITLE_CAMERA],
    vanishing: { closing: { x: 760, y: 640 }, opening: { x: 850, y: 470 } },
  },
  finale: {
    label: 'Entrée dans l’acte final', closing: SCORPION_EPILOGUE_SCENE, opening: FINALE_ARRIVAL_SCENE,
    cameras: [[k(1000, 240, 1.5), k(900, 380, 1.2)], [k(460, 560, 1.4), k(700, 520, 1.1)], [k(768, 880, 1.35), k(768, 700, 1.1)], [k(768, 200, 1.5), k(768, 260, 1.2)], TITLE_CAMERA],
    vanishing: { closing: { x: 760, y: 640 }, opening: { x: 768, y: 620 } },
  },
};

/**
 * The entry of the Dragon, the Scorpion or the final act: about 26 seconds over five plans, on the epilogue painting of
 * the plateau that closes then the arrival painting of the one that opens. No figure; lines from 0.4 s into each plan.
 */
export function postDemoEntrySequence(variant: EntryVariant): LivingScript {
  const plan = ENTRY_PLANS[variant.plateau];
  const words = entryLines(variant);
  const shot = (index: number, id: string, image: string, seconds: number, vanishing: { x: number; y: number }, lines: LivingShot['lines']): LivingShot =>
    ({ id, image, seconds, from: plan.cameras[index]![0], to: plan.cameras[index]![1], vanishing, frame: POST_DEMO_FRAME, lines });
  const closing = plan.closing.image, opening = plan.opening.image;
  return {
    id: `chapter_${variant.plateau}_entry_${variant.outcome}${variant.pact ? '_pact' : ''}_${variant.reminder ?? 'none'}`,
    label: plan.label,
    shots: [
      shot(0, 'entry_closing', closing, 6, plan.vanishing.closing, at(words.closing, [0.4, 3.2])),
      shot(1, 'entry_changes', closing, 6.5, plan.vanishing.closing, at(words.changes, [0.4, 3.4])),
      shot(2, 'entry_road', opening, 5, plan.vanishing.opening, at(words.road, [0.4])),
      shot(3, 'entry_threshold', opening, 5, plan.vanishing.opening, at(words.threshold, [0.4])),
      shot(4, 'entry_title', opening, 4, plan.vanishing.opening, at(words.title, [0.5])),
    ],
    sheets: [],
    portraits: [],
    painter: (shotId, sheets) => momentPainter(shotId === 'entry_closing' || shotId === 'entry_changes' ? plan.closing : plan.opening, sheets, [], [], 9201),
  };
}
