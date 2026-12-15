import { BEAR_PROVISIONAL_SCENES } from '../../campaign/plateaux/bear/bearPresentation';
import { DRAGON_PROVISIONAL_SCENES } from '../../campaign/plateaux/dragon/dragonPresentation';
import { FINALE_PROVISIONAL_SCENES } from '../../campaign/plateaux/finale/finalePresentation';
import { SCORPION_PROVISIONAL_SCENES } from '../../campaign/plateaux/scorpion/scorpionPresentation';
import { glow, GRAIN, seeded, smooth, type Light, type Rgb } from '../opening/openingLayer';
import { CANDLE, FIRE, type PaintFrame } from '../opening/openingPainters';
import { celestialGlow, driftingPuffs, type Banner } from './livingAtmosphere';
import type { LivingScript } from './LivingTableauPlayer';
import { momentScript, standing, still, type MomentScene, type Weather } from './postDemoScenes';
import type { Extra, FigureLight, Walker } from './livingFigures';

/**
 * The stakes moments (set 1.26.0, "Stakes moments", OD-2026-12-15-A): silent living tableaux before the aftermath of a
 * combat fork, on that dialogue's own painting. Each shows only the facts of the operator's table (see
 * `STAKES_MOMENTS`), never what the dialogue says first. No caption. The Bear's seizure was the pilot; the operator ordered
 * the other eight built after it ("Enchaîne les huit", 2026-12-15), and every one is judged in motion with it.
 */

const walk = (id: string, at: number, from: readonly [number, number], to: readonly [number, number], speed = 50, facing: Walker['facing'] = 'RIGHT'): Walker =>
  ({ id, at, from, to, facing, speed });

