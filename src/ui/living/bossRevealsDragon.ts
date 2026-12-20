import { POST_DEMO_PROVISIONAL_SCENES } from '../../campaign/plateaux/postDemoPresentation';
import { CANDLE, FIRE } from '../opening/openingPainters';
import { celestialGlow, driftingPuffs } from './livingAtmosphere';
import type { FigureLight } from './livingFigures';
import type { MomentScene } from './postDemoScenes';
import { bossReveal, depthFrom } from './bossRevealKit';

/** The Dragon's four reveals (set 1.27.0): the Wolf's chief in the lair, the Shadow Shaman, Kaelen. */

const sceneImage = (dialogueId: string): string => POST_DEMO_PROVISIONAL_SCENES[dialogueId]!.image!;
const CRYSTAL: [number, number, number] = [150, 200, 255];

/** The lair of the Wolf is a cave lit by iron braziers and the cold glow of the Echo Crystal: warm on one side, blue behind. */
const LAIR_LIGHT: FigureLight = {
  top: [214, 184, 150], middle: [168, 140, 116], bottom: [72, 62, 72], rim: [255, 170, 90], rimAlpha: 0.5, rimOffset: [-1, -1],
  shadowFrom: { x: 1050, y: 200 }, shadowReach: 0.34, shadowAlpha: 0.28,
};

/** The lair: a hero is read at about 137 px on the floor before the steps (y 560), growing toward the camera. */
const ASSAULT_SCENE: MomentScene = {
  image: sceneImage('dragon_pre_lair_assault'),
  depth: depthFrom(560, 137, 0.003),
  light: LAIR_LIGHT,
  lights: [
    { x: 334, y: 452, radius: 100, color: FIRE, power: 0.24, seed: 141 }, { x: 734, y: 372, radius: 90, color: FIRE, power: 0.2, seed: 142 },
    { x: 1304, y: 372, radius: 90, color: FIRE, power: 0.2, seed: 143 }, { x: 1184, y: 192, radius: 80, color: CANDLE, power: 0.18, seed: 144 },
    { x: 1060, y: 250, radius: 170, color: CRYSTAL, power: 0.22, seed: 145 },
  ],
  sway: [{ x: 60, y: 90, width: 220, height: 300, amplitude: 1 }, { x: 1380, y: 100, width: 150, height: 300, amplitude: 1 }],
  weather: (seed) => [driftingPuffs({ seed: seed + 1, count: 8, region: { x0: 200, x1: 1400, y0: 260, y1: 600 }, size: [140, 260], speed: 4, color: [190, 180, 190], alpha: 0.1, rise: 4 })],
  motes: { count: 50, color: [210, 230, 255], amount: 0.5 },
};

export const DRAGON_LAIR_ASSAULT_REVEAL = bossReveal({
  id: 'dragon_lair_assault_reveal', label: 'Le chef du Loup au repaire', scene: ASSAULT_SCENE, seed: 9411,
  // The highest row a figure's feet may stand on in this painting: the floor, never a step, a dais or a ledge above it.
  floorY: 595,
  // The Echo Crystal glowing at the top of its steps; the camera comes down toward the aisle between the banners.
  place: { from: { x: 1180, y: 420, zoom: 1.9 }, to: { x: 1000, y: 500, zoom: 1.45 }, seconds: 5, vanishing: { x: 1000, y: 520 } },
  // The chief walks out from beside the foot of the steps, his raider and his hunter with him; the camera settles on them.
  follow: { from: { x: 1000, y: 540, zoom: 1.5 }, to: { x: 900, y: 650, zoom: 1.2 }, seconds: 12, vanishing: { x: 1000, y: 520 } },
  entries: [
    { id: 'wolf_raider', kind: 'escort', at: 0.7, from: [1060, 602], to: [760, 720], speed: 46 },
    { id: 'wolf_hunter', kind: 'escort', at: 0.9, from: [1290, 612], to: [1020, 735], speed: 46 },
    { id: 'wolf_chief', kind: 'boss', at: 0.2, from: [1180, 606], to: [880, 760], speed: 44 },
  ],
});

