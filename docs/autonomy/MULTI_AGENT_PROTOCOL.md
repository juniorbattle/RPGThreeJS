# Multi-agent operating protocol

Status: operational protocol, **not** a contract. Adopted by the operator's default decision of 2026-10-02 (OD-2026-10-02-A in the [operator decisions](OPERATOR_DECISIONS.md)). Effective on `dev` once merged and referenced by the recurring run instruction (Appendix A).

This file extends the LOCKED [autonomous work protocol](../contracts/AUTONOMOUS_WORK_PROTOCOL.md) and never relaxes it. Sections 2 to 7 and 10 restate stable rules that lived only in the recurring Codex prompt (`rpgthreejs-auto-dev-90m`), so that the prompt can stay short and Devin sessions follow the same rules. Items marked **NEW** are multi-agent additions. Precedence: explicit current operator decision, then the LOCKED protocol and contracts, then this file.

## 1. Principles

- One writer per working tree. The repository is the memory: Git, `dev`, the contracts, `AUTONOMOUS_WORK_STATE.md` and `.json`, and the execution lock.
- **NEW** Specialist subagents are reviewers or runners and read-only by default. The orchestrator, the agent holding the lock, is the only writer. A parallel writer works only in a separate worktree on a temporary branch from `dev`, and the lock holder integrates it.
- Uncommitted work found at the start of a run may be coherent work from an interrupted run: never discard it.

## 2. Execution lock

File: `.git/codex-autonomy.lock` (untracked, local to the machine). Acquire it before any checkout, edit, commit or file generation, as atomically as the OS allows. Minimum content: start time, last heartbeat, active task, branch, process id if available.

**NEW** canonical schema (readers must also accept the legacy spellings `lastHeartbeat` and `processId` seen on 2026-10-01):

```json
{
  "runId": "rpgthreejs-auto-dev-90m-20261002T0338",
  "agent": "codex",
  "runStartedAt": "2026-10-02T03:38:51Z",
  "heartbeat": "2026-10-02T03:47:09Z",
  "pid": 19168,
  "threadId": "<Codex thread or Devin session id>",
  "branch": "dev",
  "activeTask": "CINEMATIC-STRUCTURE-READINESS: ...",
  "wip": { "branch": "wip/<runId>", "sha": "<last snapshot sha>" }
}
```

New fields: `runId`, `agent`, `threadId`, `wip`.

`agent` is `codex`, `devin` or `claude` (OD-2026-10-25-A). Claude Code has no long-lived run process: its lock carries `pid: null` and a `threadId` naming the Claude Code session, so its heartbeat is the liveness signal. The file keeps its historical name `codex-autonomy.lock`.

Rules:

1. If the lock exists, read it and assume another run may be active. If its heartbeat is recent, stop without modifying the repository and report `SKIPPED_ACTIVE_RUN`.
2. A new scheduled run never deletes a lock merely because it started.
3. A lock may be treated as abandoned only if all hold: the heartbeat is older than **105 minutes**; no matching agent run appears active; no long Git operation or build or QA process appears active.
4. If staleness is ambiguous, do not modify the repository and report `BLOCKED_BY_EXECUTION_LOCK`.
5. If clearly stale, remove it cleanly and take a new lock, then resume from the persisted state and the working tree. **NEW** "Remove" means archive: rename to `.git/codex-autonomy.abandoned-<YYYYMMDDTHHmm>.json`, as on 2026-10-01 17:12.
6. Update the heartbeat about every 10 minutes and before and after any long operation.
7. Release the lock only after the state files are updated, a coherent checkpoint exists, any appropriate commit is made, and `origin/dev` is pushed.

**NEW** caveats. `pid` must identify a long-lived process of the run, because a short-lived child makes a live run look dead. A dead `pid` is evidence, not proof: a run waiting on an approval prompt or a quota limit looks the same. Before an early takeover the operator confirms that the previous turn is stopped.

### Operator-ordered takeover (**NEW**)

Before the 105-minute threshold, another agent may take over only on an explicit operator order, after the heartbeat age and `pid` are checked and the previous turn and associated jobs are confirmed stopped. Then archive the old lock and acquire a new one atomically with `agent` set; take the reviewed WIP snapshot under the new lock before implementation (section 5). Fresh heartbeats make scheduled Codex runs report `SKIPPED_ACTIVE_RUN` by rule 1. Release it at closeout like any run.

## 3. Run budget