/** Twinkles in the dark ore: a few of the painting's own glints, catching the light and going out again, in image pixels. */
function oreGlints(options: { seed: number; count: number; region: { x0: number; x1: number; y0: number; y1: number }; color: string }): Weather {
  const random = seeded(options.seed);
  const { x0, x1, y0, y1 } = options.region;
  const points = Array.from({ length: options.count }, () => ({
    x: Math.round((x0 + random() * (x1 - x0)) / GRAIN) * GRAIN, y: Math.round((y0 + random() * (y1 - y0)) / GRAIN) * GRAIN,
    period: 1.8 + random() * 3.2, phase: random() * 7, size: GRAIN * (random() < 0.25 ? 2 : 1),
  }));
  return ({ ctx, camera, seconds }: PaintFrame) => {
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = options.color;
    for (const p of points) {
      // A glint lives for a fifth of its period and is dark the rest of the time.
      const cycle = ((seconds + p.phase) / p.period) % 1;
      const lit = cycle < 0.2 ? Math.sin((cycle / 0.2) * Math.PI) : 0;
      if (lit <= 0.05) continue;
      ctx.globalAlpha = 0.85 * lit;
      ctx.fillRect(camera.x + p.x * camera.scale, camera.y + p.y * camera.scale, p.size * camera.scale, p.size * camera.scale);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  };
}

// ——— The Bear: « Le filon pris », before `bear_mines_seizure_aftermath`. ———

const MINES = BEAR_PROVISIONAL_SCENES.bear_mines_seizure_aftermath!.image!;

/** The gallery recedes to the dark vein; a figure at the foot of the carts stands a little under a man's full height. */
const MINES_DEPTH = (y: number): number => Math.max(0.3, 0.7 + (y - 500) * 0.0036);

const MINES_SCENE: MomentScene = {
  image: MINES,
  depth: MINES_DEPTH,
  presence: 1.2,
  // Torchlight from the sides and above; the ore's cold edge on the side of every figure that faces it.
  light: {
    top: [212, 182, 158], middle: [166, 142, 134], bottom: [76, 68, 82], rim: [150, 178, 255], rimAlpha: 0.42, rimOffset: [1, -1],
    shadowFrom: { x: 1325, y: 320 }, shadowReach: 0.3, shadowAlpha: 0.26,
  },
  lights: [
    { x: 60, y: 270, radius: 100, color: FIRE, power: 0.24, seed: 31 }, { x: 33, y: 540, radius: 90, color: FIRE, power: 0.22, seed: 32 },
    { x: 312, y: 300, radius: 80, color: FIRE, power: 0.2, seed: 33 }, { x: 1325, y: 310, radius: 80, color: FIRE, power: 0.2, seed: 34 },
    { x: 1503, y: 580, radius: 90, color: FIRE, power: 0.22, seed: 35 }, { x: 588, y: 205, radius: 50, color: FIRE, power: 0.14, seed: 36 },
    { x: 829, y: 225, radius: 50, color: FIRE, power: 0.14, seed: 37 }, { x: 1162, y: 245, radius: 44, color: FIRE, power: 0.13, seed: 38 },
    { x: 676, y: 205, radius: 48, color: CANDLE, power: 0.16, seed: 39 }, { x: 1200, y: 180, radius: 48, color: CANDLE, power: 0.15, seed: 40 },
  ],
  fires: [
    { x: 60, y: 288, width: 40, height: 52, base: 0.6 }, { x: 33, y: 568, width: 40, height: 56, base: 0.6 },
    { x: 312, y: 328, width: 24, height: 50, base: 0.6 }, { x: 1325, y: 333, width: 24, height: 46, base: 0.6 },
    { x: 1503, y: 606, width: 44, height: 74, base: 0.6 },
  ],
  // The small wall torches along the gallery keep their painted flame: an overlay that small covers the torch's head.
  // The chain of the hanging crate on the right and the two hanging lanterns stir in the draught.
  sway: [
    { x: 1255, y: 0, width: 50, height: 215, amplitude: 2 }, { x: 655, y: 20, width: 50, height: 200, amplitude: 2 },
    { x: 1176, y: 10, width: 50, height: 180, amplitude: 2 },
  ],
  weather: (seed) => [
    // The vein breathes a cold light into the gallery's dust; the glints in it come and go.
    celestialGlow(1010, 268, 150, [140, 172, 255], 0.14),
    oreGlints({ seed: seed + 3, count: 46, region: { x0: 930, x1: 1090, y0: 195, y1: 330 }, color: 'rgb(214,228,255)' }),
    driftingPuffs({ seed: seed + 1, count: 10, region: { x0: 520, x1: 1330, y0: 300, y1: 560 }, size: [120, 240], speed: 4, color: [214, 176, 126], alpha: 0.09, rise: 5 }),
  ],
  motes: { count: 90, color: [255, 228, 196], amount: 0.7 },
};

export const BEAR_MINES_SEIZURE = momentScript({
  id: 'bear_mines_seizure_moment',
  label: 'Le filon pris',
  scene: MINES_SCENE,
  shots: [
    // The dark vein at the end of the gallery, its glints catching the light; the camera draws back into the gallery.
    { id: 'mines_vein', seconds: 5.5, from: { x: 1010, y: 300, zoom: 1.9 }, to: { x: 900, y: 420, zoom: 1.35 }, held: { x: 1000, y: 340, zoom: 1.55 }, vanishing: { x: 1010, y: 330 } },
    // The company comes in along the rails and stops at the foot of the carts, facing the vein; the camera pushes in on it.
    { id: 'mines_company', seconds: 12, from: { x: 880, y: 500, zoom: 1.12 }, to: { x: 950, y: 455, zoom: 1.25 }, vanishing: { x: 1010, y: 330 }, cast: true },
  ],
  // Maelor, who speaks first, leads; Marian a few steps behind. No banner is planted, nobody speaks: the dialogue says it.
  actors: [walk('maelor', 0.05, [560, 770], [900, 660]), walk('marian', 0.3, [470, 800], [790, 700])],
  sheets: ['marian'],
  portraits: ['maelor'],
  seed: 9101,
});

// ——— The Bear: « Les galeries reprises », before `bear_mines_defense_aftermath`. ———

const GALLERIES = BEAR_PROVISIONAL_SCENES.bear_mines_defense_aftermath!.image!;

const GALLERIES_SCENE: MomentScene = {
  image: GALLERIES,
  depth: MINES_DEPTH,
  presence: 1.2,
  light: MINES_SCENE.light,
  lights: [
    { x: 87, y: 205, radius: 100, color: FIRE, power: 0.24, seed: 51 }, { x: 320, y: 270, radius: 86, color: FIRE, power: 0.2, seed: 52 },
    { x: 1112, y: 284, radius: 86, color: FIRE, power: 0.2, seed: 53 }, { x: 1476, y: 214, radius: 96, color: FIRE, power: 0.22, seed: 54 },
    { x: 870, y: 330, radius: 56, color: FIRE, power: 0.14, seed: 55 }, { x: 371, y: 158, radius: 50, color: FIRE, power: 0.14, seed: 56 },
    { x: 776, y: 150, radius: 50, color: FIRE, power: 0.14, seed: 57 }, { x: 47, y: 600, radius: 66, color: CANDLE, power: 0.18, seed: 58 },
    { x: 176, y: 770, radius: 70, color: CANDLE, power: 0.2, seed: 59 }, { x: 1288, y: 229, radius: 44, color: CANDLE, power: 0.14, seed: 60 },
  ],
  fires: [
    { x: 87, y: 227, width: 26, height: 50, base: 0.6 }, { x: 320, y: 285, width: 24, height: 38, base: 0.6 },
    { x: 1112, y: 302, width: 24, height: 40, base: 0.6 }, { x: 1476, y: 232, width: 28, height: 46, base: 0.6 },
  ],
  // The hanging cage and its chain stir in the draught of the winch.
  sway: [{ x: 470, y: 60, width: 85, height: 330, amplitude: 2 }],
  weather: (seed) => [
    driftingPuffs({ seed: seed + 1, count: 12, region: { x0: 380, x1: 1260, y0: 330, y1: 640 }, size: [120, 240], speed: 4, color: [214, 176, 126], alpha: 0.09, rise: 5 }),
  ],
  motes: { count: 80, color: [255, 228, 196], amount: 0.65 },
};

/** The galleries are dim at the first shot and the lamps catch, one tone lifting over the stone. */
const GALLERIES_RELIGHT: MomentScene = {
  ...GALLERIES_SCENE,
  turn: { color: [8, 6, 14], alpha: (seconds) => 0.4 * (1 - smooth(seconds / 5)) },
};

export const BEAR_MINES_DEFENSE = momentScript({
  id: 'bear_mines_defense_moment',
  label: 'Les galeries reprises',
  scene: GALLERIES_SCENE,
  shots: [
    // The winch and its hanging cage over the carts; the lamps catch one after another and the stone warms; the camera comes down along the rails.
    { id: 'galleries_winch', seconds: 6, from: { x: 520, y: 210, zoom: 1.7 }, to: { x: 760, y: 470, zoom: 1.25 }, held: { x: 640, y: 340, zoom: 1.45 }, vanishing: { x: 790, y: 470 }, scene: GALLERIES_RELIGHT },
    // The company stands in the middle of the galleries it has won back; the camera draws in slowly.
    { id: 'galleries_company', seconds: 11, from: { x: 780, y: 520, zoom: 1.1 }, to: { x: 790, y: 560, zoom: 1.28 }, vanishing: { x: 790, y: 470 }, cast: true },
  ],
  // The miners, who cry out first, are not shown: the company alone stands in the middle, as the table says.
  actors: [standing('marian', 0.05, 700, 690, 'RIGHT'), standing('sage_seraphine', 0.3, 860, 700, 'LEFT')],
  sheets: ['marian'],
  portraits: ['sage_seraphine'],
  seed: 9201,
});

// ——— The Dragon: the Wolf's lair, « Le Cristal repris » and « Le Cristal à portée ». ———

const LAIR_LIGHT: FigureLight = {
  top: [206, 202, 216], middle: [168, 160, 172], bottom: [74, 68, 88], rim: [156, 196, 255], rimAlpha: 0.42, rimOffset: [0, -1],
  shadowFrom: { x: 640, y: 270 }, shadowReach: 0.3, shadowAlpha: 0.24,
};

const LAIR_ASSAULT = DRAGON_PROVISIONAL_SCENES.dragon_lair_assault_aftermath!.image!;
const lairAssaultDepth = (y: number): number => Math.max(0.3, 0.58 + (y - 560) * 0.0022);

const LAIR_ASSAULT_SCENE: MomentScene = {
  image: LAIR_ASSAULT,
  depth: lairAssaultDepth,
  presence: 1.3,
  light: LAIR_LIGHT,
  lights: [
    { x: 261, y: 560, radius: 90, color: FIRE, power: 0.26, seed: 61 }, { x: 1235, y: 590, radius: 90, color: FIRE, power: 0.26, seed: 62 },
    { x: 1159, y: 250, radius: 50, color: FIRE, power: 0.14, seed: 63 }, { x: 1329, y: 262, radius: 50, color: FIRE, power: 0.14, seed: 64 },
    { x: 590, y: 372, radius: 46, color: CANDLE, power: 0.14, seed: 65 }, { x: 830, y: 390, radius: 46, color: CANDLE, power: 0.14, seed: 66 },
  ],
  // The banners of the Wolf hang from their poles and stir; the incense on either side of the Crystal smokes.
  sway: [
    { x: 150, y: 25, width: 170, height: 350, amplitude: 2 }, { x: 1224, y: 80, width: 75, height: 310, amplitude: 2 },
    { x: 1424, y: 70, width: 100, height: 290, amplitude: 2 },
  ],
  weather: (seed) => [
    // The Crystal's cold light breathes over the ice above it and the dais below.
    celestialGlow(641, 285, 210, [150, 196, 255], 0.3),
    driftingPuffs({ seed: seed + 1, count: 6, region: { x0: 400, x1: 450, y0: 190, y1: 330 }, size: [40, 90], speed: 6, color: [226, 232, 244], alpha: 0.14, rise: 14 }),
    driftingPuffs({ seed: seed + 2, count: 6, region: { x0: 740, x1: 790, y0: 190, y1: 330 }, size: [40, 90], speed: 6, color: [226, 232, 244], alpha: 0.14, rise: 14 }),
    driftingPuffs({ seed: seed + 3, count: 10, region: { x0: 200, x1: 1300, y0: 400, y1: 700 }, size: [120, 240], speed: 5, color: [214, 206, 200], alpha: 0.07, rise: 4 }),
  ],
  motes: { count: 70, color: [200, 224, 255], amount: 0.55 },
  embers: 24,
};

export const DRAGON_LAIR_ASSAULT = momentScript({
  id: 'dragon_lair_assault_moment',
  label: 'Le Cristal repris',
  scene: LAIR_ASSAULT_SCENE,
  shots: [
    // The Crystal at the end of the lair, its light on the ice; the camera comes slowly down the steps.
    { id: 'lair_crystal', seconds: 5.5, from: { x: 645, y: 280, zoom: 2.0 }, to: { x: 660, y: 430, zoom: 1.4 }, held: { x: 650, y: 350, zoom: 1.6 }, vanishing: { x: 641, y: 420 } },
    // The company stands before the steps in the Crystal's light; nobody has spoken yet, no one is seen fleeing.
    { id: 'lair_company', seconds: 12, from: { x: 660, y: 540, zoom: 1.12 }, to: { x: 650, y: 580, zoom: 1.28 }, vanishing: { x: 641, y: 420 }, cast: true },
  ],
  actors: [standing('elara', 0.05, 530, 800, 'RIGHT'), standing('kestrel', 0.3, 650, 815, 'RIGHT'), standing('sage_seraphine', 0.55, 780, 805, 'LEFT')],
  sheets: ['elara', 'kestrel'],
  portraits: ['sage_seraphine'],
  seed: 9301,
});

const LAIR_SEIZURE = DRAGON_PROVISIONAL_SCENES.dragon_lair_seizure_aftermath!.image!;
const lairSeizureDepth = (y: number): number => Math.max(0.3, 0.6 + (y - 560) * 0.0028);

const LAIR_SEIZURE_SCENE: MomentScene = {
  image: LAIR_SEIZURE,
  depth: lairSeizureDepth,
  presence: 1.75,
  light: { ...LAIR_LIGHT, shadowFrom: { x: 565, y: 235 } },
  lights: [
    { x: 282, y: 505, radius: 90, color: FIRE, power: 0.26, seed: 71 }, { x: 906, y: 482, radius: 80, color: FIRE, power: 0.24, seed: 72 },
    { x: 1288, y: 594, radius: 90, color: FIRE, power: 0.26, seed: 73 }, { x: 1159, y: 256, radius: 44, color: FIRE, power: 0.13, seed: 74 },
    { x: 1329, y: 262, radius: 44, color: FIRE, power: 0.13, seed: 75 }, { x: 660, y: 350, radius: 50, color: CANDLE, power: 0.16, seed: 76 },
    { x: 500, y: 320, radius: 50, color: CANDLE, power: 0.14, seed: 77 },
  ],
  sway: [
    { x: 190, y: 40, width: 120, height: 300, amplitude: 2 }, { x: 840, y: 100, width: 120, height: 300, amplitude: 2 },
    { x: 1380, y: 60, width: 100, height: 260, amplitude: 2 },
  ],
  weather: (seed) => [
    celestialGlow(565, 235, 200, [150, 196, 255], 0.32),
    driftingPuffs({ seed: seed + 1, count: 6, region: { x0: 380, x1: 440, y0: 200, y1: 330 }, size: [40, 90], speed: 6, color: [226, 232, 244], alpha: 0.14, rise: 14 }),
    driftingPuffs({ seed: seed + 2, count: 6, region: { x0: 690, x1: 740, y0: 190, y1: 330 }, size: [40, 90], speed: 6, color: [226, 232, 244], alpha: 0.14, rise: 14 }),
    driftingPuffs({ seed: seed + 3, count: 10, region: { x0: 200, x1: 1300, y0: 420, y1: 720 }, size: [120, 240], speed: 5, color: [214, 206, 200], alpha: 0.07, rise: 4 }),
  ],
  motes: { count: 70, color: [200, 224, 255], amount: 0.55 },
  embers: 24,
};

export const DRAGON_LAIR_SEIZURE = momentScript({
  id: 'dragon_lair_seizure_moment',
  label: 'Le Cristal à portée',
  scene: LAIR_SEIZURE_SCENE,
  shots: [
    // The Crystal on its dais among the candles, its light on the ice; the camera comes down to the steps.
    { id: 'lair_dais', seconds: 5.5, from: { x: 570, y: 250, zoom: 2.0 }, to: { x: 600, y: 410, zoom: 1.4 }, held: { x: 580, y: 330, zoom: 1.6 }, vanishing: { x: 565, y: 400 } },
    // The company comes up to the foot of the steps, within reach of the Crystal, and stops; the camera pushes in.
    { id: 'lair_reach', seconds: 12, from: { x: 600, y: 510, zoom: 1.12 }, to: { x: 590, y: 560, zoom: 1.3 }, vanishing: { x: 565, y: 400 }, cast: true },
  ],
  actors: [walk('maelor', 0.05, [440, 940], [420, 690], 52), walk('marian', 0.3, [700, 980], [740, 700], 52, 'LEFT'), walk('elara', 0.6, [560, 1010], [575, 745], 52)],
  sheets: ['marian', 'elara'],
  portraits: ['maelor'],
  seed: 9401,
});

// ——— The Scorpion: the temple's nave, « Le codex repris » and « Le codex à portée ». ———

const TEMPLE_LIGHT: FigureLight = {
  top: [255, 228, 180], middle: [228, 188, 142], bottom: [112, 86, 72], rim: [255, 212, 132], rimAlpha: 0.5, rimOffset: [0, -1],
  shadowFrom: { x: 767, y: 330 }, shadowReach: 0.3, shadowAlpha: 0.26,
};

const TEMPLE_ASSAULT = SCORPION_PROVISIONAL_SCENES.scorpion_temple_assault_aftermath!.image!;
const templeAssaultDepth = (y: number): number => Math.max(0.4, 0.95 + (y - 600) * 0.0035);

const TEMPLE_ASSAULT_SCENE: MomentScene = {
  image: TEMPLE_ASSAULT,
  depth: templeAssaultDepth,
  presence: 1.1,
  light: TEMPLE_LIGHT,
  lights: [
    { x: 767, y: 330, radius: 220, color: FIRE, power: 0.3, seed: 81 },
    { x: 598, y: 345, radius: 70, color: FIRE, power: 0.2, seed: 82 }, { x: 935, y: 345, radius: 70, color: FIRE, power: 0.2, seed: 83 },
    { x: 629, y: 240, radius: 60, color: FIRE, power: 0.16, seed: 84 }, { x: 906, y: 244, radius: 60, color: FIRE, power: 0.16, seed: 85 },
    { x: 268, y: 241, radius: 66, color: FIRE, power: 0.16, seed: 86 }, { x: 1268, y: 241, radius: 66, color: FIRE, power: 0.16, seed: 87 },
    { x: 576, y: 140, radius: 56, color: FIRE, power: 0.14, seed: 88 }, { x: 959, y: 142, radius: 56, color: FIRE, power: 0.14, seed: 89 },
  ],
  // The great flame of the brazier keeps its painted body: a drawn flame laid over one that large turns to noise. Its light flickers over the nave.
  // The hanging lamps swing a little.
  sway: [
    { x: 78, y: 0, width: 70, height: 140, amplitude: 1 }, { x: 240, y: 0, width: 70, height: 160, amplitude: 1 },
    { x: 940, y: 0, width: 70, height: 110, amplitude: 1 }, { x: 1230, y: 0, width: 70, height: 170, amplitude: 1 },
  ],
  weather: (seed) => [
    celestialGlow(767, 300, 250, [255, 190, 100], 0.22),
    driftingPuffs({ seed: seed + 1, count: 8, region: { x0: 500, x1: 1040, y0: 180, y1: 420 }, size: [80, 180], speed: 5, color: [255, 214, 150], alpha: 0.06, rise: 10 }),
  ],
  motes: { count: 70, color: [255, 226, 170], amount: 0.55 },
  embers: 36,
};

export const SCORPION_TEMPLE_ASSAULT = momentScript({
  id: 'scorpion_temple_assault_moment',
  label: 'Le codex repris',
  scene: TEMPLE_ASSAULT_SCENE,
  shots: [
    // The great flame of the brazier over the stone lectern, its sparks rising; the camera comes down the nave.
    { id: 'temple_brazier', seconds: 5.5, from: { x: 767, y: 330, zoom: 1.9 }, to: { x: 767, y: 470, zoom: 1.35 }, held: { x: 767, y: 380, zoom: 1.55 }, vanishing: { x: 767, y: 560 } },
    // The company stands before the lectern in the light of the braziers; the camera draws in.
    { id: 'temple_company', seconds: 12, from: { x: 770, y: 560, zoom: 1.1 }, to: { x: 770, y: 600, zoom: 1.26 }, vanishing: { x: 767, y: 560 }, cast: true },
  ],
  // Nobody holds the codex and no cell is shown: the dialogue says them.
  actors: [standing('kestrel', 0.05, 650, 770, 'RIGHT'), standing('sage_seraphine', 0.3, 890, 780, 'LEFT')],
  sheets: ['kestrel'],
  portraits: ['sage_seraphine'],
  seed: 9501,
});

const TEMPLE_SEIZURE = SCORPION_PROVISIONAL_SCENES.scorpion_temple_seizure_aftermath!.image!;
const templeSeizureDepth = (y: number): number => Math.max(0.4, 0.95 + (y - 660) * 0.0035);

const TEMPLE_SEIZURE_SCENE: MomentScene = {
  image: TEMPLE_SEIZURE,
  depth: templeSeizureDepth,
  light: { ...TEMPLE_LIGHT, shadowFrom: { x: 767, y: 390 } },
  lights: [
    { x: 767, y: 390, radius: 220, color: FIRE, power: 0.3, seed: 91 },
    { x: 590, y: 480, radius: 66, color: FIRE, power: 0.2, seed: 92 }, { x: 940, y: 480, radius: 66, color: FIRE, power: 0.2, seed: 93 },
    { x: 296, y: 500, radius: 70, color: FIRE, power: 0.18, seed: 94 }, { x: 1235, y: 500, radius: 70, color: FIRE, power: 0.18, seed: 95 },
    { x: 540, y: 330, radius: 50, color: FIRE, power: 0.14, seed: 96 }, { x: 900, y: 330, radius: 50, color: FIRE, power: 0.14, seed: 97 },
    { x: 270, y: 110, radius: 56, color: FIRE, power: 0.14, seed: 98 }, { x: 1250, y: 110, radius: 56, color: FIRE, power: 0.14, seed: 99 },
  ],
  sway: [
    { x: 20, y: 0, width: 80, height: 150, amplitude: 1 }, { x: 255, y: 0, width: 60, height: 190, amplitude: 1 },
    { x: 985, y: 0, width: 60, height: 150, amplitude: 1 }, { x: 1462, y: 0, width: 70, height: 150, amplitude: 1 },
  ],
  weather: (seed) => [
    celestialGlow(767, 360, 250, [255, 190, 100], 0.22),
    driftingPuffs({ seed: seed + 1, count: 8, region: { x0: 500, x1: 1040, y0: 240, y1: 480 }, size: [80, 180], speed: 5, color: [255, 214, 150], alpha: 0.06, rise: 10 }),
  ],
  motes: { count: 70, color: [255, 226, 170], amount: 0.55 },
  embers: 36,
};

export const SCORPION_TEMPLE_SEIZURE = momentScript({
  id: 'scorpion_temple_seizure_moment',
  label: 'Le codex à portée',
  scene: TEMPLE_SEIZURE_SCENE,
  shots: [
    { id: 'temple_flame', seconds: 5.5, from: { x: 767, y: 390, zoom: 1.9 }, to: { x: 767, y: 530, zoom: 1.35 }, held: { x: 767, y: 440, zoom: 1.55 }, vanishing: { x: 767, y: 620 } },
    // The company comes up the nave and stops within reach of the lectern; the camera pushes in.
    { id: 'temple_reach', seconds: 12, from: { x: 770, y: 620, zoom: 1.1 }, to: { x: 770, y: 660, zoom: 1.26 }, vanishing: { x: 767, y: 620 }, cast: true },
  ],
  actors: [walk('maelor', 0.05, [600, 1010], [630, 800], 55), walk('marian', 0.3, [930, 1040], [915, 822], 55, 'LEFT'), walk('kestrel', 0.6, [770, 1070], [770, 872], 55)],
  sheets: ['marian', 'kestrel'],
  portraits: ['maelor'],
  seed: 9601,
});

// ——— The final act: the arena as the breach opens, the confrontation at its heart, and the breach after the fall. ———

const ARENA_LIGHT: FigureLight = {
  top: [230, 176, 144], middle: [180, 138, 124], bottom: [84, 70, 86], rim: [255, 150, 92], rimAlpha: 0.42, rimOffset: [0, -1],
  shadowFrom: { x: 1160, y: 400 }, shadowReach: 0.3, shadowAlpha: 0.26,
};

const CHAOS = FINALE_PROVISIONAL_SCENES.finale_arena_chaos!.image!;
const chaosDepth = (y: number): number => Math.max(0.4, 0.66 + (y - 750) * 0.0022);

/** The eight clans' banners on their masts, as this painting of the arena shows them. */
const CHAOS_BANNERS: readonly Banner[] = [
  { x: 50, y: 28, width: 76, height: 150, amplitude: 2 }, { x: 198, y: 70, width: 74, height: 152, amplitude: 2 },
  { x: 372, y: 112, width: 64, height: 120, amplitude: 2 }, { x: 540, y: 152, width: 60, height: 122, amplitude: 2 },
  { x: 702, y: 158, width: 76, height: 118, amplitude: 2 }, { x: 866, y: 140, width: 70, height: 122, amplitude: 2 },
  { x: 1126, y: 76, width: 74, height: 102, amplitude: 2 }, { x: 1318, y: 12, width: 82, height: 150, amplitude: 2 },
];

/** The stands burn all round and the torches at the foot of the wall flicker; the breach pours its cold light on the right. */
const CHAOS_LIGHTS: readonly Light[] = [
  ...[[147, 188], [312, 235], [482, 247], [659, 276], [1029, 259], [1147, 388], [1494, 118], [1494, 518]].map(([x, y], index): Light =>
    ({ x: x!, y: y!, radius: 90, color: FIRE, power: 0.2, seed: 101 + index })),
  { x: 1159, y: 588, radius: 120, color: FIRE, power: 0.24, seed: 110 },
  ...[[65, 506], [241, 547], [406, 553], [571, 565], [729, 571], [882, 571], [1035, 562]].map(([x, y], index): Light =>
    ({ x: x!, y: y!, radius: 46, color: FIRE, power: 0.12, seed: 120 + index })),
  ...[[253, 718], [573, 729], [886, 729]].map(([x, y], index): Light => ({ x: x!, y: y!, radius: 64, color: FIRE, power: 0.16, seed: 130 + index })),
];

/** A cold white-blue light that wavers, never a fast flicker: slow lobes, at most a third of a hertz. */
function waveringGlow(x: number, y: number, radius: number, color: Rgb, power: number, rate = 2.1) {
  return ({ ctx, camera, seconds }: PaintFrame) => {
    const lobe = 0.5 + 0.5 * Math.sin(seconds * rate) * Math.sin(seconds * rate * 0.37 + 1);
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, camera.x + x * camera.scale, camera.y + y * camera.scale, radius * camera.scale, color, power * (0.7 + 0.3 * lobe));
    ctx.globalCompositeOperation = 'source-over';
  };
}

