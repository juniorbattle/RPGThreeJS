// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { resolvePixelSheet } from '../../combat/pixel/PixelSpriteSheets';
import { FIGURE_FADE_IN_SECONDS, figureFadeIn } from '../opening/openingLayer';
import { LIVING_STATURE, placeWalker, type Walker } from './livingFigures';
import { POST_DEMO_LIVING_TABLEAUX } from './postDemoLiving';
import { type MomentScript } from './postDemoScenes';
import { STAKES_LIVING_TABLEAUX } from './stakesMoments';

/**
 * OD-2026-12-15-B: a figure is the size of its painting, not of the screen. Where a painting shows an object of known
 * size at the figure's ground line (a door, an arch), a standing person is read against it: about 1.75 m against a door of
 * about 3 m. The scene's depth, its presence and the living stature must give that height within the allowance the living
 * stature already grants (a little taller than life, never shorter). Heights are in painting pixels.
 */
const PERSON = 1.75, DOOR = 3;
/** A hero's body in its idle frame, in sprite pixels: the height every depth is read against. */
const BODY = (() => { const bounds = resolvePixelSheet('alistair')!.idleBoundsPx; return bounds.bottom - bounds.top; })();
interface Reference { readonly script: string; readonly what: string; readonly y: number; readonly objectPx: number; readonly objectMetres: number }
const REFERENCES: readonly Reference[] = [
  { script: 'finale_betrayal_moment', what: 'the arena\'s side door, at the foot of its wall', y: 718, objectPx: 113, objectMetres: DOOR },
  { script: 'finale_arena_chaos_moment', what: 'the burning arena\'s side door, at the foot of its wall', y: 752, objectPx: 127, objectMetres: DOOR },
];
const ALLOWANCE = [0.9, 1.3] as const;

const scripts = (): Record<string, MomentScript> => ({ ...POST_DEMO_LIVING_TABLEAUX, ...STAKES_LIVING_TABLEAUX }) as unknown as Record<string, MomentScript>;

describe('the size of the figures against their painting (OD-2026-12-15-B)', () => {
  for (const reference of REFERENCES) {
    it(`stands a person of ${PERSON} m against ${reference.what}`, () => {
      const script = scripts()[reference.script]!;
      const scene = script.scene;
      const person = (reference.objectPx / reference.objectMetres) * PERSON;
      const height = BODY * scene.depth(reference.y) * (scene.presence ?? 1) * LIVING_STATURE;
      expect(height / person).toBeGreaterThanOrEqual(ALLOWANCE[0]);
      expect(height / person).toBeLessThanOrEqual(ALLOWANCE[1]);
    });
  }

  it('stands the arena company on the sand in front of its door line, nearer the camera and so a little taller', () => {
    const betrayal = scripts().finale_betrayal_moment!;
    for (const actor of betrayal.actors) {
      expect(actor.to[1], actor.id).toBeGreaterThan(718);
      expect(betrayal.scene.depth(actor.to[1]), actor.id).toBeGreaterThan(betrayal.scene.depth(718));
    }
  });
});

describe('the progressive fade-in of every figure that enters a cutscene (OD-2026-12-15-B)', () => {
  it('rises slowly, over the whole fade, and is complete after it', () => {
    expect(FIGURE_FADE_IN_SECONDS).toBeGreaterThanOrEqual(1.2);
    expect(figureFadeIn(0)).toBe(0);
    expect(figureFadeIn(-1)).toBe(0);
    expect(figureFadeIn(0.2)).toBeLessThan(0.1);
    expect(figureFadeIn(FIGURE_FADE_IN_SECONDS / 2)).toBeCloseTo(0.5, 5);
    expect(figureFadeIn(FIGURE_FADE_IN_SECONDS)).toBe(1);
    expect(figureFadeIn(FIGURE_FADE_IN_SECONDS + 5)).toBe(1);
  });

  it('applies to an actor who walks in, who stands, and under reduced motion alike', () => {
    const art = { entry: { anims: {} } } as never;
    const walking: Walker = { id: 'marian', at: 1, from: [100, 900], to: [200, 700], facing: 'RIGHT', speed: 50 };
    const standing: Walker = { id: 'marian', at: 1, from: [200, 700], to: [200, 700], facing: 'RIGHT', speed: 50 };
    for (const walker of [walking, standing]) {
      expect(placeWalker(walker, 0, art, 1.3, false, () => 1).shown, 'normal, 0.3 s in').toBeLessThan(0.15);
      expect(placeWalker(walker, 0, art, 1 + FIGURE_FADE_IN_SECONDS / 2, false, () => 1).shown, 'normal, half way').toBeCloseTo(0.5, 5);
      expect(placeWalker(walker, 0, art, 1 + FIGURE_FADE_IN_SECONDS, false, () => 1).shown, 'normal, done').toBe(1);
    }
    // Reduced motion fades them in where they stand: the same ramp, a little earlier.
    const reduced = placeWalker(standing, 0, art, 1 * 0.45 + 0.3, true, () => 1);
    expect(reduced.shown).toBeLessThan(0.15);
    expect(placeWalker(standing, 0, art, 1 * 0.45 + FIGURE_FADE_IN_SECONDS, true, () => 1).shown).toBe(1);
  });
});
