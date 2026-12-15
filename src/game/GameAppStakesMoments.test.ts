// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GameApp } from './GameApp';
import { createInitialState } from './store';
import { createPlateauRunState } from './runSystem';
import type { CombatResult, GameState, RunNode } from './types';
import { STAKES_MOMENTS } from '../campaign/plateaux/stakesMoments';
import { STAKES_LIVING_TABLEAUX } from '../ui/living/stakesMoments';

afterEach(() => { vi.restoreAllMocks(); document.body.replaceChildren(); });

type Stub = ReturnType<typeof vi.fn>;
interface Owner {
  state: ReturnType<typeof createInitialState>;
  resolveCombat(result: CombatResult, node: RunNode, rewards: { gold: number; reputation: number; materials: Record<string, number> }): Promise<void>;
  playDialogue: Stub; playLivingTableau: Stub; playJourneyCinematic: Stub; enterCampaignPresentation: Stub;
  liveBoardDialogueId: string | null;
  playStakesMoment(dialogueId: string | undefined): Promise<boolean>;
  carryLiveToBoardOpening(): void;
  playTournamentStep(): Promise<void>;
  setMode: Stub;
}

/** A GameApp with only the owners a combat result calls, stubbed (set 1.26.0, OD-2026-12-15-A). */
function app(state = createInitialState()) {
  return Object.assign(Object.create(GameApp.prototype), {
    state, mode: 'RESULT', pendingCombatId: null, disposed: false, liveBoardDialogueId: null, routeCommitInFlight: false,
    setMode: vi.fn(), saves: { saveAuto: vi.fn() }, poiMap: { close: vi.fn() },
    playDialogue: vi.fn(async () => undefined),
    playLivingTableau: vi.fn(async () => true),
    playJourneyCinematic: vi.fn(async () => undefined),
    playStandaloneCinematic: vi.fn(async () => undefined),
    playPostNodeNarrative: vi.fn(async () => false),
    enterCampaignPresentation: vi.fn(async () => undefined),
    flushPendingCombat: vi.fn(async () => undefined),
    restoreAfterDefeat: vi.fn(),
  }) as unknown as Owner;
}
const poi = (id: string) => ({ ...createInitialState().run.graph.nodes[0]!, id, type: 'combat', label: 'Galeries' }) as RunNode;
const result = (combatId: string, won = true): CombatResult => ({ combatId, victory: won, inventory: {}, participants: [], unitHealth: {} } as unknown as CombatResult);
const NO_REWARDS = { gold: 0, reputation: 0, materials: {} };