/** The same lair seen from the other side of its floor: a hero is read at about 147 px at y 580. */
const SEIZURE_SCENE: MomentScene = {
  image: sceneImage('dragon_pre_lair_seizure'),
  depth: depthFrom(580, 147, 0.003),
  light: LAIR_LIGHT,
  lights: [
    { x: 600, y: 350, radius: 100, color: FIRE, power: 0.22, seed: 151 }, { x: 100, y: 630, radius: 110, color: FIRE, power: 0.26, seed: 152 },
    { x: 1496, y: 620, radius: 110, color: FIRE, power: 0.26, seed: 153 }, { x: 1050, y: 250, radius: 170, color: CRYSTAL, power: 0.24, seed: 154 },
    { x: 1220, y: 330, radius: 80, color: FIRE, power: 0.16, seed: 155 },
  ],
  sway: [{ x: 60, y: 90, width: 220, height: 300, amplitude: 1 }, { x: 1300, y: 90, width: 200, height: 300, amplitude: 1 }],
  weather: (seed) => [driftingPuffs({ seed: seed + 1, count: 8, region: { x0: 200, x1: 1400, y0: 260, y1: 600 }, size: [140, 260], speed: 4, color: [190, 180, 190], alpha: 0.1, rise: 4 })],
  motes: { count: 50, color: [210, 230, 255], amount: 0.5 },
};

export const DRAGON_LAIR_SEIZURE_REVEAL = bossReveal({
  id: 'dragon_lair_seizure_reveal', label: 'Le chef du Loup devant le Cristal', scene: SEIZURE_SCENE, seed: 9421,
  // The highest row a figure's feet may stand on in this painting: the floor, never a step, a dais or a ledge above it.
  floorY: 595,
  // The Crystal on its pedestal at the back of the lair; the camera comes down toward the steps.
  place: { from: { x: 1050, y: 380, zoom: 1.9 }, to: { x: 950, y: 470, zoom: 1.45 }, seconds: 5, vanishing: { x: 950, y: 520 } },
  // The chief walks out from beside the Crystal's dais, his escort with him; the camera settles on them.
  follow: { from: { x: 950, y: 530, zoom: 1.5 }, to: { x: 880, y: 640, zoom: 1.2 }, seconds: 12, vanishing: { x: 950, y: 520 } },
  entries: [
    { id: 'wolf_raider', kind: 'escort', at: 0.7, from: [1010, 604], to: [700, 715], speed: 46 },
    { id: 'wolf_hunter', kind: 'escort', at: 0.9, from: [1280, 612], to: [1040, 725], speed: 46 },
    { id: 'wolf_chief', kind: 'boss', at: 0.2, from: [1160, 608], to: [870, 745], speed: 44 },
  ],
});

// ——— The Shadow Shaman, after `dragon_shaman_pre_combat`. ———

/**
 * The ridge above the clouds: the path of snow runs from the far spire down to the foreground, where the boulders are about
 * a metre. A hero is read small far up the path and at about 185 px in the foreground (y 750).
 */
const SHAMAN_SCENE: MomentScene = {
  image: sceneImage('dragon_shaman_pre_combat'),
  depth: (y) => Math.max(0.3, 0.32 + (y - 330) * 0.0032),
  light: {
    top: [238, 214, 214], middle: [194, 176, 190], bottom: [98, 92, 122], rim: [255, 190, 130], rimAlpha: 0.45, rimOffset: [1, -1],
    shadowFrom: { x: 1014, y: 200 }, shadowReach: 0.36, shadowAlpha: 0.24,
  },
  lights: [{ x: 234, y: 410, radius: 80, color: CANDLE, power: 0.14, seed: 161 }],
  sway: [{ x: 1430, y: 300, width: 40, height: 80, amplitude: 2 }],
  weather: (seed) => [
    celestialGlow(1014, 206, 260, [255, 196, 140], 0.26),
    driftingPuffs({ seed: seed + 1, count: 12, region: { x0: 500, x1: 1536, y0: 330, y1: 600 }, size: [160, 300], speed: 7, color: [236, 214, 232], alpha: 0.16, rise: 5 }),
  ],
  motes: { count: 70, color: [244, 246, 255], amount: 0.7 },
};