The recurring task fires every 90 minutes and each run has a target budget of 75 minutes. Work normally until about 60 minutes. After that, start no heavy refactor, long generation, large migration, new major subtask or long full QA. From 65 to 75 minutes the priority is checkpoint and handoff. Do not pad the time. An operation that cannot be interrupted safely is brought to a safe state, then checkpointed.

### Interactive Claude sessions (OD-2026-10-25-A)

Claude is the principal writer of interactive sessions while the recurring automation stays paused; Codex works on request, never concurrently, under the same lock. An interactive session keeps the preflight, the exclusive lock, the state files, the dated handoff and the closeout of section 4, with these adjustments: no 75-minute budget; the heartbeat is refreshed at each step and before and after any long operation instead of every 10 minutes, so the 105-minute rule stays meaningful for other agents; each green subtask is committed and pushed to `origin/dev`; a WIP snapshot (section 5) is taken only before a long or risky operation. The dev server runs through `preview_start` and `.claude/launch.json`; project QA drivers keep their own servers, registered in `live.qaJobs`. Claude never kills an orphan process: it reports the port and PID to the operator. Claude follows the `dev`-only branch rule of section 6 regardless of its global instructions.

**Lighter interactive protocol (OD-2026-10-25-C)**, which replaces the paragraph above where they differ. [Decision](DEMO_FINISH_LINE_OPERATOR_DECISION_2026-10-25.md).

**What stays:**
- the lock and a short preflight: clean tree, parity with `origin/dev`, no live lock held by another agent;
- before every push, the LOCKED gate and `contracts:validate`;
- at every commit, the focused tests and `tsc`;
- `npm test` and the build at the end of a track, or when a commit touches the combat runtime or saves;
- the commit trailer, and a push to `origin/dev`.

**What goes:** the per-step heartbeat, plus a state update, a dated handoff and decision addenda at every commit.

**When the state is updated:** only when the next action changes, that is at the end of a track, when the operator changes course, or when a session stops with work left open.

**When a handoff is written:** only to hand over to Codex or Devin, or at the end of a track.

Recurring runs keep sections 3 and 4 unchanged.

## 4. Checkpoint and state files

Before a run ends: finish the atomic operation, leave no deliberately inconsistent repository, run the relevant quick checks, update `AUTONOMOUS_WORK_STATE.md` and `.json`, commit coherent work, push `origin/dev`, set `runEndedAt`, release the lock. Work intentionally left uncommitted must be explained precisely in the state.

Required state fields: `status`, `runStartedAt`, `runEndedAt`, `activeTask`, `activePhase`, `activeSubtask`, `workingBranch`, `lastKnownGoodCommit`, `lastPushedCommit`, `completedThisRun`, `filesChanged`, `testsRun`, `testsPassed`, `testsRemaining`, `blockers`, `remainingWork`, `nextAction`, `taskQueue`, `creditStatus`, `contractComplianceStatus`.

`nextAction` must let a fresh agent start immediately. Bad: "Continue T1." Good: "Resume T1 at the Valmir Road checkpoint: route config exists and the shared renderer is validated; add the authored checkpoint from the canonical relation, then run the targeted Traversal tests."

**NEW** live block. Update the state at every WIP snapshot, not only at the start and the end of a run: `runId`, `agent`, `lastHeartbeat`, `wip` (`branch`, `sha`, `dirtyFiles`, `status` GREEN, UNKNOWN or RED, `lastGreenCheck`), and a current `nextAction`. On 2026-10-02 the state still said the fix was to do while the lock said "production QA" and the working tree held the fix, because the state is written at run start.

Non-owners (an agent that does not hold the lock) leave notes in [handoffs/](handoffs/) instead of editing the state files. The lock holder folds them into the state.

Keep the state current, not cumulative (OD-2026-10-25-A). Closed run blocks and finished QA history move unchanged to [archive/](archive/README.md); the live state keeps the required fields above, run identity, current authority, open or deferred items and current scopes. `live.qaJobArchives` lists archived snapshots whose job IDs and outputs stay reserved.

## 5. WIP snapshots (**NEW**)

Cadence (OD-2026-10-04-A): after each green atomic subtask and at most about every 15 minutes. The lock heartbeat remains about every 10 minutes and before/after long operations. Refresh the paired live state with the snapshot. Coherent work is also committed on `dev`, as the LOCKED protocol requires.

A snapshot is a commit built by plumbing from a temporary index. The checked-out branch, the real index and the working tree are untouched, and untracked files are included (`git stash create` would miss them). Destination: the temporary branch `wip/<runId>`, created from `dev` (allowed by the LOCKED protocol) and pushed to `origin`; delete it once the coherent commit has landed on `dev`. Exact commands: `.agents/skills/autonomy-handoff/SKILL.md`. A snapshot is a recovery net, never a checkpoint or an acceptance.

