// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GameApp } from './GameApp';
import { createInitialState } from './store';
import type { RunNode } from './types';
import { BOSS_REVEALS } from '../campaign/plateaux/bossReveals';

afterEach(() => { vi.restoreAllMocks(); document.body.replaceChildren(); });

type Stub = ReturnType<typeof vi.fn>;
interface Owner {
  state: ReturnType<typeof createInitialState>;
  playLivingTableau: Stub; playDialogue: Stub; playBossReveal: Stub;
  playBossRevealFor(placement: 'before' | 'after', key: string | undefined): Promise<boolean>;
  startCombat: Stub & ((combatId: string, node: RunNode, live?: boolean, bossReveal?: boolean) => Promise<void>);
  flushPendingCombat(node: RunNode, live?: boolean): Promise<void>;
  pendingCombatId: string | null;
  liveBoardFightId: string | null;
  liveBoardDialogueId: string | null;
  carryLiveToBoardOpening(): void;
}

function app(state = createInitialState()) {
  return Object.assign(Object.create(GameApp.prototype), {
    state, disposed: false, pendingCombatId: null,
    playLivingTableau: vi.fn(async () => true),
    playDialogue: vi.fn(async () => undefined),
    disposeJourney: vi.fn(), disposeNarrativeStage: vi.fn(), usesJourneyPresentation: () => false,
  }) as unknown as Owner;
}
const reveal = (owner: Owner, placement: 'before' | 'after', key: string | undefined) => (owner as unknown as { playBossReveal: Owner['playBossRevealFor'] }).playBossReveal(placement, key);
const node = { ...createInitialState().run.graph.nodes[0]!, id: 'bear-borin', type: 'combat', label: 'Borin' } as RunNode;

