/**
 * Set 1.27.0 (PRESENTATION_AND_MEDIA "Boss reveals", OD-2026-12-15-C): the thirteen silent living tableaux that show a
 * post-demo boss before its combat. Each plays once, when its combat opens live for the first time in the session, on the
 * approved painting of the combat's pre-combat dialogue, with no caption, drawing the combat's own boss and escort with
 * their existing sprites. Seven come before that dialogue (the boss speaks in it: he appears, then speaks); six come
 * after it, before the combat (the dialogue presents the ally and the mission, the reveal shows the adversary). The
 * fact table below is the one the operator approved on 2026-12-15. A reveal plays only when its script is built: the
 * Bear's trial is the pilot, the twelve others wait for the operator's judgement of its manner. Presentation only;
 * nothing here reads or writes game truth.
 */
export interface BossReveal {
  readonly id: string;
  /** The combat it belongs to; it plays when that combat opens live. */
  readonly combatId: string;
  /** Before the pre-combat dialogue (the boss speaks in it) or after it, just before the combat. */
  readonly placement: 'before' | 'after';
  /** The pre-combat dialogue: its approved painting is the reveal's, and it gives the reveal its mood. */
  readonly dialogueId: string;
  /** What the combat table names: the boss and the escort, in its order. */
  readonly bossVisualId: string;
  readonly escortVisualIds: readonly string[];
  readonly maxSeconds: 20;
  /** What the reveal may show. */
  readonly facts: readonly string[];
  /** What it leaves to the dialogue. */
  readonly leftToDialogue: readonly string[];
  /** Approved by the operator with the table on 2026-12-15. */
  readonly status: 'approved';
}

const reveal = (
  id: string, combatId: string, placement: BossReveal['placement'], dialogueId: string, bossVisualId: string,
  escortVisualIds: readonly string[], facts: readonly string[], leftToDialogue: readonly string[],
): BossReveal => ({ id, combatId, placement, dialogueId, bossVisualId, escortVisualIds, maxSeconds: 20, facts, leftToDialogue, status: 'approved' });