const CHAOS_SCENE: MomentScene = {
  image: CHAOS,
  depth: chaosDepth,
  presence: 1.4,
  light: ARENA_LIGHT,
  lights: CHAOS_LIGHTS,
  sway: CHAOS_BANNERS,
  weather: (seed) => [
    // The breach pours a cold light over the right-hand stands; black smoke rolls over the burning tiers.
    waveringGlow(1330, 380, 300, [186, 204, 255], 0.2),
    driftingPuffs({ seed: seed + 1, count: 12, region: { x0: 0, x1: 1536, y0: 0, y1: 260 }, size: [140, 280], speed: 7, color: [34, 32, 40], alpha: 0.2, rise: 6 }),
    driftingPuffs({ seed: seed + 2, count: 8, region: { x0: 1180, x1: 1460, y0: 80, y1: 620 }, size: [60, 140], speed: 10, color: [8, 8, 14], alpha: 0.2, rise: 12 }),
  ],
  embers: 70,
  motes: { count: 50, color: [255, 196, 140], amount: 0.5 },
  // The crowd is small and dark against the fires: figures lit dimmer than the company, grounded on the sand.
  extras: {
    tint: 'rgb(30,24,28)', depth: (y) => chaosDepth(y) * 0.92,
    lit: { top: [176, 136, 116], middle: [144, 112, 104], bottom: [70, 60, 72], rim: [255, 150, 92], rimAlpha: 0.3, rimOffset: [0, -1], shadowFrom: { x: 1160, y: 400 }, shadowReach: 0.28, shadowAlpha: 0.2 },
  },
};

