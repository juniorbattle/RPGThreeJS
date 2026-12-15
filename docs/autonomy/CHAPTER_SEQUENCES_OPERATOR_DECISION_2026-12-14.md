# Séquences d'entrée de plateau — décision de l'opérateur (2026-12-14)

Statut : `APPROVED DECISION` pour la forme, la portée, les textes de l'Ours et le verdict sur la maquette. `APPROVED DECISION` aussi pour l'amendement 1.25.0 : relu deux fois par `contracts-guardian` (PASS), approuvé par l'opérateur (« Oui, applique-le ») et appliqué aux contrats par le commit `a2792a4c31e9a6ff9c64ee77dce3ac2c29aa7acb`, base immuable du set 1.25.0. Le jeu ne joue encore aucune séquence.

## OD-2026-12-14-A — Séquences d'entrée de plateau

**Demande de l'opérateur** : « intégrer de nouveau cinematics runtime dans notre jeu, précisément à chaque début de nouveau chapitre (plateau) qui nous permet de clôturer ce que nous avons accompli et introduire la suite de notre aventure à venir ».

**Choix de l'opérateur**

| Question | Réponse |
| --- | --- |
| Forme | « Tableaux animés par le code » : le modèle de l'ouverture de 55 s, des images déjà approuvées, aucune vidéo, aucune génération (OD-2026-10-24-A tenue) |
| Portée | « Chaque entrée de plateau » : l'Ours, le Dragon, le Scorpion et l'acte final, soit quatre séquences |
| Textes de l'Ours | « Valider tel quel » : les lignes et les cinq points du [brouillon](CHAPTER_SEQUENCE_BEAR_TEXTS_DRAFT_2026-12-14.md), mot à mot |
| Maquette de l'Ours (labo QA, dev seulement) | « Elle convainc » |

