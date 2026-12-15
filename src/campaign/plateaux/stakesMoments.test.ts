import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { POST_DEMO_SCENE_MOODS } from '../../audio/moods';
import { createInitialState } from '../../game/store';
import { anyCombatConfig } from '../../game/playableContent';
import { hasProvisionalArt, resolvePostDemoDialogue } from '../../game/postDemoContent';
import { POST_DEMO_MOMENTS, POST_DEMO_PROVISIONAL_SCENES } from './postDemoPresentation';
import { STAKES_MOMENTS, stakesMomentBefore } from './stakesMoments';

/** The nine moments and the dialogues they precede, exactly as set 1.26.0 names them (PRESENTATION_AND_MEDIA, "Stakes moments"). */
const CONTRACT_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ['bear_mines_defense_moment', 'bear_mines_defense_aftermath'], ['bear_mines_seizure_moment', 'bear_mines_seizure_aftermath'],
  ['dragon_lair_assault_moment', 'dragon_lair_assault_aftermath'], ['dragon_lair_seizure_moment', 'dragon_lair_seizure_aftermath'],
  ['scorpion_temple_assault_moment', 'scorpion_temple_assault_aftermath'], ['scorpion_temple_seizure_moment', 'scorpion_temple_seizure_aftermath'],
  ['finale_arena_chaos_moment', 'finale_arena_chaos'], ['finale_breach_confrontation_moment', 'finale_breach_confrontation'],
  ['finale_breach_aftermath_moment', 'finale_breach_aftermath'],
];

describe('the stakes moments (set 1.26.0, OD-2026-12-15-A)', () => {
  it('hold exactly the nine moments of the contract, each before its dialogue', () => {
    expect(STAKES_MOMENTS.map((moment) => [moment.id, moment.beforeDialogueId])).toEqual(CONTRACT_PAIRS);
    const section = readFileSync(join(process.cwd(), 'docs/contracts/PRESENTATION_AND_MEDIA.md'), 'utf8').replace(/\r\n/g, '\n').split('## Stakes moments — OD-2026-12-15-A')[1]!;
    const line = section.split('\n').find((candidate) => candidate.startsWith('- **Moments, exhaustively.**'))!;
    for (const [id, dialogueId] of CONTRACT_PAIRS) expect(line, id).toContain(`\`${id}\`, before \`${dialogueId}\``);
    expect(new Set(STAKES_MOMENTS.map((moment) => moment.id)).size).toBe(9);
  });

  it('are none of the thirteen post-demo moments, which stay as they were', () => {
    const known = new Set(POST_DEMO_MOMENTS.map((moment) => moment.id));
    for (const moment of STAKES_MOMENTS) expect(known.has(moment.id), moment.id).toBe(false);
    expect(POST_DEMO_MOMENTS).toHaveLength(13);
  });

  it('last at most 30 seconds, name their facts and what they leave to the dialogue, and are approved with the table', () => {
    for (const moment of STAKES_MOMENTS) {
      expect(moment.maxSeconds, moment.id).toBe(30);
      expect(moment.facts.length, moment.id).toBeGreaterThan(0);
      expect(moment.leftToDialogue.length, moment.id).toBeGreaterThan(0);
      expect([moment.status, moment.tableau], moment.id).toEqual(['approved', 'approved']);
    }
  });

  it('play on the approved painting of the dialogue they precede, which exists, and on a plateau with no provisional image', () => {
    for (const moment of STAKES_MOMENTS) {
      expect(moment.sceneId, moment.id).toBe(moment.beforeDialogueId);
      expect(resolvePostDemoDialogue(moment.beforeDialogueId, createInitialState()), moment.id).toBeDefined();
      const image = POST_DEMO_PROVISIONAL_SCENES[moment.sceneId]?.image;
      expect(image && existsSync(join(process.cwd(), 'public', image)), moment.id).toBe(true);
      expect(hasProvisionalArt(moment.beforeDialogueId), moment.id).toBe(false);
      // It takes the mood of its dialogue through the existing table: no new key.
      expect(POST_DEMO_SCENE_MOODS[moment.beforeDialogueId], moment.id).toBeDefined();
    }
  });

  it('never show what the dialogue says first: no banner planted, no Seal, no fall of Maelor or of the entity', () => {
    for (const moment of STAKES_MOMENTS) {
      for (const fact of moment.facts) {
        expect(fact, moment.id).not.toMatch(/Sceau|bannière/);
        if (moment.id.startsWith('finale_breach')) expect(fact, moment.id).not.toMatch(/chute|fermeture|se referme/);
      }
    }
    // The aftermath of the final act's breach keeps the fall of Maelor and of the entity for its first line.
    const aftermath = STAKES_MOMENTS.find((moment) => moment.id === 'finale_breach_aftermath_moment')!;
    expect(aftermath.leftToDialogue.join(' ')).toMatch(/chute de Maelor/);
  });

  it('precede the post-combat dialogue of each of the six forks, found by the dialogue alone', () => {
    for (const combatId of ['bear_mines_defense', 'bear_mines_seizure', 'dragon_lair_assault', 'dragon_lair_seizure', 'scorpion_temple_assault', 'scorpion_temple_seizure']) {
      const dialogueId = anyCombatConfig(combatId)?.postCombatDialogueId;
      expect(dialogueId, combatId).toBe(`${combatId}_aftermath`);
      expect(stakesMomentBefore(dialogueId)?.id, combatId).toBe(`${combatId}_moment`);
    }
    expect(stakesMomentBefore('bear_audience')).toBeUndefined();
    expect(stakesMomentBefore(undefined)).toBeUndefined();
  });
});
