import type { FxRecipe, FxStep } from './fxRecipes';

/**
 * Trial of two impact rules read in a pixel VFX reference (operator, 2026-12-07), on three skills only: a short freeze
 * when a blow lands, and a shield dome that overshoots its size before it settles. Development only, behind
 * `?fxtest=1` on the game or combat address, so the operator compares in play; the game is unchanged without it.
 * Presentation only: no damage, timing of the rules, save or sound changes.
 */
export const FX_TRIAL_HITSTOP = Object.freeze({ scale: 0.02, duration: 0.09 });
export const FX_TRIAL_HITSTOP_SKILLS: ReadonlySet<string> = new Set(['w_break_guard', 'n_flame_wave']);
export const FX_TRIAL_BOUNCE_SKILLS: ReadonlySet<string> = new Set(['p_oathwall']);

export function fxTrialEnabled(win: Window | undefined = typeof window === 'undefined' ? undefined : window): boolean {
  if (!import.meta.env.DEV || !win) return false;
  const asks = (search: string): boolean => new URLSearchParams(search).has('fxtest');
  try {
    // A fight runs in a frame of the game page: the game's own address counts as well.
    return asks(win.location.search) || (win.parent !== win && asks(win.parent.location.search));
  } catch {
    return false;
  }
}

export function applyFxTrial(recipe: FxRecipe, enabled = fxTrialEnabled()): FxRecipe {
  if (!enabled) return recipe;
  if (FX_TRIAL_BOUNCE_SKILLS.has(recipe.id)) {
    return { ...recipe, steps: recipe.steps.map((step) => (step.kind === 'dome' ? { ...step, p: { ...step.p, bounce: true } } : step)) };
  }
  if (FX_TRIAL_HITSTOP_SKILLS.has(recipe.id)) {
    // The freeze uses the slow-motion hook, which already stays off under reduced motion.
    const freeze: FxStep = { at: recipe.impactAt, kind: 'slowmo', p: { ...FX_TRIAL_HITSTOP }, afterHit: Boolean(recipe.projectile) };
    return { ...recipe, steps: [...recipe.steps, freeze] };
  }
  return recipe;
}
