import { resolvePixelSheet } from '../../combat/pixel/PixelSpriteSheets';
import type { CameraKey } from '../opening/openingShots';
import type { MomentScript, MomentScene, MomentShot } from './postDemoScenes';
import { momentScript } from './postDemoScenes';
import type { DepthScale, Walker } from './livingFigures';

/**
 * What every boss reveal shares (set 1.27.0, "Boss reveals", OD-2026-12-15-C): the two-shot form, the sizes and the
 * walkers. A reveal is a place shot with no figure (the facts of its painting, the camera moving), then a second shot where
 * the boss comes out of its shadow with its escort behind, the camera follows and settles close on them for the last
 * seconds. Silent, 17 s, presentation only.
 *
 * A figure is the size of its painting (OD-2026-12-15-B). The depth of a scene says how tall a hero stands there; a boss
 * and a human escort are sized as a ratio of that hero, whatever the height of their own sprite (`statureFor`).
 */

/** The visible height of a hero's idle frame, in sprite pixels: the body every scene depth is read against. */
const HERO_BODY = (() => { const bounds = resolvePixelSheet('alistair')!.idleBoundsPx; return bounds.bottom - bounds.top; })();

/** The stature that makes a figure `ratio` times as tall as a hero at the same place, whatever its own sprite's height. */
export function statureFor(id: string, ratio: number): number {
  const bounds = resolvePixelSheet(id)!.idleBoundsPx;
  return Math.round((ratio * HERO_BODY / (bounds.bottom - bounds.top)) * 1000) / 1000;
}

/** A boss is imposing without being a giant; its human escort stands at the height of a man. An elite that is a person stands between (set 1.28.0). */
export const BOSS_RATIO = 1.25, ESCORT_RATIO = 1, ELITE_RATIO = 1.15;

/** A beast of the escort whose sheet reads too large beside a man: a coiled serpent a metre high would be a monster. */
export const ANIMAL_SCALE: Readonly<Record<string, number>> = { venom_serpent: 0.7, cave_rat: 0.6, forest_spider: 0.8, demon_brute: 0.85 };

/**
 * The three kinds of figure a reveal draws. An animal of the escort (a wolf, a serpent) keeps the scale of its own sheet
 * (the serpent a little reduced, `ANIMAL_SCALE`): a wolf as tall as a man would be false, so the contract's "an escort one
 * time" reads for the men.
 */
export type Kind = 'boss' | 'elite' | 'escort' | 'animal';

const RATIO_OF = { boss: BOSS_RATIO, elite: ELITE_RATIO, escort: ESCORT_RATIO } as const;

export type Point = readonly [number, number];
export interface Entry { id: string; kind: Kind; at: number; from: Point; to: Point; speed: number; facing?: Walker['facing'] }

/** A hero's depth that grows linearly below an anchor row: `hero` is a hero's height on screen at that row, in painting px. */
export function depthFrom(anchorY: number, heroPx: number, slope: number, floor = 0.3): DepthScale {
  const base = heroPx / (HERO_BODY * 1.3);
  return (y) => Math.max(floor, base + (y - anchorY) * slope);
}

export interface RevealPlan {
  readonly id: string;
  readonly label: string;
  readonly scene: MomentScene;
  readonly seed: number;
  /** The highest painting row a figure's feet may stand on: the floor of the painting, never a step, a dais or a ledge above it. */
  readonly floorY: number;
  /** The place shot: no figure, the camera moves; under reduced motion it holds the middle view. */
  readonly place: { readonly from: CameraKey; readonly to: CameraKey; readonly seconds: number; readonly vanishing: { x: number; y: number } };
  /** The second shot: the boss comes out, the camera follows and settles on the group for the last seconds. */
  readonly follow: { readonly from: CameraKey; readonly to: CameraKey; readonly seconds: number; readonly vanishing: { x: number; y: number } };
  readonly entries: readonly Entry[];
}

const middle = (a: CameraKey, b: CameraKey): CameraKey => ({ x: Math.round((a.x + b.x) / 2), y: Math.round((a.y + b.y) / 2), zoom: Math.round((a.zoom + b.zoom) * 50) / 100 });

export function walkerOf(entry: Entry): Walker {
  const stature = entry.kind === 'animal' ? ANIMAL_SCALE[entry.id] ?? 1 : statureFor(entry.id, RATIO_OF[entry.kind]);
  const facing = entry.facing ?? (entry.to[0] >= entry.from[0] ? 'RIGHT' : 'LEFT');
  return { id: entry.id, at: entry.at, from: entry.from, to: entry.to, facing, speed: entry.speed, stature };
}

/** Each reveal's floor row, by id: the tests read it to keep every walker's feet on the painted floor (a figure above it floats). */
export const REVEAL_FLOOR_Y: Record<string, number> = {};

export function bossReveal(plan: RevealPlan): MomentScript {
  for (const entry of plan.entries) {
    if (entry.from[1] < plan.floorY || entry.to[1] < plan.floorY) throw new Error(`${plan.id}: ${entry.id} would stand above the floor row ${plan.floorY} of its painting`);
  }
  REVEAL_FLOOR_Y[plan.id] = plan.floorY;
  const shots: MomentShot[] = [
    { id: `${plan.id}_place`, seconds: plan.place.seconds, from: plan.place.from, to: plan.place.to, held: middle(plan.place.from, plan.place.to), vanishing: plan.place.vanishing },
    { id: `${plan.id}_follow`, seconds: plan.follow.seconds, from: plan.follow.from, to: plan.follow.to, vanishing: plan.follow.vanishing, cast: true },
  ];
  return momentScript({
    id: plan.id, label: plan.label, scene: plan.scene, shots,
    actors: plan.entries.map(walkerOf), sheets: [...new Set(plan.entries.map((entry) => entry.id))], portraits: [], seed: plan.seed,
  });
}

/**
 * The plan of an elite reveal (set 1.28.0, "Elite reveals", OD-2026-12-20-A): ONE short shot, no place shot, silent. The elite
 * (a person at `ELITE_RATIO`, or a creature at its sheet's scale) comes in on the painting of its place with its companions,
 * the camera follows and settles close on them. 8 to 10 s; the contract allows 12.
 */
export interface EliteRevealPlan {
  readonly id: string;
  readonly label: string;
  readonly scene: MomentScene;
  readonly seed: number;
  /** The highest painting row a figure's feet may stand on: the floor of the painting, never a step, a dais or a ledge above it. */
  readonly floorY: number;
  readonly shot: { readonly from: CameraKey; readonly to: CameraKey; readonly seconds: number; readonly vanishing: { x: number; y: number } };
  readonly entries: readonly Entry[];
}

export function eliteReveal(plan: EliteRevealPlan): MomentScript {
  for (const entry of plan.entries) {
    if (entry.from[1] < plan.floorY || entry.to[1] < plan.floorY) throw new Error(`${plan.id}: ${entry.id} would stand above the floor row ${plan.floorY} of its painting`);
  }
  REVEAL_FLOOR_Y[plan.id] = plan.floorY;
  const shots: MomentShot[] = [{ id: `${plan.id}_entry`, seconds: plan.shot.seconds, from: plan.shot.from, to: plan.shot.to, vanishing: plan.shot.vanishing, cast: true }];
  return momentScript({
    id: plan.id, label: plan.label, scene: plan.scene, shots,
    actors: plan.entries.map(walkerOf), sheets: [...new Set(plan.entries.map((entry) => entry.id))], portraits: [], seed: plan.seed,
  });
}
