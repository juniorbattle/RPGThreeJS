import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { resolvePixelSheet } from '../../combat/pixel/PixelSpriteSheets';
import { BOSS_REVEALS, bossRevealAfter, bossRevealBefore } from './bossReveals';
import { BEAR_STORY_COMBATS } from './bear/bearCombat';
import { DRAGON_STORY_COMBATS } from './dragon/dragonCombat';
import { SCORPION_STORY_COMBATS } from './scorpion/scorpionCombat';
import { FINALE_STORY_COMBATS } from './finale/finaleCombat';

/** Set 1.27.0 (OD-2026-12-15-C): the thirteen named reveals, exhaustively, and nothing else. */
const COMBATS = [...BEAR_STORY_COMBATS, ...DRAGON_STORY_COMBATS, ...SCORPION_STORY_COMBATS, ...FINALE_STORY_COMBATS];
const combatOf = (id: string) => COMBATS.find((combat) => combat.id === id)!;
const plateauOf = (dialogueId: string) => (dialogueId.startsWith('finale_') ? 'finale' : dialogueId.split('_')[0]!);

const NAMED = [
  'bear_mines_defense_reveal', 'bear_mines_seizure_reveal', 'dragon_lair_assault_reveal', 'dragon_lair_seizure_reveal',
  'scorpion_temple_assault_reveal', 'scorpion_temple_seizure_reveal', 'finale_serpent_final_reveal', 'bear_master_spy_reveal',
  'bear_borin_reveal', 'dragon_shaman_reveal', 'dragon_kaelen_reveal', 'scorpion_prophet_reveal', 'scorpion_inquisitor_reveal',
];

describe('the boss reveal table (set 1.27.0)', () => {
  it('holds exactly the thirteen named reveals, seven before the dialogue and six after it', () => {
    expect(BOSS_REVEALS.map((reveal) => reveal.id).sort()).toEqual([...NAMED].sort());
    expect(BOSS_REVEALS.filter((reveal) => reveal.placement === 'before')).toHaveLength(7);
    expect(BOSS_REVEALS.filter((reveal) => reveal.placement === 'after')).toHaveLength(6);
  });

  it('belongs to a boss combat of the post-demo tables, naming that combat’s own pre-combat dialogue, boss and escort', () => {
    for (const reveal of BOSS_REVEALS) {
      const combat = combatOf(reveal.combatId);
      expect(combat, reveal.id).toBeDefined();
      expect(combat.isBoss, reveal.id).toBe(true);
      expect(combat.preCombatDialogueId, reveal.id).toBe(reveal.dialogueId);
      expect(combat.bossVisualId, reveal.id).toBe(reveal.bossVisualId);
      expect([...(combat.escortVisualIds ?? [])], reveal.id).toEqual([...reveal.escortVisualIds]);
      expect(reveal.maxSeconds, reveal.id).toBeLessThanOrEqual(20);
      expect(reveal.status, reveal.id).toBe('approved');
    }
  });

  it('draws its boss and escort from existing sprite sheets and sits on an existing approved painting', () => {
    for (const reveal of BOSS_REVEALS) {
      for (const id of [reveal.bossVisualId, ...reveal.escortVisualIds]) {
        // `wolf` and `venom_serpent` are monster masters: their sheet is the one the combat itself draws.
        expect(resolvePixelSheet(id), `${reveal.id} ${id}`).toBeDefined();
      }
      const painting = `public/assets/generated/post-demo/${plateauOf(reveal.dialogueId)}/scenes/${reveal.dialogueId}.webp`;
      expect(existsSync(join(process.cwd(), painting)), painting).toBe(true);
    }
  });

  it('keeps every fact short and leaves the dialogue’s lines to the dialogue', () => {
    for (const reveal of BOSS_REVEALS) {
      expect(reveal.facts.length, reveal.id).toBeGreaterThanOrEqual(3);
      expect(reveal.leftToDialogue.length, reveal.id).toBeGreaterThanOrEqual(1);
    }
  });

  it('finds a reveal by its dialogue before it, by its combat after it, and nothing for any other combat', () => {
    expect(bossRevealBefore('bear_pre_mines_defense')?.id).toBe('bear_mines_defense_reveal');
    expect(bossRevealAfter('bear_borin')?.id).toBe('bear_borin_reveal');
    expect(bossRevealBefore('bear_borin_pre_combat')).toBeUndefined();
    expect(bossRevealAfter('bear_mines_defense')).toBeUndefined();
    // Out of the table by the contract: the demo Lion bosses, the arena assault, the breach, every elite.
    for (const id of ['serpent_captain', 'lion_chief', 'finale_arena_assault', 'finale_breach', 'bear_raven_patrol']) expect(bossRevealAfter(id), id).toBeUndefined();
    expect(bossRevealBefore(undefined)).toBeUndefined();
    expect(bossRevealAfter(undefined)).toBeUndefined();
  });

  it('touches no sound, no save and no game truth: the table imports nothing of them', () => {
    const source = readFileSync(join(process.cwd(), 'src/campaign/plateaux/bossReveals.ts'), 'utf8');
    expect(source).not.toMatch(/uiSounds|AudioContext|music|saveAuto|createInitialState|RunSystem|runSystem/);
    expect(source).not.toMatch(/^import /m);
  });
});
