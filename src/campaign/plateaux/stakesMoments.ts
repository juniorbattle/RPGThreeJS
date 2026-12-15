/**
 * Set 1.26.0 (PRESENTATION_AND_MEDIA "Stakes moments", OD-2026-12-15-A): the nine silent living tableaux that stand at
 * what is at stake on a road. Six come before the aftermath of each plateau's two combat forks (defend or seize the mines,
 * the lair, the temple), after the combat is won; three come before the dialogues that open the end of the final act.
 * Each plays once, when its dialogue opens live for the first time, on that dialogue's own approved painting, with no
 * caption. The fact table below is the one the operator approved on 2026-12-15: a moment shows only those facts, never
 * what its dialogue says first, and never a choice, outcome or verdict before its owner resolves it. A moment plays only
 * when its script is built: the Bear's seizure is the pilot, the other eight wait for the operator's judgement of its
 * manner. Presentation only; nothing here reads or writes game truth.
 */
export interface StakesMoment {
  readonly id: string;
  /** The dialogue the moment precedes; it takes that dialogue's mood. */
  readonly beforeDialogueId: string;
  /** The scene whose approved painting the moment plays on: the dialogue's own. */
  readonly sceneId: string;
  readonly maxSeconds: 30;
  /** What the moment may show. */
  readonly facts: readonly string[];
  /** What it leaves to the dialogue. */
  readonly leftToDialogue: readonly string[];
  /** Approved by the operator with the table on 2026-12-15. */
  readonly status: 'approved';
  /** Every plateau and the final act show their final paintings (OD-2026-11-11-F). */
  readonly tableau: 'approved';
}

const moment = (id: string, dialogueId: string, facts: readonly string[], leftToDialogue: readonly string[]): StakesMoment =>
  ({ id, beforeDialogueId: dialogueId, sceneId: dialogueId, maxSeconds: 30, facts, leftToDialogue, status: 'approved', tableau: 'approved' });

/** The nine moments, exhaustively (the contract names exactly these ids). */
export const STAKES_MOMENTS: readonly StakesMoment[] = Object.freeze([
  moment('bear_mines_defense_moment', 'bear_mines_defense_aftermath',
    ['Les galeries des mines sacrées après le combat', 'Treuils et chariots, lampes qui se rallument', 'La compagnie debout au milieu'],
    ['Le cri des mineurs', 'Le commanditaire du Corbeau']),
  moment('bear_mines_seizure_moment', 'bear_mines_seizure_aftermath',
    ['Le filon sombre à nu dans la galerie', 'La compagnie à son pied', 'La poussière et la lueur du minerai'],
    ['La bannière plantée', 'La phrase de Maelor', 'La réplique de Marian']),
  moment('dragon_lair_assault_moment', 'dragon_lair_assault_aftermath',
    ['Le repaire du Loup', 'Le Cristal d’Écho au fond, sa lueur sur la glace', 'La compagnie devant'],
    ['Les mots de Séraphine sur le Cristal', 'Le fuyard par le fond du repaire']),
  moment('dragon_lair_seizure_moment', 'dragon_lair_seizure_aftermath',
    ['Le repaire du Loup', 'Le Cristal d’Écho à portée de la compagnie, sa lueur'],
    ['La phrase de Maelor', 'La réponse de Marian']),
  moment('scorpion_temple_assault_moment', 'scorpion_temple_assault_aftermath',
    ['La nef du temple, les braseros', 'Le codex sur son pupitre', 'La compagnie'],
    ['Les pages chaudes', 'La cellule vidée']),
  moment('scorpion_temple_seizure_moment', 'scorpion_temple_seizure_aftermath',
    ['La nef du temple, les braseros', 'Le codex à portée de la compagnie'],
    ['La phrase de Maelor', 'La réponse de Marian']),
  moment('finale_arena_chaos_moment', 'finale_arena_chaos',
    ['L’arène, la brèche au-dessus, les démons qui en sortent', 'La foule des tribunes qui se presse vers les portes', 'La compagnie sur le sable'],
    ['Le choix de couvrir la fuite ou de fuir', 'Toute conséquence pour la foule', 'Le champion changé en démon']),
  moment('finale_breach_confrontation_moment', 'finale_breach_confrontation',
    ['La capitale en flammes, la brèche ouverte au-dessus des toits', 'Maelor en son cœur', 'La compagnie qui approche'],
    ['Les mots de Maelor', 'Ce qui se tient derrière lui']),
  moment('finale_breach_aftermath_moment', 'finale_breach_aftermath',
    ['La brèche qui vacille mais reste ouverte, la lumière qui change', 'La compagnie debout'],
    ['La chute de Maelor et de l’entité (première réplique)', 'La fermeture de la brèche']),
]);

/** The moment that opens before a dialogue, if the table holds one. Whether it plays depends on its script being built. */
export function stakesMomentBefore(dialogueId: string | undefined): StakesMoment | undefined {
  return dialogueId ? STAKES_MOMENTS.find((candidate) => candidate.beforeDialogueId === dialogueId) : undefined;
}