## 6. Branches

Work on `dev`. Temporary branches from `dev` are allowed when they bring a real advantage to an important or risky operation (`wip/<runId>`, `codex/<topic>`, `devin/<topic>`, `claude/<topic>`). Never commit on `main`, merge into it or force-push it, and open no automatic PR. `main` is the published state of `dev`: it moves only by a fast-forward, `git push origin origin/dev:refs/heads/main`, on the operator's explicit order in chat each time ([OD-2026-12-22-A](MAIN_BRANCH_FAST_FORWARD_OPERATOR_DECISION_2026-12-22.md)). A recurring run never moves it.

A WIP or temporary branch whose work will not land is archived as an annotated tag `archive/wip/<name>` on its exact tip, pushed and verified, before the branch is deleted (OD-2026-10-25-A; [inventory of 2026-10-25](archive/WIP_BRANCHES_2026-10-25.md)).

Standing publication authorization (OD-2026-10-12-A): the operator explicitly approves in advance every future concrete payload of coherent authorized RPGThreeJS checkpoints for normal non-force push to the operator's public `juniorbattle/RPGThreeJS` `origin/dev`. Product, tests, selected evidence, documentation and workflow/state/handoff closure are included; no routine confirmation per commit, path or payload. Existing owned-WIP authority remains active. Review outgoing commits and paths, destination, secrets/ignored-output exclusion, lock and parity, then publish. Technical permission requests cite this direct human authorization and [the publication decision](PUBLICATION_OPERATOR_DECISION_2026-10-08.md#standing-dev-publication-for-all-future-payloads---od-2026-10-12-a). A new payload alone is not a new operator decision. Actual automatic-review refusal must still be reported with its exact reason and resolved through the normal mechanism, never bypassed; canon, LOCKED amendments, scope and main boundaries remain.

At the start of a run, after acquiring the lock: `git fetch --prune`; inspect the branch, status, `origin/dev`, `origin/main` and the state; keep any coherent uncommitted work; if `main` advanced, preserve current work first and integrate `main` into `dev` non-destructively; on an ambiguous conflict document the blocker, leave `main` untouched and continue with an independent task.

## 7. Credits and quota

If quota or credit is exhausted or temporarily unavailable: do not abandon or narrow the task and do not skip to the next one; reach a safe point; set `status = PAUSED_FOR_CREDITS` in the state; commit and push any coherent checkpoint; release the lock; end. The next run retests availability and resumes the same task. **NEW** An abrupt cut cannot write this status, so the next agent reconstructs the situation from the lock, the snapshot branch and the working tree (section 8).

## 8. Takeover procedure (**NEW**, agent-agnostic)

1. Preflight, read-only (skill `autonomy-handoff`): lock and `pid`, heartbeat age, latest activity of the other agent, state files against `git status`, remote parity, stash, LOCKED-document gate.
2. Classify: CLEAN; ACTIVE_LOCK (stop); STALE_LOCK with uncommitted work; AMBIGUOUS (stop, `BLOCKED_BY_EXECUTION_LOCK`).
3. Take the lock, archiving the old one, only if rule 3 of section 2 holds or the operator ordered the takeover.
4. Snapshot reviewed uncommitted work under the owned lock (section 5), before implementation.
5. Continue from the working tree. Never `reset`, `clean` or `checkout` over it.
6. Close out like any run and delete the `wip/<runId>` branch once the coherent commit is on `dev`.

## 9. Specialists and orchestration (OD-2026-10-02-C)

Current execution priority follows the « Current priority » section of AGENTS.md and the live state's `nextAction`: the game is complete and in operator acceptance, and work is done on request. The Lion has 33 fixed POIs, two stationary guardians, Combat or retreat and three atlases (sets 1.4.0, 1.5.0, 1.18.0 and 1.19.0); the four later parts have their own maps; physical Traversal and production videos are definitively retired (set 1.10.0). Do not resume old road/Pursuit/fade/1521 continuations or retired cinematic work, and do not replay accepted campaigns as a new task. Preserve all V6, proof and deferred objects. Lot E economy/elite settings and atlas art await operator playtest; do not rebalance or remaster them, and continue independent authorized work. About 20 minutes bounds fruitless repeated diagnosis only, not useful development/gameplay. After two QA/workflow-only product runs without a playable milestone, no third diagnostic-only continuation; no speculative code, new QA framework or false PASS. Configuration sessions do not execute product work or activate the scheduler.

