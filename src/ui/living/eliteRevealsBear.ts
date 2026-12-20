import { POST_DEMO_PROVISIONAL_SCENES } from '../../campaign/plateaux/postDemoPresentation';
import { CANDLE, FIRE } from '../opening/openingPainters';
import { driftingPuffs } from './livingAtmosphere';
import type { FigureLight } from './livingFigures';
import type { MomentScene } from './postDemoScenes';
import { depthFrom, eliteReveal } from './bossRevealKit';

/**
 * The Bear's two elite reveals (set 1.28.0), both on the dark vein of the galleries: the corrupted beast coming along the
 * rails out of the right-hand gallery, and the beast of the depths with its skeleton and its rat coming out from between the
 * carts. The vein is read against its crates, its carts and its stairs (a crate or a cart about a metre, about 90 px at the
 * foot of the carts, y 700): a hero is read at about 150 px there and grows a little toward the camera.
 */
const VEIN_LIGHT: FigureLight = {
  top: [222, 184, 142], middle: [176, 138, 108], bottom: [74, 60, 66], rim: [255, 176, 92], rimAlpha: 0.5, rimOffset: [-1, -1],
  shadowFrom: { x: 800, y: 120 }, shadowReach: 0.34, shadowAlpha: 0.28,
};

const VEIN_SCENE: MomentScene = {
  image: POST_DEMO_PROVISIONAL_SCENES.bear_dark_vein!.image!,
  depth: depthFrom(700, 150, 0.0018),
  light: VEIN_LIGHT,
  // The lanterns on their blocks and posts, and the torches along the walkways.
  lights: [
    { x: 230, y: 611, radius: 90, color: FIRE, power: 0.22, seed: 161 }, { x: 684, y: 577, radius: 90, color: FIRE, power: 0.22, seed: 162 },
    { x: 1280, y: 611, radius: 90, color: FIRE, power: 0.22, seed: 163 }, { x: 1141, y: 427, radius: 70, color: CANDLE, power: 0.16, seed: 164 },
    { x: 967, y: 422, radius: 70, color: CANDLE, power: 0.16, seed: 165 }, { x: 172, y: 544, radius: 60, color: CANDLE, power: 0.14, seed: 166 },
  ],
  weather: (seed) => [driftingPuffs({ seed: seed + 1, count: 8, region: { x0: 300, x1: 1300, y0: 480, y1: 720 }, size: [140, 260], speed: 4, color: [200, 170, 140], alpha: 0.1, rise: 3 })],
  motes: { count: 50, color: [255, 220, 170], amount: 0.5 },
};

export const BEAR_CORRUPTED_BEAST_REVEAL = eliteReveal({
  id: 'bear_corrupted_beast_reveal', label: 'La bête corrompue des galeries', scene: VEIN_SCENE, seed: 9801,
  // The highest row a figure's feet may stand on in this painting: the floor below the carts, never a block or a step above it.
  floorY: 705,
  // The rails and the carts under the lanterns; the camera comes down onto the floor of the vein.
  shot: { from: { x: 980, y: 560, zoom: 1.15 }, to: { x: 900, y: 740, zoom: 1.4 }, seconds: 9, vanishing: { x: 900, y: 700 } },
  // The beast comes along the rails out of the dark of the right-hand gallery, a rat running ahead of it.
  entries: [
    { id: 'corrupted_beast', kind: 'animal', at: 0.2, from: [1450, 722], to: [1010, 818], speed: 70 },
    { id: 'cave_rat', kind: 'animal', at: 0.9, from: [1500, 732], to: [1190, 862], speed: 60 },
  ],
});

export const BEAR_GALLERY_GUARDIANS_REVEAL = eliteReveal({
  id: 'bear_gallery_guardians_reveal', label: 'Les gardiens des galeries', scene: VEIN_SCENE, seed: 9811,
  floorY: 705,
  // The carts on their rails at the back of the vein; the camera comes down toward the floor.
  shot: { from: { x: 830, y: 570, zoom: 1.15 }, to: { x: 800, y: 740, zoom: 1.4 }, seconds: 9, vanishing: { x: 820, y: 700 } },
  // The beast of the depths comes forward from between the carts, a skeleton behind it and a rat at its flank.
  entries: [
    { id: 'depth_beast', kind: 'animal', at: 0.2, from: [830, 716], to: [770, 850], speed: 38 },
    { id: 'skeleton', kind: 'animal', at: 0.8, from: [920, 722], to: [980, 866], speed: 38 },
    { id: 'cave_rat', kind: 'animal', at: 1.0, from: [740, 718], to: [570, 884], speed: 52 },
  ],
});
