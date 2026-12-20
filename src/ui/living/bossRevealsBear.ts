import { BEAR_PROVISIONAL_SCENES } from '../../campaign/plateaux/bear/bearPresentation';
import { CANDLE, FIRE } from '../opening/openingPainters';
import { celestialGlow, driftingPuffs } from './livingAtmosphere';
import type { FigureLight } from './livingFigures';
import type { MomentScene } from './postDemoScenes';
import { bossReveal, depthFrom, statureFor, BOSS_RATIO, ESCORT_RATIO } from './bossRevealKit';

/** The Bear's four reveals (set 1.27.0): Borin, the Raven's miner chief in the two mines fights, the Raven's Spymaster. */

const sceneImage = (dialogueId: string): string => BEAR_PROVISIONAL_SCENES[dialogueId]!.image!;

// ——— Borin and his warriors, after `bear_borin_pre_combat` (the pilot). ———

/**
 * The terrace of the Bear's palace, read against two measured objects: the double door at the head of the steps is about
 * 300 px high at its foot (y 490) and about 3.2 m, so a person of 1.75 m is about 164 px there; the five steps are about
 * 100 px high for about 0.9 m, so about 194 px at their middle (y 545). A hero is read at about 183 px on the steps, and a
 * little larger toward the camera.
 */
export const borinDepth = (y: number): number => 1.6 + Math.max(0, y - 545) * 0.002;

const BORIN_SCENE: MomentScene = {
  image: sceneImage('bear_borin_pre_combat'),
  depth: borinDepth,
  // Cold daylight from the sky on the right; the warm edge of the brazier fires on the left of every figure.
  light: {
    top: [228, 234, 255], middle: [190, 192, 208], bottom: [94, 90, 106], rim: [255, 190, 120], rimAlpha: 0.45, rimOffset: [-1, -1],
    shadowFrom: { x: 420, y: 300 }, shadowReach: 0.3, shadowAlpha: 0.24,
  },
  // The two baskets of fire at the doors, the lantern on the left, the one over the walkway and the torch on the far post. The
  // small flames keep their painted flame: an overlay that small covers the torch's head.
  lights: [
    { x: 298, y: 365, radius: 110, color: FIRE, power: 0.26, seed: 101 }, { x: 548, y: 382, radius: 110, color: FIRE, power: 0.26, seed: 102 },
    { x: 100, y: 215, radius: 70, color: CANDLE, power: 0.18, seed: 103 }, { x: 852, y: 255, radius: 60, color: CANDLE, power: 0.16, seed: 104 },
    { x: 1066, y: 392, radius: 56, color: FIRE, power: 0.16, seed: 105 }, { x: 890, y: 288, radius: 40, color: FIRE, power: 0.12, seed: 106 },
  ],
  weather: (seed) => [
    celestialGlow(1250, 250, 260, [255, 232, 196], 0.2),
    driftingPuffs({ seed: seed + 1, count: 10, region: { x0: 700, x1: 1536, y0: 160, y1: 520 }, size: [140, 280], speed: 6, color: [226, 230, 246], alpha: 0.12, rise: 5 }),
  ],
  motes: { count: 60, color: [240, 244, 255], amount: 0.6 },
};

export const BEAR_BORIN_REVEAL = bossReveal({
  id: 'bear_borin_reveal', label: 'Borin paraît', scene: BORIN_SCENE, seed: 9301,
  // The highest row a figure's feet may stand on in this painting: the floor, never a step, a dais or a ledge above it.
  floorY: 495,
  // The shut doors of the hall between their two braziers, the fire breathing on the stone; the camera draws a little back.
  place: { from: { x: 430, y: 330, zoom: 1.9 }, to: { x: 470, y: 420, zoom: 1.5 }, seconds: 5, vanishing: { x: 430, y: 480 } },
  // Borin steps out of the doorway's shadow at the head of the steps, a warrior on each side; he comes down, they follow.
  // The camera follows him down and settles close on the three, Borin at the centre: that last view is held for the final seconds.
  follow: { from: { x: 470, y: 470, zoom: 1.5 }, to: { x: 650, y: 610, zoom: 1.32 }, seconds: 12, vanishing: { x: 430, y: 480 } },
  entries: [
    { id: 'bear_warrior', kind: 'escort', at: 0.7, from: [350, 500], to: [490, 628], speed: 48 },
    { id: 'bear_warrior', kind: 'escort', at: 0.9, from: [515, 500], to: [780, 650], speed: 48 },
    { id: 'borin', kind: 'boss', at: 0.2, from: [432, 497], to: [640, 690], speed: 46 },
  ],
});