/**
 * The crowd presses toward the doors at the foot of the stands: it runs over the near sand, from the right, away from the
 * breach, to the four doors. Standing ones huddle at a door for the reduced-motion version, where the runners are not drawn.
 */
const CROWD_RUNNERS = ((): Extra[] => {
  const random = seeded(4242);
  const doors = [141, 494, 812, 1106];
  return Array.from({ length: 8 }, (_, index): Extra => {
    const door = doors[index % doors.length]!;
    const startX = Math.min(1180, door + 360 + random() * 260);
    return {
      id: index % 3 === 0 ? 'finale_citizen' : 'finale_civilian', at: 0.4 + index * 0.55, seconds: 7 + random() * 2.5,
      from: [startX, 800 + random() * 70], to: [door + (random() - 0.5) * 30, 762], pace: 7 + random() * 2,
    };
  });
})();
const CROWD_HUDDLED: readonly Extra[] = [still('finale_civilian', 0.2, 505, 768), still('finale_citizen', 0.3, 540, 772), still('finale_civilian', 0.4, 826, 768)];

export const FINALE_ARENA_CHAOS = momentScript({
  id: 'finale_arena_chaos_moment',
  label: 'La brèche s’ouvre',
  scene: CHAOS_SCENE,
  shots: [
    // The breach tears the sky over the burning stands, the banners whipping; the camera comes down along the tiers.
    { id: 'chaos_breach', seconds: 6, from: { x: 1290, y: 300, zoom: 1.7 }, to: { x: 1020, y: 430, zoom: 1.25 }, held: { x: 1150, y: 360, zoom: 1.4 }, vanishing: { x: 1330, y: 520 } },
    // The crowd runs for the doors across the sand; the company stands on it, between the breach and the doors.
    { id: 'chaos_sand', seconds: 12, from: { x: 800, y: 690, zoom: 1.2 }, to: { x: 830, y: 660, zoom: 1.32 }, vanishing: { x: 1330, y: 520 }, cast: true },
  ],
  // No demon, no champion changed: the painting shows what it shows. No choice is played: the dialogue offers it.
  actors: [standing('marian', 0.05, 700, 900, 'RIGHT'), standing('kestrel', 0.3, 810, 912, 'RIGHT'), standing('sage_seraphine', 0.55, 610, 906, 'RIGHT')],
  extras: [...CROWD_RUNNERS, ...CROWD_HUDDLED],
  sheets: ['marian', 'kestrel', 'finale_civilian', 'finale_citizen'],
  portraits: ['sage_seraphine'],
  seed: 9701,
});

