// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { resolvePixelSheet } from '../../combat/pixel/PixelSpriteSheets';
import { ELITE_REVEALS } from '../../campaign/plateaux/eliteReveals';
import { POST_DEMO_PROVISIONAL_SCENES } from '../../campaign/plateaux/postDemoPresentation';
import { cameraAt, type ViewCamera } from '../opening/openingShots';
import { REVEAL_FLOOR_Y } from './bossRevealKit';
import { ELITE_LIVING_TABLEAUX, ELITE_RATIO } from './eliteReveals';
import { ANIMAL_SCALE, ESCORT_RATIO } from './bossReveals';
import { LIVING_STATURE } from './livingFigures';
import { castOf, POST_DEMO_FRAME, type MomentScript, type MomentShot } from './postDemoScenes';

function webpSize(url: string): [number, number] {
  const bytes = readFileSync(join(process.cwd(), 'public', url));
  const kind = bytes.toString('ascii', 12, 16);
  if (kind === 'VP8X') return [1 + bytes.readUIntLE(24, 3), 1 + bytes.readUIntLE(27, 3)];
  if (kind === 'VP8L') { const bits = bytes.readUInt32LE(21); return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1]; }
  return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
}

const scripts = () => Object.entries(ELITE_LIVING_TABLEAUX) as [string, MomentScript][];
const revealOf = (id: string) => ELITE_REVEALS.find((reveal) => reveal.id === id)!;
/** The company's heroes: an elite reveal never draws them (set 1.28.0). */
const COMPANY = ['marian', 'alistair', 'kestrel', 'elara', 'lyra', 'sage_seraphine', 'maelor'];
const body = (id: string) => { const bounds = resolvePixelSheet(id)!.idleBoundsPx; return bounds.bottom - bounds.top; };
/** The units that are persons (their sprite is covered, helmed or hooded): the others are creatures at their sheet's scale. */
const PERSONS = ['raven_champion', 'raven_scout', 'wolf_champion', 'wolf_hunter', 'phoenix_champion', 'phoenix_guardian', 'phoenix_flamekeeper', 'shadow_zealot'];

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

describe('the built elite reveals (set 1.28.0)', () => {
  it('register the ten reveals of the table, whole, and none other: the pilot, then the nine built on its acceptance', () => {
    expect(Object.keys(ELITE_LIVING_TABLEAUX).sort()).toEqual(ELITE_REVEALS.map((reveal) => reveal.id).sort());
  });

  it('give each script the id and the label of its reveal, in ONE shot that carries the cast', () => {
    for (const [id, script] of scripts()) {
      expect(script.id, id).toBe(id);
      expect(script.label.length, id).toBeGreaterThan(0);
      expect(script.shots, id).toHaveLength(1);
      expect((script.shots[0] as unknown as { cast?: unknown }).cast, id).toBe(true);
    }
  });

  it('play within 12 s, and within the 8 to 10 s the operator chose, on the approved painting of the place, at its size, with no caption', () => {
    for (const [id, script] of scripts()) {
      const reveal = revealOf(id);
      const seconds = script.shots.reduce((sum, shot) => sum + shot.seconds, 0);
      expect(seconds, id).toBeLessThanOrEqual(reveal.maxSeconds);
      expect(seconds, id).toBeGreaterThanOrEqual(8);
      expect(seconds, id).toBeLessThanOrEqual(10);
      const image = POST_DEMO_PROVISIONAL_SCENES[reveal.paintingId]!.image!;
      for (const shot of script.shots) {
        expect(shot.image, id).toBe(image);
        expect(shot.frame, id).toEqual(POST_DEMO_FRAME);
        expect(existsSync(join(process.cwd(), 'public', shot.image)), shot.image).toBe(true);
        expect(webpSize(shot.image), shot.image).toEqual([1536, 1024]);
      }
      expect(Object.keys(script)).not.toContain('lines');
    }
  });

  it('draw the combat’s own units, once each as the table says, and no one else: no company, no extra, no portrait, at most four', () => {
    for (const [id, script] of scripts()) {
      const reveal = revealOf(id);
      expect(script.actors.length, id).toBeLessThanOrEqual(4);
      expect(script.extras, id).toHaveLength(0);
      expect(script.portraits, id).toHaveLength(0);
      expect(script.actors.map((actor) => actor.id).sort(), id).toEqual([reveal.eliteVisualId, ...reveal.companionVisualIds].sort());
      for (const actor of script.actors) {
        expect(COMPANY, `${id} ${actor.id}`).not.toContain(actor.id);
        expect(script.sheets, `${id} ${actor.id}`).toContain(actor.id);
        expect(resolvePixelSheet(actor.id), `${id} ${actor.id}`).toBeDefined();
      }
    }
  });

  it('show something new within 0.5 s of the shot (OD-2026-11-14-A)', () => {
    for (const [id, script] of scripts()) {
      for (const shot of script.shots) {
        const own = shot as typeof shot & Pick<MomentShot, 'cast'>;
        const firstFigure = Math.min(...castOf(own, script.actors).map((actor) => actor.at));
        expect(firstFigure <= 0.2 || cameraSpeed(shot, 0.45) >= 15, `${id}/${shot.id}`).toBe(true);
      }
    }
  });

  it('give the shot a camera that eases between two views, so reduced motion has a view to hold', () => {
    for (const [id, script] of scripts()) for (const shot of script.shots) {
      expect(shot.from, `${id}/${shot.id}`).toBeDefined();
      expect(shot.to, `${id}/${shot.id}`).toBeDefined();
    }
  });
});

