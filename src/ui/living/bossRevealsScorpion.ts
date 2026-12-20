import { POST_DEMO_PROVISIONAL_SCENES } from '../../campaign/plateaux/postDemoPresentation';
import { CANDLE, FIRE } from '../opening/openingPainters';
import { celestialGlow, driftingPuffs } from './livingAtmosphere';
import type { FigureLight } from './livingFigures';
import type { MomentScene } from './postDemoScenes';
import { bossReveal, depthFrom } from './bossRevealKit';

/** The Scorpion's four reveals (set 1.27.0): the Phoenix guardians' chief in the temple, the Shadow Prophet, the Grand Inquisitor. */

const sceneImage = (dialogueId: string): string => POST_DEMO_PROVISIONAL_SCENES[dialogueId]!.image!;

/** The temple is gold: warm marble lit by the great flame and the hanging lamps, the glow behind every figure. */
const TEMPLE_LIGHT: FigureLight = {
  top: [255, 228, 180], middle: [228, 190, 146], bottom: [126, 96, 82], rim: [255, 206, 124], rimAlpha: 0.52, rimOffset: [-1, -1],
  shadowFrom: { x: 770, y: 380 }, shadowReach: 0.36, shadowAlpha: 0.24,
};

/**
 * The nave: the three steps of the dais are about 20 px each, about 0.15 m, so about 130 px per metre at the lectern (y 630);
 * a hero is read at about 200 px at y 650 and grows gently toward the camera.
 */
const ASSAULT_SCENE: MomentScene = {
  image: sceneImage('scorpion_pre_temple_assault'),
  depth: depthFrom(650, 200, 0.0025),
  light: TEMPLE_LIGHT,
  lights: [
    { x: 794, y: 398, radius: 280, color: FIRE, power: 0.34, seed: 171 }, { x: 380, y: 492, radius: 90, color: FIRE, power: 0.22, seed: 172 },
    { x: 1184, y: 492, radius: 90, color: FIRE, power: 0.22, seed: 173 }, { x: 104, y: 138, radius: 80, color: CANDLE, power: 0.18, seed: 174 },
    { x: 354, y: 168, radius: 80, color: CANDLE, power: 0.18, seed: 175 }, { x: 1184, y: 168, radius: 80, color: CANDLE, power: 0.18, seed: 176 },
    { x: 564, y: 200, radius: 60, color: CANDLE, power: 0.14, seed: 177 },
  ],
  weather: (seed) => [driftingPuffs({ seed: seed + 1, count: 8, region: { x0: 300, x1: 1300, y0: 150, y1: 520 }, size: [120, 240], speed: 4, color: [255, 214, 160], alpha: 0.1, rise: 6 })],
  motes: { count: 50, color: [255, 224, 170], amount: 0.5 },
};

export const SCORPION_TEMPLE_ASSAULT_REVEAL = bossReveal({
  id: 'scorpion_temple_assault_reveal', label: 'Le chef des gardiens du temple', scene: ASSAULT_SCENE, seed: 9511,
  // The highest row a figure's feet may stand on in this painting: the floor, never a step, a dais or a ledge above it.
  floorY: 700,
  // The great flame of the brazier over the codex's lectern, its sparks climbing; the camera comes down into the nave.
  place: { from: { x: 770, y: 300, zoom: 1.9 }, to: { x: 770, y: 450, zoom: 1.5 }, seconds: 5, vanishing: { x: 770, y: 540 } },
  // The chief of the guardians walks in across the marble floor below the dais, a guardian on each side of him; the camera settles on them.
  follow: { from: { x: 770, y: 520, zoom: 1.5 }, to: { x: 760, y: 660, zoom: 1.15 }, seconds: 12, vanishing: { x: 770, y: 540 } },
  entries: [
    { id: 'phoenix_guardian', kind: 'escort', at: 0.7, from: [240, 718], to: [570, 770], speed: 40 },
    { id: 'phoenix_guardian', kind: 'escort', at: 0.9, from: [1260, 712], to: [960, 768], speed: 36 },
    { id: 'phoenix_guardian_chief', kind: 'boss', at: 0.2, from: [420, 712], to: [770, 792], speed: 40 },
  ],
});

