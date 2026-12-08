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

/** 0: the game as it is. 1: the accent trial. 2: Break Guard drawn as one effect (`study/breakGuardDrawn.ts`). */
export type FxTrialMode = 0 | 1 | 2;

/** The trial asked for on this page or on the game page that holds the combat frame. Never in a build. */
export function fxTrialMode(win: Window | undefined = typeof window === 'undefined' ? undefined : window): FxTrialMode {
  if (!import.meta.env.DEV || !win) return 0;
  const asked = (search: string): string | null => new URLSearchParams(search).get('fxtest');
  try {
    const value = asked(win.location.search) ?? (win.parent !== win ? asked(win.parent.location.search) : null);
    return value === null ? 0 : value === '2' ? 2 : 1;
  } catch { return 0; }
}

/** The drawn study replaces the blow, the star and the sparks; the written light and shake stay. */
function drawnRecipe(recipe: FxRecipe): FxRecipe {
  const kept = recipe.steps.filter((step) => step.kind === 'light' || step.kind === 'shake');
  return { ...recipe, steps: [{ at: 0, kind: 'drawn', anchor: 'targetChest' }, ...kept] };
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

export function applyFxTrial(recipe: FxRecipe, mode: FxTrialMode = fxTrialMode()): FxRecipe {
  if (mode === 0) return recipe;
  if (mode === 2) return recipe.id === 'w_break_guard' ? drawnRecipe(recipe) : recipe;
  if (FX_TRIAL_BOUNCE_SKILLS.has(recipe.id)) return { ...recipe, steps: bounceSteps(recipe) };
  if (FX_TRIAL_HITSTOP_SKILLS.has(recipe.id)) return { ...recipe, steps: [...recipe.steps, ...blowSteps(recipe)] };
  return recipe;
}