describe('the size of every elite reveal’s figures (OD-2026-12-15-B, set 1.28.0)', () => {
  it('sizes an elite that is a person at 1.15 times a hero and a human companion at 1, whatever their sprite', () => {
    expect(ELITE_RATIO).toBeGreaterThanOrEqual(1.1);
    expect(ELITE_RATIO).toBeLessThanOrEqual(1.2);
    for (const [id, script] of scripts()) {
      const reveal = revealOf(id);
      for (const actor of script.actors) {
        const ratio = (body(actor.id) * (actor.stature ?? 1)) / body('alistair');
        if (!PERSONS.includes(actor.id)) continue;
        expect(ratio, `${id} ${actor.id}`).toBeCloseTo(actor.id === reveal.eliteVisualId ? ELITE_RATIO : ESCORT_RATIO, 1);
      }
    }
  });

  it('keeps a creature at its sheet’s scale, reduced only for the small ones that a person would dwarf (the rat, the spider, the serpent)', () => {
    for (const [id, script] of scripts()) {
      for (const actor of script.actors) {
        if (PERSONS.includes(actor.id)) continue;
        expect(actor.stature, `${id} ${actor.id}`).toBe(ANIMAL_SCALE[actor.id] ?? 1);
        expect(ANIMAL_SCALE[actor.id] ?? 1, actor.id).toBeLessThanOrEqual(1);
        // No creature stands taller than 1.7 times a hero at the same place, nor reads smaller than a fifth of one.
        const hero = body('alistair') * script.scene.depth(actor.to[1]) * LIVING_STATURE;
        const height = body(actor.id) * (actor.stature ?? 1) * script.scene.depth(actor.to[1]) * LIVING_STATURE;
        expect(height / hero, `${id} ${actor.id}`).toBeLessThan(1.7);
        expect(height / hero, `${id} ${actor.id}`).toBeGreaterThan(0.2);
      }
    }
  });

  it('keeps each elite neither lost in its painting nor larger than a third of it where it ends', () => {
    for (const [id, script] of scripts()) {
      const elite = script.actors.find((actor) => actor.id === revealOf(id).eliteVisualId)!;
      const hero = body('alistair') * script.scene.depth(elite.to[1]) * LIVING_STATURE;
      expect(hero / POST_DEMO_FRAME.height, `${id} hero`).toBeGreaterThan(0.05);
      expect(hero / POST_DEMO_FRAME.height, `${id} hero`).toBeLessThan(0.28);
      expect((body(elite.id) * (elite.stature ?? 1) * script.scene.depth(elite.to[1]) * LIVING_STATURE) / POST_DEMO_FRAME.height, `${id} elite`).toBeLessThan(0.34);
    }
  });

  it('keeps every walker’s feet on the painted floor, never on a step, a dais or a ledge above it (a figure there floats)', () => {
    for (const [id, script] of scripts()) {
      const floor = REVEAL_FLOOR_Y[id];
      expect(floor, `${id} has a floor row`).toBeGreaterThan(300);
      for (const actor of script.actors) {
        expect(actor.from[1], `${id} ${actor.id} starts on the floor`).toBeGreaterThanOrEqual(floor!);
        expect(actor.to[1], `${id} ${actor.id} ends on the floor`).toBeGreaterThanOrEqual(floor!);
      }
    }
  });

  it('ends every walk inside the view the shot holds, so the elite is on screen when the shot settles', () => {
    for (const [id, script] of scripts()) {
      const end = script.shots[0]!.to, halfWidth = POST_DEMO_FRAME.width / end.zoom / 2, halfHeight = (POST_DEMO_FRAME.width / 2.29) / end.zoom / 2;
      for (const actor of script.actors) {
        expect(Math.abs(actor.to[0] - end.x), `${id} ${actor.id} x`).toBeLessThan(halfWidth);
        expect(Math.abs(actor.to[1] - end.y), `${id} ${actor.id} y`).toBeLessThan(halfHeight);
      }
    }
  });
});
