/**
 * OD-2026-12-03-B: a line told by the narrator belongs to no character. It shows no name, portrait or speaker focus,
 * and a scene that opens on it shows its backdrop alone until someone speaks. Presentation only: the authored speaker,
 * text, choices and saves are untouched.
 */

/** `dialogueId:stepId`, chosen by the operator list by list. Every variant of a listed step is narration. */
export const NARRATION_LINES: ReadonlySet<string> = new Set<string>([
  // Lion
  'serpent_duelist_trial:1', 'mystery_troll_crossing:1', 'mystery_shrine:1', 'mystery_dragon_roost:1',
  'rep_event_roadside_intimidation:1', 'refugee_trial:0a', 'reserve_trail:0a', 'village_choice:1a',
  'mystery_treasure:1', 'post_young_dragon_roost:1', 'ate_first_refuge_watch:1', 'ate_bois_clair_night_watch:1',
  'refugee_trial:3b',
  // Bear
  'bear_raven_traps:1', 'bear_ancient_relic:1', 'bear_raven_camp:1', 'bear_raven_camp:2', 'bear_mountain_shrine:1',
  'bear_ore_convoy:open', 'bear_ore_convoy:escort', 'bear_sacred_mines:open', 'bear_dark_vein:open',
  'bear_dark_vein:shattered',
  // Dragon
  'dragon_wolf_envoy:1', 'dragon_wolf_traps:1', 'dragon_captive_wolf:1', 'dragon_crystal_clues:1',
  'dragon_terrorized_village:1', 'dragon_terrorized_village:lyra_open_e', 'dragon_wolf_lair:open',
  'dragon_shaman_traces:open', 'dragon_crystal_altar:open', 'dragon_young_dragon:1', 'dragon_terrorized_village:raid',
  'dragon_terrorized_village:extorted_night', 'dragon_crystal_altar:purged',
  // Scorpion
  'scorpion_phoenix_faithful:1', 'scorpion_sand_riddle:1', 'scorpion_warded_path:1', 'scorpion_buried_library:1',
  'scorpion_sacred_ashes:1', 'scorpion_scholars:1', 'scorpion_phoenix_temple:open', 'scorpion_prophet_traces:open',
  'scorpion_corrupted_texts:open', 'scorpion_sand_riddle:solved', 'scorpion_sand_riddle:forced',
  'scorpion_warded_path:respected', 'scorpion_warded_path:broken', 'scorpion_sacred_ashes:taken',
  'scorpion_corrupted_texts:burned',
  // Finale: the eleven openings only; the other lines of the final act stay with their speakers.
  'finale_arena_chaos:1', 'finale_arena_assault_aftermath:1', 'finale_trapped_citizens:1', 'finale_betrayal:open',
  'finale_allied_rally:open', 'finale_breach_aftermath:1', 'finale_raven_verdict:1', 'finale_wolf_verdict:1',
  'finale_phoenix_verdict:1', 'finale_epilogue_fear:breach', 'finale_epilogue_balance:breach',
]);

export const isNarration = (dialogueId: string, stepId: string): boolean => NARRATION_LINES.has(`${dialogueId}:${stepId}`);
