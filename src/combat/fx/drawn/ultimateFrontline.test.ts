import { describe, expect, it } from 'vitest';
import { skillFxRecipe } from '../fxSkills';
import { ULTIMATE_FRONTLINE_SHAPES } from './ultimateFrontline';
import { DRAWN_SHAPES } from './index';

const shapesOf = (id: string) => skillFxRecipe(id)!.steps.filter((step) => step.kind === 'drawn').map((step) => step.p?.shape);

describe('frontline hero Ultimates, drawn in the light style', () => {
  const EXPECTED: Record<string, string[]> = {
    w_lion_surge: ['lionRoar', 'lionSurge', 'lionClaws', 'lionRift'],
    p_radiant_judgement: ['judgeCrown', 'judgeColumn', 'judgeSmite', 'judgeMend'],
    d_devouring_eclipse: ['eclipseGather', 'eclipseSun', 'eclipseBite', 'eclipseBlast', 'eclipseDrain'],
    l_firmament_lance: ['lanceRaise', 'lanceLine', 'lanceFall', 'lancePierce'],
  };

  it('draws every Ultimate of the group with its own shapes, all registered', () => {
    for (const [id, shapes] of Object.entries(EXPECTED)) {
      expect([...shapesOf(id)].sort(), id).toEqual([...shapes].sort());
      for (const shape of shapes) expect(DRAWN_SHAPES.has(shape), `${id}: ${shape}`).toBe(true);
    }
  });

  it('registers exactly the shapes the group draws, each once', () => {
    const ids = ULTIMATE_FRONTLINE_SHAPES.map((shape) => shape.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual(Object.values(EXPECTED).flat().sort());
  });

  it('keeps the timing and the spotlight punctuation of each Ultimate', () => {
    const IMPACT: Record<string, number> = { w_lion_surge: 0.95, p_radiant_judgement: 1.05, d_devouring_eclipse: 1.25, l_firmament_lance: 1.0 };
    for (const [id, at] of Object.entries(IMPACT)) {
      const recipe = skillFxRecipe(id)!;
      expect(recipe.impactAt, id).toBe(at);
      expect(recipe.cinematic, id).toBe(true);
      for (const kind of ['slowmo', 'punch', 'flash', 'shake', 'light'] as const) expect(recipe.steps.some((step) => step.kind === kind), `${id}: ${kind}`).toBe(true);
    }
    expect(skillFxRecipe('p_radiant_judgement')!.steps.filter((step) => step.kind === 'drawn' && step.side === 'foe' || step.side === 'ally').length).toBe(2);
  });

  it('gives each shape room below the ground for its floor strokes', () => {
    for (const shape of ULTIMATE_FRONTLINE_SHAPES.filter((entry) => entry.mode === 'upright' && (entry.lift ?? 0) > 0)) {
      expect(shape.height / 2 - (shape.lift ?? 0), shape.id).toBeGreaterThanOrEqual(0.79);
    }
  });
});
