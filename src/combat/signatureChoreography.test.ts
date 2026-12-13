import { describe, expect, it } from 'vitest';
import { CHOREOGRAPHIES, choreographyOf, easeOf, strikerPath } from './signatureChoreography';
import { getSkillPresentation } from './skillPresentation';

describe('boss signature choreographies', () => {
  const all = Object.values(CHOREOGRAPHIES);

  it('belong to a boss signature, one each', () => {
    expect(all.length).toBeGreaterThan(0);
    for (const choreo of all) {
      expect(choreographyOf(choreo.id)).toBe(choreo);
      expect(getSkillPresentation({ key: choreo.id })?.visualTier, choreo.id).toBe(6);
    }
  });

  it('start and end where the unit stands, on the floor, and run forward in time', () => {
    for (const choreo of all) {
      expect(choreo.pre[0]).toMatchObject({ t: 0, mark: 'S', off: 0, y: 0 });
      expect(choreo.pre.at(-1)!.t).toBe(1);
      expect(choreo.post.at(-1)).toMatchObject({ mark: 'S', off: 0, y: 0 });
      expect(choreo.target.at(-1)).toMatchObject({ off: 0, y: 0 });
      for (const keys of [choreo.pre, choreo.post, choreo.target]) {
        keys.forEach((key, i) => {
          expect(key.y, choreo.id).toBeGreaterThanOrEqual(0);
          if (i > 0) expect(key.t, choreo.id).toBeGreaterThan(keys[i - 1]!.t);
        });
      }
    }
  });

  it('never teleport a body: the striker stays under 20 m/s on average per step, for near and far targets (the field is up to 9 m wide)', () => {
    for (const choreo of all) {
      for (const distance of [1, 3, 6, 9]) {
        let along = 0;
        let y = 0;
        for (const step of strikerPath(choreo, distance, 0.9)) {
          expect(step.duration, choreo.id).toBeGreaterThan(0.02);
          expect(Math.hypot(step.along - along, step.y - y) / step.duration, `${choreo.id} @${distance}`).toBeLessThan(20);
          along = step.along;
          y = step.y;
        }
        expect(along).toBeCloseTo(0);
        expect(y).toBeCloseTo(0);
      }
      let off = 0;
      let y = 0;
      for (const key of choreo.target) {
        const seconds = key.t - (choreo.target[choreo.target.indexOf(key) - 1]?.t ?? 0);
        expect(Math.hypot(key.off - off, key.y - y) / seconds, choreo.id).toBeLessThan(14);
        off = key.off;
        y = key.y;
      }
    }
  });

  it('land the blow exactly when the recipe does: the pre path lasts the impact time and flags one impact', () => {
    for (const choreo of all) {
      const steps = strikerPath(choreo, 3, 0.9);
      const impactIndex = steps.findIndex((step) => step.impact);
      expect(steps.filter((step) => step.impact)).toHaveLength(1);
      expect(steps.slice(0, impactIndex + 1).reduce((sum, step) => sum + step.duration, 0)).toBeCloseTo(0.9);
    }
  });

  it('use the four combat poses, one at a time, and the blow lands in the attack pose', () => {
    for (const choreo of all) {
      const steps = strikerPath(choreo, 6, 0.9);
      const poses = steps.map((step) => step.pose).filter(Boolean);
      for (const pose of ['windup', 'move', 'attack', 'cast']) expect(poses, choreo.id).toContain(pose);
      expect(steps.find((step) => step.impact)?.pose, choreo.id).toBe('attack');
      expect(poses.at(-1), choreo.id).toBe('idle');
    }
  });

  it('turn away and back an even number of times, so the striker ends facing the way it started', () => {
    for (const choreo of all) {
      const turns = strikerPath(choreo, 6, 0.9).filter((step) => step.flip !== undefined).map((step) => step.flip);
      if (turns.length) expect(turns.at(-1), choreo.id).toBe(false);
      expect(turns.filter((flip) => flip).length, choreo.id).toBe(turns.filter((flip) => !flip).length);
    }
  });

  it('never carry the striker through the one it strikes with a lunge from its own mark', () => {
    for (const choreo of all) {
      for (const distance of [1, 2, 3]) {
        const reach = Math.max(...strikerPath(choreo, distance, 0.9).map((step) => step.along));
        expect(reach, `${choreo.id} @${distance}`).toBeLessThanOrEqual(Math.max(0, distance - 0.8) + 1e-9);
      }
    }
  });

  it('keep the whole action under two seconds after the impact', () => {
    for (const choreo of all) {
      expect(choreo.post.at(-1)!.t, choreo.id).toBeLessThanOrEqual(2);
      expect(choreo.target.at(-1)!.t, choreo.id).toBeLessThanOrEqual(1.6);
    }
  });

  it('ease from 0 to 1', () => {
    for (const name of ['lin', 'in', 'out', 'io'] as const) {
      expect(easeOf(name)(0)).toBeCloseTo(0);
      expect(easeOf(name)(1)).toBeCloseTo(1);
    }
  });
});