const SEIZURE_SCENE: MomentScene = {
  image: sceneImage('scorpion_pre_temple_seizure'),
  depth: depthFrom(640, 190, 0.0025),
  light: TEMPLE_LIGHT,
  lights: [
    { x: 770, y: 392, radius: 280, color: FIRE, power: 0.34, seed: 181 }, { x: 530, y: 452, radius: 90, color: FIRE, power: 0.22, seed: 182 },
    { x: 1040, y: 452, radius: 90, color: FIRE, power: 0.22, seed: 183 }, { x: 260, y: 112, radius: 80, color: CANDLE, power: 0.18, seed: 184 },
    { x: 1300, y: 112, radius: 80, color: CANDLE, power: 0.18, seed: 185 }, { x: 130, y: 330, radius: 60, color: CANDLE, power: 0.14, seed: 186 },
  ],
  weather: (seed) => [driftingPuffs({ seed: seed + 1, count: 8, region: { x0: 300, x1: 1300, y0: 150, y1: 520 }, size: [120, 240], speed: 4, color: [255, 214, 160], alpha: 0.1, rise: 6 })],
  motes: { count: 50, color: [255, 224, 170], amount: 0.5 },
};

export const SCORPION_TEMPLE_SEIZURE_REVEAL = bossReveal({
  id: 'scorpion_temple_seizure_reveal', label: 'Le chef des gardiens devant le codex', scene: SEIZURE_SCENE, seed: 9521,
  // The highest row a figure's feet may stand on in this painting: the floor, never a step, a dais or a ledge above it.
  floorY: 680,
  // The nave and the codex open on its lectern behind the great flame; the camera comes down into the nave.
  place: { from: { x: 770, y: 340, zoom: 1.9 }, to: { x: 770, y: 480, zoom: 1.5 }, seconds: 5, vanishing: { x: 770, y: 540 } },
  // The chief of the guardians walks in across the marble floor below the dais, a guardian on each side of him; the camera settles on them.
  follow: { from: { x: 770, y: 530, zoom: 1.5 }, to: { x: 760, y: 665, zoom: 1.15 }, seconds: 12, vanishing: { x: 770, y: 540 } },
  entries: [
    { id: 'phoenix_guardian', kind: 'escort', at: 0.7, from: [1260, 690], to: [950, 770], speed: 38 },
    { id: 'phoenix_guardian', kind: 'escort', at: 0.9, from: [240, 696], to: [570, 765], speed: 40 },
    { id: 'phoenix_guardian_chief', kind: 'boss', at: 0.2, from: [420, 690], to: [760, 790], speed: 40 },
  ],
});

// ——— The Shadow Prophet, after `scorpion_prophet_pre_combat`. ———

/**
 * The dune at low sun: the scattered pages in the foreground are about 30 cm, about 40 px, at y 850, so about 130 px per
 * metre there. The ridge is far: a hero is read small on it (about 80 px at y 470) and large in the foreground.
 */
const PROPHET_SCENE: MomentScene = {
  image: sceneImage('scorpion_prophet_pre_combat'),
  depth: (y) => Math.max(0.4, 0.4 + (y - 400) * 0.0035),
  light: {
    top: [255, 214, 158], middle: [224, 170, 120], bottom: [124, 94, 84], rim: [255, 190, 110], rimAlpha: 0.5, rimOffset: [1, -1],
    shadowFrom: { x: 1104, y: 112 }, shadowReach: 0.4, shadowAlpha: 0.28,
  },
  lights: [],
  weather: (seed) => [
    celestialGlow(1104, 112, 300, [255, 196, 120], 0.3),
    driftingPuffs({ seed: seed + 1, count: 12, region: { x0: 0, x1: 1536, y0: 560, y1: 900 }, size: [160, 300], speed: 14, color: [236, 196, 140], alpha: 0.14, rise: 2 }),
  ],
  motes: { count: 60, color: [255, 220, 170], amount: 0.6 },
};

