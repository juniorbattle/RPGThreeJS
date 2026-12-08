import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { FxEngine } from '../FxEngine';
import { skillFxRecipe } from '../fxSkills';
import { DRAWN_DURATION, drawBreakGuard, warmBreakGuard } from './breakGuard';

function fakeEngine(reduced = false) {
  const live: { object: THREE.Object3D; update: (dt: number, camera: THREE.Camera) => boolean; dispose: () => void }[] = [];
  const engine = { reduced, custom: (object: THREE.Object3D, update: (dt: number, camera: THREE.Camera) => boolean, dispose: () => void) => live.push({ object, update, dispose }) };
  return { engine: engine as unknown as FxEngine, live };
}
const uniforms = (object: THREE.Object3D) => ((object as THREE.Mesh).material as THREE.ShaderMaterial).uniforms;

describe('drawn Break Guard', () => {
  it('is the effect of the skill, with its written light and shake', () => {
    expect(skillFxRecipe('w_break_guard')!.steps.map((step) => step.kind)).toEqual(['drawn', 'light', 'shake']);
  });

  it('draws once off screen at the start of a combat, then leaves', () => {
    const { engine, live } = fakeEngine();
    warmBreakGuard(engine);
    const camera = new THREE.PerspectiveCamera();
    expect([1, 2, 3].map(() => live[0]!.update(0.016, camera))).toEqual([true, true, false]);
  });

  it('runs its time on the target, calmer under reduced motion', () => {
    const { engine, live } = fakeEngine(true);
    drawBreakGuard(engine, new THREE.Vector3(2, 1.2, 0), 0, new THREE.Vector3(-2, 0, 0));
    const [effect] = live, camera = new THREE.PerspectiveCamera();
    expect(uniforms(effect!.object).uReduced!.value).toBe(1);
    expect(uniforms(effect!.object).uGround!.value).toBeCloseTo(-1.2);
    expect(effect!.update(DRAWN_DURATION / 2, camera)).toBe(true);
    expect(effect!.update(DRAWN_DURATION, camera)).toBe(false);
    effect!.dispose();
  });
});
