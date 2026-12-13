import { describe, expect, it } from 'vitest';
import { skillFxRecipe } from '../fxSkills';
import { HERO_FRONTLINE_SHAPES } from './heroFrontline';
import { DRAWN_SHAPES } from './index';

const shapesOf = (id: string) => skillFxRecipe(id)!.steps.filter((step) => step.kind === 'drawn').map((step) => step.p?.shape);

describe('frontline hero skills, drawn in the light style', () => {
  const EXPECTED: Record<string, string[]> = {
    w_whirl: ['whirl', 'whirlCut'],
    p_holy_strike: ['holyStrike', 'holyHalo'],
    p_interpose: ['interposeDome'],
    d_cursed_blade: ['cursedCut'],
    d_blood_pact: ['bloodPact'],
    l_long_thrust: ['thrustLine'],
    l_haft_recoil: ['haftKnock'],
    l_griffon_jump: ['griffonDive', 'griffonHit'],
  };

  it('draws every skill of the group with its own shapes, all registered', () => {
    for (const [id, shapes] of Object.entries(EXPECTED)) {
      expect(shapesOf(id), id).toEqual(shapes);
      for (const shape of shapes) expect(DRAWN_SHAPES.has(shape), `${id}: ${shape}`).toBe(true);
    }
  });

  it('registers exactly the shapes the group draws, each once', () => {
    const ids = HERO_FRONTLINE_SHAPES.map((shape) => shape.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual(Object.values(EXPECTED).flat().sort());
  });

  it('keeps the old timing: the blow lands where it did and nothing circular fires after it', () => {
    expect(skillFxRecipe('w_whirl')!.impactAt).toBe(0.26);
    expect(skillFxRecipe('p_holy_strike')!.impactAt).toBe(0.1);
    expect(skillFxRecipe('d_blood_pact')!.impactAt).toBe(0.5);
    expect(skillFxRecipe('l_long_thrust')!.impactAt).toBe(0.08);
    for (const id of Object.keys(EXPECTED)) expect(skillFxRecipe(id)!.steps.some((step) => step.kind === 'circle' || step.kind === 'ring'), id).toBe(false);
  });

  it('gives each shape room below the ground for its floor strokes', () => {
    for (const shape of HERO_FRONTLINE_SHAPES.filter((entry) => entry.mode === 'upright' && (entry.lift ?? 0) > 0)) {
      expect(shape.height / 2 - (shape.lift ?? 0), shape.id).toBeGreaterThanOrEqual(0.79);
    }
  });
});