// ——— The Raven's miner chief, in the galleries and at the vein. ———

/** The mines are lit by lamps and torches on posts: a warm cave on stone, the edge of the lamps behind every figure. */
const MINE_LIGHT: FigureLight = {
  top: [222, 184, 142], middle: [176, 138, 108], bottom: [74, 60, 66], rim: [255, 176, 92], rimAlpha: 0.5, rimOffset: [-1, -1],
  shadowFrom: { x: 800, y: 120 }, shadowReach: 0.34, shadowAlpha: 0.28,
};

/**
 * The galleries: the timber tunnel at the left is about 215 px high at its foot (y 590) and a mine gallery is about 2.3 m,
 * so a person is about 165 px there; a hero is read there and grows toward the camera.
 */
const DEFENSE_SCENE: MomentScene = {
  image: sceneImage('bear_pre_mines_defense'),
  depth: depthFrom(600, 173, 0.0025),
  light: MINE_LIGHT,
  lights: [
    { x: 274, y: 255, radius: 90, color: FIRE, power: 0.22, seed: 111 }, { x: 578, y: 350, radius: 80, color: CANDLE, power: 0.18, seed: 112 },
    { x: 1180, y: 190, radius: 80, color: CANDLE, power: 0.18, seed: 113 }, { x: 1190, y: 520, radius: 80, color: FIRE, power: 0.16, seed: 114 },
    { x: 860, y: 270, radius: 100, color: CANDLE, power: 0.14, seed: 115 }, { x: 120, y: 400, radius: 70, color: CANDLE, power: 0.16, seed: 116 },
  ],
  sway: [{ x: 920, y: 130, width: 90, height: 230, amplitude: 1 }],
  weather: (seed) => [driftingPuffs({ seed: seed + 1, count: 8, region: { x0: 300, x1: 1300, y0: 280, y1: 620 }, size: [140, 260], speed: 4, color: [200, 170, 140], alpha: 0.1, rise: 3 })],
  motes: { count: 50, color: [255, 220, 170], amount: 0.5 },
};

export const BEAR_MINES_DEFENSE_REVEAL = bossReveal({
  id: 'bear_mines_defense_reveal', label: 'Le chef du Corbeau aux galeries', scene: DEFENSE_SCENE, seed: 9311,
  // The highest row a figure's feet may stand on in this painting: the floor, never a step, a dais or a ledge above it.
  floorY: 580,
  // The winch and its hanging cage, the lamps over the rails; the camera comes down into the galleries.
  place: { from: { x: 1000, y: 300, zoom: 1.8 }, to: { x: 820, y: 420, zoom: 1.45 }, seconds: 5, vanishing: { x: 800, y: 540 } },
  // The chief comes out of the dark between the winches, his miner and his scout behind him; the camera settles on them.
  follow: { from: { x: 800, y: 520, zoom: 1.5 }, to: { x: 790, y: 640, zoom: 1.18 }, seconds: 12, vanishing: { x: 800, y: 540 } },
  entries: [
    { id: 'raven_miner', kind: 'escort', at: 0.7, from: [900, 586], to: [655, 715], speed: 46 },
    { id: 'raven_scout', kind: 'escort', at: 0.9, from: [1110, 594], to: [960, 720], speed: 48 },
    { id: 'raven_miner_chief', kind: 'boss', at: 0.2, from: [1010, 590], to: [800, 740], speed: 44 },
  ],
});

/** The vein gallery: the carts are about a metre high, about 90 px, at the rails; a hero is read a little above them. */
const SEIZURE_SCENE: MomentScene = {
  image: sceneImage('bear_pre_mines_seizure'),
  depth: depthFrom(620, 165, 0.0022),
  light: MINE_LIGHT,
  lights: [
    { x: 280, y: 280, radius: 90, color: FIRE, power: 0.22, seed: 121 }, { x: 784, y: 222, radius: 90, color: CANDLE, power: 0.16, seed: 122 },
    { x: 1314, y: 318, radius: 80, color: CANDLE, power: 0.18, seed: 123 }, { x: 1464, y: 568, radius: 90, color: FIRE, power: 0.2, seed: 124 },
    { x: 940, y: 330, radius: 110, color: [150, 120, 190], power: 0.12, seed: 125 },
  ],
  weather: (seed) => [driftingPuffs({ seed: seed + 1, count: 8, region: { x0: 300, x1: 1300, y0: 300, y1: 640 }, size: [140, 260], speed: 4, color: [190, 170, 150], alpha: 0.1, rise: 3 })],
  motes: { count: 50, color: [255, 220, 170], amount: 0.5 },
};

