import type { FxEngine } from '../FxEngine';
import { BOSS_BULWARK, BOSS_SLAM, FROST_CRYSTALS, ICE_LANCE } from './bossFx';
import { BOSS_FORTIFY, BOSS_REGEN, BOSS_ROAR, BOSS_SENTENCE, BREACH_GRIP, BROKEN_OATH, INK_JET, EXECUTION_CUT, STORM_BOLT, THROWN_DAGGER } from './bossMore';
import { QUAKE_BREAK, QUAKE_RUN, RED_COLUMN, SKY_BANDS } from './bossUltimates';
import { BREAK_GUARD } from './breakGuard';
import { skillFxRecipe, skillMoveFxRecipe } from '../fxSkills';
import { playDrawnShape, warmDrawnShapes, type DrawnCompile, type DrawnPlace, type DrawnShape } from './drawnFx';
import { FLAME_COLUMN, FLAME_STREAM } from './flameWave';
import { BIND_BANDS, CRUSH_WAVE, DRAGON_BREATH, HEAVY_BLOW, HEX_SIGIL, VENOM_FANGS, VOID_BOLT, VOID_END } from './enemyFx';
import { HERO_CASTER_SHAPES } from './heroCasters';
import { HERO_FRONTLINE_SHAPES } from './heroFrontline';
import { HERO_SKIRMISH_SHAPES } from './heroSkirmish';
import { PROVOKED, RAMPART_SHIELD } from './oathwall';
import { ULTIMATE_CASTERS_SHAPES } from './ultimateCasters';
import { ULTIMATE_FRONTLINE_SHAPES } from './ultimateFrontline';
import { ULTIMATE_SKIRMISH_SHAPES } from './ultimateSkirmish';
import { AIM_LOCK, ARROW_FLIGHT, PIERCE_SHOT } from './preciseShot';

/** Every drawn shape, in groups: one line per group so that the chantiers that fill them do not meet in this file. */
export const ALL_DRAWN_SHAPES: readonly DrawnShape[] = [
  BREAK_GUARD, RAMPART_SHIELD, PROVOKED, FLAME_STREAM, FLAME_COLUMN, AIM_LOCK, ARROW_FLIGHT, PIERCE_SHOT, BOSS_SLAM, BOSS_BULWARK, ICE_LANCE, FROST_CRYSTALS, THROWN_DAGGER, BOSS_ROAR, BOSS_FORTIFY, BOSS_REGEN, STORM_BOLT, BOSS_SENTENCE, BROKEN_OATH, INK_JET, BREACH_GRIP, EXECUTION_CUT, QUAKE_RUN, QUAKE_BREAK, SKY_BANDS, RED_COLUMN, HEAVY_BLOW, CRUSH_WAVE, VOID_BOLT, VOID_END, HEX_SIGIL, VENOM_FANGS, BIND_BANDS, DRAGON_BREATH,
  ...HERO_FRONTLINE_SHAPES,
  ...HERO_CASTER_SHAPES,
  ...HERO_SKIRMISH_SHAPES,
  ...ULTIMATE_FRONTLINE_SHAPES,
  ...ULTIMATE_CASTERS_SHAPES,
  ...ULTIMATE_SKIRMISH_SHAPES,
];

export const DRAWN_SHAPES: ReadonlyMap<string, DrawnShape> = new Map(ALL_DRAWN_SHAPES.map((shape) => [shape.id, shape]));

/** The shapes these skills draw, their departure and arrival included, each once. */
export function drawnShapesOfSkills(skillIds: readonly string[]): DrawnShape[] {
  const shapes = new Set<DrawnShape>();
  for (const id of skillIds) {
    for (const recipe of [skillFxRecipe(id), skillMoveFxRecipe(id, 'depart'), skillMoveFxRecipe(id, 'arrive')]) {
      for (const step of recipe?.steps ?? []) {
        const shape = step.kind === 'drawn' ? DRAWN_SHAPES.get(String(step.p?.shape)) : undefined;
        if (shape) shapes.add(shape);
      }
    }
  }
  return [...shapes];
}

/** Prepares the effects of the skills present in a fight, and only those: each as soon as it is ready. */
export async function warmSkillFx(engine: FxEngine, skillIds: readonly string[], compile: DrawnCompile): Promise<void> {
  await Promise.all(drawnShapesOfSkills(skillIds).map((shape) => warmDrawnShapes(engine, [shape], compile)));
}

export function playDrawnFx(engine: FxEngine, id: string, place: DrawnPlace): void {
  const shape = DRAWN_SHAPES.get(id);
  if (shape) playDrawnShape(engine, shape, place);
}
