# Operator decision OD-2026-12-08-A: drawn skill effects

Date: 2026-12-08.

## Context

The operator asked whether `pixel-vfx-codex` could help polish the skill effects. An accent trial (freeze on impact, flash, overshooting dome) did not convince (« je ne vois rien de concret », « je ne suis pas certain »). The operator then asked to see another possibility: the `effet-vfx` skill written for their other project, RPG-ArtByCode. Break Guard was drawn with that method and shown beside the current effect and the accent trial.

## Decision

« La version dessinée » is the direction for skill effects.

## Applied

- Break Guard (`w_break_guard`) plays its drawn effect in game (`src/combat/fx/drawn/breakGuard.ts`): a downward crescent, a shield that shows on the target, cracks and flies apart, sparks, ground cracks. Same impact time, light, shake and sound marks.
- The accent trial and its `?fxtest` switch are removed.
- The method is applied with new code: nothing was copied from RPG-ArtByCode and nothing there was changed.
- Found on the way and fixed: the in-game « Mouvement réduit » setting never reached the combat effect engine.

## Second batch, same day

Asked which skills come next, the operator chose the three proposed (« Les trois proposées »), one per family:

- Rampart of the Oath (`p_oathwall`): swords planted around the paladin, a tall shield before him and each adjacent ally, three wedges closing on the provoked foes. The effect now receives those foes for display; the rules are unchanged.
- Flame Wave (`n_flame_wave`): a drawn stream from the mage's hand, then a drawn fire on every cell of the cone. The shadow embers and smoke stay.
- Precise Shot (`a_precise_shot`): a lock on the target, a drawn arrow in flight, then the pierce. The arrow now leaves 0.18 s later, so the lock can be read.

The shapes share one base (`src/combat/fx/drawn/drawnFx.ts`) and compile at the start of a combat. On the operator's PC the frame rate stayed at 60 per second on first and second use.

## Third batch, same day: the bosses

Asked whether to go on, the operator said yes to the bosses (« Oui, les boss »). Three boss skills, one per kind of effect, are drawn in `src/combat/fx/drawn/bossFx.ts`:

- Boss Slam (`boss_slam`): jagged cracks glowing from the blow, thrown rock and two open arcs of dust along the floor. The weapon streak, flash, slow motion and shake stay.
- Boss Guard (`boss_guard`): four slabs of steel planted beside the boss and a plain open dome that closes over it.
- Boss Freeze (`boss_freeze`): a faceted lance of ice, then crystals growing to both sides of the victim, leaving it readable.

The other boss skills keep their recipes. Rules, timing and sounds are unchanged.

Asked to go on (« continue ton job »), the same family took two more: Titan Slam (`boss_titan_slam`) draws the Slam's stone teeth and cracks on every cell of its zone at half size, and keeps its wide shockwave; Inferno (`boss_inferno`) draws the flame column of Flame Wave on every cell, with the fire pillar kept. Both reuse shapes through a new `scale` of the drawn step.

The operator found the first pass too plain next to the heroes' effects (« ce n'est pas beau pour le moment »), so the three were redrawn the next day and judged against a real boss: stone teeth and painted dust, a ribbed cage of steel with bevelled plates, and a faceted lance with crystals that break across a slanted fracture.

Told « GO », the rest of the boss family followed in one batch, in a new file (`bossMore.ts`): Pin and Flurry throw drawn daggers that bite and quiver; Roar sends three crescents of voice; Fortify raises red tongues with gold sparks; Regeneration winds vines and leaves up the boss; Celestial Bolt is one forked white bolt with a star and scorched floor; Sentence turns copper lines on the floor under a lance of amber light; Broken Oath throws a ribbon of ink and shatters bonds of light round the victim; Breach Grip winds black ink ribbons that fall as drops; Execution is one tall rift with blood needles. Sounds, shakes, slow motion and timings are untouched.