const BREACH_LIGHT: FigureLight = {
  top: [214, 192, 190], middle: [164, 142, 150], bottom: [74, 66, 86], rim: [255, 176, 120], rimAlpha: 0.4, rimOffset: [1, -1],
  shadowFrom: { x: 770, y: 300 }, shadowReach: 0.3, shadowAlpha: 0.24,
};

const CONFRONTATION = FINALE_PROVISIONAL_SCENES.finale_breach_confrontation!.image!;
const confrontationDepth = (y: number): number => Math.max(0.3, 0.45 + (y - 560) * 0.0032);

const CONFRONTATION_SCENE: MomentScene = {
  image: CONFRONTATION,
  depth: confrontationDepth,
  presence: 1.2,
  light: BREACH_LIGHT,
  lights: [
    { x: 518, y: 250, radius: 96, color: FIRE, power: 0.22, seed: 141 }, { x: 641, y: 286, radius: 80, color: FIRE, power: 0.18, seed: 142 },
    { x: 1106, y: 374, radius: 90, color: FIRE, power: 0.22, seed: 143 }, { x: 1188, y: 374, radius: 80, color: FIRE, power: 0.18, seed: 144 },
    { x: 1518, y: 516, radius: 100, color: FIRE, power: 0.24, seed: 145 }, { x: 45, y: 356, radius: 70, color: CANDLE, power: 0.22, seed: 146 },
    { x: 118, y: 224, radius: 60, color: FIRE, power: 0.14, seed: 147 },
  ],
  weather: (seed) => [
    // The breach hangs open over the roofs, its cold light wavering; smoke rolls over the burning city.
    waveringGlow(770, 250, 260, [186, 204, 255], 0.2),
    driftingPuffs({ seed: seed + 1, count: 12, region: { x0: 0, x1: 1536, y0: 0, y1: 300 }, size: [140, 280], speed: 6, color: [40, 38, 46], alpha: 0.18, rise: 6 }),
    driftingPuffs({ seed: seed + 2, count: 6, region: { x0: 600, x1: 940, y0: 0, y1: 420 }, size: [60, 140], speed: 9, color: [8, 8, 14], alpha: 0.22, rise: 12 }),
  ],
  embers: 56,
  motes: { count: 50, color: [220, 200, 190], amount: 0.45 },
};

