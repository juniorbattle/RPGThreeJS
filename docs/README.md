# Documentation authority

The [game constitution](game/GAME_CONSTITUTION.md) and [locked production contracts](contracts/README.md) record the operator's approved target. Current set **1.29.0**, approved dedicated amendment **PRODUCTION-CONTRACTS-MAIN-PUBLICATION-1** / [OD-2026-12-22-B](autonomy/MAIN_PUBLICATION_OPERATOR_DECISION_2026-12-22.md), immutable baseline `0508478ee265991998ecac7f5e8daa8510b2e966`. Earlier sets stay in force where later sets do not supersede them; the [contracts index](contracts/README.md) lists them. The POI V2 decision permanently retires the physical engine; the original lock remains historical.

1. **Explicit operator decisions and locked contracts are the approved target.** Current source describes implementation and may still drift from that target.
2. **Production source and runtime are executable evidence.** Verify current behavior against checked-out source and a production run.
3. **Canonical docs describe the current implementation and intended target.** Update stale status after an approved change.
4. **Task reports are historical execution records.** Their baseline, branch, and claims describe the state at that task. Reports never silently override current canonical docs.
5. **Browser evidence is validation evidence.** Screenshots and QA JSON prove the scenarios recorded; they do not define campaign or gameplay rules.
6. **Git history is the recovery source for retired intermediate evidence.** Retirement needs dependency and unique-proof checks; preserve approved historical proof.

## Start here

- [Live state and next action](autonomy/AUTONOMOUS_WORK_STATE.md), [current project status](project/CURRENT_STATUS.md) and [engineering rules](project/ENGINEERING_RULES.md). Historical: [demo roadmap](project/DEMO_ROADMAP.md) and [post-demo roadmap](project/POST_DEMO_ROADMAP.md). Combat VFX authoring: [Composer workflow](project/VFX_COMPOSER_WORKFLOW.md) and [demo action coverage](reports/combat-vfx-coverage-2026-10-25.md) (OD-2026-10-25-B).
- [Lot E delivery](reports/lot-e-final-2026-10-15.md), [approved authoring catalogue](project/RPGThreeJS_LOT_E_MANIFEST_AUTHORING_FINAL_2026-10-15.json), [POI V2 and engine retirement](reports/poi-v2-retirement-2026-10-15.md), [atlas art and authoring](project/POI_V2_ART_AND_AUTHORING.md), [reviewed removal inventory](project/retired-traversal/README.md) and [production POI navigation](project/POI_NAVIGATION.md). Earlier [second-refuge integration](reports/poi-map-integration-2026-10-14.md) and [campaign finalization](reports/poi-map-finalization-2026-10-14.md) retain their recorded scopes. The [Traversal reference](traversal/README.md), [old T0 contract](traversal/T0_PRODUCTION_CONTRACT.md) and [leg audit](traversal/LEGS_ROADMAP.md) remain historical navigation/compatibility references under the current LOCKED POI successor doctrine.
- [Content map](content/README.md) and the historical [demo content map](content/DEMO_CONTENT_MAP.md) (superseded on 2026-11-13).
- [Combat HD-2D presentation contract](combat/COMBAT_HD2D.md) and its [local art mission](combat/LOCAL_ART_MISSION.md).
- [Historical reports](reports/README.md) and [report index](reports/INDEX.md).
- [Repository inventory and proposed cleanup](audits/project-continuity-audit-1.md). No deletion is authorized by the plan alone.
- [First physical cleanup record](reports/project-continuity-cleanup-1.md). Retired task evidence remains recoverable from Git history; current QA reruns use ignored local output.

The labels **CURRENT FACT**, **APPROVED DECISION**, **PROPOSED FUTURE DESIGN**, and **UNDECIDED** distinguish observed code, an explicit accepted contract, a plan, and an open decision. A proposal is not a rollout instruction.