Looking at the result, the operator pointed at the other game's effects (« prend exemple de notre autre jeu »): light added over the scene, thin filaments with frayed edges and a white-hot core, no outline, where our shapes were flat paint with an ink outline, the look that game dropped as « autocollant » (its Passe VX11, « L'éclat »). A light toolkit (`lightFx.ts`: `shine`, strokes, glints) now exists and four boss skills are redrawn with it as a pilot: Roar, Fortify, Regeneration and Execution. The operator then said « Oui, convertis tout »: every drawn skill is now in the light style (Break Guard, Rampart and its taunt wedges, Flame Wave, Precise Shot, and the boss Slam, Guard, Freeze, Pin, Flurry, Celestial Bolt, Sentence, Broken Oath, Breach Grip). The painted-with-outline style is gone from the code.

The operator found the result good but some effects not yet well structured (Boss Guard, Rampart of the Oath, Boss Freeze), while others held (Execution, Regeneration). Restructured: Guard is a dome with a faint surface, a floor ring, bastions at its feet and a ripple climbing it; Rampart is a kite shield with a veil, a sword emblem and the swords lowered; Freeze has a thick faceted spearhead, a star at the contact and two clusters of crystals that break; Slam gets a wide shock ring and larger teeth; Sentence gets three turning rune rings and a halo at the foot of its lance; Breach Grip opens a rift on the floor with three ribbons of different pace; the daggers, Break Guard's pieces and the Flame Wave stream are heavier.

The operator found Quake and Apocalypse « pas mal » and asked for better. Compared with the other game's sheet, the strokes were thin and pale and the hit had no burst: the light strokes now have a thicker, more saturated body and a narrower hot core, a burst of light marks the contact of Slam, Quake and Break Guard, Quake's crack wanders, widens toward its victim and lights the floor, Apocalypse opens a vast rune circle in the sky from which the red lances fall, and the ice is bluer.

The operator then listed the effects still weak, and Claude reworked them: Ice Lance (a wide faceted spear with barbs and a mist trail, Frost with eight crystals and a frozen floor patch), Slam (a dark scorched crater under the glowing cracks, readable on a bright floor), the daggers of Pin and Flurry (a heavy blade with afterimages and a burst where it lands), Rampart of the Oath (a plainer thicker shield with a stronger veil, two swords and a burst when it settles) and Precise Shot (thicker lances and a burst at contact).

The operator saw the Freeze effect as a sticker laid on its target, its base not blending with the floor of the grid. Cause: the light a shape projects on the floor (rings, craters, patches) reached beyond its drawing plane, which cut it on a straight line, and the plane's edge fade was too short to hide it. Fix: the planes of Slam, Quake's hit, Guard, Frost, Sentence, Grip, Fortify, Rampart and the Apocalypse columns now leave room below the ground and, for the widest, beside it; the edge fade of every drawn plane goes from 0.18 to 0.4. When a shape draws on the floor, size its plane for that reach: the room below the ground is half its height minus its lift.

The operator then asked for the ordinary enemy skills ("Ennemis ordinaires"), the ones met in nearly every fight, and the seven are drawn (`src/combat/fx/drawn/enemyFx.ts`): Heavy Strike (an overhead arc, a burst at contact, a floor ring and scorch), Crush (rings running out from the caster with rising stones), Dark Bolt (an orb with a dark heart in flight, then a swelling dark core), Hex (a hexagram on the floor and crimson wisps drawn into the chest), Venom Strike (two fangs, running venom, a puddle), Binding Shot (steel bands closing round the target, the engine keeping the visible shot) and Dragon Breath (a five-tongue cone, with the flame columns of Flame Wave on the cells). The operator then said "Go" for the hero skills, and the twenty-seven non-ultimate ones are drawn by three parallel sessions (`heroFrontline.ts`: Whirl, Holy Strike, Interpose, Cursed Blade, Blood Pact, Long Thrust, Haft Recoil, Griffon Jump; `heroCasters.ts`: Dark Bolt, Salvation, Purify, Sanctuary, Arcane Blade, Rune Step, Scarlet Circle, Vigor Rune, Binding Seal; `heroSkirmish.ts`: Hawk Leap, Arrow Rain, Venom Blade, Shadow Step, Smoke Bomb, Sneak Attack, Jaw Trap, Calibrated Shot, Explosive Retreat, Incendiary Grenade). The registry is split by group and a test refuses a repeated shape id; `tools/combat-fx/` holds the capture and frame-cost tools (`VFX_PORT`). Weakest, judged on still images: Haft Recoil, Jaw Trap (reads as a cage when closed), Arrow Rain (pale). The only skills still procedural are the twelve hero Ultimates, closed by contract: the operator plans to work their choreography in the spirit of RPG-ArtByCode (`src/arena/cineMoves.ts` there), starting from the boss signatures, which are the Ultimates seen in play.

