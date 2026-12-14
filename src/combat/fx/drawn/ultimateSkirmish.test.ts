import { describe, expect, it } from 'vitest';
import { skillFxRecipe, skillMoveFxRecipe } from '../fxSkills';
import { DRAWN_SHAPES } from './index';
import { ULTIMATE_SKIRMISH_SHAPES } from './ultimateSkirmish';

const shapesOf = (id: string) => skillFxRecipe(id)!.steps.filter((step) => step.kind === 'drawn').map((step) => step.p?.shape);

describe('drawn skirmisher Ultimates', () => {
  const expected: Record<string, string[]> = {
    a_zenith_arrow: ['zenRise', 'zenFall', 'zenBlow'],
    ni_silent_assassin: ['silDark', 'silCuts'],
    ro_fault_breaker: ['fbGather', 'fbSwing', 'fbBreak'],
    ar_artillery_barrage: ['arMuzzle', 'arShell', 'arMuzzle', 'arShell', 'arMuzzle', 'arShell', 'arPyre'],
  };

  it('give each of the four Ultimates its own drawn shapes, all registered', () => {
    for (const [id, shapes] of Object.entries(expected)) {
      expect(shapesOf(id), id).toEqual(shapes);
      for (const shape of shapes) expect(DRAWN_SHAPES.has(String(shape)), `${id}: ${shape}`).toBe(true);
    }
  });

  it('use every shape of the group, and each in one skill only (the Ninja also draws its two moves)', () => {
    const moves = ['depart', 'arrive'].flatMap((phase) => skillMoveFxRecipe('ni_silent_assassin', phase as 'depart' | 'arrive')!.steps.map((step) => step.p?.shape));
    expect(moves).toEqual(['silDepart', 'silArrive']);
    const all = [...new Set(Object.values(expected).flat()), ...moves];
    expect([...ULTIMATE_SKIRMISH_SHAPES.map((shape) => shape.id)].sort()).toEqual([...all].sort());
  });

  it('keep the impact time, the duration and the spotlight of the old recipes', () => {
    const timing: Record<string, [number, number]> = { a_zenith_arrow: [1.05, 1.9], ni_silent_assassin: [1.05, 1.85], ro_fault_breaker: [0.95, 1.9], ar_artillery_barrage: [1.0, 2.15] };
    for (const [id, [impactAt, duration]] of Object.entries(timing)) {
      const recipe = skillFxRecipe(id)!;
      expect(recipe.impactAt, id).toBe(impactAt);
      expect(recipe.duration, id).toBe(duration);
      expect(recipe.cinematic, id).toBe(true);
      for (const kind of ['slowmo', 'punch']) expect(recipe.steps.some((step) => step.kind === kind), `${id}: ${kind}`).toBe(true);
    }
    expect(skillFxRecipe('ar_artillery_barrage')!.flashElement).toBe('fire');
  });

  it('leave no procedural body effect where a drawn shape carries it', () => {
    for (const id of Object.keys(expected)) {
      const steps = skillFxRecipe(id)!.steps.filter((step) => !['drawn', 'shake', 'flash', 'sfx', 'slowmo', 'punch', 'light'].includes(step.kind));
      expect(steps.map((step) => step.kind), id).toEqual([]);
    }
  });
});
