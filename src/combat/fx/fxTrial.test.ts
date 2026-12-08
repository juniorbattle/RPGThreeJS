// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { skillFxRecipe } from './fxSkills';
import { applyFxTrial, FX_TRIAL_HITSTOP, FX_TRIAL_HOLD_AFTER, fxTrialMode } from './fxTrial';

describe('impact trial on three skills', () => {
  it('stays off unless the address asks for it', () => {
    expect(fxTrialMode()).toBe(0);
    const recipe = skillFxRecipe('w_break_guard')!;
    expect(applyFxTrial(recipe)).toBe(recipe);
  });

  it('freezes the two blows as they land and lets the shield dome overshoot', () => {
    for (const id of ['w_break_guard', 'n_flame_wave']) {
      const recipe = skillFxRecipe(id)!, tried = applyFxTrial(recipe, 1);
      expect(tried.steps.slice(recipe.steps.length).map((step) => step.kind)).toEqual(['flash', 'star', 'ring', 'shake', 'slowmo']);
      // the freeze waits for the star to be drawn
      expect(tried.steps.at(-1)).toMatchObject({ at: recipe.impactAt + FX_TRIAL_HOLD_AFTER, kind: 'slowmo', p: { ...FX_TRIAL_HITSTOP } });
    }
    const domes = applyFxTrial(skillFxRecipe('p_oathwall')!, 1).steps.filter((step) => step.kind === 'dome');
    expect(domes.length).toBeGreaterThan(0);
    expect(domes.every((step) => step.p?.bounce === true)).toBe(true);
  });

  it('draws Break Guard alone in the second trial, keeping its light and shake', () => {
    const drawn = applyFxTrial(skillFxRecipe('w_break_guard')!, 2);
    expect(drawn.steps.map((step) => step.kind)).toEqual(['drawn', 'light', 'shake']);
    const other = skillFxRecipe('n_flame_wave')!;
    expect(applyFxTrial(other, 2)).toBe(other);
  });

  it('changes no other skill', () => {
    const recipe = skillFxRecipe('n_teleport') ?? skillFxRecipe('p_holy_strike')!;
    expect(applyFxTrial(recipe, 1)).toBe(recipe);
  });
});