describe('the stakes moments in the game (set 1.26.0, OD-2026-12-15-A)', () => {
  it('plays a fork’s moment once the combat is won, before its aftermath dialogue, with that dialogue’s id', async () => {
    const owner = app();
    await owner.resolveCombat(result('bear_mines_seizure'), poi('bear-mines'), NO_REWARDS);
    expect(owner.playLivingTableau).toHaveBeenCalledTimes(1);
    expect(owner.playLivingTableau).toHaveBeenCalledWith('bear_mines_seizure_moment', 'bear_mines_seizure_aftermath');
    expect(owner.playDialogue).toHaveBeenCalledWith('bear_mines_seizure_aftermath', 'Galeries');
    expect(owner.playLivingTableau.mock.invocationCallOrder[0]).toBeLessThan(owner.playDialogue.mock.invocationCallOrder[0]!);
  });

  it('opens the aftermath dialogue all the same when the moment cannot show', async () => {
    const owner = app();
    owner.playLivingTableau.mockResolvedValueOnce(false);
    await owner.resolveCombat(result('bear_mines_seizure'), poi('bear-mines'), NO_REWARDS);
    expect(owner.playDialogue).toHaveBeenCalledWith('bear_mines_seizure_aftermath', 'Galeries');
    expect(owner.enterCampaignPresentation).toHaveBeenCalledTimes(1);
  });

  it('plays nothing on a defeat, and nothing for a combat that is not a fork', async () => {
    const lost = app();
    await lost.resolveCombat(result('bear_mines_seizure', false), poi('bear-mines'), NO_REWARDS);
    expect(lost.playLivingTableau).not.toHaveBeenCalled();
    const ordinary = app();
    await ordinary.resolveCombat(result('bear_raven_patrol'), poi('bear-patrol'), NO_REWARDS);
    expect(ordinary.playLivingTableau).not.toHaveBeenCalled();
  });

  it('reads and writes nothing of the run: the same state with and without the moment', async () => {
    const start = createInitialState();
    const shown = app(structuredClone(start)), skipped = app(structuredClone(start));
    skipped.playLivingTableau.mockResolvedValue(false);
    await shown.resolveCombat(result('bear_mines_seizure'), poi('bear-mines'), NO_REWARDS);
    await skipped.resolveCombat(result('bear_mines_seizure'), poi('bear-mines'), NO_REWARDS);
    expect(JSON.stringify(shown.state)).toEqual(JSON.stringify(skipped.state));
  });

  it('has a script for each of the nine moments of the table', () => {
    expect(Object.keys(STAKES_LIVING_TABLEAUX).sort()).toEqual(STAKES_MOMENTS.map((moment) => moment.id).sort());
  });

  it('plays a moment once per run in a session, and again in a new run', async () => {
    const owner = app();
    expect(await owner.playStakesMoment('finale_arena_chaos')).toBe(true);
    expect(await owner.playStakesMoment('finale_arena_chaos')).toBe(false);
    expect(owner.playLivingTableau).toHaveBeenCalledTimes(1);
    expect(owner.playLivingTableau).toHaveBeenCalledWith('finale_arena_chaos_moment', 'finale_arena_chaos');
    owner.state = { ...owner.state, run: { ...owner.state.run, id: 'another-run' } };
    expect(await owner.playStakesMoment('finale_arena_chaos')).toBe(true);
    // A dialogue that has no moment plays none, and a moment that could not show is tried again.
    expect(await owner.playStakesMoment('bear_audience')).toBe(false);
    expect(await owner.playStakesMoment(undefined)).toBe(false);
    const failing = app();
    failing.playLivingTableau.mockResolvedValueOnce(false);
    expect(await failing.playStakesMoment('finale_breach_aftermath')).toBe(false);
    expect(await failing.playStakesMoment('finale_breach_aftermath')).toBe(true);
  });

  it('opens the arena as the breach opens live right after a live betrayal, and never on a resume', async () => {
    const state: GameState = createInitialState();
    state.run = createPlateauRunState('finale', 20261215);
    for (const flag of ['finaleTournamentEntered', 'finaleRavenBoutWon', 'finaleRavenSpared', 'finaleWolfBoutWon', 'finaleWolfSpared',
      'finalePhoenixBoutWon', 'finalePhoenixSpared', 'finaleSerpentChampionFallen']) state.flags[flag] = true;
    // The betrayal has not recorded the breach yet: the next step is still its aftermath, nothing is carried.
    const before = app(state);
    before.carryLiveToBoardOpening();
    expect(before.liveBoardDialogueId).toBeNull();
    // Once the betrayal's fact is recorded, the next step is the arena's opening and the live flag is carried to it.
    state.flags.finaleBreachOpened = true;
    const live = app(state);
    (live as unknown as { mode: string }).mode = 'TRAVEL';
    live.carryLiveToBoardOpening();
    expect(live.liveBoardDialogueId).toBe('finale_arena_chaos');
    await live.playTournamentStep();
    expect(live.playDialogue).toHaveBeenCalledWith('finale_arena_chaos', expect.any(String), { live: true });
    expect(live.liveBoardDialogueId).toBeNull();
    const resumed = app(state);
    (resumed as unknown as { mode: string }).mode = 'TRAVEL';
    await resumed.playTournamentStep();
    expect(resumed.playDialogue).toHaveBeenCalledWith('finale_arena_chaos', expect.any(String), {});
  });
});
