# État du projet : jeu complet, acceptation par l'opérateur

Mis à jour le 2026-12-22. Contrats **1.29.0** ([OD-2026-12-22-B](MAIN_PUBLICATION_OPERATOR_DECISION_2026-12-22.md)), baseline `0508478ee265991998ecac7f5e8daa8510b2e966`.

- **Le jeu.** `dev` porte les cinq parties (Lion, Ours, Dragon, Scorpion, acte final) et les trois fins, toutes canon, avec leurs images finales, leur musique et l'anglais. Depuis décembre : quatre entrées de chapitre, neuf moments à enjeu, treize révélations de Boss et dix révélations d'élites.
- **Les branches.** On travaille sur `dev`. `main` est l'état publié de `dev` et n'avance que par fast-forward, sur l'ordre de l'opérateur à chaque fois ([OD-2026-12-22-A](MAIN_BRANCH_FAST_FORWARD_OPERATOR_DECISION_2026-12-22.md)). La démo figée reste `25ccd2f2` (étiquette `demo-frozen-2026-11-09`).
- **Contrats et `main`.** Les contrats suivent cette règle depuis l'[amendement 1.29.0](MAIN_PUBLICATION_OPERATOR_DECISION_2026-12-22.md).
- **Scheduler Codex :** PAUSED.

## UNE prochaine action

Aucun chantier de code n'est en cours : le jeu complet (Lion, Ours, Dragon, Scorpion, acte final, trois fins) est sur dev, et main le publie. L'opérateur 1) juge en jeu les points de la file ci-dessous ; 2) fait le test final sur PC, équilibre compris. main attend un nouvel avancement, sur son ordre, pour publier les commits postérieurs à d3505ff2. Un défaut trouvé en jouant se corrige tout de suite sur dev. La passe mobile (MB1) et la dette technique (D1) viennent ensuite, sur son ordre.

## Points ouverts

1. Opérateur, en mouvement : rythme et tailles des quatre entrées de chapitre, neuf moments à enjeu, treize révélations de Boss et dix révélations d'élites (sets 1.25.0 à 1.28.0) ; le sentier du Dragon, la piste du désert et la place en ruines n'ont pas de repère mesurable. Cinq des dix révélations d'élites n'ont été vues que dans la salle QA et les tests.
2. Opérateur : tableau des variantes des bannières de l'acte final (huit clans, trois états ; docs/autonomy/CHAPTER_SEQUENCES_OPERATOR_DECISION_2026-12-14.md).
3. Opérateur : textes anglais ajoutés depuis décembre (entrées, étiquettes des moments), relecture de l'anglais route par route, et contrôle de la carte, du refuge et du combat en anglais.
4. Opérateur, en jeu et à l'oreille : musique de chaque partie, ambiances, poses, figurants, compétences nouvelles, effets dessinés, chorégraphies des Ultimes et des signatures, focus caméra, écran titre, narrateur et monologues.
5. Opérateur : fluidité du lancement des combats sur sa machine. Le montage de l'arène est découpé (9f11a1ca) ; environ 0,8 s de blocage restait sur une mesure en serveur de développement, non isolée et non mesurée en production.
6. Opérateur : texte des crédits ; cadrage de la vidéo de présentation capturée dans le jeu (hors du jeu, aucune génération : OD-2026-10-24-A).
7. Opérateur : test final sur PC, équilibre tactique compris ; vraie manette jamais testée.
8. Ensuite, sur ordre : passe mobile (MB1), dette technique (D1), poids de l'acte final sur la fin (chantier futur reconnu).
9. Ménage Git, sur une liste validée par l'opérateur : branches locales claude/* déjà intégrées, dossiers .claude/worktrees, anciennes branches distantes ; origin/claude/english-translation-4912ff porte un commit non intégré (f8d614e5) à comparer d'abord.

## Historique

L'état précédent, avec le récit complet d'octobre à décembre, est archivé à l'octet : [md](archive/AUTONOMOUS_WORK_STATE_2026-12-22.md), [json](archive/AUTONOMOUS_WORK_STATE_2026-12-22.json) ; [règle d'archivage](archive/README.md). Le détail des lots est dans [CURRENT_STATUS](../project/CURRENT_STATUS.md) et le [registre des décisions](OPERATOR_DECISIONS.md).

---

# Bloc live

Run claude-main-publication-20261222T2338Z (agent claude, session interactive) : amendement 1.29.0, sans chantier de code ouvert ensuite.

<!-- QA_JOBS_START -->
## Live QA jobs

<!-- QA_JOBS_END -->
