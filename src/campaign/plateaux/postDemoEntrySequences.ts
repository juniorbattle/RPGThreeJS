/**
 * The words of the Dragon's, the Scorpion's and the final act's entry sequences (chapter-entry sequences, set 1.25.0),
 * approved word for word by the operator on 2026-12-14 (CHAPTER_SEQUENCE_REMAINING_TEXTS_DRAFT_2026-12-14, « Valider tel
 * quel », the nine points as recommended). Each closes the plateau before it, on the model of the Bear's
 * (`bearEntrySequence.ts`). Every line says a fact the game already says; none says what the next plateau's first scenes say
 * first. Presentation only: it reads RunSystem's recorded facts and writes nothing. No line carries a semicolon.
 */
export type EntryPlateau = 'dragon' | 'scorpion' | 'finale';
export type EntryOutcome = 'honour' | 'force';
/** The plateau's own « Bois-Clair »: its mines, its Crystal, its codex, as the lord of the plateau judged them. */
export type EntryReminder = 'A' | 'B' | 'C';

/** A clan's recorded relation to the company, as RunSystem keeps it. */
export type EntryStance = 'ally' | 'neutral' | 'enemy';
export type EntryRelations = Readonly<Partial<Record<string, EntryStance>>>;

export interface EntryVariant {
  readonly plateau: EntryPlateau;
  readonly outcome: EntryOutcome;
  /** The choice that kept the rival clan allied under the force outcome (the Raven, the Wolf, the Phoenix). */
  readonly pact: boolean;
  readonly reminder: EntryReminder | null;
  /** The recorded relation of each clan, read only for the final act's banners (a clan not met reads as neutral). */
  readonly relations?: EntryRelations;
}

export interface EntryLines {
  readonly closing: readonly string[];
  readonly changes: readonly string[];
  readonly road: readonly string[];
  readonly threshold: readonly string[];
  readonly title: readonly string[];
}

interface EntrySpec {
  readonly seal: string;
  readonly honourLine: string;
  readonly forceLine: string;
  readonly honourFact: string;
  readonly forceFact: string;
  readonly relations: Readonly<Record<'honour' | 'force' | 'pact', string>>;
  readonly pactFact: string;
  readonly reminderFacts: Readonly<Record<EntryReminder, string>>;
  readonly reminderLines: Readonly<Record<EntryReminder, string>>;
  readonly road: string;
  readonly threshold: string;
  readonly title: string;
}

