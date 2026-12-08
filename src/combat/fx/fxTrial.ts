import type { FxRecipe, FxStep } from './fxRecipes';

/**
 * Development trial, behind `?fxtest=1` only: a heavy accent on two blows (flash, shock ring, large star, then a freeze
 * once they are drawn) and a shield dome that overshoots and throws a ring as it settles. The ideas come from the
 * motion rules of pixel-vfx-codex (no code taken).
 */
export const FX_TRIAL_HITSTOP = Object.freeze({ scale: 0.02, duration: 0.22 });
/** Seconds between the hit and the freeze: a star born on the hit is still a dot, so freezing there shows nothing. */
export const FX_TRIAL_HOLD_AFTER = 0.07;
export const FX_TRIAL_HITSTOP_SKILLS: ReadonlySet<string> = new Set(['w_break_guard', 'n_flame_wave']);
export const FX_TRIAL_BOUNCE_SKILLS: ReadonlySet<string> = new Set(['p_oathwall']);

/** True when the trial is asked for on this page or on the game page that holds the combat frame. Never in a build. */
export function fxTrialEnabled(win: Window | undefined = typeof window === 'undefined' ? undefined : window): boolean {
  if (!import.meta.env.DEV || !win) return false;
  const asks = (search: string): boolean => new URLSearchParams(search).has('fxtest');
  try { return asks(win.location.search) || (win.parent !== win && asks(win.parent.location.search)); } catch { return false; }
}

function blowSteps(recipe: FxRecipe): FxStep[] {
  const at = recipe.impactAt, afterHit = Boolean(recipe.projectile);
  return [
    { at, kind: 'flash', p: { opacity: 0.14 }, afterHit },
    { at, kind: 'star', anchor: 'targetChest', p: { size: 2.4, duration: 0.34 }, afterHit },
    { at, kind: 'ring', anchor: 'targetGround', p: { radius: 2.4, duration: 0.42 }, afterHit },
    { at, kind: 'shake', p: { magnitude: 0.5, duration: 0.3 }, afterHit },
    { at: at + FX_TRIAL_HOLD_AFTER, kind: 'slowmo', p: { ...FX_TRIAL_HITSTOP }, afterHit },
  ];
}

function bounceSteps(recipe: FxRecipe): FxStep[] {
  return recipe.steps.flatMap((step): FxStep[] => {
    if (step.kind !== 'dome') return [step];
    const radius = Number(step.p?.radius ?? 1.1);
    return [
      { ...step, p: { ...step.p, bounce: true } },
      { ...step, at: step.at + 0.22, kind: 'ring', anchor: step.anchor, p: { radius: radius * 2, duration: 0.45 } },
    ];
  });
}

export function applyFxTrial(recipe: FxRecipe, enabled = fxTrialEnabled()): FxRecipe {
  if (!enabled) return recipe;
  if (FX_TRIAL_BOUNCE_SKILLS.has(recipe.id)) return { ...recipe, steps: bounceSteps(recipe) };
  if (FX_TRIAL_HITSTOP_SKILLS.has(recipe.id)) return { ...recipe, steps: [...recipe.steps, ...blowSteps(recipe)] };
  return recipe;
}
