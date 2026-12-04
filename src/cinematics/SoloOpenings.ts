/**
 * OD-2026-12-03-B: a scene that opens on a monologue shows its speaker alone first, then the others enter when the
 * conversation starts, through the stage's existing cast transition. Presentation only: no line, choice, effect, save
 * or actor position changes.
 */
import type { DialogueSequence } from '../game/types';
import { isNarration } from './NarrationLines';
import type { FinalDialoguePresentationPlan, FinalDialoguePresentationSegment } from './DialoguePresentationSegments';

export const SOLO_SEGMENT_SUFFIX = ':solo';

/** The dialogues whose first line is a monologue, chosen by the operator by id. */
export const SOLO_OPENING_DIALOGUES: ReadonlySet<string> = new Set<string>([
  // Discoveries and scouting reports that someone actually says (card M2, the narrator lines set apart).
  'pre_opening_trail', 'post_opening_trail', 'pre_valmir_road', 'post_valmir_road', 'pre_serpent_patrol',
  'post_serpent_patrol', 'pre_spider_nest', 'post_spider_nest', 'pre_serpent_checkpoint', 'post_serpent_checkpoint',
  'pre_ruins_guardians', 'post_ruins_guardians', 'post_troll_crossing', 'post_serpent_reprisals', 'mystery_recruit',
  'witnesses_on_road', 'shadow_signs', 'old_shrine_event', 'bear_raven_messenger',
  // Borderline cases (cards L1, L7, L9).
  'first_refuge_gathering', 'dragon_lair_assault_aftermath', 'scorpion_temple_assault_aftermath',
  // Three closing reports spoken to the heir (card M5).
  'serpent_general_aftermath', 'epilogue', 'finale_fear_close',
]);

export function withSoloOpening(
  sequence: Readonly<DialogueSequence>,
  plan: FinalDialoguePresentationPlan,
  solo: ReadonlySet<string> = SOLO_OPENING_DIALOGUES,
): FinalDialoguePresentationPlan {
  const opening = sequence.steps[0];
  if (opening && isNarration(sequence.id, opening.id)) return withNarratedOpening(sequence, plan);
  if (!solo.has(sequence.id)) return plan;
  const speakerId = opening?.actorId;
  const segment = plan.segments.find((candidate) => opening && candidate.stepIds.includes(opening.id));
  const speaker = segment?.actors.find((actor) => actor.actorId === speakerId);
  if (!opening || !speakerId || !segment || !speaker || segment.actors.length < 2) return plan;

  const rest = segment.stepIds.filter((id) => id !== opening.id);
  const alone: FinalDialoguePresentationSegment = {
    ...segment,
    id: `${segment.id}${SOLO_SEGMENT_SUFFIX}`,
    stepIds: [opening.id],
    visibleCast: [speakerId],
    allowedSpeakers: [speakerId],
    actors: [speaker],
    exits: [],
    stepDirections: segment.stepDirections.filter((direction) => direction.stepId === opening.id),
  };
  const company: FinalDialoguePresentationSegment = {
    ...segment,
    stepIds: rest,
    actors: segment.actors.map((actor) => actor.actorId === speakerId ? actor : { ...actor, entryEffect: 'FADE_IN' as const }),
    stepDirections: segment.stepDirections.filter((direction) => direction.stepId !== opening.id),
    transitionFromPrevious: 'TABLEAU_RESTAGE',
  };
  const segments = plan.segments.flatMap((candidate) => candidate !== segment ? [candidate] : rest.length ? [alone, company] : [alone]);
  return { ...plan, segments };
}

/** The leading narrator lines show the backdrop alone; the whole company then enters with the first spoken line. */
function withNarratedOpening(sequence: Readonly<DialogueSequence>, plan: FinalDialoguePresentationPlan): FinalDialoguePresentationPlan {
  const segment = plan.segments.find((candidate) => candidate.stepIds.includes(sequence.steps[0]!.id));
  if (!segment) return plan;
  const told: string[] = [];
  for (const step of sequence.steps) {
    if (!isNarration(sequence.id, step.id) || !segment.stepIds.includes(step.id)) break;
    told.push(step.id);
  }
  const rest = segment.stepIds.filter((id) => !told.includes(id));
  const backdrop: FinalDialoguePresentationSegment = {
    ...segment,
    id: `${segment.id}${SOLO_SEGMENT_SUFFIX}`,
    stepIds: told,
    visibleCast: [],
    allowedSpeakers: [],
    actors: [],
    exits: [],
    stepDirections: [],
  };
  const company: FinalDialoguePresentationSegment = {
    ...segment,
    stepIds: rest,
    actors: segment.actors.map((actor) => ({ ...actor, entryEffect: 'FADE_IN' as const })),
    stepDirections: segment.stepDirections.filter((direction) => !told.includes(direction.stepId)),
    transitionFromPrevious: 'TABLEAU_RESTAGE',
  };
  const segments = plan.segments.flatMap((candidate) => candidate !== segment ? [candidate] : rest.length ? [backdrop, company] : [backdrop]);
  return { ...plan, segments };
}
