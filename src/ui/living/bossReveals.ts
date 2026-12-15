import { resolvePixelSheet } from '../../combat/pixel/PixelSpriteSheets';
import { BEAR_PROVISIONAL_SCENES } from '../../campaign/plateaux/bear/bearPresentation';
import { CANDLE, FIRE } from '../opening/openingPainters';
import { celestialGlow, driftingPuffs } from './livingAtmosphere';
import type { LivingScript } from './LivingTableauPlayer';
import { momentScript, type MomentScene } from './postDemoScenes';
import type { Walker } from './livingFigures';

/**
 * The boss reveals (set 1.27.0, "Boss reveals", OD-2026-12-15-C): silent living tableaux that show a boss and its escort
 * before the combat, on the approved painting of the combat's pre-combat dialogue. Each shows only the facts of the
 * operator's table (see `BOSS_REVEALS`), never what the dialogue says. No caption, no figure of the company. The Bear's
 * trial is the pilot; the twelve others are built only on the operator's acceptance of its manner.
 *
 * A figure is the size of its painting (OD-2026-12-15-B). The depth of a scene says how tall a hero stands there; a boss
 * and an escort are then sized as a ratio of that hero, whatever the height of their own sprite (`statureFor`).
 */

const walk = (id: string, at: number, from: readonly [number, number], to: readonly [number, number], speed: number, facing: Walker['facing'], stature: number): Walker =>
  ({ id, at, from, to, facing, speed, stature });

/** The visible height of a hero's idle frame, in sprite pixels: the body every scene depth is read against. */
const HERO_BODY = (() => { const bounds = resolvePixelSheet('alistair')!.idleBoundsPx; return bounds.bottom - bounds.top; })();

/** The stature that makes a figure `ratio` times as tall as a hero at the same place, whatever its own sprite's height. */
export function statureFor(id: string, ratio: number): number {
  const bounds = resolvePixelSheet(id)!.idleBoundsPx;
  return Math.round((ratio * HERO_BODY / (bounds.bottom - bounds.top)) * 1000) / 1000;
}

/** A boss is imposing without being a giant; its escort stands at the height of a man. */
export const BOSS_RATIO = 1.25, ESCORT_RATIO = 1;

// ——— The Bear: Borin and his warriors, after `bear_borin_pre_combat`. ———

const BORIN = BEAR_PROVISIONAL_SCENES.bear_borin_pre_combat!.image!;

/**
 * The terrace of the Bear's palace, read against two measured objects: the double door at the head of the steps is about
 * 300 px high at its foot (y 490) and about 3.2 m, so a person of 1.75 m is about 164 px there; the five steps are about
 * 100 px high for about 0.9 m, so about 194 px at their middle (y 545). A hero is read at about 183 px on the steps, and a
 * little larger toward the camera.
 */
export const borinDepth = (y: number): number => 1.6 + Math.max(0, y - 545) * 0.002;

const BORIN_SCENE: MomentScene = {
  image: BORIN,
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

export const BEAR_BORIN_REVEAL = momentScript({
  id: 'bear_borin_reveal',
  label: 'Borin paraît',
  scene: BORIN_SCENE,
  shots: [
    // The shut doors of the hall between their two braziers, the fire breathing on the stone; the camera draws a little back.
    { id: 'borin_doors', seconds: 5, from: { x: 430, y: 330, zoom: 1.9 }, to: { x: 470, y: 420, zoom: 1.5 }, held: { x: 450, y: 380, zoom: 1.7 }, vanishing: { x: 430, y: 480 } },
    // Borin steps out of the doorway's shadow at the head of the steps, a warrior on each side; he comes down, they follow.
    // The camera follows him down and settles close on the three, Borin at the centre: that last view is held for the final seconds.
    { id: 'borin_steps', seconds: 12, from: { x: 470, y: 470, zoom: 1.5 }, to: { x: 650, y: 610, zoom: 1.32 }, vanishing: { x: 430, y: 480 }, cast: true },
  ],
  actors: [
    walk('bear_warrior', 0.7, [350, 500], [490, 628], 48, 'RIGHT', statureFor('bear_warrior', ESCORT_RATIO)),
    walk('bear_warrior', 0.9, [515, 500], [780, 650], 48, 'LEFT', statureFor('bear_warrior', ESCORT_RATIO)),
    walk('borin', 0.2, [432, 497], [640, 690], 46, 'RIGHT', statureFor('borin', BOSS_RATIO)),
  ],
  sheets: ['borin', 'bear_warrior'],
  portraits: [],
  seed: 9301,
});

/** The reveals whose script is built, by id (the pilot first; the others wait for the operator's judgement of its manner). */
export const BOSS_LIVING_TABLEAUX: Readonly<Record<string, LivingScript>> = Object.freeze({
  bear_borin_reveal: BEAR_BORIN_REVEAL,
});
