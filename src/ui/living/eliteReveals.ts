import type { LivingScript } from './LivingTableauPlayer';
import { BEAR_CORRUPTED_BEAST_REVEAL, BEAR_GALLERY_GUARDIANS_REVEAL } from './eliteRevealsBear';
import { DRAGON_CORRUPTED_WYRM_REVEAL, DRAGON_SHADOW_TOUCHED_REVEAL } from './eliteRevealsDragon';
import { FINALE_DEMON_SQUARE_REVEAL, FINALE_PHOENIX_BOUT_REVEAL, FINALE_RAVEN_BOUT_REVEAL, FINALE_WOLF_BOUT_REVEAL } from './eliteRevealsFinale';
import { SCORPION_FLAMEKEEPER_REVEAL, SCORPION_LOST_FAITHFUL_REVEAL } from './eliteRevealsScorpion';

/**
 * The elite reveals' scripts that are built (set 1.28.0, "Elite reveals", OD-2026-12-20-A): silent living tableaux that show
 * an elite and its companions at the opening of their combat, on an existing approved painting of the place. Each shows only
 * the facts of the operator's table (see `ELITE_REVEALS`). No caption, no figure of the company. The Raven's champion is the
 * pilot; the nine others are built on the operator's acceptance of its manner.
 */
export { ELITE_RATIO } from './bossRevealKit';

/** The ten reveals' scripts, by id: the pilot, then the nine built on the operator's acceptance of its manner (2026-12-20). */
export const ELITE_LIVING_TABLEAUX: Readonly<Record<string, LivingScript>> = Object.freeze({
  finale_raven_bout_reveal: FINALE_RAVEN_BOUT_REVEAL,
  finale_wolf_bout_reveal: FINALE_WOLF_BOUT_REVEAL,
  finale_phoenix_bout_reveal: FINALE_PHOENIX_BOUT_REVEAL,
  bear_corrupted_beast_reveal: BEAR_CORRUPTED_BEAST_REVEAL,
  bear_gallery_guardians_reveal: BEAR_GALLERY_GUARDIANS_REVEAL,
  dragon_corrupted_wyrm_reveal: DRAGON_CORRUPTED_WYRM_REVEAL,
  dragon_shadow_touched_reveal: DRAGON_SHADOW_TOUCHED_REVEAL,
  scorpion_flamekeeper_reveal: SCORPION_FLAMEKEEPER_REVEAL,
  scorpion_lost_faithful_reveal: SCORPION_LOST_FAITHFUL_REVEAL,
  finale_demon_square_reveal: FINALE_DEMON_SQUARE_REVEAL,
});
