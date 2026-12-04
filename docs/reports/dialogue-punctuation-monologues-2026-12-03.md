# Ponctuation des dialogues et monologues

| Field | Value |
| --- | --- |
| `TASK` | `DIALOGUE-PUNCTUATION-MONOLOGUES` (OD-2026-12-03-B) |
| `DOMAIN` | content, UI |
| `BASELINE` | `bb844521` on `dev` |
| `BRANCH` | `claude/dialogue-punctuation-monologues-2717a6` |
| `HEAD` | the commit that carries this report |
| `STATUS` | review : tâches 1 et 2 livrées ; acceptation en jeu à l'opérateur |
| `MERGED_IN` | `dev` |
| `SUPERSEDES` | `NONE` |
| `SUPERSEDED_BY` | `NONE` |
| `PRODUCTION_IMPACT` | ponctuation des textes de récit en français et en anglais ; liste des Sceaux à l'épilogue ; une règle de lecture de la traduction ; affichage des répliques de narration et ouvertures en solo |
| `CANONICAL_DOCS_UPDATED` | `docs/autonomy/OPERATOR_DECISIONS.md` |
| `EVIDENCE` | tests et validateurs ci-dessous ; captures navigateur locales, non versionnées |

## Tâche 1 — points-virgules

`CURRENT FACT`

- 74 textes de récit en français portaient un « ; » (un chacun), plus la liste des Sceaux de l'épilogue assemblée avec « ; ». Tous ont une virgule ou un point. Seuls la ponctuation et la majuscule après un point changent (vérifié fichier par fichier).
- Anglais : les 74 clés et leurs textes sont à jour. Quand la virgule française aurait fait une faute en anglais (deux propositions indépendantes), l'anglais prend un point.
- Liste des Sceaux : une phrase par Sceau (« … nous a confié. Le Sceau de l’Ours… »), car chaque élément porte déjà une virgule. `src/i18n/i18n.ts` lit désormais en anglais « Le Sceau… » à partir de l'entrée « le Sceau… ».
- Les phrases-causes des cartes de conséquences de l'Ours, du Dragon et du Scorpion suivent la nouvelle majuscule. Aucun fait, choix, effet ni sauvegarde ne change.
- Fichiers de présentation générés : aucun texte de récit dedans ; `npm run cinematics:generate-dialogue-lock -- --check` les trouve à jour.
- Test ajouté : `src/game/narrativePunctuation.test.ts` échoue si un « ; » revient dans un fichier de récit ou dans l'anglais d'un texte de récit.

### Répliques approuvées mot à mot touchées (ponctuation seule)

- Confession de Maelor à la trahison, « …pour se relever. Je n’avais qu’à faire des Sceaux… » (OD-2026-11-13-F).
- Grand Inquisiteur avant l'épreuve, deux variantes, « …sauver ce monde. Voyons ce que vaut la vôtre. » (retouches des moments à enjeu, OD-2026-11-13-F).
- Liste des Sceaux aux épilogues (OD-2026-11-13-F, N3).
- Dialogues de refuge du Lion, « Rassemblons-nous. Ce répit ne durera pas. » et « Bois-Clair brûle encore. Demain, il faudra marcher vite. » (passe narrative du 2026-11-04).
- Rencontres de héros, « …les Pics, elles le seront moins à plusieurs. » et « Mes runes protègent et lient. Je n’ai besoin que d’une route… » (rencontres des six héros).
- Acte final, « Certaines viennent à nous, d’autres nous attendent. » ; Scorpion, « …y couvent encore. Des braises rouges… » (mises en scène du 2026-11-12).

### « ; » restants, dans l'interface (non modifiés)

- Compétences de Marian : Charge, Interposition, Rempart du Serment (`src/game/skills.ts`).
- Aide de la carte au clavier (`src/ui/PoiMapView.ts`).
- Aide de la forge et de l'échoppe, et « ; l’exemplaire équipé sur … le reste » (gestion de la compagnie).
- « Retour à l’écran titre ; la partie est sauvegardée avant de partir. »
- Tableau des rencontres, « …dans l’ordre ; son résultat reste inscrit. » (`src/ui/TournamentBoardView.ts`).
- Ligne « Clavier en combat » des réglages (`src/ui/UiSoundSettings.ts`).
- Aide du combat (`legacy-combat.html` : compétences par palier, regain des boss et élites).
- Anglais seul : « Heals allies instead of harming them; deals damage to enemies. »

Les champs `summary` des cartes de conséquences et les notes d'art ne sont pas affichés au joueur : ils ne changent pas.

### Vérifications

