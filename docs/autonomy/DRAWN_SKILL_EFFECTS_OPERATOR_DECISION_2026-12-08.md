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

## Open

Which skills are drawn next. Each one needs its own drawing and review. Every other skill keeps its recipe until the operator chooses.

## Boundaries

Presentation only: no combat rule, outcome, save field or contract change. The effects stay procedural (OD-2026-10-29-A). Artistic acceptance stays with the operator, in play.
