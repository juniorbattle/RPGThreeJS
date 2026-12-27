import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { FxEngine } from '../FxEngine';
import { skillFxRecipe } from '../fxSkills';
import { ALL_DRAWN_SHAPES, DRAWN_SHAPES, drawnShapesOfSkills, playDrawnFx, warmSkillFx } from './index';

function fakeEngine(reduced = false) {
  const live: { object: THREE.Object3D; update: (dt: number, camera: THREE.Camera) => boolean; dispose: () => void }[] = [];
  const engine = { reduced, custom: (object: THREE.Object3D, update: (dt: number, camera: THREE.Camera) => boolean, dispose: () => void) => live.push({ object, update, dispose }) };
  return { engine: engine as unknown as FxEngine, live };
}
const uniforms = (object: THREE.Object3D) => ((object as THREE.Mesh).material as THREE.ShaderMaterial).uniforms;
const shapesOf = (id: string) => skillFxRecipe(id)!.steps.filter((step) => step.kind === 'drawn').map((step) => step.p?.shape);

describe('drawn skill effects', () => {
  it('give the four drawn skills their own shapes, all registered', () => {
    expect(shapesOf('w_break_guard')).toEqual(['breakGuard']);
    expect(shapesOf('p_oathwall')).toEqual(['rampart', 'rampart', 'taunt']);
    expect(shapesOf('n_flame_wave')).toEqual(['flameStream', 'flameColumn']);
    expect(shapesOf('a_precise_shot')).toEqual(['aim', 'arrow', 'pierce']);
    expect(shapesOf('boss_slam')).toEqual(['slam']);
    expect(shapesOf('boss_guard')).toEqual(['bulwark']);
    expect(shapesOf('boss_freeze')).toEqual(['iceLance', 'frost']);
    expect(shapesOf('boss_titan_slam')).toEqual(['slam']);
    expect(shapesOf('boss_inferno')).toEqual(['flameColumn']);
    expect(shapesOf('boss_pin')).toEqual(['dagger', 'dagger']);
    expect(shapesOf('boss_roar')).toEqual(['roar']);
    expect(shapesOf('boss_fortify')).toEqual(['fortify']);
    expect(shapesOf('boss_regen')).toEqual(['regen']);
    expect(shapesOf('boss_celestial_bolt')).toEqual(['bolt']);
    expect(shapesOf('boss_sentence')).toEqual(['sentence']);
    expect(shapesOf('boss_broken_oath')).toEqual(['inkjet', 'oath']);
    expect(shapesOf('boss_breach_grip')).toEqual(['grip']);
    expect(shapesOf('boss_execution')).toEqual(['cut']);
    expect(shapesOf('boss_quake')).toEqual(['quake', 'quakeHit']);
    expect(shapesOf('boss_apocalypse')).toEqual(['redSky', 'bloodFall']);
    expect(shapesOf('enemy_heavy_strike')).toEqual(['heavyBlow']);
    expect(shapesOf('enemy_crush')).toEqual(['crushWave']);
    expect(shapesOf('enemy_dark_bolt')).toEqual(['voidBolt', 'voidBurst']);
    expect(shapesOf('enemy_hex')).toEqual(['hex']);
    expect(shapesOf('enemy_venom_strike')).toEqual(['venomFang']);
    expect(shapesOf('enemy_binding_shot')).toEqual(['bind']);
    expect(shapesOf('enemy_dragon_breath')).toEqual(['breath', 'flameColumn']);
    for (const id of ['w_break_guard', 'p_oathwall', 'n_flame_wave', 'a_precise_shot', 'boss_slam', 'boss_guard', 'boss_freeze', 'boss_titan_slam', 'boss_inferno', 'boss_pin', 'boss_roar', 'boss_fortify', 'boss_regen', 'boss_celestial_bolt', 'boss_sentence', 'boss_broken_oath', 'boss_breach_grip', 'boss_execution', 'boss_quake', 'boss_apocalypse', 'enemy_heavy_strike', 'enemy_crush', 'enemy_dark_bolt', 'enemy_hex', 'enemy_venom_strike', 'enemy_binding_shot', 'enemy_dragon_breath']) {
      for (const shape of shapesOf(id)) expect(DRAWN_SHAPES.has(String(shape)), `${id}: ${String(shape)}`).toBe(true);
    }
  });

  it('keep one shape per id: a repeated id would silently replace a shape', () => {
    expect(DRAWN_SHAPES.size).toBe(ALL_DRAWN_SHAPES.length);
  });

  it('prepare only the shapes of the skills present, their departure and arrival included', () => {
    expect(drawnShapesOfSkills(['p_oathwall']).map((shape) => shape.id)).toEqual(['rampart', 'taunt']);
    expect(drawnShapesOfSkills(['boss_slam', 'boss_titan_slam']).map((shape) => shape.id)).toEqual(['slam']);
    expect(drawnShapesOfSkills(['ni_silent_assassin']).map((shape) => shape.id)).toContain('silArrive');
    expect(drawnShapesOfSkills(['unknown_skill'])).toEqual([]);
  });

  it('compile together before anything is drawn, then draw once, empty, and leave', async () => {
    const { engine, live } = fakeEngine();
    const ready: (() => void)[] = [];
    const compile = () => new Promise<void>((resolve) => { ready.push(resolve); });
    const warmed = warmSkillFx(engine, ['n_flame_wave', 'a_precise_shot'], compile);
    expect(ready).toHaveLength(5);
    expect(live).toHaveLength(0);
    ready.forEach((resolve) => resolve());
    await warmed;
    expect(live).toHaveLength(5);
    const camera = new THREE.PerspectiveCamera();
    expect([1, 2, 3].map(() => live[0]!.update(0.016, camera))).toEqual([true, true, false]);
    await warmSkillFx(engine, ['a_precise_shot'], compile);
    expect(ready).toHaveLength(5);
  });

  it('leave a skill without its shape while that shape still compiles, and draw it as soon as it is ready', async () => {
    const { engine, live } = fakeEngine();
    const place = { at: new THREE.Vector3(2, 1.2, 0), ground: 0, source: new THREE.Vector3(-2, 0, 0) };
    let ready = () => {};
    const warmed = warmSkillFx(engine, ['w_break_guard'], () => new Promise<void>((resolve) => { ready = resolve; }));
    playDrawnFx(engine, 'breakGuard', place);
    expect(live).toHaveLength(0);
    ready();
    await warmed;
    playDrawnFx(engine, 'breakGuard', place);
    expect(live).toHaveLength(2);
  });

  it('run their time on their place, and know the reduced motion setting', () => {
    const { engine, live } = fakeEngine(true);
    const camera = new THREE.PerspectiveCamera();
    for (const [id, shape] of DRAWN_SHAPES) {
      playDrawnFx(engine, id, { at: new THREE.Vector3(2, 1.2, 0), ground: 0, source: new THREE.Vector3(-2, 0, 0), toward: new THREE.Vector3(5, 1.2, 0) });
      const effect = live.at(-1)!;
      expect(uniforms(effect.object).uReduced!.value, id).toBe(1);
      expect(effect.update(shape.duration / 2, camera), id).toBe(true);
      expect(effect.update(shape.duration, camera), id).toBe(false);
      effect.dispose();
    }
    expect(live).toHaveLength(DRAWN_SHAPES.size);
  });
});
