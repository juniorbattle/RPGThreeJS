/**
 * Set 1.28.0 (PRESENTATION_AND_MEDIA "Elite reveals", OD-2026-12-20-A): the ten silent living tableaux that show a post-demo
 * elite before its combat. Each plays once, at the opening of its combat, when that combat opens live for the first time in
 * the session, on an existing approved painting of the combat's place, with no caption, drawing the combat's own elite and
 * companions with their existing sprites. No elite has a pre-combat dialogue: the painting's own dialogue id gives the
 * reveal its mood. The three Tournament champions, the seven optional encounters; never the seven chest guardians. The fact
 * table below is the one the operator approved on 2026-12-20. A reveal plays only when its script is built: the Raven's
 * champion is the pilot, the nine others wait for the operator's judgement of its manner. Presentation only; nothing here
 * reads or writes game truth.
 */
export interface EliteReveal {
  readonly id: string;
  /** The combat it belongs to; it plays when that combat opens live. */
  readonly combatId: string;
  /** The approved painting it plays on, and the id of its dialogue, which gives the reveal its mood. */
  readonly paintingId: string;
  /** What the combat table names: the elite first, then its companions, in its order. */
  readonly eliteVisualId: string;
  readonly companionVisualIds: readonly string[];
  readonly maxSeconds: 12;
  /** What the reveal may show. */
  readonly facts: readonly string[];
  /** What it leaves to the combat and to what follows. */
  readonly leftToCombat: readonly string[];
  /** Approved by the operator with the table on 2026-12-20. */
  readonly status: 'approved';
}

const reveal = (
  id: string, combatId: string, paintingId: string, eliteVisualId: string, companionVisualIds: readonly string[],
  facts: readonly string[], leftToCombat: readonly string[],
): EliteReveal => ({ id, combatId, paintingId, eliteVisualId, companionVisualIds, maxSeconds: 12, facts, leftToCombat, status: 'approved' });

const BOUT_LEFT = ['Tout l’affrontement', 'Le verdict du champion'];
const FIGHT_LEFT = ['L’affrontement'];

/** The ten reveals, exhaustively (the contract names exactly these ids). */
export const ELITE_REVEALS: readonly EliteReveal[] = Object.freeze([
  reveal('finale_raven_bout_reveal', 'finale_raven_bout', 'finale_pre_serpent_final', 'raven_champion', ['raven_scout'],
    ['L’arène vide sous les bannières', 'Le champion du Corbeau qui entre par la grande herse', 'Un éclaireur derrière lui'], BOUT_LEFT),
  reveal('finale_wolf_bout_reveal', 'finale_wolf_bout', 'finale_pre_serpent_final', 'wolf_champion', ['wolf_hunter'],
    ['L’arène sous les bannières', 'Le champion du Loup qui entre', 'Un chasseur à ses côtés'], BOUT_LEFT),
  reveal('finale_phoenix_bout_reveal', 'finale_phoenix_bout', 'finale_pre_serpent_final', 'phoenix_champion', ['phoenix_guardian'],
    ['L’arène sous les bannières', 'Le champion du Phénix qui entre', 'Un gardien à ses côtés'], BOUT_LEFT),
  reveal('bear_corrupted_beast_reveal', 'bear_corrupted_beast', 'bear_dark_vein', 'corrupted_beast', ['cave_rat'],
    ['La veine sombre des galeries aux lampes', 'La bête corrompue qui sort de l’ombre des étais', 'Un rat des caves'], FIGHT_LEFT),
  reveal('bear_gallery_guardians_reveal', 'bear_gallery_guardians', 'bear_dark_vein', 'depth_beast', ['skeleton', 'cave_rat'],
    ['La veine sombre des galeries', 'La bête des profondeurs qui avance entre les chariots', 'Un squelette et un rat des caves derrière elle'], FIGHT_LEFT),
  reveal('dragon_corrupted_wyrm_reveal', 'dragon_corrupted_wyrm', 'dragon_young_dragon', 'shadow_wyrm', ['cave_rat'],
    ['Le sentier qui monte au nid sur la falaise', 'Le wyrm corrompu qui descend les rochers', 'Un rat des caves'], FIGHT_LEFT),
  reveal('dragon_shadow_touched_reveal', 'dragon_shadow_touched', 'dragon_shaman_traces', 'corrupted_beast', ['wolf', 'wolf'],
    ['Le camp aux tentes et aux signes noirs', 'La bête sous l’emprise des Ombres qui en sort', 'Deux loups à ses flancs'], FIGHT_LEFT),
  reveal('scorpion_flamekeeper_reveal', 'scorpion_flamekeeper', 'scorpion_sacred_ashes', 'phoenix_flamekeeper', ['phoenix_guardian'],
    ['Le brasier des cendres sous son phénix de pierre', 'Le gardien de flamme qui se place devant lui', 'Un gardien du Phénix à ses côtés'], FIGHT_LEFT),
  reveal('scorpion_lost_faithful_reveal', 'scorpion_lost_faithful', 'scorpion_phoenix_faithful', 'shadow_zealot', ['venom_serpent', 'forest_spider'],
    ['La piste de pierres entre les stèles du Phénix', 'Le zélote des Ombres qui avance sur la piste', 'Un serpent et une araignée près de lui'], FIGHT_LEFT),
  reveal('finale_demon_square_reveal', 'finale_demon_square', 'finale_trapped_citizens', 'demon_brute', ['breach_demon'],
    ['La place en ruines, les gravats et le ciel de fumée', 'Le démon brutal qui franchit les décombres', 'Un démon de la brèche derrière lui'], FIGHT_LEFT),
]);

/** The reveal that opens this combat, if any: none for a boss, a chest guardian, a Lion combat or any combat off the table. */
export function eliteRevealFor(combatId: string | undefined): EliteReveal | undefined {
  return combatId ? ELITE_REVEALS.find((candidate) => candidate.combatId === combatId) : undefined;
}
