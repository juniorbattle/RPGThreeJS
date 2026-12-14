/**
 * Choreographies of boss signatures (pilot of 2026-12-13, after the study of RPG-ArtByCode's `cineMoves.ts`) and of the twelve hero Ultimates (2026-12-14).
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
  /** keep the wide "action" camera shot and skip the impact close-up (for a choreography that sends the one struck far or high) */
  wide?: boolean;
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
  // The Execution, sober: the boss stays where it stands, almost. The hammer planted and the flare (cast) as the drawn effect gathers, a short
  // crouch (prepare), one lunge toward the hero (dash) and the blow with the hammer overhead (attack), the hammer planted again on the follow-through
  // (cast), and a step back to its place. The one struck is shoved back and hops, then recovers: no throw, no crossing, the usual camera.
  boss_execution: {
    id: 'boss_execution',
    pre: [
      { t: 0, mark: 'S', off: 0, y: 0, ease: 'lin' },
      { t: 0.5, mark: 'S', off: 0, y: 0, ease: 'lin', pose: 'cast' },
      { t: 0.72, mark: 'S', off: -0.4, y: 0, ease: 'out', pose: 'windup' },
      { t: 0.9, mark: 'S', off: 1.2, y: 0, ease: 'lin', pose: 'move' },
      { t: 1, mark: 'S', off: 1.8, y: 0.1, ease: 'out', pose: 'attack' },
    ],
    post: [
      { t: 0.3, mark: 'S', off: 1.8, y: 0, ease: 'lin' },
      { t: 0.65, mark: 'S', off: 1.8, y: 0, ease: 'lin', pose: 'cast' },
      { t: 1.2, mark: 'S', off: 0, y: 0, ease: 'io', pose: 'idle' },
    ],
    target: [
      { t: 0.08, off: 0.2, y: 0.1, ease: 'out', tilt: 0.1 },
      { t: 0.24, off: 0.55, y: 0.3, ease: 'out', tilt: 0.22 },
      { t: 0.46, off: 0.6, y: 0, ease: 'in', tilt: 0.08 },
      { t: 0.8, off: 0, y: 0, ease: 'io', tilt: 0 },
    ],
    cues: [
      { t: -0.4, do: 'glint', on: 'striker' },
      { t: 0.3, do: 'quake', on: 'striker' },
    ],
  },
  // The Seismic Strike, sober: the hammer planted while the earth gathers (cast), a crouch (prepare), one short lunge and the blow overhead (attack),
  // the hammer planted again on the follow-through (cast), a step back.
  boss_slam: {
    id: 'boss_slam',
    pre: [
      { t: 0, mark: 'S', off: 0, y: 0, ease: 'lin' },
      { t: 0.4, mark: 'S', off: 0, y: 0, ease: 'lin', pose: 'cast' },
      { t: 0.7, mark: 'S', off: -0.3, y: 0, ease: 'out', pose: 'windup' },
      { t: 1, mark: 'S', off: 0.9, y: 0.12, ease: 'out', pose: 'attack' },
    ],
    post: [
      { t: 0.3, mark: 'S', off: 0.9, y: 0, ease: 'lin' },
      { t: 0.7, mark: 'S', off: 0.9, y: 0, ease: 'lin', pose: 'cast' },
      { t: 1.15, mark: 'S', off: 0, y: 0, ease: 'io', pose: 'idle' },
    ],
    target: [],
    cues: [
      { t: 0.3, do: 'quake', on: 'striker' },
    ],
  },
  // The Shockwave, sober: the hammer rises overhead (attack), comes down and stays planted (cast) as the shock leaves along the floor, and the boss waits there
  // for it to arrive before stepping back.
  boss_quake: {
    id: 'boss_quake',
    pre: [
      { t: 0, mark: 'S', off: 0, y: 0, ease: 'lin' },
      { t: 0.2, mark: 'S', off: -0.25, y: 0.1, ease: 'out', pose: 'attack' },
      { t: 0.32, mark: 'S', off: 0.3, y: 0, ease: 'in', pose: 'cast' },
      { t: 1, mark: 'S', off: 0.3, y: 0, ease: 'lin' },
    ],
    post: [
      { t: 0.5, mark: 'S', off: 0.3, y: 0, ease: 'lin' },
      { t: 1, mark: 'S', off: 0, y: 0, ease: 'io', pose: 'idle' },
    ],
    target: [],
    cues: [],
  },
  // The Titan's Strike, sober but the heaviest of the blows: a long gather with the hammer planted (cast), a deep crouch (prepare), a short charge (dash),
  // the blow overhead (attack), the hammer planted on the follow-through (cast), a slow step back.
  boss_titan_slam: {
    id: 'boss_titan_slam',
    pre: [
      { t: 0, mark: 'S', off: 0, y: 0, ease: 'lin' },
      { t: 0.45, mark: 'S', off: 0, y: 0, ease: 'lin', pose: 'cast' },
      { t: 0.7, mark: 'S', off: -0.5, y: 0, ease: 'out', pose: 'windup' },
      { t: 0.87, mark: 'S', off: 0.6, y: 0, ease: 'lin', pose: 'move' },
      { t: 1, mark: 'S', off: 1.3, y: 0.2, ease: 'out', pose: 'attack' },
    ],
    post: [
      { t: 0.4, mark: 'S', off: 1.3, y: 0, ease: 'lin' },
      { t: 0.9, mark: 'S', off: 1.3, y: 0, ease: 'lin', pose: 'cast' },
      { t: 1.5, mark: 'S', off: 0, y: 0, ease: 'io', pose: 'idle' },
    ],
    target: [],
    cues: [
      { t: 0.4, do: 'quake', on: 'striker' },
    ],
  },
  // The Roar, sober: three heaves in step with the three crescents of voice, the head thrown back (prepare) and forward (attack), then a step back.
  boss_roar: {
    id: 'boss_roar',
    pre: [
      { t: 0, mark: 'S', off: 0, y: 0, ease: 'lin' },
      { t: 0.12, mark: 'S', off: -0.2, y: 0.12, ease: 'out', pose: 'windup' },
      { t: 0.25, mark: 'S', off: 0.2, y: 0.05, ease: 'out', pose: 'attack' },
      { t: 0.37, mark: 'S', off: -0.1, y: 0.1, ease: 'io', pose: 'windup' },
      { t: 0.5, mark: 'S', off: 0.25, y: 0.05, ease: 'out', pose: 'attack' },
      { t: 0.62, mark: 'S', off: -0.1, y: 0.1, ease: 'io', pose: 'windup' },
      { t: 0.75, mark: 'S', off: 0.3, y: 0.05, ease: 'out', pose: 'attack' },
      { t: 1, mark: 'S', off: 0.3, y: 0.05, ease: 'lin' },
    ],
    post: [
      { t: 0.4, mark: 'S', off: 0.3, y: 0, ease: 'lin' },
      { t: 1, mark: 'S', off: 0, y: 0, ease: 'io', pose: 'idle' },
    ],
    target: [],
    cues: [],
  },
  // The Deadly Flurry, sober: steel glints gather (cast), the arm draws back (prepare), then the boss leans forward and holds the throwing pose (attack)
  // while the stream of blades flies, and steps back.
  boss_flurry: {
    id: 'boss_flurry',
    pre: [
      { t: 0, mark: 'S', off: 0, y: 0, ease: 'lin' },
      { t: 0.33, mark: 'S', off: 0, y: 0, ease: 'lin', pose: 'cast' },
      { t: 0.48, mark: 'S', off: -0.25, y: 0, ease: 'out', pose: 'windup' },
      { t: 0.84, mark: 'S', off: 0.5, y: 0.06, ease: 'out', pose: 'attack' },
      { t: 1, mark: 'S', off: 0.7, y: 0.08, ease: 'lin' },
    ],
    post: [
      { t: 0.35, mark: 'S', off: 0.7, y: 0, ease: 'lin' },
      { t: 1.1, mark: 'S', off: 0, y: 0, ease: 'io', pose: 'idle' },
    ],
    target: [],
    cues: [],
  },
  // The Infernal Blaze, sober: the boss rises a little off the floor as it channels (cast), holds, and drops forward into the release (attack), then steps back down.
  boss_inferno: {
    id: 'boss_inferno',
    pre: [
      { t: 0, mark: 'S', off: 0, y: 0, ease: 'lin' },
      { t: 0.55, mark: 'S', off: 0, y: 0.2, ease: 'out', pose: 'cast' },
      { t: 0.85, mark: 'S', off: 0, y: 0.26, ease: 'lin' },
      { t: 1, mark: 'S', off: 0.4, y: 0.1, ease: 'out', pose: 'attack' },
    ],
    post: [
      { t: 0.4, mark: 'S', off: 0.4, y: 0.1, ease: 'lin' },
      { t: 1, mark: 'S', off: 0, y: 0, ease: 'io', pose: 'idle' },
    ],
    target: [],
    cues: [],
  },
  // The Apocalypse, sober: a slow rise while the sky turns red (cast), a hold, and the drop into the release as the blood falls (attack), then down again.
  boss_apocalypse: {
    id: 'boss_apocalypse',
    pre: [
      { t: 0, mark: 'S', off: 0, y: 0, ease: 'lin' },
      { t: 0.7, mark: 'S', off: 0, y: 0.35, ease: 'io', pose: 'cast' },
      { t: 0.88, mark: 'S', off: 0, y: 0.4, ease: 'lin' },
      { t: 1, mark: 'S', off: 0.3, y: 0.15, ease: 'out', pose: 'attack' },
    ],
    post: [
      { t: 0.5, mark: 'S', off: 0.3, y: 0.15, ease: 'lin' },
      { t: 1.2, mark: 'S', off: 0, y: 0, ease: 'io', pose: 'idle' },
    ],
    target: [],
    cues: [],
  },

  // ---- The twelve hero Ultimates (2026-12-14), the same sober method: in place, on the four poses, one beat per beat of the drawn effect. ----

  // Lion's Surge: the roar (cast), a crouch (prepare), one lunge (dash) and the blow (attack), then the head thrown up for a last roar (cast).
  w_lion_surge: {
    id: 'w_lion_surge',
    pre: [
      { t: 0, mark: 'S', off: 0, y: 0, ease: 'lin' },
      { t: 0.3, mark: 'S', off: 0, y: 0, ease: 'lin', pose: 'cast' },
      { t: 0.6, mark: 'S', off: -0.3, y: 0, ease: 'out', pose: 'windup' },
      { t: 0.85, mark: 'S', off: 0.9, y: 0, ease: 'lin', pose: 'move' },
      { t: 1, mark: 'S', off: 1.5, y: 0.1, ease: 'out', pose: 'attack' },
    ],
    post: [
      { t: 0.35, mark: 'S', off: 1.5, y: 0, ease: 'lin' },
      { t: 0.75, mark: 'S', off: 1.5, y: 0, ease: 'lin', pose: 'cast' },
      { t: 1.3, mark: 'S', off: 0, y: 0, ease: 'io', pose: 'idle' },
    ],
    target: [],
    cues: [],
  },
  // Radiant Judgement: no blow, a sentence. A brace (prepare), then a slow rise as the crown of light opens (cast), held while the column falls, a slow descent.
  p_radiant_judgement: {
    id: 'p_radiant_judgement',
    pre: [
      { t: 0, mark: 'S', off: 0, y: 0, ease: 'lin' },
      { t: 0.25, mark: 'S', off: 0, y: 0, ease: 'lin', pose: 'windup' },
      { t: 0.6, mark: 'S', off: 0, y: 0.3, ease: 'io', pose: 'cast' },
      { t: 0.92, mark: 'S', off: 0, y: 0.34, ease: 'lin' },
      { t: 1, mark: 'S', off: 0.2, y: 0.3, ease: 'out' },
    ],
    post: [
      { t: 0.6, mark: 'S', off: 0.2, y: 0.3, ease: 'lin' },
      { t: 1.4, mark: 'S', off: 0, y: 0, ease: 'io', pose: 'idle' },
    ],
    target: [],
    cues: [],
  },
  // Devouring Eclipse: a crouch while the black sun rises (prepare), the knight lifts off the floor a little as it swells (cast), then drops into the stroke (attack)
  // as it collapses, and rises a hand's breadth again as what it took flows back (cast).
  d_devouring_eclipse: {
    id: 'd_devouring_eclipse',
    pre: [
      { t: 0, mark: 'S', off: 0, y: 0, ease: 'lin' },
      { t: 0.3, mark: 'S', off: 0, y: 0, ease: 'lin', pose: 'windup' },
      { t: 0.62, mark: 'S', off: 0, y: 0.15, ease: 'io', pose: 'cast' },
      { t: 0.9, mark: 'S', off: 0.2, y: 0.18, ease: 'lin' },
      { t: 1, mark: 'S', off: 0.7, y: 0, ease: 'in', pose: 'attack' },
    ],
    post: [
      { t: 0.4, mark: 'S', off: 0.7, y: 0, ease: 'lin' },
      { t: 0.9, mark: 'S', off: 0.7, y: 0.1, ease: 'io', pose: 'cast' },
      { t: 1.6, mark: 'S', off: 0, y: 0, ease: 'io', pose: 'idle' },
    ],
    target: [],
    cues: [],
  },
  // Firmament Lance: a deep crouch (prepare), a leap with the lance aloft (cast), the thrust at the top of the leap (attack) and the fall onto the line as the star lands.
  l_firmament_lance: {
    id: 'l_firmament_lance',
    pre: [
      { t: 0, mark: 'S', off: 0, y: 0, ease: 'lin' },
      { t: 0.25, mark: 'S', off: 0, y: 0, ease: 'lin', pose: 'windup' },
      { t: 0.5, mark: 'S', off: 0.3, y: 0.45, ease: 'out', pose: 'cast' },
      { t: 0.8, mark: 'S', off: 0.6, y: 0.5, ease: 'lin', pose: 'attack' },
      { t: 1, mark: 'S', off: 0.9, y: 0, ease: 'in' },
    ],
    post: [
      { t: 0.4, mark: 'S', off: 0.9, y: 0, ease: 'lin' },
      { t: 1.1, mark: 'S', off: 0, y: 0, ease: 'io', pose: 'idle' },
    ],
    target: [],
    cues: [],
  },
  // Dark Meteor: a lean as the fall is gathered (prepare), a rise with the staff high while the seal marks the zone (cast), and a recoil as the rock lands (attack).
  n_dark_meteor: {
    id: 'n_dark_meteor',
    pre: [
      { t: 0, mark: 'S', off: 0, y: 0, ease: 'lin' },
      { t: 0.15, mark: 'S', off: 0, y: 0, ease: 'lin', pose: 'windup' },
      { t: 0.4, mark: 'S', off: 0, y: 0.25, ease: 'io', pose: 'cast' },
      { t: 0.85, mark: 'S', off: 0, y: 0.3, ease: 'lin' },
      { t: 1, mark: 'S', off: -0.3, y: 0.1, ease: 'out', pose: 'attack' },
    ],
    post: [
      { t: 0.5, mark: 'S', off: -0.3, y: 0.1, ease: 'lin' },
      { t: 1.2, mark: 'S', off: 0, y: 0, ease: 'io', pose: 'idle' },
    ],
    target: [],
    cues: [],
  },
  // Miracle: nothing strikes. A bowed head (prepare), a slow rise into the light (cast), held while it falls on the allies, a slow descent.
  w_miracle: {
    id: 'w_miracle',
    pre: [
      { t: 0, mark: 'S', off: 0, y: 0, ease: 'lin' },
      { t: 0.2, mark: 'S', off: 0, y: 0, ease: 'lin', pose: 'windup' },
      { t: 0.55, mark: 'S', off: 0, y: 0.3, ease: 'io', pose: 'cast' },
      { t: 1, mark: 'S', off: 0, y: 0.35, ease: 'lin' },
    ],
    post: [
      { t: 0.7, mark: 'S', off: 0, y: 0.35, ease: 'lin' },
      { t: 1.4, mark: 'S', off: 0, y: 0, ease: 'io', pose: 'idle' },
    ],
    target: [],
    cues: [],
  },
  // Perfect Duality: the two orbs take shape (cast), both arms drawn back (prepare), the clash (attack), then the mending (cast).
  r_perfect_duality: {
    id: 'r_perfect_duality',
    pre: [
      { t: 0, mark: 'S', off: 0, y: 0, ease: 'lin' },
      { t: 0.25, mark: 'S', off: 0, y: 0, ease: 'lin', pose: 'cast' },
      { t: 0.55, mark: 'S', off: -0.2, y: 0.05, ease: 'out', pose: 'windup' },
      { t: 1, mark: 'S', off: 0.5, y: 0.08, ease: 'out', pose: 'attack' },
    ],
    post: [
      { t: 0.35, mark: 'S', off: 0.5, y: 0, ease: 'lin' },
      { t: 0.7, mark: 'S', off: 0.5, y: 0, ease: 'lin', pose: 'cast' },
      { t: 1.1, mark: 'S', off: 0, y: 0, ease: 'io', pose: 'idle' },
    ],
    target: [],
    cues: [],
  },
  // Absolute Harmony: a conductor, not a fighter. A breath (prepare), then two slow sways, left and right, as the note rings and the threads reach the allies (cast).
  e_absolute_harmony: {
    id: 'e_absolute_harmony',
    pre: [
      { t: 0, mark: 'S', off: 0, y: 0, ease: 'lin' },
      { t: 0.2, mark: 'S', off: 0, y: 0, ease: 'lin', pose: 'windup' },
      { t: 0.4, mark: 'S', off: -0.15, y: 0.06, ease: 'io', pose: 'cast' },
      { t: 0.65, mark: 'S', off: 0.15, y: 0.1, ease: 'io', pose: 'windup' },
      { t: 0.88, mark: 'S', off: -0.1, y: 0.14, ease: 'io', pose: 'cast' },
      { t: 1, mark: 'S', off: 0.1, y: 0.14, ease: 'io' },
    ],
    post: [
      { t: 0.6, mark: 'S', off: 0.1, y: 0.14, ease: 'lin' },
      { t: 1.3, mark: 'S', off: 0, y: 0, ease: 'io', pose: 'idle' },
    ],
    target: [],
    cues: [],
  },
  // Zenith Arrow: the bow drawn (prepare), the arrow loosed into the sky with a small recoil (attack), then stillness, the pose held, eyes on the star until it returns.
  a_zenith_arrow: {
    id: 'a_zenith_arrow',
    pre: [
      { t: 0, mark: 'S', off: 0, y: 0, ease: 'lin' },
      { t: 0.12, mark: 'S', off: 0, y: 0, ease: 'lin', pose: 'windup' },
      { t: 0.3, mark: 'S', off: -0.15, y: 0, ease: 'out', pose: 'attack' },
      { t: 1, mark: 'S', off: -0.15, y: 0, ease: 'lin' },
    ],
    post: [
      { t: 0.5, mark: 'S', off: -0.15, y: 0, ease: 'lin' },
      { t: 1.1, mark: 'S', off: 0, y: 0, ease: 'io', pose: 'idle' },
    ],
    target: [],
    cues: [],
  },
  // Silent Assassin: a low crouch as the world darkens (prepare), two cuts nobody sees (attack, prepare, attack), one dash and the last cut (dash, attack),
  // then the assassin turns its back on what it struck, and walks home.
  ni_silent_assassin: {
    id: 'ni_silent_assassin',
    pre: [
      { t: 0, mark: 'S', off: 0, y: 0, ease: 'lin' },
      { t: 0.2, mark: 'S', off: 0, y: 0, ease: 'lin', pose: 'windup' },
      { t: 0.4, mark: 'S', off: 0.3, y: 0, ease: 'out', pose: 'attack' },
      { t: 0.52, mark: 'S', off: -0.1, y: 0, ease: 'out', pose: 'windup' },
      { t: 0.64, mark: 'S', off: 0.4, y: 0, ease: 'out', pose: 'attack' },
      { t: 0.82, mark: 'S', off: 1.2, y: 0, ease: 'lin', pose: 'move' },
      { t: 1, mark: 'S', off: 1.8, y: 0.05, ease: 'out', pose: 'attack' },
    ],
    post: [
      { t: 0.3, mark: 'S', off: 1.8, y: 0, ease: 'lin' },
      { t: 0.45, mark: 'S', off: 1.8, y: 0, ease: 'lin', flip: true },
      { t: 0.95, mark: 'S', off: 1.8, y: 0, ease: 'lin' },
      { t: 1.5, mark: 'S', off: 0, y: 0, ease: 'io', pose: 'idle', flip: false },
    ],
    target: [],
    cues: [],
  },
  // Fault Breaker: the hammer is lifted (prepare), raised high with a hop (cast), and brought down in one blow (attack), planted again on the follow-through (cast).
  ro_fault_breaker: {
    id: 'ro_fault_breaker',
    pre: [
      { t: 0, mark: 'S', off: 0, y: 0, ease: 'lin' },
      { t: 0.4, mark: 'S', off: -0.2, y: 0.1, ease: 'out', pose: 'windup' },
      { t: 0.75, mark: 'S', off: -0.2, y: 0.25, ease: 'io', pose: 'cast' },
      { t: 1, mark: 'S', off: 1, y: 0, ease: 'in', pose: 'attack' },
    ],
    post: [
      { t: 0.3, mark: 'S', off: 1, y: 0, ease: 'lin' },
      { t: 0.7, mark: 'S', off: 1, y: 0, ease: 'lin', pose: 'cast' },
      { t: 1.15, mark: 'S', off: 0, y: 0, ease: 'io', pose: 'idle' },
    ],
    target: [],
    cues: [],
  },
  // Artillery Barrage: a brace (prepare), then the volleys, each a recoil (attack) and a recovery (prepare), and one heavier recoil on the finale.
  ar_artillery_barrage: {
    id: 'ar_artillery_barrage',
    pre: [
      { t: 0, mark: 'S', off: 0, y: 0, ease: 'lin' },
      { t: 0.12, mark: 'S', off: 0, y: 0, ease: 'lin', pose: 'windup' },
      { t: 0.3, mark: 'S', off: -0.2, y: 0, ease: 'out', pose: 'attack' },
      { t: 0.45, mark: 'S', off: -0.05, y: 0, ease: 'io', pose: 'windup' },
      { t: 0.6, mark: 'S', off: -0.2, y: 0, ease: 'out', pose: 'attack' },
      { t: 0.75, mark: 'S', off: -0.05, y: 0, ease: 'io', pose: 'windup' },
      { t: 1, mark: 'S', off: -0.2, y: 0, ease: 'out', pose: 'attack' },
    ],
    post: [
      { t: 0.25, mark: 'S', off: -0.05, y: 0, ease: 'io', pose: 'windup' },
      { t: 0.4, mark: 'S', off: -0.3, y: 0.04, ease: 'out', pose: 'attack' },
      { t: 0.8, mark: 'S', off: -0.3, y: 0, ease: 'lin' },
      { t: 1.3, mark: 'S', off: 0, y: 0, ease: 'io', pose: 'idle' },
    ],
    target: [],
    cues: [],
  },
});

export function choreographyOf(skillKey: string | undefined): Choreography | undefined {
  return skillKey ? CHOREOGRAPHIES[skillKey] : undefined;
}

/** a lunge from the start mark never carries the striker through the one it strikes: it stops 0.8 m short of it */
const place = (key: Pick<StrikerKey, 'mark' | 'off'>, distance: number): number =>
  key.mark === 'T' ? distance + key.off : key.off > 0 ? Math.min(key.off, Math.max(0, distance - 0.8)) : key.off;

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
