import { ARENA_SCENE } from './finaleMoments';
import { bossReveal } from './bossRevealKit';

/**
 * The final act's one reveal (set 1.27.0): the Serpent's champion entering the empty arena before the Tournament's final,
 * on the arena's own scene (its sand, its banners, its stands' fires, its depth: a person is about 66 px at the foot of the
 * wall, OD-2026-12-15-B), so the champion and his raider are as small in the arena as the company was in the betrayal.
 */
export const FINALE_SERPENT_FINAL_REVEAL = bossReveal({
  id: 'finale_serpent_final_reveal', label: 'Le champion du Serpent entre', scene: ARENA_SCENE, seed: 9601,
  // The highest row a figure's feet may stand on in this painting: the floor, never a step, a dais or a ledge above it.
  floorY: 660,
  // The empty arena under the banners of the eight clans; the camera comes down over the stands toward the sand.
  place: { from: { x: 760, y: 190, zoom: 1.75 }, to: { x: 790, y: 560, zoom: 1.3 }, seconds: 5, vanishing: { x: 790, y: 560 } },
  // The champion enters by the great portcullis and walks onto the sand, a rover behind him; the camera settles close on them.
  follow: { from: { x: 790, y: 560, zoom: 1.4 }, to: { x: 790, y: 700, zoom: 1.7 }, seconds: 12, vanishing: { x: 790, y: 560 } },
  entries: [
    { id: 'serpent_raider', kind: 'escort', at: 0.8, from: [760, 672], to: [660, 790], speed: 34 },
    { id: 'serpent_champion', kind: 'boss', at: 0.2, from: [786, 668], to: [800, 800], speed: 36 },
  ],
});