export const SCORPION_PROPHET_REVEAL = bossReveal({
  id: 'scorpion_prophet_reveal', label: 'Le Prophète des Ombres paraît', scene: PROPHET_SCENE, seed: 9531,
  // The highest row a figure's feet may stand on in this painting: the floor, never a step, a dais or a ledge above it.
  floorY: 480,
  // The scattered pages and the footsteps in the sand; the camera follows them up the dune toward the ridge.
  place: { from: { x: 480, y: 820, zoom: 1.7 }, to: { x: 1000, y: 560, zoom: 1.35 }, seconds: 5, vanishing: { x: 1000, y: 520 } },
  // The Prophet stands on the ridge against the low sun, a guardian and a serpent beside him; the camera pushes in on them.
  follow: { from: { x: 1050, y: 520, zoom: 1.6 }, to: { x: 1110, y: 500, zoom: 1.9 }, seconds: 12, vanishing: { x: 1000, y: 520 } },
  entries: [
    { id: 'phoenix_guardian', kind: 'escort', at: 0.7, from: [1130, 540], to: [1095, 565], speed: 20, facing: 'RIGHT' },
    { id: 'venom_serpent', kind: 'animal', at: 0.9, from: [1270, 570], to: [1245, 580], speed: 16, facing: 'LEFT' },
    { id: 'shadow_prophet', kind: 'boss', at: 0.2, from: [1215, 495], to: [1175, 520], speed: 18, facing: 'LEFT' },
  ],
});

// ——— The Grand Inquisitor, after `scorpion_inquisitor_pre_combat`. ———

/**
 * The courtyard in the afternoon sun: the double door at the back is about 220 px high at its foot (y 620) and about 3 m,
 * so about 128 px for a person there, while the basin of the fountain is wider than that suggests; a hero is read at about
 * 160 px at y 640 and grows toward the camera.
 */
const INQUISITOR_SCENE: MomentScene = {
  image: sceneImage('scorpion_inquisitor_pre_combat'),
  depth: depthFrom(640, 160, 0.0028),
  light: {
    top: [255, 236, 200], middle: [228, 196, 158], bottom: [140, 112, 96], rim: [255, 214, 150], rimAlpha: 0.42, rimOffset: [-1, -1],
    shadowFrom: { x: 100, y: 60 }, shadowReach: 0.4, shadowAlpha: 0.26,
  },
  lights: [{ x: 80, y: 350, radius: 60, color: CANDLE, power: 0.12, seed: 191 }, { x: 1380, y: 350, radius: 60, color: CANDLE, power: 0.12, seed: 192 }],
  sway: [{ x: 840, y: 50, width: 120, height: 330, amplitude: 1 }],
  weather: (seed) => [driftingPuffs({ seed: seed + 1, count: 6, region: { x0: 0, x1: 1536, y0: 700, y1: 960 }, size: [140, 260], speed: 10, color: [240, 214, 170], alpha: 0.1, rise: 2 })],
  motes: { count: 40, color: [255, 236, 190], amount: 0.4 },
};

export const SCORPION_INQUISITOR_REVEAL = bossReveal({
  id: 'scorpion_inquisitor_reveal', label: 'Le Grand Inquisiteur paraît', scene: INQUISITOR_SCENE, seed: 9541,
  // The highest row a figure's feet may stand on in this painting: the floor, never a step, a dais or a ledge above it.
  floorY: 635,
  // The banner of the Scorpion over the double door and the fountain's basin below; the camera comes down into the courtyard.
  place: { from: { x: 850, y: 250, zoom: 1.9 }, to: { x: 800, y: 560, zoom: 1.4 }, seconds: 5, vanishing: { x: 800, y: 600 } },
  // The Grand Inquisitor comes toward the centre from the arcade, two scholars behind him; the camera settles on them.
  follow: { from: { x: 700, y: 600, zoom: 1.5 }, to: { x: 640, y: 720, zoom: 1.2 }, seconds: 12, vanishing: { x: 800, y: 600 } },
  entries: [
    { id: 'scorpion_scholar', kind: 'escort', at: 0.7, from: [200, 645], to: [470, 745], speed: 46 },
    { id: 'scorpion_scholar', kind: 'escort', at: 0.9, from: [330, 650], to: [380, 775], speed: 46 },
    { id: 'grand_inquisitor', kind: 'boss', at: 0.2, from: [300, 640], to: [620, 790], speed: 44 },
  ],
});
