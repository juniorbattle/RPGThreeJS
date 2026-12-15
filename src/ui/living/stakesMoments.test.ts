// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInitialState } from '../../game/store';
import { resolvePostDemoDialogue } from '../../game/postDemoContent';
import { resolvePixelSheet } from '../../combat/pixel/PixelSpriteSheets';
import { resolveCharacterVisualProfile } from '../../render/CharacterVisualRegistry';
import { POST_DEMO_PROVISIONAL_SCENES } from '../../campaign/plateaux/postDemoPresentation';
import { STAKES_MOMENTS } from '../../campaign/plateaux/stakesMoments';
import { cameraAt, type ViewCamera } from '../opening/openingShots';
import { LIVING_TABLEAUX } from './livingTableaux';
import { POST_DEMO_LIVING_TABLEAUX } from './postDemoLiving';
import { castOf, POST_DEMO_FRAME, type MomentScript, type MomentShot } from './postDemoScenes';
import { STAKES_LIVING_TABLEAUX } from './stakesMoments';

function webpSize(url: string): [number, number] {
  const bytes = readFileSync(join(process.cwd(), 'public', url));
  const kind = bytes.toString('ascii', 12, 16);
  if (kind === 'VP8X') return [1 + bytes.readUIntLE(24, 3), 1 + bytes.readUIntLE(27, 3)];
  if (kind === 'VP8L') { const bits = bytes.readUInt32LE(21); return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1]; }
  return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
}

const ADVERSARIES = ['raven_master_spy', 'raven_miner_chief', 'shadow_shaman', 'shadow_prophet', 'maelor_traitor', 'serpent_champion', 'demon_champion', 'breach_entity'];
const scripts = () => Object.values(STAKES_LIVING_TABLEAUX) as MomentScript[];
const momentOf = (id: string) => STAKES_MOMENTS.find((moment) => moment.id === id)!;
/** After a combat won, the hero of the plateau stands among the company on the spot even where the dialogue gives them no line. */
const HERO_ON_SPOT: Readonly<Record<string, string>> = { bear: 'marian', dragon: 'elara', scorpion: 'kestrel' };
const heroOf = (momentId: string): string | undefined => HERO_ON_SPOT[momentId.split('_')[0]!];
const speakers = (id: string) => new Set(resolvePostDemoDialogue(id, createInitialState())!.steps.map((step) => step.actorId));

const WIDTH = 1366, HEIGHT = 768, BAR = Math.max(HEIGHT * 0.11, (HEIGHT - WIDTH / 2) / 2);
/** How fast the picture moves on screen at `t`, at its fastest view corner, in px/s (OD-2026-11-14-A). */
function cameraSpeed(shot: MomentScript['shots'][number], t: number): number {
  const at = (s: number): ViewCamera => cameraAt(shot, s / shot.seconds, WIDTH, HEIGHT, BAR, shot.frame);
  const a = at(t), b = at(t + 1 / 30);
  let best = 0;
  for (const [x, y] of [[0, BAR], [WIDTH, BAR], [0, HEIGHT - BAR], [WIDTH, HEIGHT - BAR]] as const) {
    const px = (x - a.x) / a.scale, py = (y - a.y) / a.scale;
    best = Math.max(best, Math.hypot(b.x + px * b.scale - x, b.y + py * b.scale - y) * 30);
  }
  return best;
}

describe('the built stakes tableaux (set 1.26.0)', () => {
  it('register only moments of the table, none of the Lion’s or the thirteen post-demo ones', () => {
    expect(scripts().length).toBeGreaterThan(0);
    for (const id of Object.keys(STAKES_LIVING_TABLEAUX)) {
      expect(STAKES_MOMENTS.map((moment) => moment.id), id).toContain(id);
      expect(Object.keys(LIVING_TABLEAUX), id).not.toContain(id);
      expect(Object.keys(POST_DEMO_LIVING_TABLEAUX), id).not.toContain(id);
    }
    // The pilot and the eight built after it on the operator's order ("Enchaîne les huit", 2026-12-15): the table, whole.
    expect(Object.keys(STAKES_LIVING_TABLEAUX).sort()).toEqual(STAKES_MOMENTS.map((moment) => moment.id).sort());
  });

  it('play within their length on their approved painting, at that painting’s size, with no caption', () => {
    for (const script of scripts()) {
      const moment = momentOf(script.id);
      expect(script.shots.reduce((sum, shot) => sum + shot.seconds, 0), script.id).toBeLessThanOrEqual(moment.maxSeconds);
      const image = POST_DEMO_PROVISIONAL_SCENES[moment.sceneId]!.image!;
      for (const shot of script.shots) {
        expect(shot.image, script.id).toBe(image);
        expect(shot.frame, script.id).toEqual(POST_DEMO_FRAME);
        expect(existsSync(join(process.cwd(), 'public', shot.image)), shot.image).toBe(true);
        expect(webpSize(shot.image), shot.image).toEqual([1536, 1024]);
      }
      expect(Object.keys(script)).not.toContain('lines');
    }
  });

  it('keep at most four narrative actors and twelve extras, drawn from existing sheets or portraits, no adversary, and only those the dialogue places on the spot', () => {
    for (const script of scripts()) {
      expect(script.actors.length, script.id).toBeLessThanOrEqual(4);
      expect(script.extras.length, script.id).toBeLessThanOrEqual(12);
      for (const id of script.sheets) expect(resolvePixelSheet(id), `${script.id} ${id}`).toBeDefined();
      for (const id of script.portraits) expect(resolveCharacterVisualProfile(id), `${script.id} ${id}`).toBeDefined();
      const places = speakers(momentOf(script.id).beforeDialogueId);
      for (const actor of script.actors) {
        expect([...script.sheets, ...script.portraits], `${script.id} ${actor.id}`).toContain(actor.id);
        expect(places.has(actor.id) || actor.id === heroOf(script.id), `${script.id} ${actor.id} is on the spot in the dialogue`).toBe(true);
      }
      // Every extra is drawn from a sheet the script loads, and none stands in for a speaker.
      for (const extra of script.extras) {
        expect(script.sheets, `${script.id} ${extra.id}`).toContain(extra.id);
        expect(places.has(extra.id), `${script.id} extra ${extra.id}`).toBe(false);
      }
      for (const id of [...script.sheets, ...script.portraits]) expect(ADVERSARIES, `${script.id} ${id}`).not.toContain(id);
    }
  });

  it('show something new within 0.5 s of every shot and never linger on an empty one (OD-2026-11-14-A)', () => {
    for (const script of scripts()) {
      for (const shot of script.shots) {
        const own = shot as typeof shot & Pick<MomentShot, 'cast'>;
        const actors = castOf(own, script.actors), extras = own.cast ? script.extras : [];
        const firstFigure = Math.min(...actors.map((actor) => actor.at), ...extras.map((extra) => extra.at));
        expect(firstFigure <= 0.2 || cameraSpeed(shot, 0.45) >= 15, `${script.id}/${shot.id}`).toBe(true);
        if (!actors.length && !extras.length) expect(shot.seconds, `${script.id}/${shot.id}`).toBeLessThanOrEqual(6);
      }
    }
  });

  it('gives every shot a camera that eases between two views, so reduced motion has a view to hold', () => {
    for (const script of scripts()) {
      for (const shot of script.shots) {
        expect(shot.from, `${script.id}/${shot.id}`).toBeDefined();
        expect(shot.to, `${script.id}/${shot.id}`).toBeDefined();
        expect(shot.seconds, `${script.id}/${shot.id}`).toBeGreaterThan(0);
      }
    }
  });
});