- `npm test` : 3642 tests passent, 5 sautés, 5 échecs dans `tools/cinematics/` (ffprobe et fichiers `tmp/` absents de ce worktree ; ces tests ne lisent aucun texte du jeu) et un fichier du même dossier qui ne se charge pas. `node --test tools/qa/qa-job.test.mjs` : 26 sur 26, lancé à part.
- `npx tsc --noEmit`, `npm run build`, `npm run contracts:validate`, `npm run cinematics:validate-narrative-staging`, `npm run narrative:validate`, `git diff --check`, garde des contrats : verts.
- Navigateur (port 5185) : ouverture de la chronique en français, en anglais, et en anglais avec le mouvement réduit du jeu ; épilogue de l'Équilibre (liste des Sceaux) en français, et en anglais avec le mouvement réduit.

## Tâche 2 — monologues et narration

`CURRENT FACT`

- Avant : 133 des 160 dialogues s'ouvraient avec au moins deux personnages, et chaque réplique portait le nom et le portrait d'un personnage, même quand elle ne faisait que décrire.
- [Inventaire](../content/drafts/MONOLOGUE_OPENINGS_INVENTORY_2026-12-03.md) (96 ouvertures, 828 répliques relues) et [fiche d'arbitrages](https://claude.ai/artifact/WKMRBKk6AtdkRSNrStpVPB), remplie le 2026-12-03 : choix dans la [décision](../autonomy/DIALOGUE_PUNCTUATION_MONOLOGUES_OPERATOR_DECISION_2026-12-03.md).

Appliqué :

- **Narration** (`src/cinematics/NarrationLines.ts`, 62 étapes, toutes leurs variantes) : ni nom, ni étiquette, ni portrait, aucun personnage mis en avant ; texte centré en italique. Une scène qui commence ainsi montre son décor seul (les figurants muets restent), puis les personnages entrent en fondu à la première parole. Au milieu d'une scène, les personnages restent. Un choix posé sur une phrase de narration se fait sur le décor.
- **Locuteur seul** (`src/cinematics/SoloOpenings.ts`, 25 dialogues) : le locuteur seul à la réplique 1, cadré comme dans la conversation, puis les autres en fondu à la réplique 2.
- Le texte, le locuteur écrit, les choix, les effets, la sauvegarde et les fichiers générés ne changent pas.
- Deux mises en scène plus anciennes changent à l'ouverture : le troll et l'apparition (« Oui, corrige-les ») entrent à la réplique 2, à la même place ; la description du nid du dragon (OD-2026-11-04-C) est dite par le narrateur et Kestrel entre ensuite.
- Tests : `src/cinematics/NarratorAndSoloOpenings.test.ts` ; cinq tests de mise en scène ajustés aux nouveaux choix.

`CURRENT FACT` (complément, même jour)

- Réponse « Oui, narrateur » pour les 11 ouvertures de l'acte final (arène : chaos et après-combat, civils piégés, trahison, ralliement, après la brèche, trois verdicts, épilogues de la Peur et de l'Équilibre) : leur première phrase passe au narrateur. Les autres répliques de la liste N2 restent aux personnages, y compris la deuxième phrase de l'après-combat de l'arène et d'après la brèche.
- Vérifié après cet ajout : `npm test` (3659 passent, mêmes échecs anciens), `npx tsc --noEmit`, `npm run build`, `npm run contracts:validate`, `npm run cinematics:validate-narrative-staging`, `git diff --check`, et dans le navigateur la trahison, le chaos, le verdict du Loup en anglais, les civils piégés avec le mouvement réduit, la brèche et l'épilogue de la Peur en anglais avec le mouvement réduit.

### Vérifications de la tâche 2

- `npm test` : 3659 tests passent, 5 sautés ; les seuls échecs sont les mêmes qu'avant dans `tools/cinematics/` (5 tests et un fichier qui ne se charge pas). `node --test tools/qa/qa-job.test.mjs` : 26 sur 26.
- `npx tsc --noEmit`, `npm run build`, `npm run contracts:validate`, `npm run cinematics:validate-narrative-staging`, `git diff --check`, garde des contrats : verts.
- Navigateur (port 5185, 1280×720) : troll (narration, puis choix sur le décor), patrouille Serpent et marques des Ombres (locuteur seul), piste des réfugiés (décor et figurants), énigme des sables (narration au milieu), émissaire du Loup en anglais, veillée de Bois-Clair avec le mouvement réduit du jeu, refuge en anglais avec le mouvement réduit, épilogue du Lion.
- Non vérifié : les autres scènes de la liste n'ont pas été regardées une à une dans le navigateur (elles sont couvertes par les tests).
