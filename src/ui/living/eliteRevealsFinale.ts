import { POST_DEMO_PROVISIONAL_SCENES } from '../../campaign/plateaux/postDemoPresentation';
import { FIRE } from '../opening/openingPainters';
import { ARENA_SCENE } from './finaleMoments';
import { driftingPuffs } from './livingAtmosphere';
import type { MomentScene } from './postDemoScenes';
import { depthFrom, eliteReveal } from './bossRevealKit';

/**
 * The Tournament's champions entering the arena before their bout (set 1.28.0), on the arena's own scene (its sand, its
 * banners, its stands' fires, its depth: a person is about 66 px at the foot of the wall, OD-2026-12-15-B). The Raven's
 * champion is the pilot: one short shot, no word, he comes in by the great portcullis with his scout behind him. The Wolf's
 * champion comes in by the gate at the left of the wall and the Phoenix's by the gate at the right.
 */
export const FINALE_RAVEN_BOUT_REVEAL = eliteReveal({
  id: 'finale_raven_bout_reveal', label: 'Le champion du Corbeau entre', scene: ARENA_SCENE, seed: 9701,
  // The highest row a figure's feet may stand on in this painting: the floor, never a step, a dais or a ledge above it.
  floorY: 660,
  // The empty arena under the banners of the eight clans, the great gate at the foot of the wall; the camera comes down onto the sand.
  shot: { from: { x: 790, y: 470, zoom: 1.3 }, to: { x: 790, y: 700, zoom: 1.75 }, seconds: 9, vanishing: { x: 790, y: 560 } },
  // The champion walks out of the gate's shadow onto the sand, the scout a step behind and to his side.
  entries: [
    { id: 'raven_champion', kind: 'elite', at: 0.2, from: [788, 668], to: [812, 792], speed: 30 },
    { id: 'raven_scout', kind: 'escort', at: 0.9, from: [744, 672], to: [694, 784], speed: 30 },
  ],
});

export const FINALE_WOLF_BOUT_REVEAL = eliteReveal({
  id: 'finale_wolf_bout_reveal', label: 'Le champion du Loup entre', scene: ARENA_SCENE, seed: 9711,
  floorY: 660,
  // The stands and the gate at the left of the wall; the camera comes down onto the sand on that side.
  shot: { from: { x: 590, y: 480, zoom: 1.3 }, to: { x: 450, y: 700, zoom: 1.75 }, seconds: 9, vanishing: { x: 450, y: 560 } },
  // The champion comes out of the left-hand gate onto the sand, the hunter at his side.
  entries: [
    { id: 'wolf_champion', kind: 'elite', at: 0.2, from: [208, 668], to: [440, 792], speed: 48 },
    { id: 'wolf_hunter', kind: 'escort', at: 0.9, from: [160, 672], to: [330, 786], speed: 44 },
  ],
});

export const FINALE_PHOENIX_BOUT_REVEAL = eliteReveal({
  id: 'finale_phoenix_bout_reveal', label: 'Le champion du Phénix entre', scene: ARENA_SCENE, seed: 9721,
  floorY: 660,
  // The stands and the gate at the right of the wall; the camera comes down onto the sand on that side.
  shot: { from: { x: 946, y: 480, zoom: 1.3 }, to: { x: 1086, y: 700, zoom: 1.75 }, seconds: 9, vanishing: { x: 1086, y: 560 } },
  // The champion comes out of the right-hand gate onto the sand, the guardian at his side.
  entries: [
    { id: 'phoenix_champion', kind: 'elite', at: 0.2, from: [1328, 668], to: [1096, 792], speed: 48 },
    { id: 'phoenix_guardian', kind: 'escort', at: 0.9, from: [1380, 672], to: [1210, 786], speed: 44 },
  ],
});

/**
 * The ruined square under its smoke: the cart's wheel at the right is about 1.2 m, about 170 px at y 800, and the crate at
 * the left about 0.8 m, about 90 px at y 650, so a hero is read at about 190 px on the cobbles (y 740), a little larger
 * toward the camera.
 */
const SQUARE_SCENE: MomentScene = {
  image: POST_DEMO_PROVISIONAL_SCENES.finale_trapped_citizens!.image!,
  depth: depthFrom(740, 190, 0.0012),
  // Ash light from above and the fires of the city, warm, from below.
  light: {
    top: [208, 196, 196], middle: [176, 150, 142], bottom: [92, 76, 80], rim: [255, 170, 110], rimAlpha: 0.36, rimOffset: [0, -1],
    shadowFrom: { x: 760, y: 120 }, shadowReach: 0.34, shadowAlpha: 0.28,
  },
  lights: [{ x: 120, y: 360, radius: 80, color: FIRE, power: 0.14, seed: 201 }, { x: 1480, y: 350, radius: 80, color: FIRE, power: 0.14, seed: 202 }],
  weather: (seed) => [driftingPuffs({ seed: seed + 1, count: 12, region: { x0: 0, x1: 1536, y0: 150, y1: 760 }, size: [160, 300], speed: 8, color: [120, 110, 112], alpha: 0.14, rise: 6 })],
  motes: { count: 50, color: [230, 200, 180], amount: 0.5 },
};

export const FINALE_DEMON_SQUARE_REVEAL = eliteReveal({
  id: 'finale_demon_square_reveal', label: 'Le démon de la place', scene: SQUARE_SCENE, seed: 9731,
  // The highest row a figure's feet may stand on in this painting: the cobbles, never the mound of rubble above them.
  floorY: 760,
  // The mounds of brick and timber under the smoke; the camera comes down onto the cobbles.
  shot: { from: { x: 780, y: 650, zoom: 1.05 }, to: { x: 760, y: 740, zoom: 1.15 }, seconds: 9, vanishing: { x: 760, y: 700 } },
  // The brute comes out of the rubble's shadow across the cobbles, a demon of the breach behind him.
  entries: [
    { id: 'demon_brute', kind: 'animal', at: 0.2, from: [1000, 770], to: [760, 810], speed: 52 },
    { id: 'breach_demon', kind: 'animal', at: 0.9, from: [1100, 776], to: [940, 836], speed: 48 },
  ],
});
