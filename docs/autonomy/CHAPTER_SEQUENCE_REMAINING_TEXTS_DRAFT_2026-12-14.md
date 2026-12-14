# Séquences d'entrée du Dragon, du Scorpion et de l'acte final : textes proposés

**APPROUVÉ mot à mot par l'opérateur le 2026-12-14 (« Valider tel quel », les neuf points comme recommandés).** Ancien état : DRAFT à valider mot à mot. Lot 5 de la [proposition d'amendement](CHAPTER_SEQUENCES_AMENDMENT_PROPOSAL_2026-12-14.md), rédigé sur le modèle exact des [textes de l'Ours](CHAPTER_SEQUENCE_BEAR_TEXTS_DRAFT_2026-12-14.md) approuvés le 2026-12-14 et de leur code (`src/campaign/plateaux/bear/bearEntrySequence.ts`). Chaque ligne ci-dessous est du canon : elle n'entre dans le jeu qu'une fois validée par toi, mot à mot. Aucune ne contient de point-virgule (OD-2026-12-03-B). La séquence parle de « la compagnie » : le joueur reste le « vous » que l'on ne voit pas (OD-2026-11-14-B). Personne ne montre de visage (OD-2026-11-11-G). Seules les lignes françaises sont proposées ici : l'anglais suivra au catalogue une fois le français validé.

## Méthode commune aux trois séquences

Même découpe que l'Ours : cinq plans, au plus deux lignes par plan.

1. **Clôture** du plateau qui s'achève : le Sceau obtenu (`chronicleEndWords`, `SEAL_OF`), puis l'issue honneur ou force, reprise de l'épilogue du plateau (`*Finale.ts`, `epilogue.honour` / `epilogue.force`) ou de la dernière réplique du chef (`*_trial_aftermath`).
2. **Ce que cela a changé** : les relations que `closeCurrentPlateau` pose (`outcomeRelations` du plateau, `src/game/plateauProgression.ts` l. 114-116), puis une ligne de rappel.
3. **Le chemin.**
4. **Le seuil** : la réplique de Séraphine du dialogue d'arrivée, reprise en narration, comme pour l'Ours.
5. **Titre** : le `label` du plateau dans `PlateauRegistry.ts`.

**Deux différences avec l'Ours, à connaître avant de lire les lignes.**

- **Les relations ne suivent pas toujours l'issue.** Un choix fait pendant le plateau garde sa relation : l'issue ne l'écrase pas (`relationSetByChoice`, `plateauProgression.ts` l. 89-92). Chacun des trois plateaux a un tel choix, et il mène toujours à l'issue force : laisser les galeries au Corbeau (`bearMinesAbandoned`, Corbeau allié, cause `bear.mines`), le Cristal au Loup (`dragonWolfAlliance`, Loup allié, cause `dragon.crystal`), le codex au Phénix (`scorpionCodexProtected`, Phénix allié, cause `scorpion.codex`). Ces trois faits sont dans les `forceFacts` de leur plateau (`bearFinale.ts` l. 45, `dragonFinale.ts` l. 46, `scorpionFinale.ts` l. 48). Le plan 2 a donc **trois** variantes, pas deux, et il doit lire la relation enregistrée (`getClanRelation`), pas seulement l'issue.
- **Le rappel est le « Bois-Clair » du plateau qui se ferme.** Le code le nomme ainsi : `honourFact`, « The fact the honour path needs, the plateau's Bois-Clair » (`src/game/plateauFinale.ts` l. 46). Ce sont les mines, le Cristal, le codex. Le chef les juge sous ce nom (`outcome.tag` : « Les mines », « Le Cristal », « Le codex ») et l'acte final s'en souvient (verdicts du Tournoi, `finaleDialogues.ts` l. 116-137, ralliement l. 298-299). L'honneur exige ce fait, donc en honneur le rappel est toujours le même (galeries rendues, Cristal rapporté, codex rapporté).

---

## 1. Entrée du Dragon (`chapter_dragon_entry`), clôture de l'Ours

### Faits et sources

| Fait | Source | Variante |
| --- | --- | --- |
| Le Sceau de l'Ours est obtenu | `chronicleEndWords.ts` l. 17 et 48, panneau de fin de chapitre | toutes |
| Borin a scellé l'alliance de l'Ours, le Maître Espion du Corbeau est tombé | `bearMasterSpyDefeated`, `bearFinale.ts` `epilogue.honour` l. 91, Borin, `bear_master_spy_pre_combat` l. 289 (« le Sceau de l'Ours scellera notre alliance ») | **honneur** |
| Le Sceau a été pris par l'épreuve, selon la loi de la montagne | `bearTrialWon`, `bearFinale.ts` `epilogue.force` l. 92, Borin, `bear_borin_pre_combat` l. 305-306 (« gagnez-le selon la loi de la montagne ») | **force** |
| Ours allié et Corbeau ennemi (honneur), Ours et Corbeau ennemis (force) | `outcomeRelations` de l'Ours, `bearPlateau.ts` l. 34-37 | honneur / force |
| Corbeau allié malgré l'issue | `bearMinesAbandoned`, `setClanRelation` raven ally `bear.mines`, `bear_sacred_mines` l. 237-239 | force + pacte |
| Galeries rendues à l'Ours | `bearMinesRestored`, phrase du jugement, `bearFinale.ts` l. 26 | mines A |
| Filon sombre gardé pour le clan | `bearMinesSeized`, `bearFinale.ts` l. 34, choix l. 235 | mines B |
| Galeries laissées au Corbeau | `bearMinesAbandoned`, `bearFinale.ts` l. 35, choix l. 237 | mines C |
| La route monte | `dragon_arrival` l. 65 (« la montagne la plus haute que nous ayons jamais gravie ») | toutes |
| Le Clan du Dragon garde ici des savoirs anciens | Séraphine, `dragon_arrival` l. 66 | toutes |
| Titre | `label` du Dragon, `PlateauRegistry.ts` l. 157 | toutes |

**Ce que la séquence ne dit pas.** Le Cristal d'Écho volé par le Loup, l'équilibre des Pics, la requête et le mandat de Kaelen : c'est `dragon_audience` (l. 184-197) qui les dit en premier. Kaelen y relit aussi l'issue de l'Ours (l. 178-182), comme Borin relisait celle du Lion : le plan 1 la redit déjà, comme pour l'Ours. Les « Deux Sceaux » sont les premiers mots d'Elara dans `dragon_arrival` (l. 65) : la séquence ne compte pas les Sceaux et s'arrête avant cette réplique.

### Plan 1 — Clôture de l'Ours

- **Toutes variantes, ligne 1 :** « Le Sceau de l’Ours est obtenu. »
- **Honneur, ligne 2 :** « Borin a scellé l’alliance de l’Ours avec la compagnie, et le Maître Espion du Corbeau est tombé. »
- **Force, ligne 2 :** « Le Sceau a été pris par l’épreuve, selon la loi de la montagne. »

### Plan 2 — Ce que cela a changé

- **Honneur :** « Le Clan de l’Ours est son allié. Le Corbeau est son ennemi. »
- **Force :** « Le Clan de l’Ours est son ennemi. Le Corbeau l’est aussi. »
- **Force, Corbeau allié (`bearMinesAbandoned`) :** « Le Clan de l’Ours est son ennemi. Le Corbeau est son allié. »
- **Rappel des mines, en seconde ligne, ou aucune ligne si aucun des trois faits :**
  - Mines A : « Dans les mines sacrées, les galeries ont été rendues à l’Ours. »
  - Mines B : « Dans les mines sacrées, le filon sombre a été gardé par la compagnie. »
  - Mines C : « Dans les mines sacrées, les galeries ont été laissées au Corbeau. »

### Plan 3 — Le chemin

- « La route monte vers les Pics Célestes. »

### Plan 4 — Le seuil

- « Le Clan du Dragon garde ici des savoirs anciens. »

### Plan 5 — Titre

- « Les Pics Célestes », puis le rideau noir se lève sur `dragon_arrival`.

---

## 2. Entrée du Scorpion (`chapter_scorpion_entry`), clôture du Dragon

### Faits et sources

| Fait | Source | Variante |
| --- | --- | --- |
| Le Sceau du Dragon est obtenu | `chronicleEndWords.ts` l. 18 et 48 | toutes |
| Kaelen a scellé l'alliance du Dragon, le Chaman des Ombres est tombé | `dragonShadowShamanDefeated`, `dragonFinale.ts` `epilogue.honour` l. 92, Kaelen, `dragon_shaman_pre_combat` l. 305 | **honneur** |
| Le Sceau a été pris par l'épreuve, et les Pics l'ont vu | `dragonTrialWon`, `dragonFinale.ts` `epilogue.force` l. 93, Kaelen, `dragon_trial_aftermath` l. 142 (« Le Sceau est à vous. Les Pics l'ont vu. ») | **force** |
| Dragon allié et Loup ennemi (honneur), Dragon et Loup ennemis (force) | `outcomeRelations` du Dragon, `dragonPlateau.ts` l. 34-37 | honneur / force |
| Loup allié malgré l'issue | `dragonWolfAlliance`, wolf ally `dragon.crystal`, `dragon_wolf_lair` l. 215-217 | force + pacte |
| Cristal rapporté à Kaelen | `dragonCrystalRecovered`, `dragonFinale.ts` l. 51, choix l. 211 | Cristal A |
| Cristal gardé pour le clan | `dragonCrystalKept`, `dragonFinale.ts` l. 52, choix l. 213 | Cristal B |
| Cristal laissé au Loup | `dragonWolfAlliance`, `dragonFinale.ts` l. 53 (« vous avez laissé le Cristal aux mains du Loup ») | Cristal C |
| Le Clan du Scorpion garde ici des secrets anciens | Séraphine, `scorpion_arrival` l. 64 | toutes |
| Titre | `label` du Scorpion, `PlateauRegistry.ts` l. 165 | toutes |

**Ce que la séquence ne dit pas.** Le codex prophétique du Phénix, les Ombres Silencieuses, les archives sur la chute du clan et la requête du Grand Inquisiteur : `scorpion_audience` (l. 194-205) les dit en premier. Le Grand Inquisiteur n'a pas de nom validé (P5, `PlateauRegistry.ts` l. 168-169) : la séquence n'en donne aucun. Les « Trois Sceaux » ouvrent `scorpion_arrival` (l. 63) : la séquence ne les compte pas.

### Plan 1 — Clôture du Dragon

- **Toutes variantes, ligne 1 :** « Le Sceau du Dragon est obtenu. »
- **Honneur, ligne 2 :** « Kaelen a scellé l’alliance du Dragon avec la compagnie, et le Chaman des Ombres est tombé. »
- **Force, ligne 2 :** « Le Sceau a été pris par l’épreuve, et les Pics l’ont vu. »

### Plan 2 — Ce que cela a changé

- **Honneur :** « Le Clan du Dragon est son allié. Le Loup est son ennemi. »
- **Force :** « Le Clan du Dragon est son ennemi. Le Loup l’est aussi. »
- **Force, Loup allié (`dragonWolfAlliance`) :** « Le Clan du Dragon est son ennemi. Le Loup est son allié. »
- **Rappel du Cristal, en seconde ligne, ou aucune ligne si aucun des trois faits :**
  - Cristal A : « Sur les Pics, le Cristal d’Écho a été rapporté à Kaelen. »
  - Cristal B : « Sur les Pics, le Cristal d’Écho a été gardé par la compagnie. »
  - Cristal C : « Sur les Pics, le Cristal d’Écho a été laissé au Loup. »

### Plan 3 — Le chemin

- « La route mène aux Déserts Arides. »

### Plan 4 — Le seuil

- « Le Clan du Scorpion garde ici des secrets anciens. »

### Plan 5 — Titre

- « Les Déserts Arides », puis le rideau noir se lève sur `scorpion_arrival`.

---

## 3. Entrée de l'acte final (`chapter_finale_entry`), clôture du Scorpion

### Ce que cette entrée peut dire, et ce qu'elle ne peut pas dire

`CURRENT FACT` L'acte final n'a pas d'issue honneur ou force à lui : `resolveOutcome: () => null` et `outcomeRelations` vides (`finalePlateau.ts` l. 28-29). Il se ferme par `completeFinalAct` (`plateauProgression.ts` l. 126-130), et sa fin vient de la règle R4 : les quatre issues des Sceaux et la réputation, lues seulement après la brèche (`resolveCampaignEnding`, `finaleEpilogues.ts` l. 150-154). Il n'a ni clan hôte, ni rival, ni chef (`PlateauRegistry.ts` l. 176-177).

`CURRENT FACT` Il ne s'ouvre pas comme les plateaux. `continueIntoNextPlateau` (`GameApp.ts` l. 1362-1363) sort avant `resolveRunNode` et passe par `enterCampaignPresentation`, puis `showTournamentBoard` (l. 1046-1053) qui joue `finale_arrival` une seule fois, avant le tableau du Tournoi. La séquence se jouerait donc dans cette branche, avant `enterCampaignPresentation`.

**Elle peut dire :** le Sceau du Scorpion et son issue, les relations du Scorpion et du Phénix (avec la variante du serment), le sort du codex, la route vers le Tournoi des Grands (nommé par les trois épilogues : `bearFinale.ts` l. 95, `dragonFinale.ts` l. 96, `scorpionFinale.ts` l. 98), et un seuil qui reprend le mot de l'épilogue du Scorpion.

**Elle ne peut pas dire :**
- une issue de l'acte final, ni la fin à venir (R4 la décide après la brèche).
- « Quatre Sceaux », l'Arène des Destins, les bannières des clans : première réplique d'Alistair dans `finale_arrival` (l. 101).
- les champions du Corbeau, du Loup et du Phénix, ni le Serpent en finale : Kestrel, l. 103.
- le pressentiment sombre de Séraphine (l. 104), Maelor, la trahison, la brèche, les démons.
- la capitale, qui reste sans nom (`finaleDialogues.ts` l. 5-6).
- le bilan des quatre chefs : c'est le ralliement des clans (l. 291-324), bien plus tard, qui le révèle.

### Faits et sources

| Fait | Source | Variante |
| --- | --- | --- |
| Le Sceau du Scorpion est obtenu | `chronicleEndWords.ts` l. 19 et 48 | toutes |
| Le Grand Inquisiteur a scellé l'alliance du Scorpion, le Prophète des Ombres est tombé | `scorpionShadowProphetDefeated`, `scorpionFinale.ts` `epilogue.honour` l. 94 | **honneur** |
| Le Sceau a été pris par l'épreuve, et les érudits du Scorpion l'ont consigné | `scorpionTrialWon`, `scorpionFinale.ts` `epilogue.force` l. 95, `scorpion_trial_aftermath` l. 150 (« Mes érudits l'ont consigné. ») | **force** |
| Scorpion allié et Phénix ennemi (honneur), Scorpion et Phénix ennemis (force) | `outcomeRelations` du Scorpion, `scorpionPlateau.ts` l. 34-37 | honneur / force |
| Phénix allié malgré l'issue | `scorpionCodexProtected`, phoenix ally `scorpion.codex`, `scorpion_phoenix_temple` l. 228-230 | force + serment |
| Codex rapporté au Grand Inquisiteur | `scorpionCodexDelivered`, `scorpionFinale.ts` l. 53, choix l. 224 | codex A |
| Codex gardé pour le clan | `scorpionCodexKept`, `scorpionFinale.ts` l. 54, choix l. 226 | codex B |
| Codex laissé au Phénix | `scorpionCodexProtected`, `scorpionFinale.ts` l. 55, choix l. 228 | codex C |
| La route du Tournoi des Grands est ouverte | `scorpionFinale.ts` `epilogue.chronicle` l. 98 | toutes |
| Chaque clan croisé se souviendra de la manière dont la route a été gagnée | même ligne, l. 98 | toutes |
| Titre | `label` de l'acte final, `PlateauRegistry.ts` l. 174, bouton « Continuer : L’acte final », `chronicleEndWords.ts` l. 49 | toutes |

### Plan 1 — Clôture du Scorpion

- **Toutes variantes, ligne 1 :** « Le Sceau du Scorpion est obtenu. »
- **Honneur, ligne 2 :** « Le Grand Inquisiteur a scellé l’alliance du Scorpion avec la compagnie, et le Prophète des Ombres est tombé. »
- **Force, ligne 2 :** « Le Sceau a été pris par l’épreuve, et les érudits du Scorpion l’ont consigné. »

### Plan 2 — Ce que cela a changé

- **Honneur :** « Le Clan du Scorpion est son allié. Le Phénix est son ennemi. »
- **Force :** « Le Clan du Scorpion est son ennemi. Le Phénix l’est aussi. »
- **Force, Phénix allié (`scorpionCodexProtected`) :** « Le Clan du Scorpion est son ennemi. Le Phénix est son allié. »
- **Rappel du codex, en seconde ligne, ou aucune ligne si aucun des trois faits :**
  - Codex A : « Au temple du Phénix, le codex a été rapporté au Grand Inquisiteur. »
  - Codex B : « Au temple du Phénix, le codex a été gardé par la compagnie. »
  - Codex C : « Au temple du Phénix, le codex a été laissé à sa flamme. »

### Plan 3 — Le chemin

- « La route du Tournoi des Grands est ouverte. »

### Plan 4 — Le seuil

- « Chaque clan croisé se souviendra de la manière dont elle a été gagnée. »

### Plan 5 — Titre

- « L’acte final », puis le rideau noir se lève sur `finale_arrival`.

---

## Points à trancher

1. **Trois variantes de relations au lieu de deux.** Pour l'Ours, le plan 2 suivait l'issue du Lion. Ici, le pacte (Corbeau, Loup, Phénix) garde le clan rival allié sous l'issue force. Une ligne « Le Corbeau l’est aussi » serait alors fausse. Recommandation : lire la relation enregistrée et garder la troisième variante. C'est le seul cas où la séquence montre qu'un pacte a tenu.
2. **Le rappel, et sa répétition en honneur.** Le rappel est le fait d'honneur du plateau (mines, Cristal, codex). En honneur, il est toujours A, et il double un peu le plan 1. Recommandation : le garder dans toutes les variantes, comme Bois-Clair. Variante : ne le montrer qu'en force, où il dit pourquoi le Sceau a été arraché. Autre rappel possible pour le Dragon et le Scorpion : les témoins (`bearMinersProtected` / `Silenced`, `dragonPilgrimsProtected` / `Silenced`), que Séraphine relit dans le plateau suivant (`dragon_freed_pilgrims` l. 238-242, `scorpion_temple_witnesses` l. 250-254). Je ne le recommande pas : les montrer avant en ôterait l'effet.
3. **« avec la compagnie » en honneur.** L'épilogue dit « l’alliance de l’Ours » sans préciser avec qui. J'ajoute « avec la compagnie » pour que le « son allié » du plan 2 ait un sujet clair. Variante plus courte, celle de l'épilogue : « Borin a scellé l’alliance de l’Ours, et le Maître Espion du Corbeau est tombé. » (même chose pour Kaelen et le Grand Inquisiteur).
4. **Force de l'Ours : « selon la loi de la montagne ».** C'est le mot de Borin avant l'épreuve, et il fait écho à la loi du Lion déjà validée. Variante : « Le Sceau a été pris par l’épreuve, et la montagne l’a vu. » (`bear_trial_aftermath` l. 159), sur le modèle du Dragon.
5. **Codex C : « laissé à sa flamme ».** Ce sont les mots du chef des gardiens (`scorpion_phoenix_temple` l. 217). Variante plate : « laissé au Phénix » (choix l. 228, jugement l. 55).
6. **Chemin du Scorpion.** Aucun texte ne dit si la route monte ou descend vers le désert. D'où « mène », la variante sans image que tu avais pour l'Ours.
7. **Seuil de l'acte final.** Il n'y a ni chef ni clan hôte. Je reprends la fin de l'épilogue du Scorpion, qui annonce R4 sans rien en dévoiler. Variante : pas de ligne, seulement le fond du Tournoi (`FINALE_TOURNAMENT_BOARD_IMAGE`) en plan muet. Avant qu'Alistair nomme l'arène, il faudrait alors vérifier que l'image ne montre ni champion ni bannière lisible. Recommandation : la ligne.
8. **Titre de l'acte final.** « L’acte final » reprend le label et le bouton du panneau de fin. Variante : « Le Tournoi des Grands », plus parlant, mais c'est le premier mot d'en-tête de `finale_arrival` (tag de la l. 101). Recommandation : « L’acte final ».
9. **Longueur.** Comme l'Ours : de 6 à 8 lignes courtes et un titre, environ 25 s par séquence.

## Réponse attendue

Pour chaque ligne : « Valider telle quelle », ou le mot à changer. Les points 1 à 9 se règlent d'un mot. Une fois les textes validés, les trois séquences suivent le lecteur de l'Ours, dans le labo QA puis dans le jeu, après l'approbation du set 1.25.0.
