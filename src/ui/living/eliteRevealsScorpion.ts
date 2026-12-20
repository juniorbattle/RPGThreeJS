import { POST_DEMO_PROVISIONAL_SCENES } from '../../campaign/plateaux/postDemoPresentation';
import { CANDLE, FIRE } from '../opening/openingPainters';
import { driftingPuffs } from './livingAtmosphere';
import type { MomentScene } from './postDemoScenes';
import { depthFrom, eliteReveal } from './bossRevealKit';

/**
 * The Scorpion's two elite reveals (set 1.28.0): the Phoenix's flame keeper coming to the brazier of the ashes, and the
 * Shadow zealot coming down the track of the Phoenix's steles. The hall is read against the rim of its brazier (about 0.8 m,
 * about 80 px) and its steps, so a hero is about 180 px at the foot of the platform (y 600); the track against its steles
 * (about 2 m, about 200 px at y 640), so a hero is about 150 px there.
 */
const ASHES_SCENE: MomentScene = {
  image: POST_DEMO_PROVISIONAL_SCENES.scorpion_sacred_ashes!.image!,
  depth: depthFrom(600, 180, 0.0015),
  // The glow of the brazier on everything that stands before it; warm stone all around.
  light: {
    top: [255, 228, 180], middle: [228, 190, 146], bottom: [126, 96, 82], rim: [255, 206, 124], rimAlpha: 0.52, rimOffset: [-1, -1],
    shadowFrom: { x: 760, y: 470 }, shadowReach: 0.36, shadowAlpha: 0.28,
  },
  lights: [
    { x: 760, y: 470, radius: 260, color: FIRE, power: 0.26, seed: 181 }, { x: 760, y: 400, radius: 200, color: FIRE, power: 0.2, seed: 182 },
    { x: 300, y: 430, radius: 90, color: CANDLE, power: 0.12, seed: 183 }, { x: 1250, y: 420, radius: 90, color: CANDLE, power: 0.12, seed: 184 },
  ],
  weather: (seed) => [driftingPuffs({ seed: seed + 1, count: 8, region: { x0: 400, x1: 1100, y0: 300, y1: 560 }, size: [120, 240], speed: 5, color: [250, 190, 120], alpha: 0.12, rise: 8 })],
  motes: { count: 60, color: [255, 190, 110], amount: 0.6 },
};

export const SCORPION_FLAMEKEEPER_REVEAL = eliteReveal({
  id: 'scorpion_flamekeeper_reveal', label: 'Le gardien de flamme', scene: ASHES_SCENE, seed: 9841,
  // The highest row a figure's feet may stand on in this painting: the mosaic floor, never the brazier's rim or the steps.
  floorY: 600,
  // The brazier of the ashes under its stone phoenix; the camera comes down onto the mosaic.
  shot: { from: { x: 700, y: 560, zoom: 1.35 }, to: { x: 700, y: 700, zoom: 1.55 }, seconds: 9, vanishing: { x: 760, y: 620 } },
  // The flame keeper comes down from the stairs at the left and takes his place before the brazier, a guardian beside him.
  entries: [
    { id: 'phoenix_flamekeeper', kind: 'elite', at: 0.2, from: [330, 612], to: [700, 722], speed: 70 },
    { id: 'phoenix_guardian', kind: 'escort', at: 0.9, from: [250, 618], to: [560, 762], speed: 62 },
  ],
});

const TRACK_SCENE: MomentScene = {
  image: POST_DEMO_PROVISIONAL_SCENES.scorpion_phoenix_faithful!.image!,
  depth: depthFrom(650, 150, 0.0017),
  light: {
    top: [255, 236, 190], middle: [236, 200, 150], bottom: [150, 116, 92], rim: [255, 214, 140], rimAlpha: 0.4, rimOffset: [-1, -1],
    shadowFrom: { x: 1000, y: 60 }, shadowReach: 0.4, shadowAlpha: 0.26,
  },
  // The little flames in the bowls at the feet of the steles.
  lights: [
    { x: 210, y: 611, radius: 60, color: CANDLE, power: 0.14, seed: 191 }, { x: 1350, y: 618, radius: 60, color: CANDLE, power: 0.14, seed: 192 },
    { x: 512, y: 519, radius: 50, color: CANDLE, power: 0.12, seed: 193 }, { x: 1008, y: 481, radius: 50, color: CANDLE, power: 0.12, seed: 194 },
  ],
  weather: (seed) => [driftingPuffs({ seed: seed + 1, count: 10, region: { x0: 0, x1: 1536, y0: 640, y1: 1000 }, size: [140, 260], speed: 26, color: [240, 206, 150], alpha: 0.14, rise: 2 })],
  motes: { count: 40, color: [255, 230, 170], amount: 0.4 },
};

export const SCORPION_LOST_FAITHFUL_REVEAL = eliteReveal({
  id: 'scorpion_lost_faithful_reveal', label: 'Les fidèles égarés', scene: TRACK_SCENE, seed: 9851,
  // The highest row a figure's feet may stand on in this painting: the track and the sand beside it, near the camera of the steles.
  floorY: 640,
  // The track between the steles toward the far dunes; the camera comes down along it.
  shot: { from: { x: 760, y: 520, zoom: 1.3 }, to: { x: 760, y: 730, zoom: 1.6 }, seconds: 9, vanishing: { x: 760, y: 450 } },
  // The zealot comes down the track from the far end, a serpent and a spider keeping close to him.
  entries: [
    { id: 'shadow_zealot', kind: 'elite', at: 0.2, from: [770, 642], to: [740, 800], speed: 34 },
    { id: 'venom_serpent', kind: 'animal', at: 0.8, from: [880, 648], to: [920, 822], speed: 42 },
    { id: 'forest_spider', kind: 'animal', at: 1.0, from: [650, 650], to: [560, 812], speed: 50 },
  ],
});