Roles and skills: see AGENTS.md. The lock holder applies autonomy-handoff and contracts-compliance at their required boundaries; skill use does not require a separate agent each time. Do not spawn every specialist routinely. Produce coherent work, verify the affected boundary, and continue the active task without routine human approval. The operator performs final demo testing; this never waives production acceptance or open operator decisions.

Independent contracts-guardian review is triggered by a major milestone or sensitive campaign truth, V6/migration, tactical resolution, presentation-authority or validator change, including the QA assertions that certify those behaviors. Request review before implementation for ambiguous architecture; otherwise provide the actual diff, claims and ready proof together. Reuse the reviewer within the run. Additional passes need a substantive correction, unresolved blocker or new risk. Domain reviewers and the QA runner answer distinct scoped questions; avoid duplicating their exploration.

Briefs use fork_turns=none and name the question, paths/diff, relevant contract sections, expected result and selected proof. The reviewer reads required authorities and affected sections, then requests additional context only for an identified uncertainty. Reports and captures are allowed when they prove the claim; do not request global report/capture rereads. The orchestrator records the compliance matrix; independent reviewers verify relevant claims rather than repeating the whole matrix at every checkpoint.

Production focus (OD-2026-10-04-A): advance the product code first. Per run, run git diff --check, the LOCKED gates, contracts:validate, TypeScript and relevant focused tests, plus one built-browser smoke scenario tied to the change. Broad viewport/motion/route QA and compact evidence promotion belong at queue-item milestones; the sensitive guardian triggers above remain mandatory. Reuse compatible terminal receipts before relaunching. Reuse existing runners; justify any new QA tool in the paired state. A harness defect permits one minimal assertion correction, then continue production; unresolved proof stays unaccepted. Never enter an instrumentation rewrite loop. At closeout count source files modified versus QA/proof files added, separately from inherited WIP and workflow docs. Externally blocked work receives a precise blocker and no repeated runs; continue the independent queue. Do not shrink scope for quota. Correct introduced product regressions before advancing.

Specialists remain read-only for tracked source/state. QA workers may write their own ignored outputs, never the shared state; the single lock holder integrates results. Keep the current orchestrator and guardian high settings in lot1. No execpolicy change.

Waves: 1 is `handoff-governor`, `contracts-guardian`, `qa-evidence-runner`, `ui-accessibility`, `cinematics-journey`, `narrative-tableau`. Planned: 2 is `combat-stage-vfx`, `tactical-combat-authority`, `campaign-state-authority`, `narrative-canon-guard`; 3 originally planned `traversal-engineer`, `world-art-continuity`. OD-2026-10-03-A activated only read-only `traversal-engineer`; OD-2026-10-25-A archived it in `.agents/archive/` after the physical Traversal retirement, refocused `cinematics-journey` on Journey after the video retirement, and activated read-only `combat-vfx-sprites`, whose scope overlaps the planned `combat-stage-vfx`. The planned wave 2 profiles and world-art-continuity remain deferred.

### Active remediation priority (OD-2026-10-03-A)

[Manual-playtest decision](MANUAL_PLAYTEST_OPERATOR_DECISION_2026-10-03.md) takes precedence over a historical nextAction. Use its ordered queue; preserve deferred battlefield keyboard/combat WIP and exact continuation. First lot is the explicit contract amendment; subsequent runtime tasks cannot edit LOCKED rules. Prior automated PASS remains historical and cannot invalidate manual visual findings. Relevant profiles route relational tableau, UI motion/focus, campfire/ATE/Journey and combat animation questions; never launch them all by default. Normal slot/canon/temporary-loot/save/main safeguards remain.

## 10. Compliance matrix

Before declaring a task complete, record PASS or BLOCKED for each concerned row. Never complete a task with an unresolved contract conflict. Also record: contracts read, current manifest contractSetVersion (1.12.0 after OD-2026-11-01-B), LOCKED rules impacted, and confirmation that no LOCKED rule changed in a normal task. A dedicated operator-approved amendment records its exact authorized changes and committed immutable baseline.

