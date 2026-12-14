# Séquences de passage de plateau : proposition d'amendement

**PROPOSED — pas en vigueur.** Le 2026-12-14, l'opérateur demande de « réintégrer des cinématiques runtime à chaque début de nouveau chapitre (plateau) », pour clore ce qui a été accompli et introduire la suite. À la question de la forme, il choisit des **tableaux animés par le code** (le modèle de l'ouverture de 55 s et des tableaux vivants), pas de vidéo. À la question de la portée, il choisit **chaque entrée de plateau** : l'Ours, le Dragon, le Scorpion et l'acte final, soit quatre séquences. Ce document prépare l'amendement. Il ne modifie aucun contrat, n'autorise aucun code de production et ne vaut pas approbation : l'opérateur approuve d'abord le texte final.

## Pourquoi un amendement

`CURRENT FACT` L'ouverture (OD-2026-11-02-A) est un lecteur réservé à elle seule. Un lecteur réutilisable demande un amendement, comme l'a jugé la relecture `contracts-guardian` du set 1.12.0. Les sets 1.13.0, 1.14.0 et 1.24.0 ont ouvert des moments listés par identifiant (sept, puis les tableaux vivants de fins et d'arrivées, puis quinze extras silencieux). Aucun ne couvre un passage de plateau.

`CURRENT FACT` Le contrat LOCKED `PRESENTATION_AND_MEDIA.md`, section *Cinematic retirement — OD-2026-10-24-A*, interdit toute nouvelle production cinématique, tout « interlude vidéo ou remplaçant vide » et garde zéro vidéo active. Une séquence jouée entre deux plateaux est un interlude : il faut donc la nommer dans le contrat.

`PROPOSED FUTURE DESIGN` Le set 1.25.0, `PRODUCTION-CONTRACTS-CHAPTER-SEQUENCES-1`, ajouterait seulement ceci :

1. Quatre séquences de passage, identifiées (`chapter_bear_entry`, `chapter_dragon_entry`, `chapter_scorpion_entry`, `chapter_finale_entry`), jouées une fois par entrée de plateau, entre l'écran de fin du plateau précédent et la première scène du suivant.
2. Elles sont faites de tableaux peints déjà approuvés, de lumière, de caméra, de figures pixel existantes et de texte à l'écran. Aucun média nouveau, aucune génération d'image ou de vidéo, aucun WebGL, aucune vidéo active.
3. Présentation seule : elles lisent les faits du RunSystem (issue du plateau, relations de clans) sans rien écrire. Aucun champ de sauvegarde, aucun identifiant durable changé, V6 intact.
4. Un clic ou une touche saute au plan suivant, un second ferme la séquence. En mouvement réduit : plans fixes en fondu, texte inchangé. La manette fonctionne comme dans les dialogues.
5. Repère de quatre acteurs visibles tenu à chaque plan. Aucune phrase nouvelle sans approbation mot à mot de l'opérateur.

## Où elle s'insère

`CURRENT FACT` `GameApp.continueIntoNextPlateau()` (`src/game/GameApp.ts`, vers la ligne 1340) enchaîne `continueCampaign` puis ouvre la première scène du plateau (`resolveRunNode`). C'est le seul point de passage. La séquence se joue juste après la sauvegarde automatique et avant cette scène. `GameApp` ne fait que la lancer et l'attendre, comme il le fait déjà pour `playLivingTableau`.

`CURRENT FACT` `closeCurrentPlateau` et `PlateauClosure` donnent à ce moment l'issue (honneur ou force) et le plateau suivant, et `campaignProgressOf` les relations de clans. La clôture du plateau précédent peut donc varier selon ce que le joueur a fait, sans rien inventer. C'est le « choix qui a des conséquences visibles » du pilier narratif du jeu.

`PROPOSED FUTURE DESIGN` Le lecteur se généralise depuis `src/ui/opening/` en un module `src/ui/chapterSequence/` (plans, peintres, calque), sans toucher à l'ouverture de 55 s, qui reste telle quelle.

## Forme d'une séquence

`PROPOSED FUTURE DESIGN` Environ 25 à 35 s, quatre à cinq plans, sur la règle d'OD-2026-11-14-A (un événement avant 0,5 s, aucun creux de plus de 4 s) :

1. **Clôture.** Le dernier lieu du plateau qui s'achève, tel qu'il est peint, avec la marque de l'issue : honneur ou force. Une ligne d'écran qui dit ce qui a été accompli.
2. **Ce que cela a changé.** Les clans touchés par l'issue, lus dans les relations réelles, sans chiffre inventé.
3. **Le chemin.** Un plan de transition sur la carte ou le fond de route.
4. **Le seuil.** Le décor du plateau suivant et son chef, silhouette dans son ombre (règle des visages couverts), sans parler.
5. **Titre du plateau**, puis le rideau noir se lève sur sa première scène.

Musique : le contexte `drama` de la partie du plateau suivant, comme l'ouverture, sans ambiance de refuge ou de combat.

## Ce qu'il faut de l'opérateur

- **Textes.** Les lignes d'écran (clôture, issue, seuil) sont du canon. Je les rédige à partir des textes existants (épilogues, dialogues d'arrivée, `postDemoMoments`) et l'opérateur les valide mot à mot, une par une, avant tout code, pour les quatre plateaux, en deux variantes d'issue pour chaque plateau.
- **Amendement.** Le texte du set 1.25.0, à approuver. Aucun contrat n'est touché avant.
- **Maquette d'abord.** Comme pour l'ouverture et Bois-Clair : une séquence (celle de l'Ours, la plus riche en issues) jouée dans le labo QA, hors du jeu. L'opérateur la juge en mouvement, puis les trois autres suivent.

## Lots proposés

| Lot | Contenu | Dépend de |
| --- | --- | --- |
| 1 | Textes de l'Ours (deux issues) pour validation, plan des tableaux à employer | l'opérateur |
| 2 | Lecteur réutilisable et maquette de l'Ours dans le labo QA, tests, mouvement réduit | lot 1 |
| 3 | Verdict de l'opérateur sur la maquette et approbation du set 1.25.0 | lot 2 |
| 4 | Branchement dans `continueIntoNextPlateau`, saut, manette, anglais | lot 3 |
| 5 | Dragon, Scorpion, acte final (textes validés, puis tableaux) | lot 4 |
| 6 | Parcours complet de la chronique en test et dans le navigateur | lot 5 |

## Ce qui ne change pas

Zéro vidéo active, aucune génération, aucune image nouvelle, ouverture de 55 s intacte, sauvegardes V6, vérité du jeu au RunSystem, règle des visages couverts, contrats actuels tant que l'opérateur n'a pas approuvé le set 1.25.0.
