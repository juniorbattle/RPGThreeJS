# Révélations des Boss en tableaux animés — proposition à l'opérateur (2026-12-15)

Statut : `APPROVED` par l'opérateur le 2026-12-15 : les treize révélations, la forme silencieuse, pas d'élites pour l'instant, l'amendement 1.27.0 et le pilote Borin (« Approuver et appliquer »).

## OD-2026-12-15-C — La mise en scène des Boss que le clan affronte

**Demande de l'opérateur** : « enchaîner les cutscenes runtime et finaliser cette partie avec la mise en scène des ennemis Boss que le clan affrontera (et éventuellement les élites, mais c'est optionnel) ».

**Ce que je propose** : une courte révélation silencieuse, codée, avant chaque combat de Boss qui a son dialogue d'avant-combat : le Boss paraît sur la peinture approuvée du dialogue, son escorte derrière lui, la caméra s'avance sur lui, puis le dialogue ou le combat suit. Même manière que les moments à enjeu (OD-2026-12-15-A) : pas un mot à l'écran, lumière, figures, caméra, rideau noir qui s'ouvre et se referme, fondu progressif des figures (OD-2026-12-15-B).

**Pourquoi un amendement** : le contrat des moments à enjeu dit « No adversary figure is drawn » et sa liste est exhaustive. Une révélation de Boss dessine le Boss et son escorte, avec leurs sprites approuvés. Il faut donc un nouveau jeu de contrats, **1.27.0** (`PRODUCTION-CONTRACTS-BOSS-REVEALS-1`), approuvé par l'opérateur, avant toute construction.

## Les treize révélations (tableau des faits à approuver)

Chacune joue **une seule fois**, à la première ouverture en direct du combat, sur la **peinture approuvée du dialogue d'avant-combat**. Elle ne montre que les faits de la colonne « Faits montrés » : jamais ce que le dialogue dit en premier, jamais une issue, un choix, un verdict. Boss et escorte sont ceux que la table de combat nomme déjà (`bossVisualId`, `escortVisualIds`), avec leurs sprites existants, visages couverts, quatre figures visibles au plus.

**Avant le dialogue** (le Boss y parle : il paraît, puis il parle) :

| Identifiant | Combat | Peinture | Boss et escorte | Faits montrés | Laissé au dialogue |
| --- | --- | --- | --- | --- | --- |
| `bear_mines_defense_reveal` | `bear_mines_defense` | `bear_pre_mines_defense` | `raven_miner_chief`, `raven_miner`, `raven_scout` | Les galeries aux lampes et aux treuils, le chef du Corbeau qui sort de l'ombre entre les treuils, son mineur et son éclaireur derrière lui | Sa réplique « descendez les chercher » |
| `bear_mines_seizure_reveal` | `bear_mines_seizure` | `bear_pre_mines_seizure` | idem | La galerie du filon aux rails et aux chariots, le chef qui s'avance sur les rails, son escorte derrière | Sa réplique sur le filon |
| `dragon_lair_assault_reveal` | `dragon_lair_assault` | `dragon_pre_lair_assault` | `wolf_chief`, `wolf_raider`, `wolf_hunter` | Le repaire du Loup, le Cristal d'Écho qui luit au fond, le chef qui descend vers l'allée entre les bannières, son escorte derrière | Sa réplique sur le Dragon |
| `dragon_lair_seizure_reveal` | `dragon_lair_seizure` | `dragon_pre_lair_seizure` | idem | Le repaire, le Cristal à l'arrière-plan, le chef qui se campe devant les marches | Sa réplique sur l'équilibre |
| `scorpion_temple_assault_reveal` | `scorpion_temple_assault` | `scorpion_pre_temple_assault` | `phoenix_guardian_chief`, `phoenix_guardian` ×2 | La nef du temple et ses braseros, le chef des gardiens qui se place entre les flammes, deux gardiens à ses côtés | Sa réplique sur le codex |
| `scorpion_temple_seizure_reveal` | `scorpion_temple_seizure` | `scorpion_pre_temple_seizure` | idem | La nef, le pupitre du codex derrière lui, le chef qui lui fait face | Sa réplique sur « vous seuls » |
| `finale_serpent_final_reveal` | `finale_serpent_final` | `finale_pre_serpent_final` | `serpent_champion`, `serpent_raider` | L'arène vide sous les bannières, le champion du Serpent qui entre par la grande herse, un rôdeur derrière lui | Sa réplique « venez chercher votre victoire » |

