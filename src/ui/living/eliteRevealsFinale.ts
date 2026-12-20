import { ARENA_SCENE } from './finaleMoments';
import { eliteReveal } from './bossRevealKit';

/**
 * The Tournament's champions entering the arena before their bout (set 1.28.0), on the arena's own scene (its sand, its
 * banners, its stands' fires, its depth: a person is about 66 px at the foot of the wall, OD-2026-12-15-B). The Raven's
 * champion is the pilot: one short shot, no word, he comes in by the great portcullis with his scout behind him.
 */
export const FINALE_RAVEN_BOUT_REVEAL = eliteReveal({
  id: 'finale_raven_bout_reveal', label: 'Le champion du Corbeau entre', scene: ARENA_SCENE, seed: 9701,
  // The highest row a figure's feet may stand on in this painting: the floor, never a step, a dais or a ledge above it.
  floorY: 660,
  // The empty arena under the banners of the eight clans, the great gate at the foot of the wall; the camera comes down onto the sand.
  shot: { from: { x: 790, y: 470, zoom: 1.3 }, to: { x: 790, y: 700, zoom: 1.75 }, seconds: 9, vanishing: { x: 790, y: 560 } },
  // The champion walks out of the gate's shadow onto the sand, the scout a step behind and to his side.
  entries: [
    { id: 'raven_champion', kind: 'elite', at: 0.2, from: [788, 668], to: [812, 792], speed: 30 },
    { id: 'raven_scout', kind: 'escort', at: 0.9, from: [744, 672], to: [694, 784], speed: 30 },
  ],
});