### Choreography pilot: the Execution (2026-12-13)

The operator then said the ultimates' choreography would be worked "in the spirit of RPG-ArtByCode" and agreed to a pilot on the boss Execution (the Ultimates of heroes stay closed by contract, so the boss signatures are the ones seen in play). What ArtByCode does (`src/arena/cineMoves.ts` there, read only): one authored path per ultimate, pure data on a clock of its own, the striker flares, leaves the floor, crosses the one it strikes and stands behind it, and the one struck is thrown up and comes down hard; nothing plays in reduced motion; positions the arena reads and the sprite slide together. Here (`src/combat/signatureChoreography.ts`, data and tests; `playChoreography` and `playTargetLaunch` in `legacyCombatRuntime.js`): the Execution's boss crouches back, charges low across the field, raises the hammer as it reaches the hero (the recipe's drawn cut lands there), hops over it, plants the hammer behind it, turns and walks home; the hero is thrown straight up and comes down. Presentation only: the action's own impact fires when the boss reaches the blow, the sprites return to their baseline, and the arena's positions never change. The wider "action" camera shot replaces the spotlight close-up while a choreography plays, and the impact close-up is skipped, otherwise the thrown hero leaves the frame. Reduced motion plays the previous calm motion. First version (commit `8f254afe`) was judged unstable by the operator: the boss slid across 8 m in a third of a second at up to 70 m/s (a cubic ease-in on a long distance), hung in the air in one pose and mirrored instantly. It was recomposed on the four combat poses, which have no frames between them, so the pose is the motion: prepare (`windup`, crouch and step back), dash (`move`, a steady charge near 14 m/s on the floor), `attack` (hammer overhead from the last fifth of the charge through the crossing), `cast` (hammer planted with its dust, on landing), then dash again flipped to walk home, turning with a 0.16 s narrowing of the sprite instead of an instant mirror. The test now holds every step under 20 m/s on average for fields up to 9 m, and requires the four poses and the blow in the attack pose. The operator was still not convinced (the crossing of the whole field was too much) and asked for a sober, simple one, or to drop the idea. The Execution now plays the sober version (commit after `22df6b99`): the boss stays near its place. Hammer planted and flare (cast) as the drawn effect gathers, a short crouch (prepare), one lunge of at most 1.8 m toward the hero and never nearer than 0.8 m to it (dash), the blow with the hammer overhead (attack), the hammer planted again on the follow-through (cast), a step back; the hero is shoved back 0.6 m and hops 0.3 m, then recovers. The usual spotlight camera and impact close-up are kept again (`wide` is off); the first two versions stay in the history (`8f254afe`, `22df6b99`) if the operator wants them back. Not done or weak: judged on real-time frames only (no film, no sound for the leap or the landing); a miss still shows the crossing; a killing blow shows the knockout, not the launch; the boss pose is the static attack frame (four poses only), so the motion comes from the path; the hero's lift reads modest; no afterimage trail yet.

## Open

Boss Quake (`boss_quake`: a crack of violet light runs from the boss to its victim, rock teeth rise along it, then the victim's ground breaks) and Boss Apocalypse (`boss_apocalypse`: bands of red light in the sky, a red column on every other cell) are drawn too, at the operator's « Oui, dessine-les ». Every other skill keeps its recipe. The drawn skills await the operator's judgement in play. A one-off frame of 33 to 166 ms shows at the very first use of some shapes (not reproduced on the second use).

## Boundaries

Presentation only: no combat rule, outcome, save field or contract change. The effects stay procedural (OD-2026-10-29-A). Artistic acceptance stays with the operator, in play.