**Après le dialogue, avant le combat** (le dialogue présente l'allié et la mission ; la révélation montre l'adversaire) :

| Identifiant | Combat | Peinture | Boss et escorte | Faits montrés | Laissé au dialogue |
| --- | --- | --- | --- | --- | --- |
| `bear_master_spy_reveal` | `bear_master_spy` | `bear_master_spy_pre_combat` | `raven_master_spy`, `raven_scout` ×2 | La cour de la mine au soir, les treuils, le Maître Espion qui se retourne au bout de la cour, deux éclaireurs qui le couvrent | Le récit de Borin sur le Maître Espion |
| `bear_borin_reveal` | `bear_borin` | `bear_borin_pre_combat` | `borin`, `bear_warrior` ×2 | La terrasse du palais de l'Ours, ses portes, Borin qui descend les marches, deux guerriers de l'Ours derrière lui | Le oui ou le non de la compagnie, la réplique de Marian |
| `dragon_shaman_reveal` | `dragon_shadow_shaman` | `dragon_shaman_pre_combat` | `shadow_shaman`, `wolf_raider`, `wolf` | La crête au-dessus des nuages, les signes noirs sur la roche, le Chaman des Ombres sur le sentier, son raider et un loup | Le récit de Kaelen sur le chaman |
| `dragon_kaelen_reveal` | `dragon_kaelen` | `dragon_kaelen_pre_combat` | `kaelen`, `dragon_guardian` ×2 | L'esplanade du palais du Dragon, ses cloches et ses dragons de pierre, Kaelen qui s'avance depuis les marches, deux gardiens du Dragon derrière lui | La réplique d'Elara |
| `scorpion_prophet_reveal` | `scorpion_shadow_prophet` | `scorpion_prophet_pre_combat` | `shadow_prophet`, `phoenix_guardian`, `venom_serpent` | La crête de dune au soleil bas, les feuillets épars et les pas dans le sable, le Prophète des Ombres debout sur la crête, un gardien et un serpent à ses côtés | Le récit du Grand Inquisiteur sur le prophète |
| `scorpion_inquisitor_reveal` | `scorpion_inquisitor` | `scorpion_inquisitor_pre_combat` | `grand_inquisitor`, `scorpion_scholar` ×2 | La cour du Scorpion, sa vasque et sa bannière, le Grand Inquisiteur qui s'avance vers le centre, deux érudits derrière lui | La réplique de Kestrel |

**Hors de la liste, et pourquoi** :

