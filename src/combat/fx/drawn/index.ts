import type { FxEngine } from '../FxEngine';
import { BOSS_BULWARK, BOSS_SLAM, FROST_CRYSTALS, ICE_LANCE } from './bossFx';
import { BREAK_GUARD } from './breakGuard';
import { playDrawnShape, warmDrawnShapes, type DrawnPlace, type DrawnShape } from './drawnFx';
import { FLAME_COLUMN, FLAME_STREAM } from './flameWave';
import { PROVOKED, RAMPART_SHIELD } from './oathwall';
import { AIM_LOCK, ARROW_FLIGHT, PIERCE_SHOT } from './preciseShot';

export const DRAWN_SHAPES: ReadonlyMap<string, DrawnShape> = new Map(
  [BREAK_GUARD, RAMPART_SHIELD, PROVOKED, FLAME_STREAM, FLAME_COLUMN, AIM_LOCK, ARROW_FLIGHT, PIERCE_SHOT, BOSS_SLAM, BOSS_BULWARK, ICE_LANCE, FROST_CRYSTALS].map((shape) => [shape.id, shape]),
);

export function warmDrawnFx(engine: FxEngine): void {
  warmDrawnShapes(engine, [...DRAWN_SHAPES.values()]);
}

export function playDrawnFx(engine: FxEngine, id: string, place: DrawnPlace): void {
  const shape = DRAWN_SHAPES.get(id);
  if (shape) playDrawnShape(engine, shape, place);
}
