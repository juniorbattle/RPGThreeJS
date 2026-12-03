import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
// the runtime is plain JavaScript: its weapon literals are read as text
import runtime from '../legacyCombatRuntime.js?raw';
import { FxDirector } from './FxDirector';
import type { FxEngine } from './FxEngine';
import type { FxRecipe, FxStep } from './fxRecipes';
import { crosierMendFxRecipe, enemyAttackFxRecipe, enemyWeaponFxRecipe, enemyWeaponLaunchSound, itemFxRecipe, listEnemyHandWeapons, listSkillFxRecipes, skillFxRecipe, skillMoveFxRecipe } from './fxSkills';

const usesFire = (recipe: FxRecipe) => recipe.element === 'fire' || recipe.projectile?.element === 'fire' || recipe.steps.some((step) => step.element === 'fire' || step.kind === 'flame');
const kinds = (recipe: FxRecipe) => new Set(recipe.steps.map((step) => step.kind));

describe('effects match what the action does (OD-2026-12-03-A)', () => {
  it('moves the Dark Mage through shadow and arcane, never through fire', () => {
    for (const phase of ['depart', 'arrive'] as const) {
      const recipe = skillMoveFxRecipe('n_teleport', phase)!;
      expect(usesFire(recipe), phase).toBe(false);
      expect(recipe.element, phase).toBe('shadow');
    }
  });

  it('lights flames on the floor for fire recipes only', () => {
    for (const id of listSkillFxRecipes()) {
      const recipe = skillFxRecipe(id)!;
      if (kinds(recipe).has('flame')) expect(recipe.element, id).toBe('fire');
    }
    expect(usesFire(skillFxRecipe('boss_apocalypse')!)).toBe(false);
  });

  it('mends the allies and strikes the foes of a blow that does both', () => {
    for (const id of ['p_radiant_judgement', 'r_scarlet_circle', 'r_perfect_duality']) {
      const steps = skillFxRecipe(id)!.steps;
      expect(steps.some((step) => step.side === 'ally' && step.element === 'heal'), id).toBe(true);
      const blows = steps.filter((step: FxStep) => step.each && ['star', 'orb'].includes(step.kind));
      expect(blows.every((step) => step.side === 'foe'), id).toBe(true);
    }
  });

  it('draws a side step on that side only, and nothing when the blow holds nobody of it', () => {
    const drawn: number[] = [];
    const engine = { reduced: false, hooks: {}, after: (_: number, run: () => void) => run(), impactStar: (at: THREE.Vector3) => drawn.push(at.x), cellFlash: () => {}, wait: () => Promise.resolve() };
    const director = new FxDirector(engine as unknown as FxEngine);
    const unit = (x: number, ally: boolean) => ({ position: new THREE.Vector3(x, 0, 0), height: 2, ally });
    const recipe: FxRecipe = { id: 'side', element: 'holy', impactAt: 0, duration: 0.1, authored: true, steps: [{ at: 0, kind: 'star', anchor: 'targetChest', each: true, side: 'ally' }] };
    const context = { source: unit(0, true), point: new THREE.Vector3(), cells: [] };
    director.play(recipe, { ...context, targets: [unit(1, true), unit(2, false), unit(3, true)] });
    expect(drawn).toEqual([1, 3]);
    drawn.length = 0;
    director.play(recipe, { ...context, targets: [unit(2, false)] });
    expect(drawn).toEqual([]);
  });

  it('gives every enemy attack that reaches past one cell its own effect, never a default arrow', () => {
    // enemy literals only: the bosses and visual templates, then every other line that names the foe side
    const bosses = runtime.slice(runtime.indexOf('const BOSS_DEFS=['), runtime.indexOf('const ENEMY_VISUAL_POSITIONS='));
    const foes = bosses + runtime.split('\n').filter((line) => line.includes("team:'foe'")).join('\n');
    const reaching = [...foes.matchAll(/\{name:'([^']+)',icon:'[^']*',type:'phys',min:\d+,max:[2-9]/g)].map((match) => match[1]!);
    expect(reaching.length).toBeGreaterThan(10);
    for (const weapon of reaching) {
      expect(enemyAttackFxRecipe(weapon) ?? enemyWeaponFxRecipe(weapon), weapon).not.toBeNull();
    }
  });

  it('strikes with a hand weapon: no projectile, no mark on the floor, fire only on the flame spear', () => {
    for (const weapon of ['Lame du Lion', 'Marteau de guerre', 'Lance de milice', 'Lance-masse', 'Épée du Maître Espion']) {
      const recipe = enemyWeaponFxRecipe(weapon)!;
      expect(recipe.projectile, weapon).toBeUndefined();
      expect(recipe.noFloor, weapon).toBe(true);
      expect(usesFire(recipe), weapon).toBe(false);
    }
    expect(usesFire(enemyWeaponFxRecipe('Lance de flamme')!)).toBe(true);
    expect(enemyWeaponFxRecipe('Lance de flamme')!.projectile).toBeUndefined();
    expect(enemyWeaponFxRecipe('Épée rouillée')).toBeNull();
  });

  it('shows what a combat item does', () => {
    for (const id of ['grenade_entravante', 'grenade_aveuglante']) {
      const recipe = itemFxRecipe(id)!;
      expect(usesFire(recipe), id).toBe(false);
      expect(recipe.projectile, id).toBeDefined();
    }
    expect(kinds(itemFxRecipe('ether')!).has('dome')).toBe(false);
    expect(itemFxRecipe('bomb')).toBeNull();
    expect(itemFxRecipe(undefined)).toBeNull();
  });

  it('guards in neutral steel, with the cue the guard already had', () => {
    const guard = skillFxRecipe('boss_guard')!;
    expect(guard.element).toBe('steel');
    expect(guard.steps.some((step) => step.element === 'shadow')).toBe(false);
    expect(guard.marks).toMatchObject([{ gesture: 'ward', element: 'shadow' }]);
  });

  it('shows smoke, not venom, on the silent assassination, and the curse on the dark meteor', () => {
    expect(skillFxRecipe('ni_silent_assassin')!.steps.some((step) => step.element === 'poison')).toBe(false);
    const meteor = skillFxRecipe('n_dark_meteor')!;
    expect(meteor.element).toBe('fire');
    expect(meteor.projectile!.dark).toBe(true);
    expect(meteor.steps.some((step) => step.each && step.element === 'shadow' && step.afterHit)).toBe(true);
  });

  it('sends a hand weapon off with its own sound, never a bowstring', () => {
    for (const weapon of listEnemyHandWeapons()) expect(enemyWeaponLaunchSound(weapon), weapon).not.toBeNull();
    expect(enemyWeaponLaunchSound('Épée du Maître Espion')).toBe('light-blade');
    expect(enemyWeaponLaunchSound('Grande hache')).toBe('heavy-weapon');
    expect(enemyWeaponLaunchSound('Marteau de guerre')).toBe('heavy-weapon');
    expect(enemyWeaponLaunchSound('Lance-masse')).toBe('thrust');
    expect(enemyWeaponLaunchSound('Arc')).toBeNull();
    expect(enemyWeaponLaunchSound(undefined)).toBeNull();
  });

  it('heals with the crosier without anything bursting on the ally', () => {
    const recipe = crosierMendFxRecipe();
    for (const kind of ['orb', 'smoke', 'shake', 'flash', 'decal', 'ring'] as const) expect(kinds(recipe).has(kind), kind).toBe(false);
  });
});
