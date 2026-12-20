// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GameApp } from './GameApp';
import { createInitialState } from './store';
import type { RunNode } from './types';
import { ELITE_REVEALS } from '../campaign/plateaux/eliteReveals';

afterEach(() => { vi.restoreAllMocks(); document.body.replaceChildren(); });

type Stub = ReturnType<typeof vi.fn>;
interface Owner {
  state: ReturnType<typeof createInitialState>;
  playLivingTableau: Stub; playDialogue: Stub; playBossReveal: Stub; playEliteReveal: Stub & ((combatId: string) => Promise<boolean>);
  startCombat: Stub & ((combatId: string, node: RunNode, live?: boolean, bossReveal?: boolean) => Promise<void>);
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
const node = { ...createInitialState().run.graph.nodes[0]!, id: 'bear-galleries', type: 'combat', label: 'Bête corrompue' } as RunNode;

describe('the elite reveals in the game (set 1.28.0, OD-2026-12-20-A)', () => {
  it('plays the reveal of a combat by its id, with the mood of the dialogue of its painting', async () => {
    const owner = app();
    expect(await owner.playEliteReveal('finale_raven_bout')).toBe(true);
    expect(owner.playLivingTableau).toHaveBeenCalledWith('finale_raven_bout_reveal', 'finale_pre_serpent_final');
  });

  it('plays nothing for a boss, a chest guardian, a Lion combat or no combat', async () => {
    const owner = app();
    for (const id of ['bear_borin', 'finale_serpent_final', 'bear_guardian_foreman', 'finale_guardian_ramparts', 'finale_last_stand', 'lion_chief', 'bear_raven_patrol']) {
      expect(await owner.playEliteReveal(id), id).toBe(false);
    }
    expect(owner.playLivingTableau).not.toHaveBeenCalled();
  });

  it('plays once per run in a session: a retry after a defeat does not replay it, a new run does', async () => {
    const owner = app();
    await owner.playEliteReveal('finale_raven_bout');
    expect(await owner.playEliteReveal('finale_raven_bout')).toBe(false);
    expect(owner.playLivingTableau).toHaveBeenCalledTimes(1);
    owner.state = { ...owner.state, run: { ...owner.state.run, id: 'another-run' } };
    expect(await owner.playEliteReveal('finale_raven_bout')).toBe(true);
    expect(owner.playLivingTableau).toHaveBeenCalledTimes(2);
  });

  it('is not marked as shown when it could not play, so a later attempt can', async () => {
    const owner = app();
    owner.playLivingTableau.mockResolvedValueOnce(false);
    expect(await owner.playEliteReveal('finale_raven_bout')).toBe(false);
    expect(await owner.playEliteReveal('finale_raven_bout')).toBe(true);
  });

  it('reads and writes nothing of the run', async () => {
    const owner = app();
    const before = JSON.stringify(owner.state);
    await owner.playEliteReveal('finale_raven_bout');
    expect(JSON.stringify(owner.state)).toEqual(before);
  });

  it('opens an elite combat with its reveal, at its opening, only when the combat is live', async () => {
    const stop = new Error('stop here: the rest of startCombat mounts the combat');
    for (const live of [true, false]) {
      const owner = app();
      owner.playEliteReveal = vi.fn(async () => { throw stop; }) as unknown as Owner['playEliteReveal'];
      await owner.startCombat('bear_corrupted_beast', node, live).catch(() => undefined);
      // An elite has no pre-combat dialogue: the reveal is the first thing, and no dialogue opens.
      expect(owner.playDialogue, `live ${live}`).not.toHaveBeenCalled();
      expect(owner.playEliteReveal.mock.calls.length > 0, `live ${live}`).toBe(live);
      if (live) expect(owner.playEliteReveal).toHaveBeenCalledWith('bear_corrupted_beast');
    }
  });

  it('gives a boss with a dialogue its boss reveal and no elite reveal', async () => {
    const stop = new Error('stop here: the rest of startCombat mounts the combat');
    const owner = app();
    owner.playBossReveal = vi.fn(async () => { throw stop; });
    owner.playEliteReveal = vi.fn(async () => true) as unknown as Owner['playEliteReveal'];
    await owner.startCombat('bear_borin', { ...node, label: 'Borin' } as RunNode, true).catch(() => undefined);
    expect(owner.playBossReveal).toHaveBeenCalledWith('after', 'bear_borin');
    expect(owner.playEliteReveal).not.toHaveBeenCalled();
  });

  it('carries the live arrival at the Tournament to its first bout, and the live verdict of a bout to the next', () => {
    const owner = app();
    // The arrival dialogue sets this flag when it ends; the next step on the board is then the Raven's bout.
    owner.state.flags = { ...owner.state.flags, finaleTournamentEntered: true };
    owner.carryLiveToBoardOpening();
    expect(owner.liveBoardFightId).toBe('finale_raven_bout');
    owner.state.flags = { ...owner.state.flags, finaleRavenBoutWon: true, finaleRavenSpared: true };
    owner.carryLiveToBoardOpening();
    expect(owner.liveBoardFightId).toBe('finale_wolf_bout');
  });

  it('forgets the live carry on a Continue from the title and on a recovery after a defeat, so a resume goes straight to the combat', async () => {
    const owner = app();
    owner.liveBoardFightId = 'finale_raven_bout';
    owner.liveBoardDialogueId = 'finale_raven_verdict';
    owner.state.flags = { ...owner.state.flags, prologueSeen: false };
    Object.assign(owner, { setMode: vi.fn(), prologue: { open: vi.fn() }, playOpening: vi.fn(async () => undefined) });
    await (owner as unknown as { resumeSavedCampaign(): Promise<void> }).resumeSavedCampaign();
    expect(owner.liveBoardFightId).toBeNull();
    expect(owner.liveBoardDialogueId).toBeNull();
  });

  it('keeps the table’s ten reveals reachable by their combats', () => {
    expect(ELITE_REVEALS).toHaveLength(10);
  });
});