**Livré** : la [proposition d'amendement](CHAPTER_SEQUENCES_AMENDMENT_PROPOSAL_2026-12-14.md), la maquette de l'Ours (`src/ui/living/chapterSequences.ts`, `src/campaign/plateaux/bear/bearEntrySequence.ts`, boutons « Entrée Ours · … » du labo QA), et le [patch de l'amendement 1.25.0](CHAPTER_SEQUENCES_AMENDMENT_1.25.0.patch) qui nomme les quatre séquences par identifiant.

**Ce qui reste, dans l'ordre**
1. ~~Relecture indépendante du patch, approbation et commit d'amendement~~ : fait (`a2792a4c`), SHA consigné comme base immuable.
2. (Réservé.)
3. ~~Branchement de la séquence de l'Ours dans `GameApp.continueIntoNextPlateau`~~ : fait le 2026-12-14 (`GameApp.playChapterEntry`, `chapterEntryFor`), après l'autosave, entre deux rideaux noirs, Passer, Échap et manette, mouvement réduit, aucun variant sans résultat du Lion. Vérifié dans le navigateur (honneur et force, normal et réduit, Échap, Passer, Entrée) et par tests. Reste : les lignes anglaises validées par l'opérateur (les miennes sont dans `src/i18n/en/bear.json`) et son jugement artistique.
4. ~~Textes des trois autres séquences validés mot à mot, puis leurs tableaux~~ : textes approuvés le 2026-12-14 (« Valider tel quel »), tableaux du Dragon, du Scorpion et de l'acte final branchés le même jour (`postDemoEntrySequences.ts`, `chapterSequences.ts`), vérifiés dans le navigateur par le vrai parcours. Reste : son jugement artistique et les lignes anglaises (miennes).
5. Parcours complet de la chronique en test et dans le navigateur.

**Différenciation des entrées, 2026-12-14 (retour de l'opérateur : « trop similaire, plus de subtilité et d'innovation », direction « un procédé par entrée »)**
Les quatre entrées partageaient le même squelette. Chacune a désormais sa manière, tirée du clan qu'elle ouvre, sans nouvelle image ni nouveau mot (les lignes jouées sont un sous-ensemble des lignes approuvées) :
- **Ours** : inchangée, la référence (cinq plans, paysage, lignes en bas).
- **Dragon** (~20 s, 3 plans) : une seule ascension, du seuil de l'Ours à la mer de nuages, les plans fondus l'un dans l'autre ; chaque ligne résonne en écho (le Cristal d'Écho). Quatre lignes : le Sceau, la relation de l'Ours (avec sa variante de pacte), la route, le titre. Retirées : l'issue, le rappel des mines, le seuil.
- **Scorpion** (~27 s, 3 plans) : un registre écrit à l'encre sur le tableau de fin du Dragon (Sceau, issue, relation, rappel du Cristal), puis le vent de sable l'efface entrée par entrée sur le désert et la route et le seuil s'écrivent à leur place, avant le titre.
- **Acte final** (~33 s, 4 plans) : le Sceau et l'issue du Scorpion, puis l'entrée dans l'arène où les huit bannières montrent, l'une après l'autre, la relation enregistrée de chaque clan, sans phrase de relation : allié = bannière éclairée et auréolée, ennemi = bannière assombrie, neutre ou inconnu = bannière laissée telle que peinte. Lignes : le Sceau, l'issue, la route, le seuil, le titre.
**Mise en scène, 2026-12-14 (deuxième retour : « pas de mises en scène comme les cutscenes runtime de la démo »)**
Les quatre entrées jouent désormais la compagnie sur les peintures, avec les sprites déjà approuvés (trois ou quatre acteurs au plus, aucun figurant, aucun visage découvert, aucune image nouvelle), comme les tableaux vivants de la démo : lumière et profondeur de la scène, marche, arrêt, ombres.
- **Ours** : Alistair, Séraphine et Maelor se tiennent dans la salle du Lion puis en sortent ; Marian, Séraphine et Maelor montent le sentier et s'y arrêtent pour le titre.
- **Dragon** : Elara, Séraphine et Maelor quittent la porte de l'Ours, montent l'escalier des cimes et s'arrêtent au bord de la mer de nuages pour le titre.
- **Scorpion** : Kestrel, Séraphine et Maelor se tiennent devant le soleil couchant du Dragon, pendant que le registre s'écrit, puis marchent dans le désert quand le vent se lève.
- **Acte final** : Alistair, Séraphine, Kestrel et Marian marchent sur la corniche du Scorpion, entrent dans l'arène par la porte et regardent les bannières, vers lesquelles la caméra s'élève (nouveau plan « compagnie », sans ligne).

**Consolidation, 2026-12-15** (revue image par image des treize variantes du labo, en mouvement normal et réduit) :
- Acte final : les bannières s'allument d'abord une à une (plan « bannières », entré par un fondu au noir, car la lumière est peinte sur le plan), puis la caméra redescend de la dernière bannière sur la compagnie debout sur le sable, puis le titre ; la lumière et l'ombre suivent la forme du tissu et non un rectangle ; la compagnie s'arrête plus haut sur le sable pour rester dans le cadre du titre. Durée 33,5 s.
- Scorpion : le plan du registre s'ouvre sur toute la composition (le soleil et la compagnie) avant de rentrer en zoom ; le registre est plus étroit pour ne pas toucher la compagnie.
- Ours : dans la salle du Lion, la compagnie fait un pas vers la sortie pendant que la caméra recule, et reste dans le cadre en mouvement réduit.
- Doublon du titre, corrigé sur l'accord de l'opérateur (« corrige-moi cela si tu juges une incohérence », 2026-12-15) : la carte-titre de l'entrée nomme le lieu, puis la première réplique de l'arrivée le répétait. Le nom du lieu est retiré de ces trois répliques, rien n'est ajouté, et le lieu reste nommé par l'étiquette de la réplique et par la carte-titre. Marian (Ours) : « Le Sceau du Lion pèse dans notre coffre, et pourtant ici personne ne nous attend. » Elara (Dragon) : « Deux Sceaux dans notre coffre, et la montagne la plus haute que nous ayons jamais gravie. » Kestrel (Scorpion) : « Trois Sceaux dans notre coffre, et un soleil qui ne pardonne rien. » Les lignes anglaises suivent (même retrait). L'acte final n'a pas ce doublon (sa carte-titre est « L'acte final »). Les feuilles de texte des lots et l'inventaire des ouvertures restent des écrits historiques avec l'ancienne forme. Un test garde la règle.
- Ours, plan du seuil (sans personnage jusque-là) : la compagnie est arrêtée au bout du chemin, tournée vers la crête que garde le Clan, au bas du cadre, et y reste pour le titre ; aucun mot ne change.
- Bannières de l'acte final, reprise le même jour après le retour de l'opérateur (la lumière flottait en rectangles décalés du tissu, et l'effet de mouvement était à peine visible) : le tissu de chaque bannière est redessiné par colonnes par-dessus la peinture (`src/ui/living/clothBanners.ts`), entre les deux mâts, avec la forme mesurée sur la peinture (traverse en perspective, queue d'aronde à trois pointes). Une onde traverse le tissu et tire le bas vers le bas de quelques pixels, la traverse et les mâts ne bougent pas ; les plis attrapent la lumière ou tombent dans l'ombre. La lumière d'un allié garde la couleur du tissu (le rouge du Lion reste rouge) et suit l'onde ; l'ombre d'un ennemi couvre aussi les pointes du bas. Le tout bouge avec le tissu, il n'y a plus de forme posée dessus. Le tissu de neutre bouge aussi.
- En mouvement réduit, la caméra tient une seule image ; le plan des bannières tient maintenant un cadrage qui montre les huit bannières (champ `held` du plan), au lieu de la moitié droite du panoramique. Le vent des bannières continue sous le mouvement réduit, plus calme, comme pour les autres tableaux vivants (vent et lumière, jamais un fait).

**Tableau des variantes des bannières à approuver** (lecture seule des relations de `state.campaign.clanRelations`, ordre de gauche à droite de la peinture) : Lion, Ours, Dragon, Scorpion, Corbeau, Loup, Phénix, Serpent × {allié, neutre, ennemi}. Réserve : l'entrée montre ainsi, avant Alistair, le bilan que le ralliement des clans révèle plus tard.

**Ce qui ne change pas** : zéro vidéo active, aucune image ou vidéo générée, l'ouverture de 55 s, les sauvegardes V6, la vérité du jeu au RunSystem, la règle des visages couverts.
