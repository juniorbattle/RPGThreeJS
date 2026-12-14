import { describe, expect, it } from 'vitest';
import { skillFxRecipe } from '../fxSkills';
import { DRAWN_SHAPES } from './index';

const shapesOf = (id: string) => skillFxRecipe(id)!.steps.filter((step) => step.kind === 'drawn').map((step) => step.p?.shape);

describe('drawn Ultimates of the casters', () => {
  const expected: Record<string, string[]> = {
    n_dark_meteor: ['meteorCall', 'meteorSeal', 'meteorFall', 'meteorBlast', 'meteorBrand'],
    w_miracle: ['miracleHeaven', 'miracleRise'],
    r_perfect_duality: ['dualitySeal', 'dualityOrbs', 'dualityClash', 'dualityHit', 'dualityMend', 'dualityWard'],
    e_absolute_harmony: ['harmonyCall', 'harmonySeal', 'harmonyThread', 'harmonyAura'],
  };

  it('give each Ultimate its own drawn shapes, all registered', () => {
    for (const [id, shapes] of Object.entries(expected)) {
      expect(shapesOf(id), id).toEqual(shapes);
      for (const shape of shapes) expect(DRAWN_SHAPES.has(shape), `${id}: ${shape}`).toBe(true);
    }
  });

  it('keep the impact time and duration of the old recipes, and stay Ultimates', () => {
    const timing: Record<string, [number, number]> = { n_dark_meteor: [0.02, 1.9], w_miracle: [1.0, 2.2], r_perfect_duality: [0.95, 2.0], e_absolute_harmony: [0.9, 2.05] };
    for (const [id, [impactAt, duration]] of Object.entries(timing)) {
      const recipe = skillFxRecipe(id)!;
      expect(recipe.impactAt, id).toBe(impactAt);
      expect(recipe.duration, id).toBe(duration);
      expect(recipe.cinematic, id).toBe(true);
    }
  });

  it('keep the spotlight punctuation of an Ultimate: slow motion, punch and flash where they were', () => {
    for (const id of ['n_dark_meteor', 'r_perfect_duality']) {
      const kinds = skillFxRecipe(id)!.steps.map((step) => step.kind);
      for (const kind of ['slowmo', 'punch', 'flash', 'shake', 'light', 'ring']) expect(kinds, `${id}: ${kind}`).toContain(kind);
    }
    for (const id of ['w_miracle', 'e_absolute_harmony']) {
      const kinds = skillFxRecipe(id)!.steps.map((step) => step.kind);
      for (const kind of ['punch', 'flash', 'light']) expect(kinds, `${id}: ${kind}`).toContain(kind);
      expect(kinds, `${id}: no blow`).not.toContain('shake');
      expect(kinds, `${id}: no slow motion`).not.toContain('slowmo');
    }
  });

  it('draw the meteor on the clock of the engine shot: same line from the sky to the zone, an invisible shot, the blow after the landing', () => {
    const recipe = skillFxRecipe('n_dark_meteor')!;
    const fall = recipe.steps.find((step) => step.p?.shape === 'meteorFall')!;
    expect(fall.at).toBe(recipe.projectile!.at);
    expect(fall.anchor).toBe(recipe.projectile!.from);
    expect(fall.p?.to).toBe(recipe.projectile!.to);
    expect(recipe.projectile!.size).toBeLessThan(0.05);
    expect(recipe.projectile!.trail).toBe(false);
    for (const shape of ['meteorBlast', 'meteorBrand']) expect(recipe.steps.find((step) => step.p?.shape === shape)?.afterHit, shape).toBe(true);
  });

  it('send help to allies and the blow to foes in the duality', () => {
    const steps = skillFxRecipe('r_perfect_duality')!.steps;
    expect(steps.find((step) => step.p?.shape === 'dualityHit')?.side).toBe('foe');
    expect(steps.find((step) => step.p?.shape === 'dualityMend')?.side).toBe('ally');
  });
});
