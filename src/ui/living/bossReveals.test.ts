// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { resolvePixelSheet } from '../../combat/pixel/PixelSpriteSheets';
import { BOSS_REVEALS } from '../../campaign/plateaux/bossReveals';
import { BEAR_PROVISIONAL_SCENES } from '../../campaign/plateaux/bear/bearPresentation';
import { cameraAt, type ViewCamera } from '../opening/openingShots';
import { BOSS_LIVING_TABLEAUX, BOSS_RATIO, ESCORT_RATIO, borinDepth, statureFor } from './bossReveals';
import { LIVING_STATURE } from './livingFigures';
import { castOf, POST_DEMO_FRAME, type MomentScript, type MomentShot } from './postDemoScenes';

function webpSize(url: string): [number, number] {
  const bytes = readFileSync(join(process.cwd(), 'public', url));
  const kind = bytes.toString('ascii', 12, 16);
  if (kind === 'VP8X') return [1 + bytes.readUIntLE(24, 3), 1 + bytes.readUIntLE(27, 3)];
  if (kind === 'VP8L') { const bits = bytes.readUInt32LE(21); return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1]; }
  return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
}

const scripts = () => Object.entries(BOSS_LIVING_TABLEAUX) as [string, MomentScript][];
const revealOf = (id: string) => BOSS_REVEALS.find((reveal) => reveal.id === id)!;
/** The company's heroes: a boss reveal never draws them (set 1.27.0). */
const COMPANY = ['marian', 'alistair', 'kestrel', 'elara', 'lyra', 'sage_seraphine', 'maelor'];
const body = (id: string) => { const bounds = resolvePixelSheet(id)!.idleBoundsPx; return bounds.bottom - bounds.top; };

const WIDTH = 1366, HEIGHT = 768, BAR = Math.max(HEIGHT * 0.11, (HEIGHT - WIDTH / 2) / 2);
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

describe('the built boss reveals (set 1.27.0)', () => {
  it('register only reveals of the table, the Bear’s Borin first', () => {
    expect(scripts().length).toBeGreaterThan(0);
    for (const [id] of scripts()) expect(BOSS_REVEALS.map((reveal) => reveal.id), id).toContain(id);
    expect(Object.keys(BOSS_LIVING_TABLEAUX)).toContain('bear_borin_reveal');
  });

  it('play within 20 s on the approved painting of their dialogue, at its size, with no caption', () => {
    for (const [id, script] of scripts()) {
      const reveal = revealOf(id);
      expect(script.shots.reduce((sum, shot) => sum + shot.seconds, 0), id).toBeLessThanOrEqual(reveal.maxSeconds);
      const image = BEAR_PROVISIONAL_SCENES[reveal.dialogueId]!.image!;
      for (const shot of script.shots) {
        expect(shot.image, id).toBe(image);
        expect(shot.frame, id).toEqual(POST_DEMO_FRAME);
        expect(existsSync(join(process.cwd(), 'public', shot.image)), shot.image).toBe(true);
        expect(webpSize(shot.image), shot.image).toEqual([1536, 1024]);
      }
      expect(Object.keys(script)).not.toContain('lines');
    }
  });

  it('draw the combat’s own boss and escort, once each as the table says, and no one else: no company, no extra, no portrait, at most four', () => {
    for (const [id, script] of scripts()) {
      const reveal = revealOf(id);
      expect(script.actors.length, id).toBeLessThanOrEqual(4);
      expect(script.extras, id).toHaveLength(0);
      expect(script.portraits, id).toHaveLength(0);
      expect(script.actors.map((actor) => actor.id).sort(), id).toEqual([reveal.bossVisualId, ...reveal.escortVisualIds].sort());
      for (const actor of script.actors) {
        expect(COMPANY, `${id} ${actor.id}`).not.toContain(actor.id);
        expect(script.sheets, `${id} ${actor.id}`).toContain(actor.id);
        expect(resolvePixelSheet(actor.id), `${id} ${actor.id}`).toBeDefined();
      }
    }
  });

  it('show something new within 0.5 s of every shot and never linger on an empty one (OD-2026-11-14-A)', () => {
    for (const [id, script] of scripts()) {
      for (const shot of script.shots) {
        const own = shot as typeof shot & Pick<MomentShot, 'cast'>;
        const actors = castOf(own, script.actors);
        const firstFigure = Math.min(...actors.map((actor) => actor.at));
        expect(firstFigure <= 0.2 || cameraSpeed(shot, 0.45) >= 15, `${id}/${shot.id}`).toBe(true);
        if (!actors.length) expect(shot.seconds, `${id}/${shot.id}`).toBeLessThanOrEqual(6);
      }
    }
  });

  it('give every shot a camera that eases between two views, so reduced motion has a view to hold', () => {
    for (const [id, script] of scripts()) for (const shot of script.shots) {
      expect(shot.from, `${id}/${shot.id}`).toBeDefined();
      expect(shot.to, `${id}/${shot.id}`).toBeDefined();
    }
  });
});

describe('the size of a boss and its escort against their painting (OD-2026-12-15-B, set 1.27.0)', () => {
  it('sizes by ratio to a hero whatever the height of the sprite', () => {
    for (const id of ['borin', 'bear_warrior', 'kaelen', 'grand_inquisitor', 'serpent_champion']) {
      const ratio = (body(id) * statureFor(id, BOSS_RATIO)) / body('alistair');
      expect(ratio, id).toBeCloseTo(BOSS_RATIO, 1);
    }
    expect(BOSS_RATIO).toBeGreaterThanOrEqual(1.2);
    expect(BOSS_RATIO).toBeLessThanOrEqual(1.3);
    expect(ESCORT_RATIO).toBe(1);
  });

  it('stands a person at the height of the Bear’s doors and steps, the boss a little taller', () => {
    // The double door at the head of the steps is about 300 px high at its foot (y 490) for about 3.2 m; the five steps are
    // about 100 px for about 0.9 m. A standing person is then about 164 px at the doors and 194 px at the middle of the steps.
    const person = (metresPerPx: number) => 1.75 / metresPerPx;
    const door = person(3.2 / 300), steps = person(0.9 / 100);
    for (const [y, reference] of [[490, door], [545, steps]] as const) {
      const hero = body('alistair') * borinDepth(y) * LIVING_STATURE;
      expect(hero / reference, `hero at y ${y}`).toBeGreaterThanOrEqual(0.9);
      expect(hero / reference, `hero at y ${y}`).toBeLessThanOrEqual(1.3);
      const boss = body('borin') * statureFor('borin', BOSS_RATIO) * borinDepth(y) * LIVING_STATURE;
      expect(boss / hero, `boss at y ${y}`).toBeCloseTo(BOSS_RATIO, 1);
      const warrior = body('bear_warrior') * statureFor('bear_warrior', ESCORT_RATIO) * borinDepth(y) * LIVING_STATURE;
      expect(warrior / hero, `warrior at y ${y}`).toBeCloseTo(1, 1);
    }
  });
});
