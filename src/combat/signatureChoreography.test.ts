import { describe, expect, it } from 'vitest';
import { CHOREOGRAPHIES, choreographyOf, easeOf, strikerPath } from './signatureChoreography';
import { getSkillPresentation } from './skillPresentation';
import { skillFxRecipe } from './fx/fxSkills';

/** the seconds before the blow lands, from the skill's own recipe: the choreography's pre path is stretched to it. The Meteor's recipe lands at 0.02 s
 * because its timing rides on an invisible shot: the rock really lands about 1.53 s after the cast starts (measured in the arena). */
const MEASURED_LEAD: Record<string, number> = { n_dark_meteor: 1.53 };
const leadOf = (id: string): number => MEASURED_LEAD[id] ?? skillFxRecipe(id)!.impactAt;

describe('boss signature and hero Ultimate choreographies', () => {
  const all = Object.values(CHOREOGRAPHIES);

  it('belong to a boss signature or a hero Ultimate, one each, and every one of the twelve Ultimates and eight signatures has its own', () => {
    expect(all.length).toBeGreaterThan(0);
    for (const choreo of all) {
      expect(choreographyOf(choreo.id)).toBe(choreo);
      const presentation = getSkillPresentation({ key: choreo.id });
      expect(presentation?.visualTier === 6 || presentation?.ultimate === true, choreo.id).toBe(true);
    }
    expect(all.filter((choreo) => choreo.id.startsWith('boss_'))).toHaveLength(8);
    expect(all.filter((choreo) => !choreo.id.startsWith('boss_'))).toHaveLength(12);
  });

  it('start and end where the unit stands, on the floor, and run forward in time', () => {
    for (const choreo of all) {
      expect(choreo.pre[0]).toMatchObject({ t: 0, mark: 'S', off: 0, y: 0 });
      expect(choreo.pre.at(-1)!.t).toBe(1);
      expect(choreo.post.at(-1)).toMatchObject({ mark: 'S', off: 0, y: 0 });
      if (choreo.target.length) expect(choreo.target.at(-1)).toMatchObject({ off: 0, y: 0 });
      for (const keys of [choreo.pre, choreo.post, choreo.target] as ReadonlyArray<ReadonlyArray<{ t: number; y: number }>>) {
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
        for (const step of strikerPath(choreo, distance, leadOf(choreo.id))) {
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
      const steps = strikerPath(choreo, 3, leadOf(choreo.id));
      const impactIndex = steps.findIndex((step) => step.impact);
      expect(steps.filter((step) => step.impact)).toHaveLength(1);
      expect(steps.slice(0, impactIndex + 1).reduce((sum, step) => sum + step.duration, 0)).toBeCloseTo(leadOf(choreo.id));
    }
  });

  it('name only the four combat poses (prepare = windup, dash = move, attack, cast), end at rest, and hold the blow in attack or cast', () => {
    for (const choreo of all) {
      const steps = strikerPath(choreo, 6, leadOf(choreo.id));
      const poses = steps.map((step) => step.pose).filter(Boolean);
      expect(new Set(poses).size, choreo.id).toBeGreaterThanOrEqual(3);
      expect(poses.at(-1), choreo.id).toBe('idle');
      const inEffect = steps.slice(0, steps.findIndex((step) => step.impact) + 1).map((step) => step.pose).filter(Boolean).at(-1);
      expect(['attack', 'cast'], choreo.id).toContain(inEffect);
    }
  });

  it('give the Execution all four poses, the blow in attack', () => {
    const steps = strikerPath(CHOREOGRAPHIES.boss_execution!, 6, leadOf('boss_execution'));
    const poses = steps.map((step) => step.pose);
    for (const pose of ['windup', 'move', 'attack', 'cast']) expect(poses).toContain(pose);
    expect(steps.find((step) => step.impact)?.pose).toBe('attack');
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
        const reach = Math.max(...strikerPath(choreo, distance, leadOf(choreo.id)).map((step) => step.along));
        expect(reach, `${choreo.id} @${distance}`).toBeLessThanOrEqual(Math.max(0, distance - 0.8) + 1e-9);
      }
    }
  });

  it('keep the whole action under two seconds after the impact', () => {
    for (const choreo of all) {
      expect(choreo.post.at(-1)!.t, choreo.id).toBeLessThanOrEqual(2);
      expect(choreo.target.at(-1)?.t ?? 0, choreo.id).toBeLessThanOrEqual(2);
    }
  });

  it('ease from 0 to 1', () => {
    for (const name of ['lin', 'in', 'out', 'io'] as const) {
      expect(easeOf(name)(0)).toBeCloseTo(0);
      expect(easeOf(name)(1)).toBeCloseTo(1);
    }
  });
});