describe('the boss reveals in the game (set 1.27.0, OD-2026-12-15-C)', () => {
  it('plays a reveal placed before a dialogue by that dialogue’s id, with that dialogue’s mood', async () => {
    const owner = app();
    expect(await reveal(owner, 'before', 'bear_pre_mines_defense')).toBe(true);
    expect(owner.playLivingTableau).toHaveBeenCalledWith('bear_mines_defense_reveal', 'bear_pre_mines_defense');
  });

  it('plays a reveal placed after a dialogue by its combat’s id, with the mood of that dialogue', async () => {
    const owner = app();
    expect(await reveal(owner, 'after', 'bear_borin')).toBe(true);
    expect(owner.playLivingTableau).toHaveBeenCalledWith('bear_borin_reveal', 'bear_borin_pre_combat');
  });

  it('does not mix the two placements, and plays nothing for a dialogue or a combat that has none', async () => {
    const owner = app();
    expect(await reveal(owner, 'after', 'bear_pre_mines_defense')).toBe(false);
    expect(await reveal(owner, 'before', 'bear_borin')).toBe(false);
    expect(await reveal(owner, 'before', 'bear_raven_patrol')).toBe(false);
    expect(await reveal(owner, 'after', undefined)).toBe(false);
    expect(owner.playLivingTableau).not.toHaveBeenCalled();
  });

  it('plays once per run in a session: a retry after a defeat does not replay it, a new run does', async () => {
    const owner = app();
    await reveal(owner, 'after', 'bear_borin');
    expect(await reveal(owner, 'after', 'bear_borin')).toBe(false);
    expect(owner.playLivingTableau).toHaveBeenCalledTimes(1);
    owner.state = { ...owner.state, run: { ...owner.state.run, id: 'another-run' } };
    expect(await reveal(owner, 'after', 'bear_borin')).toBe(true);
    expect(owner.playLivingTableau).toHaveBeenCalledTimes(2);
  });

  it('is not marked as shown when it could not play, so a later attempt can', async () => {
    const owner = app();
    owner.playLivingTableau.mockResolvedValueOnce(false);
    expect(await reveal(owner, 'after', 'bear_borin')).toBe(false);
    expect(await reveal(owner, 'after', 'bear_borin')).toBe(true);
  });

  it('reads and writes nothing of the run', async () => {
    const owner = app();
    const before = JSON.stringify(owner.state);
    await reveal(owner, 'after', 'bear_borin');
    expect(JSON.stringify(owner.state)).toEqual(before);
  });

  it('shows a boss after its pre-combat dialogue and only when the combat opens live', async () => {
    const stop = new Error('stop here: the rest of startCombat mounts the combat');
    for (const live of [true, false]) {
      const owner = app();
      owner.playBossReveal = vi.fn(async () => { throw stop; });
      await owner.startCombat('bear_borin', node, live).catch(() => undefined);
      expect(owner.playDialogue, `live ${live}`).toHaveBeenCalledWith('bear_borin_pre_combat', 'Borin', expect.anything());
      if (live) {
        expect(owner.playBossReveal).toHaveBeenCalledWith('after', 'bear_borin');
        expect(owner.playBossReveal.mock.invocationCallOrder[0]).toBeGreaterThan(owner.playDialogue.mock.invocationCallOrder[0]!);
      } else expect(owner.playBossReveal).not.toHaveBeenCalled();
    }
  });

  it('opens a combat that a live dialogue chose with its reveal only: the Lion’s beats stay asleep, a resume never shows it', async () => {
    const live = app();
    live.pendingCombatId = 'bear_borin';
    live.startCombat = vi.fn(async () => undefined) as unknown as Owner['startCombat'];
    await live.flushPendingCombat(node, true);
    expect(live.startCombat).toHaveBeenCalledWith('bear_borin', node, false, true);
    const resumed = app();
    resumed.pendingCombatId = 'bear_borin';
    resumed.startCombat = vi.fn(async () => undefined) as unknown as Owner['startCombat'];
    await resumed.flushPendingCombat(node);
    expect(resumed.startCombat).toHaveBeenCalledWith('bear_borin', node, false, false);
  });

  it('plays a reveal for a combat a live dialogue chose, and none for one that is not live at all', async () => {
    const stop = new Error('stop here: the rest of startCombat mounts the combat');
    for (const [live, bossReveal, plays] of [[false, true, true], [true, undefined, true], [false, false, false], [false, undefined, false]] as const) {
      const owner = app();
      owner.playBossReveal = vi.fn(async () => { throw stop; });
      await owner.startCombat('bear_borin', node, live, bossReveal).catch(() => undefined);
      const options = owner.playDialogue.mock.calls[0]![2] as { live?: boolean; bossReveal?: boolean };
      expect(Boolean(options.live), `live ${live}`).toBe(live);
      expect(owner.playBossReveal.mock.calls.length > 0, `live ${live} reveal ${bossReveal}`).toBe(plays);
    }
  });

  it('carries the live scene before the Tournament final to its fight, and to nothing else', () => {
    const owner = app();
    // The three bouts are won and judged: the final is the next step, a fight with no opening scene.
    owner.state.flags = { ...owner.state.flags, finaleTournamentEntered: true, finaleRavenBoutWon: true, finaleRavenSpared: true, finaleWolfBoutWon: true, finaleWolfSpared: true, finalePhoenixBoutWon: true, finalePhoenixSpared: true };
    owner.carryLiveToBoardOpening();
    expect(owner.liveBoardFightId).toBe('finale_serpent_final');
    expect(owner.liveBoardDialogueId).toBeNull();
    // Early in the Tournament, the next step is a bout: it carries its id (its elite reveal of set 1.28.0 reads it).
    const early = app();
    early.state.flags = { ...early.state.flags, finaleTournamentEntered: true };
    early.carryLiveToBoardOpening();
    expect(early.liveBoardFightId).toBe('finale_raven_bout');
  });

  it('keeps the table’s thirteen reveals reachable by one of the two keys', () => {
    expect(BOSS_REVEALS).toHaveLength(13);
  });
});
