// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GameApp } from './GameApp';
import { createInitialState } from './store';
import type { CombatResult, RunNode } from './types';

afterEach(() => { vi.restoreAllMocks(); document.body.replaceChildren(); });

type Stub = ReturnType<typeof vi.fn>;
interface Owner {
  state: ReturnType<typeof createInitialState>;
  resolveCombat(result: CombatResult, node: RunNode, rewards: { gold: number; reputation: number; materials: Record<string, number> }): Promise<void>;
  playDialogue: Stub; playLivingTableau: Stub; playJourneyCinematic: Stub; enterCampaignPresentation: Stub;
}

/** A GameApp with only the owners a combat result calls, stubbed (set 1.26.0, OD-2026-12-15-A). */
function app(state = createInitialState()) {
  return Object.assign(Object.create(GameApp.prototype), {
    state, mode: 'RESULT', pendingCombatId: null, disposed: false,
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
});
