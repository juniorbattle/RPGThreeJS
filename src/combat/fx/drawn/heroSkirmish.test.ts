import { describe, expect, it } from 'vitest';
import { skillFxRecipe } from '../fxSkills';
import { DRAWN_SHAPES } from './index';
import { HERO_SKIRMISH_SHAPES } from './heroSkirmish';

const shapesOf = (id: string) => skillFxRecipe(id)!.steps.filter((step) => step.kind === 'drawn').map((step) => step.p?.shape);

describe('drawn skirmisher skills', () => {
  const expected: Record<string, string[]> = {
    a_hawk_leap: ['hawkLeap'],
    a_arrow_rain: ['rainUp', 'rainFall', 'rainHit'],
    ni_venom_blade: ['venomCut'],
    ni_shadow_step: ['shadowCut'],
    ni_smoke_bomb: ['smokeFlask', 'smokeCloud', 'smokeVeil'],
    ro_sneak_attack: ['sneakJab'],
    ro_jaw_trap: ['trapFlight', 'trapJaws'],
    ar_calibrated_shot: ['calShot', 'calImpact'],
    ar_explosive_retreat: ['retreatBlast'],
    ar_incendiary_grenade: ['grenadeArc', 'grenadePop', 'grenadeBlaze'],
  };

  it('give each of the ten skills its own drawn shapes, all registered', () => {
    for (const [id, shapes] of Object.entries(expected)) {
      expect(shapesOf(id), id).toEqual(shapes);
      for (const shape of shapes) expect(DRAWN_SHAPES.has(shape), `${id}: ${shape}`).toBe(true);
    }
  });

  it('use every shape of the group, and each in one skill only', () => {
    const all = Object.values(expected).flat();
    expect(new Set(all).size).toBe(all.length);
    expect([...HERO_SKIRMISH_SHAPES.map((shape) => shape.id)].sort()).toEqual([...all].sort());
  });

  it('keep the impact time, the engine timing of the flights and the sound of the old recipes', () => {
    expect(skillFxRecipe('ar_calibrated_shot')!.projectile).toMatchObject({ speed: 36, at: 0.02 });
    expect(skillFxRecipe('ar_incendiary_grenade')!.projectile).toMatchObject({ speed: 11, at: 0.05 });
    expect(skillFxRecipe('ni_smoke_bomb')!.projectile).toMatchObject({ speed: 10, at: 0.02 });
    expect(skillFxRecipe('ar_incendiary_grenade')!.element).toBe('fire');
    expect(skillFxRecipe('ar_explosive_retreat')!.element).toBe('fire');
    expect(skillFxRecipe('ar_calibrated_shot')!.element).toBe('fire');
  });
});