/** Keyed by the plateau the campaign enters: what it closes is the plateau before it. */
const SPECS: Readonly<Record<EntryPlateau, EntrySpec>> = Object.freeze({
  dragon: {
    seal: 'Le Sceau de l’Ours est obtenu.',
    honourLine: 'Borin a scellé l’alliance de l’Ours avec la compagnie, et le Maître Espion du Corbeau est tombé.',
    forceLine: 'Le Sceau a été pris par l’épreuve, selon la loi de la montagne.',
    honourFact: 'bearMasterSpyDefeated',
    forceFact: 'bearTrialWon',
    relations: {
      honour: 'Le Clan de l’Ours est son allié. Le Corbeau est son ennemi.',
      force: 'Le Clan de l’Ours est son ennemi. Le Corbeau l’est aussi.',
      pact: 'Le Clan de l’Ours est son ennemi. Le Corbeau est son allié.',
    },
    pactFact: 'bearMinesAbandoned',
    reminderFacts: { A: 'bearMinesRestored', B: 'bearMinesSeized', C: 'bearMinesAbandoned' },
    reminderLines: {
      A: 'Dans les mines sacrées, les galeries ont été rendues à l’Ours.',
      B: 'Dans les mines sacrées, le filon sombre a été gardé par la compagnie.',
      C: 'Dans les mines sacrées, les galeries ont été laissées au Corbeau.',
    },
    road: 'La route monte vers les Pics Célestes.',
    threshold: 'Le Clan du Dragon garde ici des savoirs anciens.',
    title: 'Les Pics Célestes',
  },
  scorpion: {
    seal: 'Le Sceau du Dragon est obtenu.',
    honourLine: 'Kaelen a scellé l’alliance du Dragon avec la compagnie, et le Chaman des Ombres est tombé.',
    forceLine: 'Le Sceau a été pris par l’épreuve, et les Pics l’ont vu.',
    honourFact: 'dragonShadowShamanDefeated',
    forceFact: 'dragonTrialWon',
    relations: {
      honour: 'Le Clan du Dragon est son allié. Le Loup est son ennemi.',
      force: 'Le Clan du Dragon est son ennemi. Le Loup l’est aussi.',
      pact: 'Le Clan du Dragon est son ennemi. Le Loup est son allié.',
    },
    pactFact: 'dragonWolfAlliance',
    reminderFacts: { A: 'dragonCrystalRecovered', B: 'dragonCrystalKept', C: 'dragonWolfAlliance' },
    reminderLines: {
      A: 'Sur les Pics, le Cristal d’Écho a été rapporté à Kaelen.',
      B: 'Sur les Pics, le Cristal d’Écho a été gardé par la compagnie.',
      C: 'Sur les Pics, le Cristal d’Écho a été laissé au Loup.',
    },
    road: 'La route mène aux Déserts Arides.',
    threshold: 'Le Clan du Scorpion garde ici des secrets anciens.',
    title: 'Les Déserts Arides',
  },
  finale: {
    seal: 'Le Sceau du Scorpion est obtenu.',
    honourLine: 'Le Grand Inquisiteur a scellé l’alliance du Scorpion avec la compagnie, et le Prophète des Ombres est tombé.',
    forceLine: 'Le Sceau a été pris par l’épreuve, et les érudits du Scorpion l’ont consigné.',
    honourFact: 'scorpionShadowProphetDefeated',
    forceFact: 'scorpionTrialWon',
    relations: {
      honour: 'Le Clan du Scorpion est son allié. Le Phénix est son ennemi.',
      force: 'Le Clan du Scorpion est son ennemi. Le Phénix l’est aussi.',
      pact: 'Le Clan du Scorpion est son ennemi. Le Phénix est son allié.',
    },
    pactFact: 'scorpionCodexProtected',
    reminderFacts: { A: 'scorpionCodexDelivered', B: 'scorpionCodexKept', C: 'scorpionCodexProtected' },
    reminderLines: {
      A: 'Au temple du Phénix, le codex a été rapporté au Grand Inquisiteur.',
      B: 'Au temple du Phénix, le codex a été gardé par la compagnie.',
      C: 'Au temple du Phénix, le codex a été laissé à sa flamme.',
    },
    road: 'La route du Tournoi des Grands est ouverte.',
    threshold: 'Chaque clan croisé se souviendra de la manière dont elle a été gagnée.',
    title: 'L’acte final',
  },
});

export function entrySpecOf(plateau: EntryPlateau): EntrySpec { return SPECS[plateau]; }

/**
 * The variant RunSystem's recorded facts name for the plateau being entered. When neither the honour nor the force fact of
 * the plateau just closed is recorded, no fact selects a variant and nothing plays. The pact keeps its own relation under
 * the force outcome (`relationSetByChoice`): the line reads it, not only the outcome.
 */
export function entryVariantOf(plateau: EntryPlateau, flags: Readonly<Record<string, boolean>>, relations?: EntryRelations): EntryVariant | null {
  const spec = SPECS[plateau];
  const outcome: EntryOutcome | null = flags[spec.honourFact] ? 'honour' : flags[spec.forceFact] ? 'force' : null;
  if (!outcome) return null;
  const reminder = (['A', 'B', 'C'] as const).find((key) => flags[spec.reminderFacts[key]]) ?? null;
  return { plateau, outcome, pact: outcome === 'force' && Boolean(flags[spec.pactFact]), reminder, ...(plateau === 'finale' && relations ? { relations } : {}) };
}

export function entryLines(variant: EntryVariant): EntryLines {
  const spec = SPECS[variant.plateau];
  const relation = variant.outcome === 'honour' ? spec.relations.honour : variant.pact ? spec.relations.pact : spec.relations.force;
  return {
    closing: [spec.seal, variant.outcome === 'honour' ? spec.honourLine : spec.forceLine],
    changes: variant.reminder ? [relation, spec.reminderLines[variant.reminder]] : [relation],
    road: [spec.road],
    threshold: [spec.threshold],
    title: [spec.title],
  };
}