export const FINALE_BREACH_CONFRONTATION = momentScript({
  id: 'finale_breach_confrontation_moment',
  label: 'La brèche',
  scene: CONFRONTATION_SCENE,
  shots: [
    // The capital burns under the open breach; Maelor stands small at its heart; the camera comes down the ruined street.
    { id: 'breach_street', seconds: 6, from: { x: 780, y: 210, zoom: 1.6 }, to: { x: 780, y: 470, zoom: 1.25 }, held: { x: 780, y: 340, zoom: 1.4 }, vanishing: { x: 790, y: 540 }, cast: 'waiting' },
    // The company comes up the street toward him and stops short; the camera pushes in on the breach.
    { id: 'breach_company', seconds: 12, from: { x: 780, y: 700, zoom: 1.16 }, to: { x: 780, y: 660, zoom: 1.3 }, vanishing: { x: 790, y: 540 }, cast: true },
  ],
  // Maelor stands at the heart of the breach; nothing is shown behind him, and he does not speak.
  actors: [
    standing('maelor', 0.05, 790, 586, 'LEFT'),
    walk('alistair', 0.4, [740, 1060], [750, 816], 60), walk('marian', 0.7, [650, 1090], [650, 842], 60, 'RIGHT'),
    walk('sage_seraphine', 1.0, [880, 1090], [880, 838], 60, 'LEFT'),
  ],
  sheets: ['alistair', 'marian'],
  portraits: ['maelor', 'sage_seraphine'],
  seed: 9801,
});

