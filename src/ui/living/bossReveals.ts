import type { LivingScript } from './LivingTableauPlayer';
import { BEAR_BORIN_REVEAL, BEAR_MASTER_SPY_REVEAL, BEAR_MINES_DEFENSE_REVEAL, BEAR_MINES_SEIZURE_REVEAL } from './bossRevealsBear';
import { DRAGON_KAELEN_REVEAL, DRAGON_LAIR_ASSAULT_REVEAL, DRAGON_LAIR_SEIZURE_REVEAL, DRAGON_SHAMAN_REVEAL } from './bossRevealsDragon';
import { FINALE_SERPENT_FINAL_REVEAL } from './bossRevealsFinale';
import { SCORPION_INQUISITOR_REVEAL, SCORPION_PROPHET_REVEAL, SCORPION_TEMPLE_ASSAULT_REVEAL, SCORPION_TEMPLE_SEIZURE_REVEAL } from './bossRevealsScorpion';

/**
 * The boss reveals (set 1.27.0, "Boss reveals", OD-2026-12-15-C): silent living tableaux that show a boss and its escort
 * before the combat, on the approved painting of the combat's pre-combat dialogue. Each shows only the facts of the
 * operator's table (see `BOSS_REVEALS`), never what the dialogue says. No caption, no figure of the company. The Bear's
 * Borin was the pilot; the twelve others were built on the operator's acceptance of its manner (2026-12-15).
 */
export { borinDepth } from './bossRevealsBear';
export { ANIMAL_SCALE, BOSS_RATIO, ESCORT_RATIO, REVEAL_FLOOR_Y, statureFor } from './bossRevealKit';

/** The thirteen reveals' scripts, by id. */
export const BOSS_LIVING_TABLEAUX: Readonly<Record<string, LivingScript>> = Object.freeze({
  bear_mines_defense_reveal: BEAR_MINES_DEFENSE_REVEAL,
  bear_mines_seizure_reveal: BEAR_MINES_SEIZURE_REVEAL,
  dragon_lair_assault_reveal: DRAGON_LAIR_ASSAULT_REVEAL,
  dragon_lair_seizure_reveal: DRAGON_LAIR_SEIZURE_REVEAL,
  scorpion_temple_assault_reveal: SCORPION_TEMPLE_ASSAULT_REVEAL,
  scorpion_temple_seizure_reveal: SCORPION_TEMPLE_SEIZURE_REVEAL,
  finale_serpent_final_reveal: FINALE_SERPENT_FINAL_REVEAL,
  bear_master_spy_reveal: BEAR_MASTER_SPY_REVEAL,
  bear_borin_reveal: BEAR_BORIN_REVEAL,
  dragon_shaman_reveal: DRAGON_SHAMAN_REVEAL,
  dragon_kaelen_reveal: DRAGON_KAELEN_REVEAL,
  scorpion_prophet_reveal: SCORPION_PROPHET_REVEAL,
  scorpion_inquisitor_reveal: SCORPION_INQUISITOR_REVEAL,
});
