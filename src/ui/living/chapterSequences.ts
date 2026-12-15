import { BEAR_PROVISIONAL_SCENES } from '../../campaign/plateaux/bear/bearPresentation';
import { DRAGON_PROVISIONAL_SCENES } from '../../campaign/plateaux/dragon/dragonPresentation';
import { SCORPION_PROVISIONAL_SCENES } from '../../campaign/plateaux/scorpion/scorpionPresentation';
import { FINALE_PROVISIONAL_SCENES } from '../../campaign/plateaux/finale/finalePresentation';
import { entryLines, entryVariantOf, type EntryPlateau, type EntryRelations, type EntryStance, type EntryVariant } from '../../campaign/plateaux/postDemoEntrySequences';
import { glow, type Rgb } from '../opening/openingLayer';
import type { ShotPainter } from '../opening/openingPainters';
import type { CameraKey } from '../opening/openingShots';
import { bearEntryLines, bearEntryVariantOf, type BearEntryVariant } from '../../campaign/plateaux/bear/bearEntrySequence';
import type { LivingScript, LivingShot } from './LivingTableauPlayer';
import { hallPainter, JUDGEMENT_ACTORS } from './lionJudgement';
import { clothBanners, type Cloth } from './clothBanners';
import { celestialGlow, driftingPuffs } from './livingAtmosphere';
import { momentPainter, POST_DEMO_FRAME, standing, type MomentScene } from './postDemoScenes';
import type { DepthScale, FigureLight, Walker } from './livingFigures';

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
    { id: 'entry_threshold', image: BEAR_PATH, seconds: 5, from: { x: 1000, y: 500, zoom: 1.35 }, to: { x: 1120, y: 440, zoom: 1.2 }, vanishing: { x: 1000, y: 420 }, frame: POST_DEMO_FRAME, lines: at(words.threshold, [0.4]) },
    { id: 'entry_title', image: BEAR_PATH, seconds: 4, from: { x: 768, y: 520, zoom: 1.08 }, to: { x: 768, y: 500, zoom: 1 }, vanishing: { x: 768, y: 420 }, frame: POST_DEMO_FRAME, lines: at(words.title, [0.5]) },
  ];
  return {
    id: `chapter_bear_entry_${variant.lion}_${variant.boisClair}`,
    label: 'Entrée dans les Montagnes de la Résilience',
    shots,
    sheets: ['alistair', 'marian'],
    portraits: ['sage_seraphine', 'maelor'],
    // The company stands in the Lion's hall, steps toward the way out as the camera draws back, climbs the mountain path and stops on it.
    painter(shotId, sheets) {
      const hall = JUDGEMENT_ACTORS.filter(walker => walker.id !== 'alaric');
      if (shotId === 'entry_closing') return hallPainter(sheets, hall.map(walker => standing(walker.id, 0.05 + hall.indexOf(walker) * 0.2, walker.to[0], walker.to[1], walker.facing)), 9101);
      if (shotId === 'entry_changes') return hallPainter(sheets, hall.map((walker, index) => ({ ...walker, at: 0.3 + index * 0.4, from: walker.to, to: [walker.to[0], walker.to[1] + 70] as const, speed: 28 })), 9102);
      if (shotId === 'entry_road') return momentPainter(BEAR_PATH_SCENE, sheets, company(BEAR_COMPANY, [880, 1010], [640, 560], 'LEFT', [70, 40], 80), [], 9111);
      // At the end of the path the company stops and turns to the ridge the Bear's clan keeps, then stays there for the title.
      if (shotId === 'entry_threshold') return momentPainter(BEAR_PATH_SCENE, sheets, halted(BEAR_COMPANY, [640, 560], 'RIGHT', [70, 40]), [], 9113);
      return momentPainter(BEAR_PATH_SCENE, sheets, halted(BEAR_COMPANY, [640, 560], 'RIGHT', [70, 40]), [], 9112);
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
export function chapterEntryFor(plateauId: string, flags: Readonly<Record<string, boolean>>, relations: EntryRelations = {}): ChapterEntry | null {
  const snapshot = Object.freeze({ ...flags });
  if (plateauId === 'bear') {
    const variant = bearEntryVariantOf(snapshot);
    return variant ? { script: bearEntrySequence(variant), followingDialogueId: 'bear_arrival' } : null;
  }
  if (plateauId === 'dragon' || plateauId === 'scorpion' || plateauId === 'finale') {
    const variant = entryVariantOf(plateauId, snapshot, Object.freeze({ ...relations }));
    return variant ? { script: postDemoEntrySequence(variant), followingDialogueId: `${plateauId}_arrival` } : null;
  }
  return null;
}

// ---- The Dragon's, the Scorpion's and the final act's entries (set 1.25.0) --------------------------------------------
// Each has its own manner, drawn from the clan it opens on (OD-2026-12-14-A, operator: « plus de subtilité et d'innovation »):
// the Dragon's words ring back like an echo over a continuous ascent, the Scorpion's are written in ink in a ledger and wiped
// by the sand, and the final act reads the clans' relations on the eight banners of the arena. The Bear's stays the reference.

const SUN: Rgb = [255, 214, 150];
const sky = (image: string, weather: MomentScene['weather'], motes?: MomentScene['motes'], sway?: MomentScene['sway']): MomentScene =>
  ({ image, depth: () => 1, light: MOUNTAIN_SCENE.light, weather, motes, sway });
const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

/** The company walks the road in the distance: it stands about a third taller than the painting's depth alone gives (OD-2026-12-15-B). */
const ENTRY_PRESENCE = 1.3;
/** The same painting with a ground to walk on: how big a figure stands at a height, and the light it stands in. */
const staged = (scene: MomentScene, depth: DepthScale, light: FigureLight): MomentScene => ({ ...scene, depth, light, presence: ENTRY_PRESENCE });
/** The sun low over the clouds or the dunes: the figures against the light, rimmed with gold. */
const SUNSET: FigureLight = {
  top: [244, 214, 190], middle: [210, 184, 176], bottom: [112, 104, 128], rim: [255, 200, 140], rimAlpha: 0.6, rimOffset: [0, -1],
  shadowFrom: { x: 1130, y: 190 }, shadowReach: 0.36, shadowAlpha: 0.26,
};
/** Clear daylight, pale stone and sand around: bright, with soft shadows. */
const DAYLIGHT: FigureLight = {
  top: [255, 246, 230], middle: [226, 214, 200], bottom: [140, 130, 140], rim: [255, 236, 204], rimAlpha: 0.45, rimOffset: [-1, -1],
  shadowFrom: { x: 900, y: 60 }, shadowReach: 0.3, shadowAlpha: 0.22,
};
/** The company is told apart by its walk, a step behind the one before, from where it enters to where it stops. */
const company = (ids: readonly string[], from: readonly [number, number], to: readonly [number, number], facing: Walker['facing'], step: readonly [number, number], speed: number, start = 0.3): Walker[] =>
  ids.map((id, index) => ({ id, at: start + index * 0.6, from: [from[0] + step[0] * index, from[1] + step[1] * index], to: [to[0] + step[0] * index, to[1] + step[1] * index], facing, speed }));
/** The company stands in place from the first image. */
const halted = (ids: readonly string[], at: readonly [number, number], facing: Walker['facing'], step: readonly [number, number]): Walker[] =>
  ids.map((id, index) => standing(id, 0.05 + index * 0.2, at[0] + step[0] * index, at[1] + step[1] * index, facing));

const BEAR_EPILOGUE_BASE = sky(BEAR_PROVISIONAL_SCENES.bear_epilogue!.image!, (seed) => [
  celestialGlow(1225, 210, 260, SUN, 0.3),
  driftingPuffs({ seed: seed + 1, count: 8, region: { x0: 700, x1: 1536, y0: 250, y1: 520 }, size: [140, 280], speed: 6, color: [236, 240, 252], alpha: 0.14 }),
], { count: 50, color: [240, 244, 255], amount: 0.5 });
const DRAGON_ARRIVAL_BASE = sky(DRAGON_PROVISIONAL_SCENES.dragon_arrival!.image!, (seed) => [
  celestialGlow(1020, 60, 240, [255, 246, 222], 0.16),
  driftingPuffs({ seed: seed + 1, count: 10, region: { x0: 760, x1: 1536, y0: 300, y1: 700 }, size: [160, 320], speed: 6, color: [248, 248, 255], alpha: 0.22 }),
], { count: 30, color: [255, 248, 226], amount: 0.35 });
const DRAGON_EPILOGUE_BASE = sky(DRAGON_PROVISIONAL_SCENES.dragon_epilogue!.image!, (seed) => [
  celestialGlow(1135, 222, 280, SUN, 0.3),
  driftingPuffs({ seed: seed + 1, count: 10, region: { x0: 250, x1: 1500, y0: 380, y1: 600 }, size: [160, 320], speed: 5, color: [255, 226, 214], alpha: 0.2 }),
]);
const SCORPION_EPILOGUE_BASE = sky(SCORPION_PROVISIONAL_SCENES.scorpion_epilogue!.image!, (seed) => [
  celestialGlow(1127, 160, 260, [255, 196, 120], 0.3),
  driftingPuffs({ seed: seed + 1, count: 9, region: { x0: 0, x1: 1536, y0: 300, y1: 560 }, size: [180, 340], speed: 8, color: [244, 206, 140], alpha: 0.12 }),
], { count: 60, color: [236, 200, 140], amount: 0.45 });
/** The desert's sand: a calm breeze, or a wind that rises over the shot and wipes the ledger. */
const scorpionArrival = (rising: boolean) => staged(sky(SCORPION_PROVISIONAL_SCENES.scorpion_arrival!.image!, (seed) => {
  const sand = driftingPuffs({ seed: seed + 1, count: 12, region: { x0: 0, x1: 1536, y0: 280, y1: 620 }, size: [180, 340], speed: 9, color: [244, 214, 150], alpha: 0.12 });
  return [
    celestialGlow(1130, 45, 300, [255, 240, 200], 0.26),
    (frame) => sand(frame, rising ? 1 + 2.6 * clamp01(frame.seconds / 3.8) : 1),
  ];
}, { count: 70, color: [236, 200, 140], amount: 0.5 }), (y) => Math.max(0.45, 0.45 + (y - 300) * 0.0016), DAYLIGHT);
const SCORPION_CALM = scorpionArrival(false), SCORPION_WIND = scorpionArrival(true);

/**
 * Each banner's cloth in the painting's pixels, left to right, measured on the painting itself: between its two poles, the
 * two ends of its crossbar (which is in perspective), the depth of the hem's highest notch and of its lowest tail.
 */
const FINALE_CLOTH: readonly Cloth[] = [
  { x: 237, width: 53, topLeft: 127, topRight: 134, notch: 96, tail: 117 },
  { x: 364, width: 53, topLeft: 158, topRight: 164, notch: 94, tail: 108 },
  { x: 496, width: 58, topLeft: 177, topRight: 181, notch: 92, tail: 108 },
  { x: 649, width: 56, topLeft: 188, topRight: 188.5, notch: 89, tail: 106 },
  { x: 812, width: 58, topLeft: 187.5, topRight: 188, notch: 90, tail: 106 },
  { x: 952, width: 58, topLeft: 181.5, topRight: 177.5, notch: 92, tail: 108 },
  { x: 1092, width: 60, topLeft: 165.5, topRight: 161, notch: 94, tail: 108 },
  { x: 1244, width: 55, topLeft: 131, topRight: 127, notch: 104, tail: 121 },
];
/** The arena's banners, left to right: the clans of the Tournament (the painting's own order). */
const FINALE_BANNER_CLANS = ['lion', 'bear', 'dragon', 'scorpion', 'raven', 'wolf', 'phoenix', 'serpent'] as const;
const FINALE_ARENA = FINALE_PROVISIONAL_SCENES.finale_arrival!.image!;
const FINALE_ARRIVAL_BASE = sky(FINALE_ARENA, (seed) => [
  driftingPuffs({ seed: seed + 1, count: 9, region: { x0: 220, x1: 1320, y0: 20, y1: 200 }, size: [140, 280], speed: 6, color: [236, 238, 248], alpha: 0.16 }),
], { count: 40, color: [236, 214, 170], amount: 0.4 });

/** The courtyard before the Bear's gate, the stair and the ledge of the Dragon's path, the ridge at sunset, the dunes' road, the arena's sand: where each company stands. */
const slope = (floor: number, rate: number): DepthScale => (y) => Math.max(0.45, floor + (y - 300) * rate);
const BEAR_PATH_SCENE = staged(MOUNTAIN_SCENE, slope(0.45, 0.0016), MOUNTAIN_SCENE.light);
const BEAR_EPILOGUE_SCENE = staged(BEAR_EPILOGUE_BASE, slope(0.6, 0.0017), SUNSET);
const DRAGON_ARRIVAL_SCENE = staged(DRAGON_ARRIVAL_BASE, slope(0.45, 0.0016), DAYLIGHT);
const DRAGON_EPILOGUE_SCENE = staged(DRAGON_EPILOGUE_BASE, slope(0.5, 0.0017), SUNSET);
const SCORPION_EPILOGUE_SCENE = staged(SCORPION_EPILOGUE_BASE, slope(0.5, 0.0017), SUNSET);
const FINALE_ARRIVAL_SCENE = staged(FINALE_ARRIVAL_BASE, (y) => Math.max(0.5, 0.55 + (y - 680) * 0.0032), DAYLIGHT);

/**
 * The banners, read as a memory of the road: a clan that stands with the company has its banner lit, one that stands
 * against it has its banner darkened, a neutral or unmet one is left as painted. Each takes its turn when `staggered`,
 * otherwise all stand as they will remain. The cloth itself is redrawn by `clothBanners`, so the light and the shade move
 * with the banner as it flutters. Presentation only: the relations are the ones RunSystem recorded.
 */
function bannerMemory(relations: Readonly<Partial<Record<string, EntryStance>>>, staggered: boolean, base: ShotPainter): ShotPainter {
  const shownAt = (index: number, seconds: number) => (staggered ? clamp01((seconds - (1.2 + index * 1.45)) / 1.3) : 1);
  const cloth = clothBanners(FINALE_ARENA, FINALE_CLOTH, 9101, POST_DEMO_FRAME, (index, seconds) => {
    const stance = relations[FINALE_BANNER_CLANS[index]!] ?? 'neutral';
    const amount = shownAt(index, seconds);
    return stance === 'neutral' || amount <= 0 ? null : { stance, amount };
  });
  return (frame) => {
    base(frame);
    cloth(frame);
    const { ctx, camera, seconds } = frame;
    // A soft halo round each banner that stands with the company.
    ctx.globalCompositeOperation = 'lighter';
    FINALE_CLOTH.forEach((banner, index) => {
      if ((relations[FINALE_BANNER_CLANS[index]!] ?? 'neutral') !== 'ally') return;
      const amount = shownAt(index, seconds);
      if (amount <= 0) return;
      const x = camera.x + (banner.x + banner.width / 2) * camera.scale, y = camera.y + (banner.topLeft + banner.notch * 0.5 + (banner.topRight - banner.topLeft) / 2) * camera.scale;
      glow(ctx, x, y, Math.max(banner.width, banner.notch) * 1.25 * camera.scale, [255, 214, 140], 0.2 * amount * (0.9 + 0.1 * Math.sin(seconds * 1.6 + index)));
    });
    ctx.globalCompositeOperation = 'source-over';
  };
}

const k = (x: number, y: number, zoom: number): CameraKey => ({ x, y, zoom });
const shotOf = (id: string, image: string, seconds: number, from: CameraKey, to: CameraKey, vanishing: { x: number; y: number }, extra: Partial<LivingShot>): LivingShot =>
  ({ id, image, seconds, from, to, vanishing, frame: POST_DEMO_FRAME, ...extra });
const idOf = (variant: EntryVariant) => `chapter_${variant.plateau}_entry_${variant.outcome}${variant.pact ? '_pact' : ''}_${variant.reminder ?? 'none'}`;

/**
 * The Dragon's entry, about 20 seconds: one ascent from the Bear's door to the clouds, the words ringing back like an
 * echo (the Dragon keeps the Echo Crystal). Four lines: the Seal, the Bear's relation, the road and the title.
 */
const BEAR_COMPANY = ['marian', 'sage_seraphine', 'maelor'] as const;
const DRAGON_COMPANY = ['elara', 'sage_seraphine', 'maelor'] as const;
const SCORPION_COMPANY = ['kestrel', 'sage_seraphine', 'maelor'] as const;
const FINALE_COMPANY = ['alistair', 'sage_seraphine', 'kestrel', 'marian'] as const;
/** The four come through the gate from the viewer, abreast, and stop on the sand; the later shots find them where they stopped. */
const ARENA_ENTRY: readonly Walker[] = [
  { id: 'alistair', at: 0.3, from: [770, 1120], to: [770, 800], facing: 'RIGHT', speed: 90 },
  { id: 'sage_seraphine', at: 0.9, from: [900, 1130], to: [905, 822], facing: 'LEFT', speed: 90 },
  { id: 'kestrel', at: 1.3, from: [640, 1135], to: [645, 826], facing: 'RIGHT', speed: 90 },
  { id: 'marian', at: 1.8, from: [1040, 1140], to: [1030, 832], facing: 'LEFT', speed: 90 },
];
const ARENA_STANDING: readonly Walker[] = ARENA_ENTRY.map((walker) => standing(walker.id, 0.05, walker.to[0], walker.to[1], walker.facing));

function dragonEntrySequence(variant: EntryVariant): LivingScript {
  const words = entryLines(variant);
  const bear = BEAR_PROVISIONAL_SCENES.bear_epilogue!.image!, dragon = DRAGON_PROVISIONAL_SCENES.dragon_arrival!.image!;
  return {
    id: idOf(variant), label: 'Entrée dans les Pics Célestes', sheets: ['elara'], portraits: ['sage_seraphine', 'maelor'],
    shots: [
      shotOf('entry_closing', bear, 7, k(560, 720, 1.45), k(1000, 640, 1.2), { x: 700, y: 700 }, { lineStyle: 'echo', lines: [{ at: 0.4, text: words.closing[0]! }, { at: 3.6, text: words.changes[0]! }] }),
      shotOf('entry_road', dragon, 7, k(650, 880, 1.35), k(560, 420, 1.1), { x: 640, y: 480 }, { lineStyle: 'echo', cut: 'dissolve', lines: [{ at: 0.4, text: words.road[0]! }] }),
      shotOf('entry_title', dragon, 6, k(1000, 620, 1.25), k(1050, 470, 1), { x: 640, y: 480 }, { lineStyle: 'echo', cut: 'dissolve', lines: [{ at: 0.6, text: words.title[0]! }] }),
    ],
    // The company leaves the Bear's gate, climbs the stair of the heights and stops at the edge of the sea of clouds.
    painter: (shotId, sheets) => shotId === 'entry_closing'
      ? momentPainter(BEAR_EPILOGUE_SCENE, sheets, company(DRAGON_COMPANY, [430, 730], [1010, 780], 'RIGHT', [-90, 8], 85), [], 9201)
      : shotId === 'entry_road'
        ? momentPainter(DRAGON_ARRIVAL_SCENE, sheets, company(DRAGON_COMPANY, [900, 960], [480, 610], 'LEFT', [70, 38], 70), [], 9202)
        : momentPainter(DRAGON_ARRIVAL_SCENE, sheets, halted(DRAGON_COMPANY, [1090, 735], 'RIGHT', [-85, 10]), [], 9203),
  };
}

/**
 * The Scorpion's entry, about 27 seconds: the Dragon is written into a ledger in ink, entry by entry, then the sand wind
 * wipes it and the road and the Scorpion's threshold are written in its place, before the title.
 */
function scorpionEntrySequence(variant: EntryVariant): LivingScript {
  const words = entryLines(variant);
  const record = [...words.closing, ...words.changes];
  const writtenAt = [0.8, 3.6, 6.4, 9.2];
  const wiped = [1.2, 2.1, 3.0, 3.9];
  const archive = record.map((text, index) => ({ at: writtenAt[index]!, text }));
  const carried = record.map((text, index) => ({ at: 0, text, written: true, until: wiped[index]! }));
  const dragon = DRAGON_PROVISIONAL_SCENES.dragon_epilogue!.image!, scorpion = SCORPION_PROVISIONAL_SCENES.scorpion_arrival!.image!;
  return {
    id: idOf(variant), label: 'Entrée dans les Déserts Arides', sheets: ['kestrel'], portraits: ['sage_seraphine', 'maelor'],
    shots: [
      shotOf('entry_archive', dragon, 13, k(940, 480, 1), k(800, 540, 1.15), { x: 760, y: 640 }, { lineStyle: 'ink', lines: archive }),
      shotOf('entry_wind', scorpion, 10, k(850, 700, 1.3), k(880, 520, 1.1), { x: 850, y: 470 }, { lineStyle: 'ink', cut: 'dissolve', lines: [...carried, { at: 4.8, text: words.road[0]! }, { at: 7.4, text: words.threshold[0]! }] }),
      shotOf('entry_title', scorpion, 4, k(768, 520, 1.08), k(768, 500, 1), { x: 850, y: 470 }, { cut: 'dissolve', lines: [{ at: 0.5, text: words.title[0]! }] }),
    ],
    // The company stands before the sunset the Dragon leaves it, then walks into the desert as the wind rises.
    painter: (shotId, sheets) => shotId === 'entry_archive'
      ? momentPainter(DRAGON_EPILOGUE_SCENE, sheets, halted(SCORPION_COMPANY, [820, 730], 'RIGHT', [90, 12]), [], 9211)
      : shotId === 'entry_wind'
        ? momentPainter(SCORPION_WIND, sheets, company(SCORPION_COMPANY, [600, 1000], [900, 560], 'RIGHT', [-70, 45], 50), [], 9212)
        : momentPainter(SCORPION_CALM, sheets, halted(SCORPION_COMPANY, [900, 560], 'RIGHT', [-70, 45]), [], 9213),
  };
}

/**
 * The final act's entry, about 33 seconds: the Scorpion closes, then the company walks into the arena and the eight
 * banners show, one by one, how each clan stands with it. The only words are the Seal, the outcome, the road, the
 * threshold and the title: the relations are read on the banners, not said.
 */
function finaleEntrySequence(variant: EntryVariant): LivingScript {
  const words = entryLines(variant);
  const relations = variant.relations ?? {};
  const scorpion = SCORPION_PROVISIONAL_SCENES.scorpion_epilogue!.image!, arena = FINALE_PROVISIONAL_SCENES.finale_arrival!.image!;
  return {
    id: idOf(variant), label: 'Entrée dans l’acte final', sheets: ['alistair', 'kestrel', 'marian'], portraits: ['sage_seraphine'],
    shots: [
      shotOf('entry_closing', scorpion, 6.5, k(760, 650, 1.4), k(960, 640, 1.2), { x: 760, y: 640 }, { lines: [{ at: 0.4, text: words.closing[0]! }, { at: 3.2, text: words.closing[1]! }] }),
      shotOf('entry_road', arena, 5.5, k(768, 900, 1.5), k(768, 640, 1.05), { x: 768, y: 620 }, { cut: 'dissolve', lines: [{ at: 0.4, text: words.road[0]! }] }),
      // The banners remember, one by one; then the camera comes down from the last of them to the company on the sand.
      // A dip, not a dissolve: the banners' light is painted over the plate, and the camera jumps from the sand to the wall.
      shotOf('entry_banners', arena, 13, k(300, 200, 1.9), k(1236, 200, 1.9), { x: 768, y: 620 }, { held: k(768, 300, 1.1), lines: [{ at: 0.4, text: words.threshold[0]! }] }),
      shotOf('entry_company', arena, 4.5, k(1236, 200, 1.9), k(768, 505, 1.04), { x: 768, y: 620 }, { cut: 'dissolve', lines: [] }),
      shotOf('entry_title', arena, 4, k(768, 505, 1.04), k(768, 490, 1), { x: 768, y: 620 }, { cut: 'dissolve', lines: [{ at: 0.5, text: words.title[0]! }] }),
    ],
    painter: (shotId, sheets) => {
      if (shotId === 'entry_closing') return momentPainter(SCORPION_EPILOGUE_SCENE, sheets, company(FINALE_COMPANY, [300, 820], [900, 790], 'RIGHT', [-85, 12], 95), [], 9221);
      if (shotId === 'entry_road') return momentPainter(FINALE_ARRIVAL_SCENE, sheets, ARENA_ENTRY, [], 9222);
      return bannerMemory(relations, shotId === 'entry_banners', momentPainter(FINALE_ARRIVAL_SCENE, sheets, ARENA_STANDING, [], 9223));
    },
  };
}

/** The entry of the Dragon, the Scorpion or the final act, each in its own manner. */
export function postDemoEntrySequence(variant: EntryVariant): LivingScript {
  return variant.plateau === 'dragon' ? dragonEntrySequence(variant) : variant.plateau === 'scorpion' ? scorpionEntrySequence(variant) : finaleEntrySequence(variant);
}