/** The thirteen reveals, exhaustively (the contract names exactly these ids). */
export const BOSS_REVEALS: readonly BossReveal[] = Object.freeze([
  reveal('bear_mines_defense_reveal', 'bear_mines_defense', 'before', 'bear_pre_mines_defense', 'raven_miner_chief', ['raven_miner', 'raven_scout'],
    ['Les galeries aux lampes et aux treuils', 'Le chef du Corbeau qui sort de l’ombre entre les treuils', 'Son mineur et son éclaireur derrière lui'],
    ['Sa réplique « descendez les chercher »']),
  reveal('bear_mines_seizure_reveal', 'bear_mines_seizure', 'before', 'bear_pre_mines_seizure', 'raven_miner_chief', ['raven_miner', 'raven_scout'],
    ['La galerie du filon aux rails et aux chariots', 'Le chef qui s’avance sur les rails', 'Son escorte derrière lui'],
    ['Sa réplique sur le filon']),
  reveal('dragon_lair_assault_reveal', 'dragon_lair_assault', 'before', 'dragon_pre_lair_assault', 'wolf_chief', ['wolf_raider', 'wolf_hunter'],
    ['Le repaire du Loup, le Cristal d’Écho qui luit au fond', 'Le chef qui descend vers l’allée entre les bannières', 'Son escorte derrière lui'],
    ['Sa réplique sur le Dragon']),
  reveal('dragon_lair_seizure_reveal', 'dragon_lair_seizure', 'before', 'dragon_pre_lair_seizure', 'wolf_chief', ['wolf_raider', 'wolf_hunter'],
    ['Le repaire, le Cristal à l’arrière-plan', 'Le chef qui se campe devant les marches', 'Son escorte derrière lui'],
    ['Sa réplique sur l’équilibre']),
  reveal('scorpion_temple_assault_reveal', 'scorpion_temple_assault', 'before', 'scorpion_pre_temple_assault', 'phoenix_guardian_chief', ['phoenix_guardian', 'phoenix_guardian'],
    ['La nef du temple et ses braseros', 'Le chef des gardiens qui se place entre les flammes', 'Deux gardiens à ses côtés'],
    ['Sa réplique sur le codex']),
  reveal('scorpion_temple_seizure_reveal', 'scorpion_temple_seizure', 'before', 'scorpion_pre_temple_seizure', 'phoenix_guardian_chief', ['phoenix_guardian', 'phoenix_guardian'],
    ['La nef, le pupitre du codex derrière lui', 'Le chef qui lui fait face', 'Deux gardiens à ses côtés'],
    ['Sa réplique sur « vous seuls »']),
  reveal('finale_serpent_final_reveal', 'finale_serpent_final', 'before', 'finale_pre_serpent_final', 'serpent_champion', ['serpent_raider'],
    ['L’arène vide sous les bannières', 'Le champion du Serpent qui entre par la grande herse', 'Un rôdeur derrière lui'],
    ['Sa réplique « venez chercher votre victoire »']),
  reveal('bear_master_spy_reveal', 'bear_master_spy', 'after', 'bear_master_spy_pre_combat', 'raven_master_spy', ['raven_scout', 'raven_scout'],
    ['La cour de la mine au soir, les treuils', 'Le Maître Espion qui se retourne au bout de la cour', 'Deux éclaireurs qui le couvrent'],
    ['Le récit de Borin sur le Maître Espion']),
  reveal('bear_borin_reveal', 'bear_borin', 'after', 'bear_borin_pre_combat', 'borin', ['bear_warrior', 'bear_warrior'],
    ['La terrasse du palais de l’Ours, ses portes', 'Borin qui descend les marches', 'Deux guerriers de l’Ours derrière lui'],
    ['Le oui ou le non de la compagnie', 'La réplique de Marian']),
  reveal('dragon_shaman_reveal', 'dragon_shadow_shaman', 'after', 'dragon_shaman_pre_combat', 'shadow_shaman', ['wolf_raider', 'wolf'],
    ['La crête au-dessus des nuages, les signes noirs sur la roche', 'Le Chaman des Ombres sur le sentier', 'Son raider et un loup'],
    ['Le récit de Kaelen sur le chaman']),
  reveal('dragon_kaelen_reveal', 'dragon_kaelen', 'after', 'dragon_kaelen_pre_combat', 'kaelen', ['dragon_guardian', 'dragon_guardian'],
    ['L’esplanade du palais du Dragon, ses cloches et ses dragons de pierre', 'Kaelen qui s’avance depuis les marches', 'Deux gardiens du Dragon derrière lui'],
    ['La réplique d’Elara']),
  reveal('scorpion_prophet_reveal', 'scorpion_shadow_prophet', 'after', 'scorpion_prophet_pre_combat', 'shadow_prophet', ['phoenix_guardian', 'venom_serpent'],
    ['La crête de dune au soleil bas, les feuillets épars et les pas dans le sable', 'Le Prophète des Ombres debout sur la crête', 'Un gardien et un serpent à ses côtés'],
    ['Le récit du Grand Inquisiteur sur le prophète']),
  reveal('scorpion_inquisitor_reveal', 'scorpion_inquisitor', 'after', 'scorpion_inquisitor_pre_combat', 'grand_inquisitor', ['scorpion_scholar', 'scorpion_scholar'],
    ['La cour du Scorpion, sa vasque et sa bannière', 'Le Grand Inquisiteur qui s’avance vers le centre', 'Deux érudits derrière lui'],
    ['La réplique de Kestrel']),
]);

/** The reveal that comes before this pre-combat dialogue, if any. */
export function bossRevealBefore(dialogueId: string | undefined): BossReveal | undefined {
  return dialogueId ? BOSS_REVEALS.find((candidate) => candidate.placement === 'before' && candidate.dialogueId === dialogueId) : undefined;
}

/** The reveal that comes after the pre-combat dialogue of this combat, just before the fight, if any. */
export function bossRevealAfter(combatId: string | undefined): BossReveal | undefined {
  return combatId ? BOSS_REVEALS.find((candidate) => candidate.placement === 'after' && candidate.combatId === combatId) : undefined;
}
