# Ponctuation des dialogues et monologues

| Field | Value |
| --- | --- |
| `TASK` | `DIALOGUE-PUNCTUATION-MONOLOGUES` (OD-2026-12-03-B) |
| `DOMAIN` | content, UI |
| `BASELINE` | `bb844521` on `dev` |
| `BRANCH` | `claude/dialogue-punctuation-monologues-2717a6` |
| `HEAD` | the commit that carries this report |
| `STATUS` | review : tâche 1 livrée, tâche 2 en attente de la fiche d'arbitrages |
| `MERGED_IN` | `dev` (tâche 1) |
| `SUPERSEDES` | `NONE` |
| `SUPERSEDED_BY` | `NONE` |
| `PRODUCTION_IMPACT` | ponctuation des textes de récit en français et en anglais ; liste des Sceaux à l'épilogue ; une règle de lecture de la traduction |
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

## Tâche 2 — monologues

`CURRENT FACT`

- Mesure sur 160 dialogues résolus par le jeu : 133 s'ouvrent avec au moins deux personnages à l'écran, 27 s'ouvrent déjà sur un seul.
- Aujourd'hui, la distribution complète est à l'écran dès la réplique 1 de ces 133 dialogues.

`UNDECIDED`

- 96 ouvertures jugées monologues (85 par famille, 11 à la limite), 37 gardées : [inventaire](../content/drafts/MONOLOGUE_OPENINGS_INVENTORY_2026-12-03.md).
- [Fiche d'arbitrages](https://claude.ai/artifact/WKMRBKk6AtdkRSNrStpVPB) (privée, 19 décisions, 22 captures avant et après), publiée le 2026-12-03 ; collection `decisions` vide à la publication.
- Deux questions de mise en scène : le sujet décrit par le monologue (Q1) et les 10 scènes dont le choix tombe à la réplique 1 (Q2).

`HYPOTHESIS`

- Prototype local, non commité et sans aucun dialogue activé : une phase « locuteur seul » ajoutée au plan de présentation, cadrée comme la phase complète pour que le locuteur ne bouge pas, puis les autres en fondu à la réplique 2. Essayé sur les 96 cas : réplique 1 avec le seul locuteur, répliques suivantes inchangées, compilation verte. Les tests et les validateurs complets restent à passer à l'application.

`FOLLOW-UP`

- Après la réponse : appliquer les ids choisis, ajouter le test, vérifier dans le navigateur en français et en anglais, en défaut et avec le mouvement réduit.

## Complément — textes du narrateur

`CURRENT FACT`

- 828 répliques relues. Aucune n'a de statut « narrateur » : chacune porte le nom et le portrait d'un personnage, même quand elle ne fait que décrire.

`UNDECIDED`

- 93 répliques jugées de narration et 11 à trancher : seconde partie de l'[inventaire](../content/drafts/MONOLOGUE_OPENINGS_INVENTORY_2026-12-03.md), cartes N1 à N5, Q3 et Q4 de la fiche.

`HYPOTHESIS`

- Prototype local, non commité, liste vide : pas de nom, de portrait ni de mise en avant sur une réplique de narration, texte centré ; une scène qui commence par la narration montre le décor seul, puis les personnages entrent en fondu à la première parole. Capturé sur cinq scènes, dont une en anglais avec le mouvement réduit.
- À l'application, la marque devra être portée par la réplique elle-même : deux variantes d'une même étape peuvent être l'une de la narration, l'autre une parole.
