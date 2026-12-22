# Avancer `main` sur `dev` — décision de l'opérateur (2026-12-22)

Statut : `APPLIED` le 2026-12-22 sur l'ordre de l'opérateur (« Avancer main sur dev »).

## OD-2026-12-22-A — `main` suit `dev` par avancement, jamais par fusion

**Constat.** `main` était restée au 2026-09-30 (`00b96f1b`) alors que `dev` portait 963 commits de plus (2 923 fichiers) ; elle n'avait aucun commit que `dev` n'avait pas. Le dépôt public `juniorbattle/RPGThreeJS` a `main` pour branche par défaut : le jeu terminé n'y était pas visible.

**Ce que l'opérateur a décidé.** Parmi deux options (avancer `main` sur `dev`, ou faire de `dev` la branche principale), il a choisi d'avancer `main` sur `dev`. L'avancement a été fait le 2026-12-22 : `main` est à `9f11a1ca`, identique à `dev` (push normal, sans force, `00b96f1b..9f11a1ca`). Le tag `demo-frozen-2026-11-09` n'a pas bougé.

## La règle qui en découle

- **`dev` reste la seule branche de travail.** Tout le travail autonome (code, documents, état) s'écrit sur `dev` ou sur une branche temporaire créée depuis `dev`. On ne commite jamais directement sur `main`, on n'y fusionne rien, on ne force jamais.
- **`main` est l'état publié de `dev`.** Elle n'avance que par un avancement sans fusion, `git push origin origin/dev:refs/heads/main`, qui échoue de lui-même si `main` n'est plus un ancêtre de `dev`.
- **Chaque avancement est un ordre de l'opérateur dans la conversation.** La règle ne donne pas d'autorisation permanente : un agent ne fait pas avancer `main` de sa propre initiative, même à la fin d'un jalon. Il peut proposer l'avancement quand `dev` a passé sa validation (types, suite complète, build, contrats, barrière) et que l'arbre est propre.
- **Avant l'avancement :** `dev` égale `origin/dev`, l'arbre de travail est propre, la barrière des contrats est vide, `main` est un ancêtre de `origin/dev`. Après : `origin/main` égale `origin/dev`.

## Correction du 2026-12-22 — deux contrats disent encore l'inverse

L'audit d'alignement a relevé une omission de l'agent. Avant l'avancement, il avait cité trois textes contraires et manqué deux **contrats verrouillés** :

- `AUTONOMOUS_WORK_PROTOCOL.md`, « Work and checkpoints » : « Never push to `main`, merge `dev` into `main`, or force push `main`. »
- `AUTHORING_AND_QA.md` : « `main` is protected from autonomous push, force push, and merge from `dev`. »

La décision explicite de l'opérateur est au premier rang de l'ordre d'autorité, et l'avancement reste valable. Les contrats ne sont pas modifiés par cette note : l'[amendement 1.29.0](MAIN_PUBLICATION_AMENDMENT_PROPOSAL_2026-12-22.md) est proposé pour lever la contradiction. `MULTI_AGENT_PROTOCOL.md`, qui n'est pas verrouillé, est corrigé.

« Arbre propre » s'entend hors de `.claude/launch.json`, réglage local de la machine, jamais commité.

## Ce que cette décision remplace

Elle remplace, pour `main` seulement, l'exclusion de `main` de OD-2026-10-08-A (publication) et la ligne rouge « Never push, force-push or merge into `main` » de `AGENTS.md`. Rien d'autre ne change : publication autonome sur `origin/dev`, branche `dev` seule pour les agents, contrats verrouillés, tag de démo.