export const BEAR_MINES_SEIZURE_REVEAL = bossReveal({
  id: 'bear_mines_seizure_reveal', label: 'Le chef du Corbeau au filon', scene: SEIZURE_SCENE, seed: 9321,
  // The highest row a figure's feet may stand on in this painting: the floor, never a step, a dais or a ledge above it.
  floorY: 550,
  // The gallery of the vein, its rails and its carts, the camera coming down toward the rails.
  place: { from: { x: 980, y: 320, zoom: 1.8 }, to: { x: 880, y: 440, zoom: 1.45 }, seconds: 5, vanishing: { x: 880, y: 560 } },
  // The chief comes forward along the rails, his escort behind him; the camera settles on them.
  follow: { from: { x: 880, y: 540, zoom: 1.5 }, to: { x: 800, y: 660, zoom: 1.18 }, seconds: 12, vanishing: { x: 880, y: 560 } },
  entries: [
    { id: 'raven_miner', kind: 'escort', at: 0.7, from: [980, 556], to: [640, 730], speed: 46 },
    { id: 'raven_scout', kind: 'escort', at: 0.9, from: [1190, 566], to: [960, 735], speed: 46 },
    { id: 'raven_miner_chief', kind: 'boss', at: 0.2, from: [1090, 560], to: [780, 770], speed: 46 },
  ],
});

// ——— The Raven's Spymaster, after `bear_master_spy_pre_combat`. ———

/**
 * The mine courtyard at dusk: the fence is about 50 px high at the far end (y 560) and the wicker brazier in the foreground
 * about 140 px at y 810, so the ground grows quickly toward the camera: a hero is read at about 158 px at y 700.
 */
const SPY_SCENE: MomentScene = {
  image: sceneImage('bear_master_spy_pre_combat'),
  depth: depthFrom(700, 158, 0.004, 0.5),
  light: {
    top: [236, 208, 204], middle: [192, 172, 172], bottom: [92, 86, 108], rim: [255, 188, 118], rimAlpha: 0.48, rimOffset: [1, -1],
    shadowFrom: { x: 1130, y: 230 }, shadowReach: 0.36, shadowAlpha: 0.24,
  },
  lights: [
    { x: 1075, y: 520, radius: 80, color: FIRE, power: 0.22, seed: 131 }, { x: 1385, y: 510, radius: 80, color: FIRE, power: 0.22, seed: 132 },
    { x: 90, y: 800, radius: 90, color: FIRE, power: 0.22, seed: 133 }, { x: 230, y: 330, radius: 70, color: CANDLE, power: 0.16, seed: 134 },
    { x: 620, y: 350, radius: 60, color: CANDLE, power: 0.14, seed: 135 },
  ],
  sway: [{ x: 1030, y: 40, width: 70, height: 260, amplitude: 1 }],
  weather: (seed) => [
    celestialGlow(1100, 250, 240, [255, 190, 130], 0.24),
    driftingPuffs({ seed: seed + 1, count: 10, region: { x0: 900, x1: 1536, y0: 280, y1: 560 }, size: [140, 280], speed: 6, color: [226, 200, 214], alpha: 0.14, rise: 4 }),
  ],
  motes: { count: 50, color: [240, 244, 255], amount: 0.5 },
};

export const BEAR_MASTER_SPY_REVEAL = bossReveal({
  id: 'bear_master_spy_reveal', label: 'Le Maître Espion paraît', scene: SPY_SCENE, seed: 9331,
  // The highest row a figure's feet may stand on in this painting: the floor, never a step, a dais or a ledge above it.
  floorY: 600,
  // The winch and its cage against the dusk over the peaks; the camera comes down into the courtyard.
  place: { from: { x: 1050, y: 270, zoom: 1.8 }, to: { x: 930, y: 440, zoom: 1.4 }, seconds: 5, vanishing: { x: 900, y: 520 } },
  // The Spymaster comes from the far end of the courtyard, two scouts covering him; the camera settles on them.
  follow: { from: { x: 900, y: 520, zoom: 1.5 }, to: { x: 820, y: 650, zoom: 1.2 }, seconds: 12, vanishing: { x: 900, y: 520 } },
  entries: [
    { id: 'raven_scout', kind: 'escort', at: 0.7, from: [1090, 616], to: [930, 700], speed: 46 },
    { id: 'raven_scout', kind: 'escort', at: 0.9, from: [940, 620], to: [650, 715], speed: 48 },
    { id: 'raven_master_spy', kind: 'boss', at: 0.2, from: [1010, 612], to: [790, 730], speed: 44 },
  ],
});

export { statureFor, BOSS_RATIO, ESCORT_RATIO };
