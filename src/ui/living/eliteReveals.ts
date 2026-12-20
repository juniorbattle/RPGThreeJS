import type { LivingScript } from './LivingTableauPlayer';
import { FINALE_RAVEN_BOUT_REVEAL } from './eliteRevealsFinale';

/**
 * The elite reveals' scripts that are built (set 1.28.0, "Elite reveals", OD-2026-12-20-A): silent living tableaux that show
 * an elite and its companions at the opening of their combat, on an existing approved painting of the place. Each shows only
 * the facts of the operator's table (see `ELITE_REVEALS`). No caption, no figure of the company. The Raven's champion is the
 * pilot; the nine others are built on the operator's acceptance of its manner.
 */
export { ELITE_RATIO } from './bossRevealKit';

/** The built scripts, by id: a subset of the ten reveals of the table until the operator has accepted the pilot. */
export const ELITE_LIVING_TABLEAUX: Readonly<Record<string, LivingScript>> = Object.freeze({
  finale_raven_bout_reveal: FINALE_RAVEN_BOUT_REVEAL,
});
