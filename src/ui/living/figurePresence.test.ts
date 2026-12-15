// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { resolvePixelSheet } from '../../combat/pixel/PixelSpriteSheets';
import { FIGURE_FADE_IN_SECONDS, figureFadeIn } from '../opening/openingLayer';
import { LIVING_STATURE, placeWalker, type Walker } from './livingFigures';
import { POST_DEMO_LIVING_TABLEAUX } from './postDemoLiving';
import { castOf, type MomentScript } from './postDemoScenes';
import { STAKES_LIVING_TABLEAUX } from './stakesMoments';

/**
 * OD-2026-12-15-B: the figures of a cutscene stand big enough in their painting, and they all enter the same way, with a
 * progressive fade-in. The size is read the way the screen shows it: at 1366 px wide the picture is a 599 px band, and a
 * figure's height is its cell height, its painting's depth, the living stature and the camera's zoom at the end of its shot.
 */
const BAND = 599, WIDTH = 1366;
/** The least height of the company on screen, as a share of the band, in the shot that shows it. */
const LEAST = 0.3;
/** The one wide shot kept wide on purpose: the arena's whole stands behind the company (its banners are the subject). */
const WIDE: Readonly<Record<string, number>> = { finale_betrayal_moment: 0.26 };

const scripts = (): MomentScript[] => Object.values({ ...POST_DEMO_LIVING_TABLEAUX, ...STAKES_LIVING_TABLEAUX }).filter((script) => 'scene' in script) as MomentScript[];

describe('the company’s presence in the post-demo and stakes cutscenes (OD-2026-12-15-B)', () => {
  it('stands at least 30 % of the band high on screen where it is shown, chiefs and portraits aside', () => {
    let seen = 0;
    for (const script of scripts()) {
      for (const shot of script.shots as readonly (MomentScript['shots'][number] & { scene: MomentScript['scene']; to: { zoom: number } })[]) {
        const company = castOf(shot as never, script.actors).filter((actor) => !actor.stature && !script.portraits.includes(actor.id) && script.sheets.includes(actor.id));
        for (const actor of company) {
          const cell = resolvePixelSheet(actor.id)!.cell[1];
          const scene = shot.scene ?? script.scene;
          const height = cell * scene.depth(actor.to[1]) * (scene.presence ?? 1) * LIVING_STATURE * shot.to.zoom * (WIDTH / 1536);
          expect(height / BAND, `${script.id}/${shot.id} ${actor.id}`).toBeGreaterThanOrEqual(WIDE[script.id] ?? LEAST);
          seen += 1;
        }
      }
    }
    expect(seen).toBeGreaterThan(30);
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
