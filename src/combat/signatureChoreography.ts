/**
 * Choreographies of boss signatures (pilot of 2026-12-13, after the study of RPG-ArtByCode's `cineMoves.ts`).
 *
 * Presentation only: pure data and arithmetic, no three, no page. A choreography moves the sprites of the striker and of the one
 * struck along the line that joins them, and never changes where the arena believes a unit stands, nor when the action resolves:
 * the runtime (`legacyCombatRuntime.js`, `playChoreography`) fires the action's own impact when the striker reaches the key
 * flagged `impact`, and returns both sprites to their baseline at the end. The reduced motion setting plays none of them.
 *
 * The striker's path has two parts. `pre` runs from the start of the action to its impact: its times are fractions (0 to 1) of
 * the recipe's impact time, so the blow lands when the recipe's drawn effect does. `post` runs after the impact: its times are
 * seconds. A place is a mark and metres along the line from it: `S` where the striker starts, `T` where the one struck stands
 * (positive toward the one struck, so `T` +1.6 is behind it). `y` is the height off the floor.
 *
 * Poses: a unit has four combat poses (prepare = `windup`, dash = `move`, `attack`, `cast`) and no frames between them, so a
 * choreography is a sequence of poses held while the body slides between marks at a speed the eye can follow: the pose is the motion.
 * A step that names a pose starts it with the step; `idle` is the pose at rest.
 */

export type ChoreoEase = 'lin' | 'in' | 'out' | 'io';
export type ChoreoPose = 'windup' | 'move' | 'attack' | 'cast' | 'idle';

export interface StrikerKey {
  /** a fraction of the impact time in `pre`, seconds after the impact in `post` */
  t: number;
  mark: 'S' | 'T';
  off: number;
  y: number;
  /** how the body reaches this key from the one before it */
  ease: ChoreoEase;
  /** the pixel animation that starts with this key */
  pose?: ChoreoPose;
  /** the sprite turns (true: away from where it started, false: back) as this key starts; left out, it keeps its facing */
  flip?: boolean;
}

export interface TargetKey {
  /** seconds after the impact */
  t: number;
  /** metres along the line, away from the striker */
  off: number;
  y: number;
  ease: ChoreoEase;
  /** a lean of the sprite, in radians (positive = backward, away from the striker) */
  tilt?: number;
}

export interface ChoreoCue {
  /** seconds after the impact */
  t: number;
  do: 'glint' | 'quake';
  on: 'striker' | 'target';
}

export interface Choreography {
  id: string;
  pre: readonly StrikerKey[];
  post: readonly StrikerKey[];
  target: readonly TargetKey[];
  cues: readonly ChoreoCue[];
}

/** one step of the striker's path, ready to be played as a tween */
export interface PathStep {
  duration: number;
  /** metres from the striker's start along the line to the one struck */
  along: number;
  y: number;
  ease: ChoreoEase;
  pose?: ChoreoPose;
  flip?: boolean;
  /** the step that ends on the blow: the action's impact fires when it is reached */
  impact?: boolean;
}

export const CHOREOGRAPHIES: Readonly<Record<string, Choreography>> = Object.freeze({
  // The Execution, in its four poses. It crouches back (prepare), charges low across the field (dash), raises the hammer for the blow
  // as it reaches the one struck and hops over it (attack), plants the hammer behind it (cast, with the landing's dust), turns, and
  // walks home in the dash pose. The one struck is thrown straight up, hangs, and comes down hard as the boss turns.
  boss_execution: {
    id: 'boss_execution',
    pre: [
      { t: 0, mark: 'S', off: 0, y: 0, ease: 'lin' },
      { t: 0.25, mark: 'S', off: -0.6, y: 0, ease: 'out', pose: 'windup' },
      { t: 0.78, mark: 'T', off: -1.6, y: 0, ease: 'lin', pose: 'move' },
      { t: 1, mark: 'T', off: -0.3, y: 0.35, ease: 'lin', pose: 'attack' },
    ],
    post: [
      { t: 0.22, mark: 'T', off: 1.4, y: 0, ease: 'lin' },
      { t: 0.6, mark: 'T', off: 1.4, y: 0, ease: 'lin', pose: 'cast' },
      { t: 0.76, mark: 'T', off: 1.4, y: 0, ease: 'lin', pose: 'move', flip: true },
      { t: 1.66, mark: 'S', off: 0, y: 0, ease: 'io' },
      { t: 1.82, mark: 'S', off: 0, y: 0, ease: 'lin', pose: 'idle', flip: false },
    ],
    target: [
      { t: 0.07, off: -0.05, y: 0.15, ease: 'out', tilt: 0.1 },
      { t: 0.3, off: -0.35, y: 1.9, ease: 'out', tilt: 0.38 },
      { t: 0.44, off: -0.45, y: 2.0, ease: 'lin', tilt: 0.38 },
      { t: 0.7, off: -0.7, y: 0, ease: 'in', tilt: 0.1 },
      { t: 0.8, off: -0.75, y: 0.18, ease: 'out', tilt: 0 },
      { t: 0.9, off: -0.78, y: 0, ease: 'in', tilt: 0 },
      { t: 1.25, off: 0, y: 0, ease: 'io', tilt: 0 },
    ],
    cues: [
      { t: -0.62, do: 'glint', on: 'striker' },
      { t: 0.22, do: 'quake', on: 'striker' },
      { t: 0.7, do: 'quake', on: 'target' },
    ],
  },
});

export function choreographyOf(skillKey: string | undefined): Choreography | undefined {
  return skillKey ? CHOREOGRAPHIES[skillKey] : undefined;
}

const place = (key: Pick<StrikerKey, 'mark' | 'off'>, distance: number): number => (key.mark === 'S' ? key.off : distance + key.off);

/** The striker's path for a distance (metres) to the one struck and an impact time (seconds): one step per key after the first. */
export function strikerPath(choreo: Choreography, distance: number, impactTime: number): PathStep[] {
  const steps: PathStep[] = [];
  choreo.pre.forEach((key, i) => {
    if (i === 0) return;
    const before = choreo.pre[i - 1]!;
    steps.push({
      duration: (key.t - before.t) * impactTime, along: place(key, distance), y: key.y, ease: key.ease,
      ...(key.pose ? { pose: key.pose } : {}), ...(key.flip !== undefined ? { flip: key.flip } : {}), ...(i === choreo.pre.length - 1 ? { impact: true } : {}),
    });
  });
  choreo.post.forEach((key, i) => {
    const before = i === 0 ? 0 : choreo.post[i - 1]!.t;
    steps.push({
      duration: key.t - before, along: place(key, distance), y: key.y, ease: key.ease,
      ...(key.pose ? { pose: key.pose } : {}), ...(key.flip !== undefined ? { flip: key.flip } : {}),
    });
  });
  return steps;
}

export function easeOf(name: ChoreoEase): (p: number) => number {
  switch (name) {
    case 'in': return (p) => p * p;
    case 'out': return (p) => 1 - Math.pow(1 - p, 3);
    case 'io': return (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
    default: return (p) => p;
  }
}
