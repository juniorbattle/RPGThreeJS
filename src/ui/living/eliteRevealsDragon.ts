import { POST_DEMO_PROVISIONAL_SCENES } from '../../campaign/plateaux/postDemoPresentation';
import { FIRE } from '../opening/openingPainters';
import { driftingPuffs } from './livingAtmosphere';
import type { MomentScene } from './postDemoScenes';
import { depthFrom, eliteReveal } from './bossRevealKit';

/**
 * The Dragon's two elite reveals (set 1.28.0): the corrupted wyrm coming down the trail below the nest, and the beast under
 * the hold of the Shadows coming out of the Shaman's camp with two wolves. Neither painting has a measured object: the trail
 * is read against its bronze censer (about 0.9 m, about 100 px) and its boulders, the camp against its brazier and its
 * crates, so a hero is read at about 150 px at the foot of the trail (y 640) and 155 px on the camp's ground (y 650).
 */
const TRAIL_SCENE: MomentScene = {
  image: POST_DEMO_PROVISIONAL_SCENES.dragon_young_dragon!.image!,
  depth: depthFrom(640, 150, 0.0015),
  light: {
    top: [250, 244, 236], middle: [220, 212, 204], bottom: [136, 132, 148], rim: [255, 240, 208], rimAlpha: 0.32, rimOffset: [1, -1],
    shadowFrom: { x: 1500, y: 100 }, shadowReach: 0.4, shadowAlpha: 0.26,
  },
  lights: [],
  weather: (seed) => [
    driftingPuffs({ seed: seed + 1, count: 12, region: { x0: 800, x1: 1536, y0: 80, y1: 520 }, size: [180, 320], speed: 6, color: [244, 246, 255], alpha: 0.18, rise: 4 }),
    driftingPuffs({ seed: seed + 2, count: 6, region: { x0: 200, x1: 1000, y0: 600, y1: 900 }, size: [60, 120], speed: 8, color: [232, 226, 200], alpha: 0.1, rise: 10 }),
  ],
  motes: { count: 30, color: [255, 250, 230], amount: 0.3 },
};

export const DRAGON_CORRUPTED_WYRM_REVEAL = eliteReveal({
  id: 'dragon_corrupted_wyrm_reveal', label: 'Le wyrm corrompu descend', scene: TRAIL_SCENE, seed: 9821,
  // The highest row a figure's feet may stand on in this painting: the path, never the stone steps to the nest above it.
  floorY: 630,
  // The steps to the nest and the clouds behind the peaks; the camera comes down along the trail.
  shot: { from: { x: 760, y: 560, zoom: 1.15 }, to: { x: 820, y: 740, zoom: 1.4 }, seconds: 9, vanishing: { x: 760, y: 640 } },
  // The wyrm comes down from the foot of the steps onto the trail, a rat ahead of it.
  entries: [
    { id: 'shadow_wyrm', kind: 'animal', at: 0.2, from: [640, 648], to: [900, 822], speed: 62 },
    { id: 'cave_rat', kind: 'animal', at: 0.9, from: [560, 652], to: [630, 850], speed: 46 },
  ],
});

const CAMP_SCENE: MomentScene = {
  image: POST_DEMO_PROVISIONAL_SCENES.dragon_shaman_traces!.image!,
  depth: depthFrom(650, 155, 0.0015),
  // Cold daylight over the snow, the warm edge of the brazier behind the figures that come from the tents.
  light: {
    top: [236, 238, 250], middle: [200, 204, 220], bottom: [110, 108, 130], rim: [255, 226, 196], rimAlpha: 0.38, rimOffset: [1, -1],
    shadowFrom: { x: 200, y: 150 }, shadowReach: 0.36, shadowAlpha: 0.24,
  },
  lights: [{ x: 1000, y: 590, radius: 80, color: FIRE, power: 0.16, seed: 171 }],
  weather: (seed) => [
    driftingPuffs({ seed: seed + 1, count: 10, region: { x0: 400, x1: 1200, y0: 60, y1: 420 }, size: [160, 300], speed: 6, color: [240, 244, 255], alpha: 0.16, rise: 4 }),
  ],
  motes: { count: 36, color: [240, 244, 255], amount: 0.4 },
};

export const DRAGON_SHADOW_TOUCHED_REVEAL = eliteReveal({
  id: 'dragon_shadow_touched_reveal', label: 'Les bêtes sous l’emprise des Ombres', scene: CAMP_SCENE, seed: 9831,
  floorY: 700,
  // The tents and the black signs at the right of the camp; the camera comes down onto the open ground.
  shot: { from: { x: 1000, y: 580, zoom: 1.15 }, to: { x: 900, y: 740, zoom: 1.4 }, seconds: 9, vanishing: { x: 900, y: 650 } },
  // The beast comes out of the tents' shadow across the ground, two wolves running with it.
  entries: [
    { id: 'corrupted_beast', kind: 'animal', at: 0.2, from: [1230, 706], to: [830, 806], speed: 80 },
    { id: 'wolf', kind: 'animal', at: 0.8, from: [1150, 712], to: [980, 846], speed: 62 },
    { id: 'wolf', kind: 'animal', at: 1.0, from: [1330, 716], to: [700, 830], speed: 110 },
  ],
});