Current immutable contract/constitution baseline: `0508478ee265991998ecac7f5e8daa8510b2e966`, the dedicated OD-2026-12-22-B `main` publication amendment commit (set 1.29.0). The previous baselines `8abcf7e7` (set 1.28.0, elite reveals), `343496f4` (set 1.27.0, boss reveals), `73b898d5` (set 1.26.0, stakes moments), `a2792a4c` (set 1.25.0, chapter-entry sequences), `133814ba` (set 1.24.0, tableau extras), `6228a34f` (set 1.23.0, plateau music), `5a61d319` (set 1.22.0, final audit), `470216d1` (set 1.21.0, boss and elite Fury), `6c965169` (set 1.20.0, post-demo framework), `74fceb39` (set 1.19.0, guardian waves), `478cb676` (set 1.18.0, guardians and challenges), `06a3a75f` (set 1.17.0, branch commitment), `2b2b4082` (set 1.16.0, travel to resolved POIs), `1c00f7a6` (set 1.15.0, final refuge services), `85576d6d` (set 1.14.0, living tableaux of the audience and endings), `a936cd05` (set 1.13.0, living tableaux), `29aa9486` (set 1.12.0, audio direction), `a4ff05b2` (set 1.11.0, music and audio) and `da69ec63` (set1.10.0, cinematic retirement) are historical. Original `b1e8858` remains historical. Use the Git gate in AGENTS.md/contracts-compliance; no normal task may move this baseline.

| Row | Contract |
| --- | --- |
| GAME_CONSTITUTION | `docs/game/GAME_CONSTITUTION.md` |
| ART_DIRECTION, CHARACTERS, ENVIRONMENTS | WORLD_AND_CHARACTERS |
| NARRATIVE / CAMPAIGN, SAVE | CAMPAIGN_AND_STATE |
| NARRATIVE_PRESENTATION | PRESENTATION_AND_MEDIA |
| TRAVERSAL | TRAVERSAL (historical ID; POI map doctrine). `docs/traversal/` is historical |
| COMBAT (including VFX) | COMBAT_AND_VFX |
| UI / ACCESSIBILITY | UI_AND_ACCESSIBILITY |
| QA_EVIDENCE, REPOSITORY_GOVERNANCE | AUTHORING_AND_QA, AUTONOMOUS_WORK_PROTOCOL |

The mandatory list in the recurring prompt omits UI / ACCESSIBILITY, which the contract set contains and recent reports include: keep the row.

## 11. Commits

One imperative line, then the trailer `Agent: <codex|devin|claude>; Run: <runId>`. Claude adds its `Co-Authored-By` line after the trailer (OD-2026-10-25-A). Snapshot commits say so in the subject (`WIP snapshot of ...`).

## 12. QA jobs and recovery (OD-2026-10-02-C)

Before long QA, the lock holder registers live.qaJobs in both state files: jobId/runId, parameters/command, expected assertions, start time/PID/port, ignored output and receipt paths, driver/helper/source/build identity and status. Use [QA_JOB_CONTINUITY.md](QA_JOB_CONTINUITY.md). Workers write only their own ignored receipts/results, so a quota cutoff does not lose their outcome. The lock holder alone syncs the shared state.

At restart read terminal receipts before rerunning. Check result hash, assertions, exact save/proof lineage, viewport/motion parameters and current provenance; inspect selected captures. SUCCEEDED is an execution result, not acceptance. Unknown provenance or old assertions remain NOT_ACCEPTED. If the driver/source/build changes while QA runs, invalidate that proof rather than relabel it. Track unfinished workers/ports before considering a stale lock. Jobs annotated `ORPHANED_UNVERIFIED` in [the archive](archive/README.md) no longer count as unfinished workers.

## Appendix A. Short recurring-run instruction (for the operator to adopt)

The operator adopted the current instruction in [RECURRING_RUN_PROMPT.md](RECURRING_RUN_PROMPT.md) through OD-2026-10-02-C. Store that text in the existing automation; preserve its model, cadence, reasoning, project, environment and notification settings. Do not append historical prompts.

## Appendix B. Open points

- Which process the lock `pid` identifies (the run itself or a short-lived child).
- Whether Codex loads project-scoped `.codex/agents` on the installed version (upstream issue openai/codex#26408 reports agents advertised but not spawnable); fallback: `~/.codex/agents/`.
- Devin custom subagents are marked experimental upstream; the skills remain usable without them.
- Concurrent writers conflict on the two state files: hence the handoff notes.
- There is no CI: every gate in this protocol is local.

## Current retirement — OD-2026-10-24-A

Set1.10.0 supersedes earlier cinematic production directions: zero active video/hold/preload/shipped MP4, eight historical IDs and archived media/proof preserved. No illustrated/video generation or pilot generalization. Code-animated living tableaux, made only from existing approved images, follow sets 1.13.0, 1.14.0, 1.20.0 and 1.25.0 to 1.28.0 (chapter entries, stakes moments, boss and elite reveals) only. Follow the current state; preserve scheduler settings. Immutable baseline 0508478ee265991998ecac7f5e8daa8510b2e966.