const AFTERMATH = FINALE_PROVISIONAL_SCENES.finale_breach_aftermath!.image!;

const AFTERMATH_LIGHT: FigureLight = {
  top: [240, 226, 220], middle: [200, 186, 190], bottom: [100, 96, 120], rim: [255, 214, 168], rimAlpha: 0.5, rimOffset: [-1, -1],
  shadowFrom: { x: 659, y: 229 }, shadowReach: 0.3, shadowAlpha: 0.24,
};

const AFTERMATH_SCENE: MomentScene = {
  image: AFTERMATH,
  depth: confrontationDepth,
  presence: 1.2,
  light: AFTERMATH_LIGHT,
  lights: [
    { x: 78, y: 224, radius: 70, color: FIRE, power: 0.16, seed: 151 }, { x: 240, y: 290, radius: 60, color: FIRE, power: 0.14, seed: 152 },
    { x: 1500, y: 512, radius: 90, color: FIRE, power: 0.2, seed: 153 }, { x: 1470, y: 410, radius: 60, color: FIRE, power: 0.14, seed: 154 },
    { x: 440, y: 462, radius: 44, color: FIRE, power: 0.12, seed: 155 },
  ],
  weather: (seed) => [
    // The dawn sun low through the smoke; the breach wavers, thinner than before, and stays open.
    celestialGlow(659, 229, 280, [255, 206, 150], 0.3),
    waveringGlow(770, 250, 240, [186, 204, 255], 0.16, 1.7),
    driftingPuffs({ seed: seed + 1, count: 10, region: { x0: 0, x1: 1536, y0: 0, y1: 300 }, size: [140, 280], speed: 5, color: [170, 160, 170], alpha: 0.16, rise: 5 }),
  ],
  embers: 28,
  motes: { count: 44, color: [240, 220, 200], amount: 0.4 },
  // The light changes over the shot: a cold tone that comes and goes with the breach, slow and shallow.
  turn: { color: [160, 184, 255], alpha: (seconds) => 0.07 * Math.max(0, Math.sin(seconds * 1.7) * Math.sin(seconds * 0.63 + 1)) },
};

