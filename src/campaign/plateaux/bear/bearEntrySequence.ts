/**
 * The words of the Bear's entry sequence (chapter-entry sequences, proposed set 1.25.0): approved word for word by the
 * operator on 2026-12-14 (CHAPTER_SEQUENCE_BEAR_TEXTS_DRAFT_2026-12-14, « Valider tel quel »). Every line says a fact the
 * game already says: the Seal of the Lion, `serpentGeneralDefeated` or `lionTrialWon`, the Lion's recorded relations and
 * Borin's own reading of Bois-Clair. It never says what `bear_audience` says first (the mines, the Raven, the request).
 * Presentation only: it reads RunSystem's facts and writes nothing. No line carries a semicolon (OD-2026-12-03-B).
 */
export type BearEntryLionOutcome = 'honour' | 'force';
export type BearEntryBoisClair = 'saved' | 'greed' | 'none';
export interface BearEntryVariant { readonly lion: BearEntryLionOutcome; readonly boisClair: BearEntryBoisClair }

/** The lines of each plan, in order: closing, what it changed, the road, the threshold and the title. */
export interface BearEntryLines {
  readonly closing: readonly string[];
  readonly changes: readonly string[];
  readonly road: readonly string[];
  readonly threshold: readonly string[];
  readonly title: readonly string[];
}

const SEAL = 'Le Sceau du Lion est obtenu.';
const CLOSING: Readonly<Record<BearEntryLionOutcome, string>> = Object.freeze({
  honour: 'Alaric a reconnu la compagnie, et le général des Serpents est tombé.',
  force: 'Le Sceau a été pris par l’épreuve, selon la loi du Lion.',
});
const RELATIONS: Readonly<Record<BearEntryLionOutcome, string>> = Object.freeze({
  honour: 'Le Clan du Lion est son allié. Les Serpents sont ses ennemis.',
  force: 'Le Clan du Lion reste neutre. Les Serpents sont ses ennemis.',
});
const BOIS_CLAIR: Readonly<Record<Exclude<BearEntryBoisClair, 'none'>, string>> = Object.freeze({
  saved: 'À Bois-Clair, les captifs ont été ramenés.',
  greed: 'À Bois-Clair, les coffres ont été emportés.',
});

export const BEAR_ENTRY_TITLE = 'Les Montagnes de la Résilience.';

/**
 * The variant RunSystem's recorded facts name: the Lion's outcome and Borin's reading of Bois-Clair, in his order. When
 * neither the Lion's honour nor its trial is recorded no fact selects a variant and nothing plays (set 1.25.0).
 */
export function bearEntryVariantOf(flags: Readonly<Record<string, boolean>>): BearEntryVariant | null {
  const lion: BearEntryLionOutcome | null = flags.serpentGeneralDefeated ? 'honour' : flags.lionTrialWon ? 'force' : null;
  if (!lion) return null;
  return { lion, boisClair: flags.missionSuccess ? 'saved' : flags.missionGreed ? 'greed' : 'none' };
}

export function bearEntryLines(variant: BearEntryVariant): BearEntryLines {
  return {
    closing: [SEAL, CLOSING[variant.lion]],
    changes: variant.boisClair === 'none' ? [RELATIONS[variant.lion]] : [RELATIONS[variant.lion], BOIS_CLAIR[variant.boisClair]],
    road: ['La route monte vers les Montagnes de la Résilience.'],
    threshold: ['Le Clan de l’Ours garde ces pentes.'],
    title: [BEAR_ENTRY_TITLE],
  };
}
