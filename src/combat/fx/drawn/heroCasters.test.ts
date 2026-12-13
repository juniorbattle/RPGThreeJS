import { describe, expect, it } from 'vitest';
import { skillFxRecipe } from '../fxSkills';
import { DRAWN_SHAPES } from './index';

const shapesOf = (id: string) => skillFxRecipe(id)!.steps.filter((step) => step.kind === 'drawn').map((step) => step.p?.shape);

describe('drawn skills of the casters and supports', () => {
  const expected: Record<string, string[]> = {
    n_dark_bolt: ['necroLance', 'necroSpikes'],
    w_salvation: ['salvationGrace'],
    w_purify: ['purifyWash'],
    w_sanctuary: ['sanctuarySeal', 'sanctuaryLotus'],
    r_arcane_blade: ['arcaneCross'],
    r_rune_step: ['runeStepHelix'],
    r_scarlet_circle: ['scarletSeal', 'scarletBurn'],
    e_vigor_rune: ['vigorFlight', 'vigorRunes'],
    e_binding_seal: ['bindingSeal', 'bindingLock'],
  };

  it('give each skill its own drawn shapes, all registered', () => {
    for (const [id, shapes] of Object.entries(expected)) {
      expect(shapesOf(id), id).toEqual(shapes);
      for (const shape of shapes) expect(DRAWN_SHAPES.has(shape), `${id}: ${shape}`).toBe(true);
    }
  });

  it('keep the impact time of the old recipes, so hits and sound marks still land together', () => {
    const impacts: Record<string, number> = { n_dark_bolt: 0.24, w_salvation: 0.3, w_purify: 0.3, w_sanctuary: 0.34, r_arcane_blade: 0.1, r_rune_step: 0.12, r_scarlet_circle: 0.36, e_vigor_rune: 0.34, e_binding_seal: 0.36 };
    for (const [id, at] of Object.entries(impacts)) expect(skillFxRecipe(id)!.impactAt, id).toBe(at);
  });

  it('draw the dark bolt as a flight with no engine projectile, so it lands at 0.24 s whatever the distance', () => {
    const recipe = skillFxRecipe('n_dark_bolt')!;
    expect(recipe.projectile).toBeUndefined();
    const lance = recipe.steps.find((step) => step.p?.shape === 'necroLance')!;
    const spikes = recipe.steps.find((step) => step.p?.shape === 'necroSpikes')!;
    // the lance flies for 0.2 s of its own time and the spikes open where it lands
    expect(lance.at + 0.2).toBeCloseTo(spikes.at, 5);
    expect(lance.p?.to).toBe('targetChest');
  });
});
