# Règle de `main` dans les contrats — amendement 1.29.0, décision de l'opérateur (2026-12-22)

Statut : `APPROVED` par l'opérateur le 2026-12-22 (« Approuver et appliquer »), sur le texte ci-dessous, appliqué mot pour mot. Relu par `contracts-guardian` ; commit d'amendement et base immuable : `0508478ee265991998ecac7f5e8daa8510b2e966`.

## OD-2026-12-22-B — Les contrats suivent la règle de `main`

## Pourquoi

Le 2026-12-22, l'opérateur a choisi d'avancer `main` sur `dev` ([OD-2026-12-22-A](MAIN_BRANCH_FAST_FORWARD_OPERATOR_DECISION_2026-12-22.md)). Deux contrats verrouillés l'interdisaient encore dans leur texte. Un agent qui lit les contrats sans la décision croirait que `main` ne bouge jamais ; un autre pourrait croire l'inverse.

## Ce qui change

Jeu de contrats **1.29.0**, `PRODUCTION-CONTRACTS-MAIN-PUBLICATION-1`. Deux contrats, une phrase chacun, plus le manifeste et l'index des contrats.

**`AUTONOMOUS_WORK_PROTOCOL.md`, « Work and checkpoints ».** Remplacer :

> Never push to `main`, merge `dev` into `main`, or force push `main`.

par :

> Never commit on `main`, merge into it, or force push it. `main` is the published state of `dev`: it moves only by a fast-forward, `git push origin origin/dev:refs/heads/main`, on the operator's explicit order in chat for that fast-forward. Before it, `dev` equals `origin/dev`, no work is uncommitted apart from the machine-local `.claude/launch.json`, the contract gate is empty and `main` is an ancestor of `dev`. An agent may propose it after a validated milestone. A recurring or unattended run never moves `main`.

**`AUTHORING_AND_QA.md`.** Remplacer :

> `main` is protected from autonomous push, force push, and merge from `dev`.

par :

> `main` is protected from autonomous push, force push, and merge from `dev`; it moves only by the operator-ordered fast-forward of AUTONOMOUS_WORK_PROTOCOL.

## Ce qui ne change pas

- La constitution et les six autres contrats.
- `dev` reste la seule branche de travail ; aucune PR automatique vers `main`.
- Chaque avancement demande un ordre de l'opérateur : l'amendement ne donne aucune autorisation permanente.
- Les phrases historiques sur `main` restent telles quelles (mission POI V2, première file, session de l'après-démo) : elles décrivent des missions closes.
- Aucun code, aucune sauvegarde, aucun contenu du jeu.

## Procédure

1. Relecture indépendante par `contracts-guardian`.
2. Commit de l'amendement seul.
3. Commit suivant qui note son SHA comme base immuable dans `AGENTS.md`, les compétences, l'état et les index.
4. Validateur et barrière des contrats, puis push sur `dev`.