export const FINALE_BREACH_AFTERMATH = momentScript({
  id: 'finale_breach_aftermath_moment',
  label: 'La brèche vacille',
  scene: AFTERMATH_SCENE,
  shots: [
    // The low sun through the smoke and the breach wavering over the roofs; the camera comes down to the street.
    { id: 'aftermath_sky', seconds: 6, from: { x: 710, y: 230, zoom: 1.7 }, to: { x: 760, y: 430, zoom: 1.25 }, held: { x: 735, y: 320, zoom: 1.45 }, vanishing: { x: 790, y: 540 } },
    // The company stands in the street, facing the breach that is still open; the camera draws in.
    { id: 'aftermath_company', seconds: 11, from: { x: 770, y: 680, zoom: 1.14 }, to: { x: 770, y: 620, zoom: 1.28 }, vanishing: { x: 790, y: 540 }, cast: true },
  ],
  // Neither Maelor nor the entity is shown: the dialogue says their fall first.
  actors: [standing('alistair', 0.05, 780, 842, 'RIGHT'), standing('sage_seraphine', 0.3, 900, 852, 'LEFT'), standing('kestrel', 0.55, 650, 850, 'RIGHT')],
  sheets: ['alistair', 'kestrel'],
  portraits: ['sage_seraphine'],
  seed: 9901,
});

/** The stakes moments whose script is built, by id. Only these play; a moment with no script goes straight to its dialogue. */
export const STAKES_LIVING_TABLEAUX: Readonly<Record<string, LivingScript>> = Object.freeze(Object.fromEntries([
  BEAR_MINES_DEFENSE, BEAR_MINES_SEIZURE, DRAGON_LAIR_ASSAULT, DRAGON_LAIR_SEIZURE, SCORPION_TEMPLE_ASSAULT, SCORPION_TEMPLE_SEIZURE,
  FINALE_ARENA_CHAOS, FINALE_BREACH_CONFRONTATION, FINALE_BREACH_AFTERMATH,
].map((script) => [script.id, script])));
