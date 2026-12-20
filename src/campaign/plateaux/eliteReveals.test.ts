import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { resolvePixelSheet } from '../../combat/pixel/PixelSpriteSheets';
import { BOSS_REVEALS } from './bossReveals';
import { ELITE_REVEALS, eliteRevealFor } from './eliteReveals';
import { BEAR_STORY_COMBATS } from './bear/bearCombat';
import { DRAGON_STORY_COMBATS } from './dragon/dragonCombat';
import { SCORPION_STORY_COMBATS } from './scorpion/scorpionCombat';
import { FINALE_STORY_COMBATS } from './finale/finaleCombat';

/** Set 1.28.0 (OD-2026-12-20-A): the ten named elite reveals, exhaustively, and nothing else. */
const COMBATS = [...BEAR_STORY_COMBATS, ...DRAGON_STORY_COMBATS, ...SCORPION_STORY_COMBATS, ...FINALE_STORY_COMBATS];
const combatOf = (id: string) => COMBATS.find((combat) => combat.id === id)!;
const plateauOf = (paintingId: string) => (paintingId.startsWith('finale_') ? 'finale' : paintingId.split('_')[0]!);

const NAMED = [
  'finale_raven_bout_reveal', 'finale_wolf_bout_reveal', 'finale_phoenix_bout_reveal', 'bear_corrupted_beast_reveal',
  'bear_gallery_guardians_reveal', 'dragon_corrupted_wyrm_reveal', 'dragon_shadow_touched_reveal', 'scorpion_flamekeeper_reveal',
  'scorpion_lost_faithful_reveal', 'finale_demon_square_reveal',
];
/** The elites that guard a chest: the contract leaves them out. */
const CHEST_GUARDIANS = [
  'bear_guardian_foreman', 'bear_guardian_depths', 'dragon_guardian_champion', 'dragon_guardian_wyrm',
  'scorpion_guardian_flamekeeper', 'scorpion_guardian_zealot', 'finale_guardian_ramparts',
];

describe('the elite reveal table (set 1.28.0)', () => {
  it('holds exactly the ten named reveals, three Tournament bouts and seven encounters', () => {
    expect(ELITE_REVEALS.map((reveal) => reveal.id).sort()).toEqual([...NAMED].sort());
    expect(ELITE_REVEALS.filter((reveal) => reveal.combatId.endsWith('_bout'))).toHaveLength(3);
    expect(new Set(ELITE_REVEALS.map((reveal) => reveal.combatId)).size).toBe(10);
  });

  it('belongs to an elite combat of the post-demo tables that has no pre-combat dialogue, naming that combat’s own units, the elite first', () => {
    for (const reveal of ELITE_REVEALS) {
      const combat = combatOf(reveal.combatId);
      expect(combat, reveal.id).toBeDefined();
      expect(combat.encounterRank, reveal.id).toBe('elite');
      expect(combat.isBoss, reveal.id).toBeFalsy();
      expect(combat.preCombatDialogueId, reveal.id).toBeUndefined();
      expect([...(combat.enemyVisualIds ?? [])], reveal.id).toEqual([reveal.eliteVisualId, ...reveal.companionVisualIds]);
      expect(reveal.eliteVisualId.length + reveal.companionVisualIds.length, reveal.id).toBeGreaterThan(0);
      expect(1 + reveal.companionVisualIds.length, reveal.id).toBeLessThanOrEqual(4);
      expect(reveal.maxSeconds, reveal.id).toBeLessThanOrEqual(12);
      expect(reveal.status, reveal.id).toBe('approved');
    }
  });

  it('draws its units from existing sprite sheets and sits on an existing approved painting of its part', () => {
    for (const reveal of ELITE_REVEALS) {
      for (const id of [reveal.eliteVisualId, ...reveal.companionVisualIds]) expect(resolvePixelSheet(id), `${reveal.id} ${id}`).toBeDefined();
      const painting = `public/assets/generated/post-demo/${plateauOf(reveal.paintingId)}/scenes/${reveal.paintingId}.webp`;
      expect(existsSync(join(process.cwd(), painting)), painting).toBe(true);
    }
  });

  it('leaves the seven chest guardians, the bosses and the Lion without a reveal', () => {
    for (const id of CHEST_GUARDIANS) expect(eliteRevealFor(id), id).toBeUndefined();
    for (const boss of BOSS_REVEALS) expect(eliteRevealFor(boss.combatId), boss.combatId).toBeUndefined();
    for (const id of ['finale_last_stand', 'finale_arena_assault', 'finale_breach', 'serpent_captain', 'lion_chief', 'bear_raven_patrol']) expect(eliteRevealFor(id), id).toBeUndefined();
    expect(eliteRevealFor(undefined)).toBeUndefined();
  });

  it('finds a reveal by its combat, and none shares an id with a boss reveal', () => {
    expect(eliteRevealFor('finale_raven_bout')?.id).toBe('finale_raven_bout_reveal');
    expect(eliteRevealFor('bear_gallery_guardians')?.paintingId).toBe('bear_dark_vein');
    const bossIds = new Set(BOSS_REVEALS.map((reveal) => reveal.id));
    for (const reveal of ELITE_REVEALS) expect(bossIds.has(reveal.id), reveal.id).toBe(false);
  });

  it('keeps every fact short and leaves the fight to the fight', () => {
    for (const reveal of ELITE_REVEALS) {
      expect(reveal.facts.length, reveal.id).toBeGreaterThanOrEqual(3);
      expect(reveal.leftToCombat.length, reveal.id).toBeGreaterThanOrEqual(1);
    }
  });

  it('touches no sound, no save and no game truth: the table imports nothing of them', () => {
    const source = readFileSync(join(process.cwd(), 'src/campaign/plateaux/eliteReveals.ts'), 'utf8');
    expect(source).not.toMatch(/uiSounds|AudioContext|music|saveAuto|createInitialState|RunSystem|runSystem/);
    expect(source).not.toMatch(/^import /m);
  });
});