- **Les combats du Lion (démo)** : le contenu de la démo est gelé.
- `finale_arena_assault` : pas de dialogue d'avant-combat, donc ni peinture ni point d'accroche approuvés.
- `finale_breach` (Maelor, puis l'entité) : Maelor est déjà montré par `finale_breach_confrontation_moment`, son sprite de combat manque, et l'entité n'est dessinée que par la peinture (règle des moments à enjeu inchangée).
- **Les élites** (optionnelles) : aucun n'a de dialogue d'avant-combat ni de peinture à lui. Une révélation d'élite demande donc une peinture de lieu choisie par encombrement du combat et un nouveau point d'accroche ; je propose de ne pas les faire maintenant et de les ouvrir à part si tu les veux, une fois les treize jugées.

## Forme proposée

- **Deux plans, 16 à 20 s au plus, aucun mot.** Un plan de lieu sans figure (la peinture vivante, lumière qui monte, caméra qui bouge, 4 à 6 s), puis l'adversaire : le Boss paraît par le fond ou l'ombre, son escorte derrière lui, la caméra s'avance sur lui et s'arrête, le Boss tenu 3 s. Une figure ou un mouvement de caméra visible à 0,5 s, rien de neuf jamais plus de 4 s.
- **Fondu progressif des figures** (`figureFadeIn`, 1,4 s), le même partout.
- **Taille à l'échelle de la peinture** (OD-2026-12-15-B) : un Boss se lit contre une porte, un escalier, un brasero de sa peinture, environ 1,2 à 1,3 fois une personne debout (il est imposant sans être un géant), son escorte à 1 fois. La mesure de chaque repère est inscrite dans le test, comme pour les portes de l'arène.
- **Déclenchement** : avant le dialogue, par le crochet déjà en place pour les moments à enjeu (`playDialogue` à l'ouverture en direct, `startCombat(…, live)`) ; après le dialogue, par un second crochet au même endroit de `startCombat`. Une fois par partie dans la session : un rechargement, une reprise ou un nouveau passage vont droit au dialogue ou au combat. Aucun champ de sauvegarde, rien de transitoire sérialisé.
- **Mouvement réduit** (réglage du jeu seul) : caméra tenue, figures qui apparaissent là où elles se tiennent, lumière et fumée qui continuent.
- **Son** : l'humeur et la partie du dialogue, par les tables existantes, sans nouvelle clé, piste ni cue ; les voix restent DEFERRED. La musique de Boss ne change pas : elle part avec le combat.
- **Repli et accès** : peinture manquante ou script en échec, le dialogue ou le combat s'ouvre sans délai. Clic, Entrée, la commande de saut visible, Échap et la manette passent à la suite. La salle QA (`/?qa=1`, dev seulement) les joue une par une.
- **Pilote** : `bear_borin_reveal` d'abord (l'épreuve de l'Ours : un Boss nommé, deux guerriers, une architecture mesurable), jugé en mouvement par l'opérateur ; les douze autres seulement sur son accord de manière.

## Amendement appliqué (set 1.27.0, `PRODUCTION-CONTRACTS-BOSS-REVEALS-1`)

Le texte qui fait foi est celui de [PRESENTATION_AND_MEDIA](../contracts/PRESENTATION_AND_MEDIA.md), section « Boss reveals — OD-2026-12-15-C » (avec la preuve exigée dans [AUTHORING_AND_QA](../contracts/AUTHORING_AND_QA.md), la fiche du manifeste et le README), et non une copie ici. Il rétrécit une quatrième fois les deux règles de la retraite et, pour ces treize révélations seulement, la règle « No adversary figure is drawn » de l'ensemble 1.26.0.

Ce que la relecture indépendante (contracts-guardian) a fait préciser, un point bloquant corrigé : le renvoi de la retraite (« la section Boss reveals ci-dessous… treize révélations ») ; « treize combats de Boss nommés » et non « chaque combat de Boss » ; le moment du déclenchement (avant : à l'ouverture du dialogue ; après : à sa fin) ; un sprite qui montre un visage est signalé et sa révélation ne joue pas ; la taille du Boss (rapport fixé par cette décision) contre un repère mesuré « là où la peinture en a un » ; la puce « Medium » (aucun WebGL, aucun média enregistré ou généré), « n'ouvre aucun nouveau temps », « n'ajoute aucun décor », la cible du saut, le rideau noir à vérifier avant et après, l'ordre du README.

## Réponses de l'opérateur (2026-12-15)

1. Les treize révélations. 2. Les élites : pas maintenant. 3. La forme : silencieuse. 4. L'amendement 1.27.0 et le pilote Borin : approuvés et appliqués.

## Pilote « Borin paraît » (2026-12-15)

Construit après l'amendement, pour que l'opérateur le juge en mouvement avant les douze autres.

- **Déclencheur** : après le dialogue d'avant-combat `bear_borin_pre_combat`, juste avant le combat `bear_borin`, une fois par partie et par course, seulement quand le combat s'ouvre en direct (`GameApp.playBossReveal`, appelé par `startCombat`), y compris quand c'est un dialogue joué en direct qui a choisi le combat (le jugement de Borin, une fourche) : `flushPendingCombat` transmet alors cette vivacité aux seules révélations (option `bossReveal`), sans réveiller les moments du Lion. Une reprise de partie ne le joue pas, un combat repris après une défaite ne le rejoue pas. Il ne lit qu'un identifiant et n'écrit rien. Les sept révélations « avant » (le Boss parle dans le dialogue) se brancheront au même endroit que les moments à enjeu, à l'ouverture du dialogue : le crochet est déjà là, leurs scripts ne sont pas construits.
- **Contenu** (17 s, aucun mot) : les portes closes de la salle de l'Ours entre leurs deux braseros, le feu qui respire sur la pierre, la caméra qui recule un peu (5 s) ; puis Borin sort de l'ombre du seuil en haut des marches, apparaît progressivement (fondu partagé de 1,4 s), un guerrier de chaque côté, descend sur la terrasse, les guerriers le suivent ; la caméra le suit et se pose près des trois, Borin au centre, et tient cette vue les dernières secondes. Rien de la compagnie.
- **Tailles** (OD-2026-12-15-B, rapport du Boss fixé par cette décision) : lues sur la peinture, pas à l'œil. La porte double mesure environ 300 px pour environ 3,2 m à son pied (y 490), les cinq marches environ 100 px pour environ 0,9 m : un héros se lit à 0,94 à 1,12 fois une personne de 1,75 m. Borin est dimensionné à 1,25 fois un héros, les guerriers à 1 fois, par `statureFor`, quelle que soit la hauteur de leur sprite (la lance du guerrier compte dans la hauteur de son sprite : son corps est à 0,94 d'un héros).
- **Visages** : le casque à tête d'ours de Borin et le capuchon des guerriers couvrent chaque visage (vérifié sur les trois planches et à l'écran).
- **Mouvement réduit** : caméra tenue (vue tenue au plan 1, vue finale au plan 2), figures qui apparaissent où elles s'arrêtent, feu et lumière qui continuent de bouger.
- **Fichiers** : `src/campaign/plateaux/bossReveals.ts` (la table des treize et ses deux recherches), `src/ui/living/bossReveals.ts` (le script du pilote, `statureFor`), bouton « Ours · Borin paraît » dans la salle QA (`/?qa=1`, dev seulement), les trois fichiers de test `bossReveals.test.ts` (table, script, crochet).
- **Vérifié dans le navigateur** : la salle QA (normal et mouvement réduit, rideau noir avant et après) et le vrai chemin, de la fin du Lion par la force jusqu'au combat de Borin par de vrais clics (`tools/full-chronicle-browser-qa.mjs`, plan `fearLastStand`, arrêt après `bear_borin`) : le tableau paraît au nœud du jugement, après le dialogue d'avant-combat et avant le combat, sans erreur de console ni de page. Une première passe, avant que `flushPendingCombat` ne transmette la vivacité, ne l'avait pas montré : le défaut est corrigé et testé.
- **Limites honnêtes** : le rythme, l'ambiance et le jugement artistique sont à l'opérateur, en mouvement ; seuls des plans fixes ont été jugés ici. Les petites flammes des torches murales gardent leur flamme peinte, sans calque animé. Le fondu d'entrée du Boss et de son escorte est celui de tous les figurants ; l'entrée de Borin hors du seuil est un fondu, pas un lever de rideau de porte.

## Les douze autres (2026-12-15, « Construis les douze »)

L'opérateur a jugé le pilote et demandé les douze autres. Ils suivent la manière du pilote : deux plans (un plan de lieu de 5 s sur un objet de la peinture qui annonce la place, puis un plan de 12 s où le Boss et son escorte entrent, avancent et se posent, la caméra les suivant), aucun mot, aucun figurant, aucune figure de la compagnie, aucune carte de nom, 17 s au plus.

| Révélation | Peinture (dialogue) | Ce qu'elle montre (faits de la table, rien de plus) |
| --- | --- | --- |
| `bear_mines_defense_reveal` | `bear_mines_defense_pre_combat` | Le chef du Corbeau (`raven_miner_chief`) descend la galerie, un mineur et un éclaireur avec lui, sur les rails. |
| `bear_mines_seizure_reveal` | `bear_mines_seizure_pre_combat` | Le même chef au filon, de l'autre côté de la voie, même escorte. |
| `bear_master_spy_reveal` | `bear_master_spy_pre_combat` | Le Maître Espion (`raven_master_spy`) arrive sur la terrasse enneigée, deux éclaireurs derrière lui. |
| `bear_borin_reveal` | `bear_borin_pre_combat` | Le pilote, inchangé. |
| `dragon_lair_assault_reveal` | `dragon_pre_lair_assault` | Le chef du Loup (`wolf_chief`) descend les marches du Cristal d'Écho, un pillard et un chasseur avec lui. |
| `dragon_lair_seizure_reveal` | `dragon_pre_lair_seizure` | Le même chef devant le Cristal, vu de l'autre côté du repaire. |
| `dragon_shaman_reveal` | `dragon_shaman_pre_combat` | Le Chaman des Ombres (`shadow_shaman`) descend le sentier de neige, un pillard et un loup avec lui. |
| `dragon_kaelen_reveal` | `dragon_kaelen_pre_combat` | Kaelen (`kaelen`) s'avance de l'escalier, deux gardiens du Dragon l'escortent. |
| `scorpion_temple_assault_reveal` | `scorpion_pre_temple_assault` | Le chef des gardiens phénix (`phoenix_guardian_chief`) se place entre les flammes, deux gardiens à ses flancs. |
| `scorpion_temple_seizure_reveal` | `scorpion_pre_temple_seizure` | Le même chef devant le codex ouvert, même escorte. |
| `scorpion_prophet_reveal` | `scorpion_prophet_pre_combat` | Les pages et les traces dans le sable, puis le Prophète des Ombres (`shadow_prophet`) debout sur la crête, un gardien et un serpent venimeux près de lui. |
| `scorpion_inquisitor_reveal` | `scorpion_inquisitor_pre_combat` | Le Grand Inquisiteur (`grand_inquisitor`) traverse la cour depuis l'arcade, deux érudits derrière lui. |
| `finale_serpent_final_reveal` | `finale_pre_serpent_final` | L'arène vide sous les bannières, puis le champion du Serpent (`serpent_champion`) et son rôdeur (`serpent_raider`) entrent par la herse et marchent sur le sable. |

- **Déclencheur** : les sept révélations « avant » jouent à l'ouverture du dialogue d'avant-combat (même crochet que les moments à enjeu, `playDialogue`), les six « après » à la fin de ce dialogue (`startCombat`), et chaque fois seulement quand le combat s'ouvre en direct, une fois par partie et par course. Le combat final du Tournoi n'a pas de dialogue d'ouverture : l'étape de tableau (`playTournamentStep`, étape `fight`) le lance après la scène vivante qui le précède, et `GameApp.liveBoardFightId` (posé par `carryLiveToBoardOpening`, effacé dès l'étape jouée) lui transmet cette vivacité ; une reprise ou un rechargement ne le joue pas. Aucun état n'est écrit, aucun champ de sauvegarde ajouté.
- **Tailles** (OD-2026-12-15-B) : chaque scène a sa profondeur lue sur sa peinture (`depthFrom(y d'ancrage, hauteur d'un héros en px, pente)`), jamais à l'œil : portes, marches, dalles, statues de dragon, bols de flamme servent de repère (les lectures sont écrites dans les fichiers de scène). Le Boss vaut 1,25 fois un héros et une escorte humaine 1 fois (`statureFor`), les tests le vérifient pour les treize. Les trois peintures sans objet mesurable assez net (le sentier du Chaman, la dune du Prophète, l'arène) sont calées sur leur architecture ou sur la profondeur déjà validée de l'arène (`ARENA_SCENE`, la même que la trahison) et restent à l'opérateur.
- **Visages** : les dix-neuf planches des Boss et des escortes ont été relues : casques, capuchons ou masques couvrent chaque visage. Le loup et le serpent venimeux sont des bêtes.
- **Mouvement réduit** : la caméra est tenue, les figures apparaissent où elles s'arrêtent (vérifié sur six d'entre elles).
- **Correction après un retour de l'opérateur (même jour)** : sur « le chef des gardiens du temple », le chef et ses gardes partaient des marches de l'estrade et flottaient au-dessus du sol. Les points de départ de toutes les révélations ont été relus sur leur peinture (tracé de chaque marche, départ en rouge, arrivée en vert) : le temple (les deux révélations), le repaire du Loup (les deux), Kaelen, le Maître Espion et le champion du Serpent partent maintenant du sol (dalles, rebord de terrasse, pied de l'escalier) et entrent en marchant, ceux du temple depuis les deux côtés de la salle. Chaque plan de révélation porte désormais sa ligne de sol (`floorY`, le rang le plus haut où un pied peut se poser) : le script refuse de se construire si une figure part ou finit au-dessus, et un test le vérifie pour les treize. Sur le retour « fais comme selon tes priorités » (2026-12-20), les départs des deux révélations des mines ont aussi été descendus sur les dalles, devant les wagons (lignes de sol 580 et 550) ; le départ de Borin reste au seuil de sa porte, sur le palier du haut des marches, parce que « Borin sort de l'ombre du seuil » est le geste que l'opérateur a jugé dans le pilote.
- **Fichiers** : `src/ui/living/bossRevealKit.ts` (la fabrique commune : `bossReveal(plan)`, `depthFrom`, `statureFor`), `bossRevealsBear.ts`, `bossRevealsDragon.ts`, `bossRevealsScorpion.ts`, `bossRevealsFinale.ts` et `bossReveals.ts` (le registre des treize), treize boutons dans la salle QA (`/?qa=1`, bloc « Révélations de Boss »), les tests des quatre fichiers.
- **Limites honnêtes** :
  - Le Maître Espion « se retourne » dans la table : le lecteur n'a pas de demi-tour par plan, il arrive donc face à la compagnie, ce qui reste dans la table (qui borne ce qu'elle montre).
  - Les escortes animales gardent l'échelle de leur planche, ce qui est ma lecture de « une escorte à une fois » : le loup (0,95 m au garrot) à l'échelle native, le serpent venimeux (1 m de haut enroulé) réduit à 0,7 (`ANIMAL_SCALE` dans `bossRevealKit.ts`) parce qu'il paraissait épais à côté d'un gardien. À corriger sur retour de l'opérateur.
  - Comme pour le pilote, seuls des plans fixes ont été jugés ici ; le rythme, l'ambiance et les tailles des trois peintures sans repère net sont à l'opérateur, en mouvement.
  - Les petites flammes des torches murales gardent leur flamme peinte, sans calque animé.

## Ce qui était à trancher

1. Les treize révélations, ou une partie (par exemple les quatre épreuves seules : Borin, Kaelen, le Grand Inquisiteur, le champion du Serpent).
2. Les élites : pas maintenant (proposé) ou une brève apparition dès cette fois.
3. La forme : silencieuse (proposé) ou avec une carte de nom, ce qui demande un texte canon, approuvé mot à mot, et sa traduction.
4. L'approbation de l'amendement 1.27.0 et du pilote Borin.

## Limites honnêtes

- Les sprites de combat des Boss sont des figures de combat de 100 à 300 px de cellule : à l'écran d'une révélation, leur finesse est celle du jeu, pas celle d'une peinture.
- Les visages couverts de chaque sprite sont vérifiés à la construction ; un Boss dont le sprite montre un visage serait signalé, pas retouché ni remplacé.
- Le rythme, l'ambiance et le jugement artistique restent à l'opérateur, en mouvement.
