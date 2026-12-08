// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { skillFxRecipe } from './fxSkills';
import { applyFxTrial, FX_TRIAL_HITSTOP, FX_TRIAL_HOLD_AFTER, fxTrialEnabled } from './fxTrial';

describe('impact trial on three skills', () => {
  it('stays off unless the address asks for it', () => {
    expect(fxTrialEnabled()).toBe(false);
    const recipe = skillFxRecipe('w_break_guard')!;
    expect(applyFxTrial(recipe)).toBe(recipe);
  });

  it('freezes the two blows as they land and lets the shield dome overshoot', () => {
    for (const id of ['w_break_guard', 'n_flame_wave']) {
      const recipe = skillFxRecipe(id)!, tried = applyFxTrial(recipe, true);
      expect(tried.steps.slice(recipe.steps.length).map((step) => step.kind)).toEqual(['flash', 'star', 'ring', 'shake', 'slowmo']);
      // the freeze waits for the star to be drawn
      expect(tried.steps.at(-1)).toMatchObject({ at: recipe.impactAt + FX_TRIAL_HOLD_AFTER, kind: 'slowmo', p: { ...FX_TRIAL_HITSTOP } });
    }
    const domes = applyFxTrial(skillFxRecipe('p_oathwall')!, true).steps.filter((step) => step.kind === 'dome');
    expect(domes.length).toBeGreaterThan(0);
    expect(domes.every((step) => step.p?.bounce === true)).toBe(true);
  });

  it('changes no other skill', () => {
    const recipe = skillFxRecipe('n_teleport') ?? skillFxRecipe('p_holy_strike')!;
    expect(applyFxTrial(recipe, true)).toBe(recipe);
  });
});