export const DRAGON_SHAMAN_REVEAL = bossReveal({
  id: 'dragon_shaman_reveal', label: 'Le Chaman des Ombres paraît', scene: SHAMAN_SCENE, seed: 9431,
  // The highest row a figure's feet may stand on in this painting: the floor, never a step, a dais or a ledge above it.
  floorY: 420,
  // The black signs on the rock at the left, then the camera crosses to the path of snow under the sunset.
  place: { from: { x: 300, y: 330, zoom: 1.9 }, to: { x: 900, y: 500, zoom: 1.45 }, seconds: 5, vanishing: { x: 900, y: 600 } },
  // The Shaman comes down the path, his raider and a wolf with him; the camera settles on them.
  follow: { from: { x: 1000, y: 470, zoom: 1.4 }, to: { x: 880, y: 650, zoom: 1.15 }, seconds: 12, vanishing: { x: 900, y: 600 } },
  entries: [
    { id: 'wolf_raider', kind: 'escort', at: 0.7, from: [1150, 450], to: [1010, 700], speed: 48 },
    { id: 'wolf', kind: 'animal', at: 0.9, from: [1080, 440], to: [690, 725], speed: 50 },
    { id: 'shadow_shaman', kind: 'boss', at: 0.2, from: [1110, 430], to: [820, 740], speed: 44 },
  ],
});

// ——— Kaelen, after `dragon_kaelen_pre_combat`. ———

/**
 * The esplanade of the palace in daylight: the stone dragons on their pedestals are about three metres, about 280 px at the
 * balustrade (y 540), so a person is about 160 px there; the paving grows toward the camera.
 */
const KAELEN_SCENE: MomentScene = {
  image: sceneImage('dragon_kaelen_pre_combat'),
  depth: depthFrom(560, 160, 0.003),
  light: {
    top: [250, 244, 236], middle: [220, 212, 204], bottom: [136, 132, 148], rim: [255, 240, 208], rimAlpha: 0.32, rimOffset: [1, -1],
    shadowFrom: { x: 1500, y: 100 }, shadowReach: 0.4, shadowAlpha: 0.26,
  },
  lights: [],
  weather: (seed) => [
    driftingPuffs({ seed: seed + 1, count: 12, region: { x0: 700, x1: 1536, y0: 80, y1: 520 }, size: [180, 320], speed: 6, color: [244, 246, 255], alpha: 0.18, rise: 4 }),
    driftingPuffs({ seed: seed + 2, count: 6, region: { x0: 40, x1: 700, y0: 330, y1: 520 }, size: [60, 120], speed: 8, color: [232, 232, 232], alpha: 0.12, rise: 12 }),
  ],
  motes: { count: 30, color: [255, 250, 230], amount: 0.3 },
};

export const DRAGON_KAELEN_REVEAL = bossReveal({
  id: 'dragon_kaelen_reveal', label: 'Kaelen paraît', scene: KAELEN_SCENE, seed: 9441,
  // The highest row a figure's feet may stand on in this painting: the floor, never a step, a dais or a ledge above it.
  floorY: 595,
  // The stone dragons on their pedestals and the bells of the palace; the camera crosses toward the steps.
  place: { from: { x: 1150, y: 330, zoom: 1.8 }, to: { x: 500, y: 400, zoom: 1.45 }, seconds: 5, vanishing: { x: 600, y: 520 } },
  // Kaelen comes forward from the foot of the steps, two guardians with him; the camera settles on them.
  follow: { from: { x: 500, y: 480, zoom: 1.5 }, to: { x: 640, y: 640, zoom: 1.2 }, seconds: 12, vanishing: { x: 600, y: 520 } },
  entries: [
    { id: 'dragon_guardian', kind: 'escort', at: 0.7, from: [180, 604], to: [450, 705], speed: 44 },
    { id: 'dragon_guardian', kind: 'escort', at: 0.9, from: [410, 608], to: [590, 755], speed: 44 },
    { id: 'kaelen', kind: 'boss', at: 0.2, from: [300, 600], to: [730, 730], speed: 46 },
  ],
});

