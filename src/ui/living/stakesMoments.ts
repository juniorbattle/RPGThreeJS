import { BEAR_PROVISIONAL_SCENES } from '../../campaign/plateaux/bear/bearPresentation';
import { GRAIN, seeded } from '../opening/openingLayer';
import { CANDLE, FIRE, type PaintFrame } from '../opening/openingPainters';
import { celestialGlow, driftingPuffs } from './livingAtmosphere';
import type { LivingScript } from './LivingTableauPlayer';
import { momentScript, type MomentScene, type Weather } from './postDemoScenes';
import type { Walker } from './livingFigures';

/**
 * The stakes moments (set 1.26.0, "Stakes moments", OD-2026-12-15-A): silent living tableaux before the aftermath of a
 * combat fork, on that dialogue's own painting. Each shows only the facts of the operator's table (see
 * `STAKES_MOMENTS`), never what the dialogue says first. No caption. The Bear's seizure is the pilot: the other eight are
 * built once the operator has judged its manner in motion.
 */

const walk = (id: string, at: number, from: readonly [number, number], to: readonly [number, number], speed = 50): Walker =>
  ({ id, at, from, to, facing: 'RIGHT', speed });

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

/** The stakes moments whose script is built, by id. Only these play; the others go straight to their dialogue. */
export const STAKES_LIVING_TABLEAUX: Readonly<Record<string, LivingScript>> = Object.freeze({
  [BEAR_MINES_SEIZURE.id]: BEAR_MINES_SEIZURE,
});
