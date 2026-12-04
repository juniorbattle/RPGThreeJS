# Inventaire des ouvertures en monologue et de la narration (2026-12-03)

OD-2026-12-03-B, points 2 et 3. Statut : **la fiche est remplie** ; ce qui est appliqué est dans la [décision](../../autonomy/DIALOGUE_PUNCTUATION_MONOLOGUES_OPERATOR_DECISION_2026-12-03.md), `src/cinematics/NarrationLines.ts` et `src/cinematics/SoloOpenings.ts`. Les tableaux ci-dessous sont la proposition de départ. Les choix de l’opérateur se prennent sur la [fiche d’arbitrages](https://claude.ai/artifact/WKMRBKk6AtdkRSNrStpVPB) (collection `decisions`, ids M1 à M5, Q1, Q2, L1 à L11, K1).

Mesure sur 160 dialogues résolus par le jeu : 133 s’ouvrent avec au moins deux personnages à l’écran, 27 s’ouvrent déjà sur un seul. Parmi les 133 : 96 jugés monologues (85 par famille, 11 à la limite), 37 adressés à quelqu’un.

## M1. Arrivées (6)

| Dialogue | Réplique 1 | À l’image aujourd’hui | Proposition |
| --- | --- | --- | --- |
| `acte_ouverture` | Sage Séraphine : « Notre clan a perdu ses terres. Dans la salle de votre père, les sièges sont vides. Ceux qui nous juraient fidélité servent déjà d’autres noms. Nous sommes encore là. Mais porter une lignée ne suffit plus à lui donner une place. » | Sage Séraphine, Maelor, Alistair et Marian | Sage Séraphine seul d’abord |
| `bear_arrival` | Marian : « Les Montagnes de la Résilience. Le Sceau du Lion pèse dans notre coffre, et pourtant ici personne ne nous attend. » | Marian, Séraphine et Maelor | Marian seul d’abord |
| `dragon_arrival` | Elara : « Les Pics Célestes. Deux Sceaux dans notre coffre, et la montagne la plus haute que nous ayons jamais gravie. » | Elara, Séraphine et Maelor | Elara seul d’abord |
| `scorpion_arrival` | Kestrel : « Les Déserts Arides. Trois Sceaux dans notre coffre, et un soleil qui ne pardonne rien. » | Kestrel, Séraphine et Maelor | Kestrel seul d’abord |
| `finale_arrival` | Alistair : « Quatre Sceaux. L’Arène des Destins nous ouvre ses portes, et toutes les bannières des clans flottent au-dessus des tribunes. » | Alistair, Kestrel, Séraphine et Maelor | Alistair seul d’abord |
| `finale_capital_arrival` | Alistair : « La capitale. Des rues entières en flammes, et la brèche ouverte au-dessus des toits. » | Alistair, Séraphine et Kestrel | Alistair seul d’abord |

## M2. Découvertes et éclaireurs (49)

| Dialogue | Réplique 1 | À l’image aujourd’hui | Proposition |
| --- | --- | --- | --- |
| `pre_opening_trail` | Kestrel : « À peine sortis du camp, les traces se multiplient : sabots affolés, griffes, branches brisées. Les Serpents ont chassé les bêtes vers la route pour que la forêt fasse leur travail à leur place. » | Kestrel, Alistair et Séraphine | Kestrel seul d’abord |
| `post_opening_trail` | Kestrel : « La meute se disperse et la forêt retrouve son silence. Sous les feuilles, je vois des liens de cuir coupés au couteau : quelqu’un a bien conduit ces bêtes jusqu’à nous. » | Kestrel, Alistair et Maelor | Kestrel seul d’abord |
| `pre_valmir_road` | Kestrel : « La fumée de Bois-Clair passe maintenant au-dessus des pins. Entre elle et nous, la chaussée est ravagée : bêtes paniquées, chariots renversés et traces Serpent sur chaque talus. » | Kestrel, Marian et Maelor | Kestrel seul d’abord |
| `post_valmir_road` | Marian : « Les blessés respirent encore. J’ai pansé ce qui pouvait l’être, mais la fumée s’épaissit. Bois-Clair n’est plus une mission racontée dans une salle : le village est juste derrière cette crête. » | Marian, Kestrel et Séraphine | Marian seul d’abord |
| `pre_serpent_patrol` | Kestrel : « Deux Serpents fouillent la route et marquent les arbres pour la troupe suivante. S’ils atteignent leur cor, tout le secteur saura où nous sommes. » | Kestrel et Alistair | Kestrel seul d’abord |
| `post_serpent_patrol` | Kestrel : « Aucun signal n’est parti. Leurs cartes montrent toutefois des cercles autour de Bois-Clair. Le siège est plus organisé que ne le prétendait le rapport d’Alaric. » | Kestrel et Séraphine | Kestrel seul d’abord |
| `pre_spider_nest` | Elara : « La forêt entière vibre sous ces fils. Les Serpents ont jeté des carcasses près du sentier, puis laissé le venin fermer la route à leur place. » | Elara et Marian | Elara seul d’abord |
| `post_spider_nest` | Elara : « Le cœur du nid est détruit. Les petites toiles se relâchent déjà. Avec quelques lames, les prochains voyageurs pourront suivre notre passage. » | Elara et Maelor | Elara seul d’abord |
| `pre_serpent_checkpoint` | Kestrel : « Pieux, boucliers et deux coureurs prêts à partir. Ce poste ne protège rien : il empêche les secours d’atteindre Bois-Clair. » | Kestrel et Maelor | Kestrel seul d’abord |
| `post_serpent_checkpoint` | Kestrel : « Les coureurs n’ont pas franchi la lisière. Derrière les pieux, leurs ordres divisent Bois-Clair en deux objectifs : captifs au nord, réserves au sud. » | Kestrel et Séraphine | Kestrel seul d’abord |
| `pre_ruins_guardians` | Elara : « Ces créatures ne nichent pas ensemble d’ordinaire. Une pulsation sous les pierres les attire, comme si les ruines donnaient un même ordre à des instincts différents. » | Elara et Séraphine | Elara seul d’abord |
| `post_ruins_guardians` | Elara : « Les gardiens sont tombés, mais la pulsation demeure. Elle ne venait pas d’eux. Ils n’étaient que les animaux pris dans son courant. » | Elara et Séraphine | Elara seul d’abord |
| `post_troll_crossing` | Marian : « Le troll respire encore, mais il ne gardera plus ce passage aujourd’hui. Les sacs volés portent les noms de familles de Bois-Clair. » | Marian et Maelor | Marian seul d’abord |
| `post_young_dragon_roost` | Elara : « La bête s’éloigne, blessée, et le nid cesse de luire. Sous les gemmes, les mêmes veines sombres que dans les ruines courent à travers la roche. » | Elara et Séraphine | Elara seul d’abord |
| `post_serpent_reprisals` | Alistair : « Ils voulaient faire de notre bannière un exemple. Ils repartent en laissant leurs armes et la preuve que la route ne se paie pas toujours en or. » | Alistair et Kestrel | Alistair seul d’abord |
| `refugee_trial` | Kestrel : « Une trentaine de personnes avancent sans chariot. Les plus forts portent les enfants, les autres traînent des couvertures où il n’y a déjà plus rien à manger. » | Kestrel, Marian, Alistair et la mère réfugiée (la compagnie change selon la partie) | Kestrel seul d’abord |
| `reserve_trail` | Kestrel : « Six chariots quittent la route principale sous escorte légère. Les marques effacées sur les bâches sont celles de Bois-Clair : grain, outils, remèdes et probablement la paie de la garnison. » | Kestrel, Alistair, Maelor et Séraphine (la compagnie change selon la partie) | Kestrel seul d’abord |
| `mystery_recruit` | Kestrel : « Un homme attend sous la lanterne verte sans porter les couleurs du Serpent. Il a déplacé leurs balises juste assez pour que nous voyions le piège avant d’y entrer. » | Kestrel et Cedric | Kestrel seul d’abord |
| `mystery_treasure` | Intendant Maelor : « La marque des réfugiés est encore visible sous la boue. Les traces quittent la route vers le ruisseau : leurs propriétaires peuvent être morts… ou chercher encore ce chariot. Ses provisions, elles, couvriraient plusieurs jours de marche. » | Intendant Maelor et Séraphine | Intendant Maelor seul d’abord (choix à la réplique 1 : question Q2) |
| `mystery_dragon_roost` | Kestrel : « Une chaleur verte rampe entre les pierres. Au-dessus des ruines, un jeune dragon protège un nid de gemmes brutes. Chaque mouvement vers le trésor fait monter la lumière sous ses écailles. » | Kestrel, Séraphine, Maelor et le jeune dragon | Kestrel seul d’abord (choix à la réplique 1 : question Q2) |
| `witnesses_on_road` | Kestrel : « Les survivants ont dressé leur camp loin du nôtre. Ils ont posté des veilleurs tournés vers la compagnie plutôt que vers la forêt. Ils craignent encore les Serpents, mais ils nous surveillent aussi. » | Kestrel, Marian, Alistair et Survivant de Bois-Clair | Kestrel seul d’abord |
| `shadow_signs` | Sage Séraphine : « Ces marques ne sont pas du Serpent. Le motif est encore entier : conservé ainsi, il pourrait servir de preuve devant Alaric — mais il rayonne comme une balise. Le démonter disperserait cette résonance au prix d’une vérité impossible à montrer entière. » | Sage Séraphine, Elara, Alistair et Maelor (la compagnie change selon la partie) | Sage Séraphine seul d’abord (choix à la réplique 1 : question Q2) |
| `old_shrine_event` | Sage Séraphine : « Un vieux sanctuaire de bûcherons. La pierre est encore chaude et le foyer protège du vent. Nous pourrions y reprendre souffle sans rien déplacer. Le reliquaire, lui, contient assez de métal ancien pour être utile au clan. » | Sage Séraphine et Maelor | Sage Séraphine seul d’abord (choix à la réplique 1 : question Q2) |
| `bear_raven_messenger` | Kestrel : « Quelqu’un nous attend sous les sapins, à l’écart du sentier. Plumes noires sur l’épaule, mains bien visibles. Il veut qu’on le voie. » | Kestrel, Maelor, Séraphine et le messager du Corbeau | Kestrel seul d’abord |
| `bear_raven_traps` | Kestrel : « Des fils tendus en travers du sentier, et de la poudre dans des outres sous les pierres. Ce sont des pièges du Corbeau, posés pour les patrouilles de l’Ours. » | Kestrel, Maelor, Séraphine et Marian | Kestrel seul d’abord |
| `bear_ancient_relic` | Kestrel : « Cette galerie s’est effondrée il y a longtemps. Sous la poussière, un objet sculpté : un ours dressé, taillé dans une pierre sombre et sertie d’une gemme rouge. » | Kestrel, Séraphine, Maelor et Marian | Kestrel seul d’abord |
| `bear_raven_camp` | Kestrel : « Le campement du Corbeau, abandonné en hâte. Les feux sont encore tièdes, les tentes renversées. » | Kestrel et Séraphine | Kestrel seul d’abord |
| `bear_mountain_shrine` | Sage Séraphine : « Un sanctuaire de l’Ours. Des offrandes laissées à la montagne : des outils de mineur, des pierres polies, une bourse de pièces anciennes. » | Sage Séraphine, Maelor, Marian et Aldric | Sage Séraphine seul d’abord |
| `bear_ore_convoy` | Kestrel : « Un convoi descend des galeries : des chariots bâchés, chargés de pierres noires qui ne brillent pas. Escorte légère, deux gardes et un conducteur. » | Kestrel, Maelor, Séraphine et Marian (la compagnie change selon la partie) | Kestrel seul d’abord |
| `bear_sacred_mines` | Kestrel : « L’entrée des galeries sacrées. Des tentes du Corbeau, des treuils, des chariots. Ils creusent encore, et leur chef surveille la descente. » | Kestrel, Séraphine, Maelor et le chef des mineurs | Kestrel seul d’abord |
| `bear_dark_vein` | Kestrel : « Le filon. Une veine noire dans la roche, qui ne renvoie pas la lumière des torches. Elle semble respirer, quand on la regarde trop longtemps. » | Kestrel, Séraphine, Maelor et Marian | Kestrel seul d’abord |
| `dragon_wolf_envoy` | Kestrel : « Un guerrier du Loup, seul, sous un drapeau de trêve. Il a laissé son arme plantée dans la neige, loin de lui. » | Kestrel, Maelor, Séraphine et l’émissaire du Loup | Kestrel seul d’abord |
| `dragon_wolf_traps` | Kestrel : « Des collets d’acier sous la neige, en travers du sentier des pèlerins. Le Loup les a posés pour ceux qui montent prier le Dragon. » | Kestrel, Maelor, Marian et Elara | Kestrel seul d’abord |
| `dragon_captive_wolf` | Kestrel : « Un guerrier du Loup, blessé, abandonné par les siens au bord des terrasses. Il est encore conscient. » | Kestrel, Maelor, Séraphine et le guerrier du Loup | Kestrel seul d’abord |
| `dragon_crystal_clues` | Sage Séraphine : « Une paroi gravée par les anciens du Dragon. Elle parle du Cristal d’Écho : il tient l’équilibre des Pics, mais une main qui saurait le tourner pourrait en faire une arme. » | Sage Séraphine, Maelor, Marian et Elara | Sage Séraphine seul d’abord |
| `dragon_terrorized_village` | Marian : « Des portes barricadées, des enfants cachés dans les granges. Ce hameau attend une attaque. » | Marian, Maelor, Séraphine et le villageois (la compagnie change selon la partie) | Marian seul d’abord |
| `dragon_wolf_lair` | Kestrel : « Le repaire du Loup, creusé dans la paroi. Le Cristal brille au fond, posé sur un autel qui n’est pas celui du Dragon. Le chef du Loup le garde lui-même. » | Kestrel, Séraphine, Maelor et le chef du Loup | Kestrel seul d’abord |
| `dragon_shaman_traces` | Kestrel : « Le camp du Loup, plus haut que le repaire, déserté en hâte. Une tente à l’écart des autres, pleine de cendres froides et de symboles tracés au sol. » | Kestrel, Séraphine et Maelor | Kestrel seul d’abord |
| `dragon_crystal_altar` | Kestrel : « L’autel du Cristal, au sommet des Pics. La pierre est fendue, et une souillure noire suinte de la fente, comme de l’encre gelée. » | Kestrel, Séraphine, Maelor et Elara | Kestrel seul d’abord |
| `dragon_young_dragon` | Kestrel : « Un nid dans la roche. Un jeune dragon, blessé, le flanc noirci par une souillure qui n’est pas une brûlure. » | Kestrel, Séraphine, Maelor et Elara | Kestrel seul d’abord |
| `scorpion_phoenix_faithful` | Kestrel : « Des fidèles du Phénix gardent la route de leur temple. Ils ne portent pas d’armes, seulement des lampes allumées en plein jour. » | Kestrel, Séraphine, Maelor et le fidèle du Phénix | Kestrel seul d’abord |
| `scorpion_sand_riddle` | Sage Séraphine : « Une porte de pierre, couverte de signes anciens. Une énigme y est gravée. Les textes du Phénix en donnent la réponse à qui prend le temps de les lire. » | Sage Séraphine, Kestrel et Maelor | Sage Séraphine seul d’abord |
| `scorpion_warded_path` | Kestrel : « Des sceaux de garde tracés au sol, en travers de la route des ruines. Le premier qui marche dessus s’embrase. » | Kestrel, Séraphine et Maelor | Kestrel seul d’abord |
| `scorpion_buried_library` | Kestrel : « Une bibliothèque du Phénix, à moitié ensevelie. Le sable a gardé ses rouleaux mieux que n’importe quel gardien. » | Kestrel, Séraphine, Maelor et Marian | Kestrel seul d’abord |
| `scorpion_sacred_ashes` | Kestrel : « Un sanctuaire creusé dans la roche. Les cendres sacrées du Phénix y couvent encore. Des braises rouges luisent sous la cendre grise. » | Kestrel, Séraphine, Maelor et Marian | Kestrel seul d’abord |
| `scorpion_scholars` | Kestrel : « Un camp d’érudits du Scorpion sur la piste du temple. Ils ont attaché un fidèle du Phénix au pied d’une tente, et ils l’interrogent depuis l’aube. » | Kestrel, Maelor, l’érudit du Scorpion et le fidèle captif (la compagnie change selon la partie) | Kestrel seul d’abord |
| `scorpion_phoenix_temple` | Kestrel : « Le Temple du Phénix. Une flamme brûle au cœur de la nef, et le codex repose devant elle, gardé par le chef des gardiens en personne. » | Kestrel, Séraphine, Maelor et le chef des gardiens | Kestrel seul d’abord |
| `scorpion_prophet_traces` | Kestrel : « Une cellule à l’écart du temple, vidée en hâte. Des feuillets épars, couverts d’une écriture serrée qui n’est pas celle du Phénix. » | Kestrel, Séraphine et Maelor | Kestrel seul d’abord |
| `scorpion_corrupted_texts` | Kestrel : « Une page arrachée au codex, cachée au fond du sanctuaire. Son encre est noire et froide, et ses lignes ne sont pas des prophéties. » | Kestrel, Séraphine et Maelor | Kestrel seul d’abord |

## M3. Créatures (3)

| Dialogue | Réplique 1 | À l’image aujourd’hui | Proposition |
| --- | --- | --- | --- |
| `serpent_duelist_trial` | Duelliste Serpent : « Un guerrier masqué attend au milieu du sentier. Ses lames sont basses, patientes, déjà prêtes à punir la moindre hésitation. » | Duelliste Serpent, Séraphine et Maelor | Duelliste Serpent seul d’abord (choix à la réplique 1 : question Q2) |
| `mystery_troll_crossing` | Troll des pierres : « Le pont de mousse craque sous un troll énorme. Derrière lui, des sacs volés portent encore les sceaux de Bois-Clair. » | Troll des pierres, Séraphine et Maelor | Troll des pierres seul d’abord (choix à la réplique 1 : question Q2) |
| `mystery_shrine` | Apparition du sanctuaire : « L’offrande alimente encore un ancien sceau de passage : tant qu’il tient, la route autour du sanctuaire reste calme. Briser le reliquaire libérerait l’or qu’il protège — et laisserait les prochains voyageurs sans cette garde. » | Apparition du sanctuaire, Séraphine et Maelor | Apparition du sanctuaire seul d’abord (choix à la réplique 1 : question Q2) |

## M4. Veillées, réflexions et bilans (13)

| Dialogue | Réplique 1 | À l’image aujourd’hui | Proposition |
| --- | --- | --- | --- |
| `ate_first_refuge_watch` | Marian : « Les feux sont bas. Derrière les palissades, les voyageurs échangent déjà des récits sur notre passage. Certains prononcent le nom du clan avec gratitude, d’autres comptent ce que notre marche leur a coûté. » | Marian, Alistair, Kestrel et Maelor (la compagnie change selon la partie) | Marian seul d’abord |
| `ate_maelor_seal_analysis` | Intendant Maelor : « J’ai passé des années à traiter les Sceaux comme des leviers : posséder la marque, gagner l’accès, convertir l’accès en pouvoir. Celui-ci réagit autrement. Il semble garder la mémoire de ce qu’on lui fait porter. » | Intendant Maelor et Séraphine | Intendant Maelor seul d’abord |
| `ate_ruins_awaken` | Intendant Maelor : « Je déteste les phénomènes qui refusent les comptes simples. La pierre chauffe sans feu, les inscriptions répondent sans mécanisme et chaque mesure change quand le Sceau approche. Nous avons dépassé le domaine où une provision ou une arme règle le problème. » | Intendant Maelor et Séraphine | Intendant Maelor seul d’abord |
| `final_refuge` | Intendant Maelor : « Le camp du Lion est en vue. À partir de ces portes, mes comptes ne corrigeront plus rien : Alaric a déjà des rapports, les absents ont déjà des noms et les témoins ont leur propre mémoire. Nous pouvons seulement entrer avec ce que nous avons fait. » | Intendant Maelor, Séraphine, Marian et Alistair (la compagnie change selon la partie) | Intendant Maelor seul d’abord |
| `bear_outpost_gathering` | Alistair : « Des murs de pierre et des feux gardés. Pour la première fois depuis le col, personne ne nous guette depuis les rochers. » | Alistair, Maelor et Séraphine | Alistair seul d’abord |
| `bear_vigil` | Marian : « Borin nous attend demain. Tout ce que nous avons fait dans ces montagnes sera posé devant lui. » | Marian, Séraphine et Maelor | Marian seul d’abord |
| `dragon_hermitage_gathering` | Alistair : « Un ermitage du Dragon, accroché à la paroi. Les moines nous laissent le feu sans poser de questions. » | Alistair, Maelor et Séraphine | Alistair seul d’abord |
| `dragon_vigil` | Elara : « Kaelen nous attend demain. Tout ce que nous avons fait sur ces pics sera posé devant lui. » | Elara, Marian, Séraphine et Maelor | Elara seul d’abord |
| `scorpion_oasis_gathering` | Alistair : « Une oasis tenue par les érudits du Scorpion. L’eau est fraîche, et personne ne nous demande rien. Pas encore. » | Alistair, Maelor et Séraphine | Alistair seul d’abord |
| `scorpion_vigil` | Kestrel : « Le Grand Inquisiteur nous attend demain. Tout ce que nous avons fait dans ce désert sera consigné devant lui. » | Kestrel, Marian, Séraphine et Maelor | Kestrel seul d’abord |
| `finale_last_vigil` | Alistair : « La dernière nuit avant la brèche. Plus de Sceau à gagner : seulement ce que nous avons fait pour en arriver là. » | Alistair, Séraphine, Marian et Kestrel | Alistair seul d’abord |
| `post_witness_road_clash` | Marian : « La route est ouverte, mais rien n’est effacé. Ceux qui ont vu cette confrontation raconteront aussi comment le silence a été obtenu. » | Marian et Maelor | Marian seul d’abord |
| `village_raid_aftermath` | Intendant Maelor : « Les coffres sont à nous. Les Serpents sont dispersés. Mais les villageois… ils ne nous maudiront pas à voix haute. Ils n’osent plus. » | Intendant Maelor et Villageoise de Bois-Clair | Intendant Maelor seul d’abord (choix à la réplique 1 : question Q2) |

## M5. Acte final et fins (14)

| Dialogue | Réplique 1 | À l’image aujourd’hui | Proposition |
| --- | --- | --- | --- |
| `finale_arena_chaos` | Kestrel : « Des démons sortent de la brèche. Dans les tribunes, la foule se piétine pour atteindre les portes. » | Kestrel, Marian et Séraphine | Kestrel seul d’abord |
| `finale_arena_assault_aftermath` | Sage Séraphine : « Le champion est tombé une seconde fois. La brèche, elle, grandit encore. » | Sage Séraphine et Kestrel | Sage Séraphine seul d’abord |
| `finale_trapped_citizens` | Kestrel : « Une rue effondrée. Il y a des voix sous les décombres. » | Kestrel, Séraphine, Marian et un habitant | Kestrel seul d’abord |
| `finale_betrayal` | Kestrel : « Le champion du Serpent tombe… et Maelor s’avance au milieu de l’arène, un artefact à la main. » | Kestrel, Alistair, Séraphine et Maelor | Kestrel seul d’abord |
| `finale_allied_rally` | Kestrel : « Des bannières se rassemblent à la croisée des rues. Certaines viennent à nous, d’autres nous attendent. » | Kestrel, Séraphine et Alistair (la compagnie change selon la partie) | Kestrel seul d’abord |
| `finale_breach_aftermath` | Kestrel : « Maelor est tombé le premier. Il n’a rien dit de plus. » | Kestrel, Séraphine et Alistair | Kestrel seul d’abord |
| `finale_raven_verdict` | Kestrel : « Le champion du Corbeau est à terre. Ses lames ont glissé hors de sa portée. » | Kestrel, Maelor, Séraphine et le champion du Corbeau | Kestrel seul d’abord |
| `finale_wolf_verdict` | Kestrel : « Le champion du Loup ne se relève pas. La foule hurle son nom, ou le nôtre. » | Kestrel, Maelor, Séraphine et le champion du Loup | Kestrel seul d’abord |
| `finale_phoenix_verdict` | Kestrel : « Le champion du Phénix a posé un genou au sol. Sa flamme vacille encore. » | Kestrel, Maelor, Séraphine et le champion du Phénix | Kestrel seul d’abord |
| `serpent_general_aftermath` | Sage Séraphine : « Le général Serpent est vaincu. L’artefact récupéré porte une marque des Ombres qu’aucun artisan Serpent n’aurait pu forger. Nous tenons enfin une preuve entière. » | Sage Séraphine, Maelor et Alaric | Sage Séraphine seul d’abord (choix à la réplique 1 : question Q2) |
| `epilogue` | Sage Séraphine : « Le Sceau du Lion repose entre vos mains. Alaric a reconnu votre clan, le général Serpent est tombé, et l’artefact des Ombres a été arraché à sa fuite. » | Sage Séraphine et Maelor | Sage Séraphine seul d’abord |
| `finale_epilogue_fear` | Sage Séraphine : « La brèche se referme. Les Ombres Silencieuses sont vaincues, et personne ne s’en réjouit avec nous. » | Sage Séraphine, Kestrel et Alistair (la compagnie change selon la partie) | Sage Séraphine seul d’abord |
| `finale_epilogue_balance` | Sage Séraphine : « La brèche se referme. Le monde tient encore, mais il ne sera plus jamais le même. » | Sage Séraphine, Kestrel et Alistair (la compagnie change selon la partie) | Sage Séraphine seul d’abord |
| `finale_fear_close` | Sage Séraphine : « Vous avez accepté votre destin, pour que les autres vivent. » | Sage Séraphine, Marian et Alistair (la compagnie change selon la partie) | Sage Séraphine seul d’abord |

## L1 à L11. Cas à la limite

| Dialogue | Réplique 1 | À l’image aujourd’hui | Proposition |
| --- | --- | --- | --- |
| `first_refuge_gathering` | Alistair : « Des palissades, des feux et des voyageurs à l’abri. Pour la première fois depuis l’audience, personne ne nous guette depuis les talus. Rassemblons-nous. Ce répit ne durera pas. » | Alistair et Maelor | Alistair seul d’abord : Alistair décrit le refuge pour lui-même avant d’appeler les autres. |
| `ate_bois_clair_night_watch` | Villageoise de Bois-Clair : « La nuit est tombée, mais personne ne dort. Les survivants dressent des listes : maisons perdues, familles retrouvées, réserves intactes ou dispersées. Votre décision est écrite entre chaque nom. » | Villageoise de Bois-Clair, Marian, Alistair et Maelor | Villageoise de Bois-Clair seul d’abord : C’est un récit de la nuit : la villageoise ne répond à personne. |
| `roadside_peddler` | Colporteuse : « Je voyage d’un abri à l’autre avec mes ballots. Je fais halte ici pour resserrer mes sangles, tout va bien. » | Colporteuse et Alistair | Garder : La colporteuse répond à quelqu’un qui l’aborde (« tout va bien »). |
| `rep_event_roadside_intimidation` | Pillard Serpent : « Une troupe Serpent barre la route et réclame son tribut. Votre bannière attire les regards : payez le passage, ou défendez votre nom devant ceux qui regardent. » | Pillard Serpent et Maelor | Garder : Le tribut est réclamé à la compagnie, et le choix tombe tout de suite. |
| `pre_witness_road_clash` | Survivant de Bois-Clair : « Les miliciens ne se battent pas pour un coffre ni pour une bannière. Ils se battent pour que notre parole atteigne Alaric. » | Survivant de Bois-Clair et Alistair | Garder : Le survivant parle à la compagnie, et Alistair lui répond. |
| `ate_serpent_retreat_order` | Général Serpent : « Ils ont trouvé les marques et, surtout, ils ne les ont pas prises pour de simples décorations Serpent. À partir de maintenant, chaque ordre brûlé et chaque recul leur dira que nous cachons quelque chose. » | Général Serpent et l’oracle Serpent | Garder : Le Général résume la situation, mais il le dit à son oracle, qui lui répond. |
| `dragon_lair_assault_aftermath` | Sage Séraphine : « Le Cristal d’Écho. Il est chaud, et il tremble comme une source sous la glace. Rapportons-le à Kaelen. » | Sage Séraphine et Kestrel | Sage Séraphine seul d’abord : Séraphine découvre le Cristal avant de proposer de le rapporter. |
| `dragon_lair_seizure_aftermath` | Intendant Maelor : « Le Cristal est à nous. Le Dragon devra traiter avec ceux qui tiennent l’équilibre de ses pics. » | Intendant Maelor et Marian | Garder : Maelor annonce la prise à la compagnie, et Marian réplique. |
| `scorpion_temple_assault_aftermath` | Sage Séraphine : « Le codex. Ses pages sont chaudes, comme si la flamme les avait lues avant nous. Rapportons-le au Grand Inquisiteur. » | Sage Séraphine et Kestrel | Sage Séraphine seul d’abord : Séraphine découvre le codex avant de proposer de le rapporter. |
| `scorpion_temple_seizure_aftermath` | Intendant Maelor : « Le codex est à nous. Le Scorpion et le Phénix devront traiter avec ceux qui le tiennent. » | Intendant Maelor et Marian | Garder : Maelor annonce la prise à la compagnie, et Marian réplique. |
| `finale_epilogue_respect` | Sage Séraphine : « La brèche se referme. Tous ensemble, maintenant : c’est pour cela que les Sceaux nous ont été donnés. » | Sage Séraphine, Kestrel et Alistair (la compagnie change selon la partie) | Garder : « Tous ensemble, maintenant » s’adresse au groupe, contrairement aux deux autres fins proposées. |

## K1. Ouvertures gardées (37)

| Dialogue | Réplique 1 | À l’image aujourd’hui | Proposition |
| --- | --- | --- | --- |
| `pre_serpent_reprisals` | Caporal Serpent : « Votre bannière a trop souvent refusé nos ordres, nos barrages et nos tributs. La route regarde désormais lequel de nous imposera son prix. » | Caporal Serpent et Alistair | Garder |
| `post_serpent_hunters` | Oracle Serpent : « Ils ne s’arrêteront pas. Le général préfère brûler une route entière plutôt que laisser un seul de ses oracles parler devant le Lion. » | Oracle Serpent et Séraphine | Garder |
| `post_serpent_duelist_trial` | Duelliste Serpent : « Le général disait que les clans tombés cherchaient seulement une belle manière de mourir. Vous cherchez donc encore quelque chose à reconstruire. » | Duelliste Serpent et Alistair | Garder |
| `rep_event_fallen_banner_claimant` | Émissaire sans fief : « Votre nom remonte dans les conversations. Mon maître peut déclarer publiquement qu’il vous a toujours soutenus. En échange, il veut que votre première proclamation après le Sceau cite sa maison. » | Émissaire sans fief et Maelor | Garder |
| `camp_departure` | Intendant Maelor : « Avant de franchir la porte, vérifiez les remèdes et gardez une réserve d’or. Nous n’avons que quatre combattants. Une victoire qui nous laisse incapables de poursuivre ne nous rapproche pas d’Alaric. » | Intendant Maelor, Alistair, Marian et Séraphine | Garder |
| `lion_briefing` | Chef Alaric : « Votre clan réclame une place parmi les grands. Alors prouvez-le. Bois-Clair brûle sous les torches des Serpents. Sauvez ce qui peut encore l’être, et le Sceau du Lion entendra votre nom. » | Chef Alaric, Alistair, Séraphine et Maelor | Garder |
| `village_choice` | Villageoise de Bois-Clair : « Ils emmènent les enfants vers le nord. Ils emportent déjà les coffres du village. Aidez-nous — ils reviendront avant la nuit. » | Villageoise de Bois-Clair, Marian, Kestrel et le pillard Serpent (la compagnie change selon la partie) | Garder |
| `serpent_informant` | Oracle déserteur : « J’ai vu qui commande réellement les raids. Mes frères me traquent déjà. Protégez-moi jusqu’au camp, ou vendez-leur ma route et prenez leur or. » | Oracle déserteur, Séraphine et Maelor | Garder |
| `lion_trial_aftermath` | Chef Alaric : « Mon champion est vaincu. Votre reconnaissance avait été refusée, mais la loi martiale est sans appel : vous avez gagné le Sceau et j’accepte son jugement. » | Chef Alaric et Séraphine | Garder |
| `pre_serpent_hunters` | Chasseur Serpent : « L’Oracle a parlé. Un traître parmi nous a vendu notre route à des étrangers. Nous avons suivi ses pas jusqu’ici — et les vôtres avec. » | Chasseur Serpent et Séraphine | Garder |
| `serpent_pursuit_pre_combat` | Chef Alaric : « Votre route reste difficile à résumer proprement. Tant mieux. Les faits qui vous soutiennent suffisent à la reconnaissance, le reste vous suivra. Poursuivez le général et ramenez son artefact. » | Chef Alaric, Séraphine et le Général Serpent | Garder |
| `ate_alaric_reports` | Champion du Lion : « Ils ont pris la piste des bêtes. L’embuscade les a frappés au col — et ils en sont sortis. Nos éclaireurs ont compté leurs pas : ni pause ni retraite. » | Champion du Lion et Alaric | Garder |
| `ate_serpent_scout_report` | Pillard Serpent : « Général. La compagnie franchit le carrefour. Sans guide, ils ont tout de même repéré nos lanternes vertes — et ils ont cessé de suivre celles qui semblent trop faciles. » | Pillard Serpent, l’oracle Serpent et le Général Serpent | Garder |
| `ate_village_fear` | Villageoise : « Des réfugiés sont revenus de la route. Ils parlaient de gens armés — pas des Serpents, pas des bandits. Quelqu’un d’autre. » | Villageoise et la mère réfugiée | Garder |
| `ate_serpent_general_warning` | Oracle Serpent : « Général. Les bêtes que nous avions rabattues sur la chaussée n’ont pas suffi. La compagnie a forcé la route de Bois-Clair en formation — pas comme des bandits. » | Oracle Serpent et le Général Serpent | Garder |
| `ate_lion_council_doubt` | Champion du Lion : « Aucun témoignage décisif ne nous est encore parvenu. Avant de leur confier le Sceau, il faut examiner les actes de cette compagnie. » | Champion du Lion et Alaric | Garder |
| `pre_lion_chief` | Chef Alaric : « Votre demande de reconnaissance ne peut être accordée au vu du dossier complet. Pourtant, la loi du Lion offre encore une voie : vaincre son champion. » | Chef Alaric et lion_champion | Garder |
| `bear_trapped_miners` | Marian : « Écoutez… Des coups, sous les pierres. Quelqu’un frappe de l’autre côté de l’éboulement. » | Marian, Maelor, Séraphine et bear_miner | Garder |
| `bear_mines_defense_aftermath` | Mineur de l’Ours : « Les galeries sont à nous de nouveau ! Borin l’apprendra avant la nuit. » | Mineur de l’Ours et Séraphine | Garder |
| `bear_mines_seizure_aftermath` | Intendant Maelor : « Le filon est à nous. Plantons notre bannière à l’entrée. L’Ours devra traiter avec nous, maintenant. » | Intendant Maelor et Marian | Garder |
| `bear_master_spy_aftermath` | Maître Espion du Corbeau : « Le minerai… n’en était qu’une part. Ceux que nous servons ont besoin de bien d’autres choses. De vos Sceaux, par exemple. » | Maître Espion du Corbeau et Séraphine | Garder |
| `dragon_shaman_aftermath` | Chaman des Ombres : « Le Cristal… n’était qu’un écho. Ceux que je sers écoutent d’autres échos, partout où vos Sceaux vous mènent. » | Chaman des Ombres et Séraphine | Garder |
| `scorpion_prophet_aftermath` | Prophète des Ombres : « Les prophéties… ne sont que des mots. Ceux que je sers n’ont besoin que de mots, et d’un clan prêt à y croire. » | Prophète des Ombres et Séraphine | Garder |
| `finale_breach_confrontation` | Maelor : « Vous voilà. Quatre Sceaux, des clans derrière vous ou contre vous… et toujours la même question : à quoi vous servaient-ils vraiment ? » | Maelor, Séraphine, Marian et Alistair | Garder |
| `bear_audience` | Ancien Ours Borin : « Le Clan du Corbeau creuse nos mines sacrées sans notre accord. Il arrache à la montagne ce qu’elle ne donne qu’à ceux qui la respectent. » | Ancien Ours Borin, Séraphine, Maelor et Marian | Garder |
| `bear_miners_testimony` | Mineur de l’Ours : « Nous étions dans les galeries quand le Corbeau les a prises. Nous avons tout vu : les charges, le filon, les chariots. » | Mineur de l’Ours, Séraphine, Maelor et Marian | Garder |
| `bear_master_spy_pre_combat` | Ancien Ours Borin : « Le Corbeau ne cherchait pas l’or. Il cherchait ce minerai noir, et il le cherchait pour quelqu’un d’autre. » | Ancien Ours Borin, Séraphine et raven_master_spy (la compagnie change selon la partie) | Garder |
| `bear_borin_pre_combat` | Ancien Ours Borin : « Vous voulez mon Sceau par la force ? Alors gagnez-le selon la loi de la montagne : mes guerriers et moi, contre votre compagnie. » | Ancien Ours Borin et Marian | Garder |
| `dragon_audience` | Ancien Dragon Kaelen : « Le Clan du Loup a volé le Cristal d’Écho. Il tenait l’équilibre de ces pics depuis avant vos chroniques. Sans lui, la montagne se fend, la neige glisse, et les vallées tremblent. » | Ancien Dragon Kaelen, Séraphine, Maelor et Elara | Garder |
| `dragon_freed_pilgrims` | Pèlerin du Dragon : « Le Loup nous retenait au repaire pour porter ses vivres. Nous avons tout vu : le Cristal, l’autel, l’étranger qui parlait au chef. » | Pèlerin du Dragon, Séraphine, Maelor et Elara | Garder |
| `dragon_shaman_pre_combat` | Ancien Dragon Kaelen : « Le Cristal a été altéré par une énergie sombre. Le Loup ne l’a pas volé pour lui-même : un Chaman des Ombres le tenait sous son influence. » | Ancien Dragon Kaelen, Séraphine et shadow_shaman (la compagnie change selon la partie) | Garder |
| `dragon_kaelen_pre_combat` | Ancien Dragon Kaelen : « Vous voulez mon Sceau sans le mériter. Alors prouvez votre force à ceux qui gardent l’équilibre : mes gardiens et moi, contre votre compagnie. » | Ancien Dragon Kaelen et Elara | Garder |
| `scorpion_audience` | Grand Inquisiteur : « Le Clan du Phénix garde dans son temple un codex prophétique, plus ancien que nos deux clans. Il pourrait révéler la vraie nature des Ombres Silencieuses. » | Grand Inquisiteur, Maelor, Séraphine et Kestrel | Garder |
| `scorpion_temple_witnesses` | Fidèle du Phénix : « Nous avons fui le temple pendant le combat. Nous avons tout vu : le codex, la flamme, et l’étranger qui murmurait à nos gardiens des prophéties que personne n’avait jamais lues. » | Fidèle du Phénix, Séraphine, Maelor et Kestrel | Garder |
| `scorpion_prophet_pre_combat` | Grand Inquisiteur : « Le codex parle d’un Prophète des Ombres. Il manipule les croyances des clans : il a soufflé au Phénix ses peurs, et peut-être au Scorpion les siennes. » | Grand Inquisiteur, Séraphine et shadow_prophet (la compagnie change selon la partie) | Garder |
| `scorpion_inquisitor_pre_combat` | Grand Inquisiteur : « Vous voulez mon Sceau par la force plutôt que par ma confiance. Soit. Seule la vérité, même amère, peut sauver ce monde. Voyons ce que vaut la vôtre. Mes érudits et moi, contre votre compagnie. » | Grand Inquisiteur et Kestrel | Garder |
| `finale_pre_serpent_final` | Champion du Serpent : « Depuis les plaines du Lion, le Serpent attend ce combat. Venez chercher votre victoire. » | Champion du Serpent et Alistair (la compagnie change selon la partie) | Garder |

# Textes du narrateur

Ajout après la remarque de l’opérateur sur M3 et M5 : « dialogue » désigne ici une réplique que personne ne prononce. Appliqués : N1, N3 et N4, plus les 11 ouvertures de scène de l’acte final (ids de la fiche N1 à N5, Q3, Q4). Un suffixe ~ désigne la variante d’une partie où les faits diffèrent.

## N1. Créatures et ennemis (5)

| Réplique | Attribuée à | Texte |
| --- | --- | --- |
| `serpent_duelist_trial:1` | Duelliste Serpent | Un guerrier masqué attend au milieu du sentier. Ses lames sont basses, patientes, déjà prêtes à punir la moindre hésitation. |
| `mystery_troll_crossing:1` | Troll des pierres | Le pont de mousse craque sous un troll énorme. Derrière lui, des sacs volés portent encore les sceaux de Bois-Clair. |
| `mystery_shrine:1` | Apparition du sanctuaire | L’offrande alimente encore un ancien sceau de passage : tant qu’il tient, la route autour du sanctuaire reste calme. Briser le reliquaire libérerait l’or qu’il protège — et laisserait les prochains voyageurs sans cette garde. |
| `mystery_dragon_roost:1` | Kestrel | Une chaleur verte rampe entre les pierres. Au-dessus des ruines, un jeune dragon protège un nid de gemmes brutes. Chaque mouvement vers le trésor fait monter la lumière sous ses écailles. |
| `rep_event_roadside_intimidation:1` | Pillard Serpent | Une troupe Serpent barre la route et réclame son tribut. Votre bannière attire les regards : payez le passage, ou défendez votre nom devant ceux qui regardent. |

## N2. Acte final et fins (40)

| Réplique | Attribuée à | Texte |
| --- | --- | --- |
| `finale_arena_chaos:1` | Kestrel | Des démons sortent de la brèche. Dans les tribunes, la foule se piétine pour atteindre les portes. |
| `finale_arena_assault_aftermath:1` | Sage Séraphine | Le champion est tombé une seconde fois. La brèche, elle, grandit encore. |
| `finale_arena_assault_aftermath:2` | Kestrel | Les portes de l’arène sont libres. Derrière, la capitale brûle. |
| `finale_trapped_citizens:1` | Kestrel | Une rue effondrée. Il y a des voix sous les décombres. |
| `finale_trapped_citizens:left` | Marian | Leurs voix nous suivent jusqu’au bout de la rue. |
| `finale_betrayal:open` | Kestrel | Le champion du Serpent tombe… et Maelor s’avance au milieu de l’arène, un artefact à la main. |
| `finale_allied_rally:open` | Kestrel | Des bannières se rassemblent à la croisée des rues. Certaines viennent à nous, d’autres nous attendent. |
| `finale_allied_rally:raven~` | Kestrel | Avec les siens, le champion du Corbeau que vous avez relevé dans l’arène nous rejoint. |
| `finale_allied_rally:wolf~` | Kestrel | Avec les siens, le champion du Loup que vous avez relevé dans l’arène nous rejoint. |
| `finale_allied_rally:phoenix~` | Kestrel | Avec les siens, le champion du Phénix que vous avez relevé dans l’arène nous rejoint. |
| `finale_breach_aftermath:1` | Kestrel | Maelor est tombé le premier. Il n’a rien dit de plus. |
| `finale_breach_aftermath:2` | Sage Séraphine | L’entité est tombée à son tour. La brèche vacille, mais elle est encore ouverte. |
| `finale_raven_verdict:1` | Kestrel | Le champion du Corbeau est à terre. Ses lames ont glissé hors de sa portée. |
| `finale_wolf_verdict:1` | Kestrel | Le champion du Loup ne se relève pas. La foule hurle son nom, ou le nôtre. |
| `finale_phoenix_verdict:1` | Kestrel | Le champion du Phénix a posé un genou au sol. Sa flamme vacille encore. |
| `finale_raven_verdict:humiliated` | Marian | Les tribunes ont ri. Le Corbeau, lui, ne rira pas. |
| `finale_wolf_verdict:humiliated` | Marian | Il a quitté l’arène sous les huées. Le Loup a de la mémoire. |
| `finale_phoenix_verdict:humiliated` | Marian | Ses fidèles ont détourné les yeux. Le Phénix gardera cette honte. |
| `finale_epilogue_respect:allies` | Kestrel | Autour de la brèche, la compagnie tient la ligne jusqu’au bout. |
| `finale_epilogue_respect:seals` | Sage Séraphine | Quatre Sceaux, et la brèche refermée. |
| `finale_epilogue_respect:maelor` | Kestrel | Maelor n’est pas ressorti de la brèche. Elle s’est refermée sur lui, et les clans ne retiendront de lui qu’un nom qu’on ne prononce plus. |
| `finale_epilogue_respect:acclaim` | Kestrel | Les clans vous acclament. Ils se rassemblent sous votre bannière pour reconstruire ce que la brèche a brûlé. |
| `finale_epilogue_respect:clan` | Sage Séraphine | Notre clan avait perdu ses terres et sa place. Aujourd’hui, il retrouve son honneur, et devient un pilier de la nouvelle alliance. |
| `finale_epilogue_respect:seals~` | Sage Séraphine | Quatre Sceaux : le Sceau du Lion, qu’Alaric nous a confié. Le Sceau de l’Ours, que Borin nous a confié. Le Sceau du Dragon, que Kaelen nous a confié. Le Sceau du Scorpion, que le Grand Inquisiteur nous a confié. |
| `finale_epilogue_respect:civilians~` | Marian | Dans la foule qui vous acclame, il y a les civils sauvés de l’arène. |
| `finale_epilogue_fear:breach` | Sage Séraphine | La brèche se referme. Les Ombres Silencieuses sont vaincues, et personne ne s’en réjouit avec nous. |
| `finale_epilogue_fear:alone` | Kestrel | Autour de nous, aucune bannière alliée. Personne n’a voulu tenir la ligne à nos côtés. |
| `finale_epilogue_fear:seals` | Sage Séraphine | Quatre Sceaux, et la brèche refermée. |
| `finale_epilogue_fear:maelor` | Kestrel | Maelor n’est pas ressorti de la brèche. Elle s’est refermée sur lui. Pour les clans, il était des nôtres jusqu’au bout, et c’est aussi pour cela qu’ils nous craignent. |
| `finale_epilogue_fear:approach` | Kestrel | Les clans approchent. Ils ne viennent pas nous remercier. |
| `finale_epilogue_fear:seals~` | Sage Séraphine | Quatre Sceaux : le Sceau du Lion, qu’Alaric nous a confié. Le Sceau de l’Ours, que Borin nous a confié. Le Sceau du Dragon, que Kaelen nous a confié. Le Sceau du Scorpion, que le Grand Inquisiteur nous a confié. |
| `finale_epilogue_fear:civilians~` | Marian | Même les civils sauvés de l’arène nous regardent comme on regarde un incendie. |
| `finale_epilogue_balance:breach` | Sage Séraphine | La brèche se referme. Le monde tient encore, mais il ne sera plus jamais le même. |
| `finale_epilogue_balance:banners` | Kestrel | Les bannières des clans se tiennent à distance, et attendent. |
| `finale_epilogue_balance:seals` | Sage Séraphine | Quatre Sceaux, et la brèche refermée. |
| `finale_epilogue_balance:maelor` | Kestrel | Maelor n’est pas ressorti de la brèche. Elle s’est refermée sur lui, mais certains clans se demandent encore combien de ses conseils nous avons suivis. |
| `finale_epilogue_balance:why` | Sage Séraphine | Les clans nous respectent autant qu’ils nous craignent. |
| `finale_epilogue_balance:clan` | Sage Séraphine | Notre clan regagne une part de son honneur. Le reste, il faudra le mériter, dans un monde encore divisé. |
| `finale_epilogue_balance:seals~` | Sage Séraphine | Quatre Sceaux : le Sceau du Lion, qu’Alaric nous a confié. Le Sceau de l’Ours, que Borin nous a confié. Le Sceau du Dragon, que Kaelen nous a confié. Le Sceau du Scorpion, que le Grand Inquisiteur nous a confié. |
| `finale_epilogue_balance:civilians~` | Marian | Dans la capitale, les civils sauvés de l’arène parlent de nous avec gratitude. D’autres, avec méfiance. |

## N3. Lieux, objets et scènes découverts (33)

| Réplique | Attribuée à | Texte |
| --- | --- | --- |
| `refugee_trial:0a` | Kestrel | Une trentaine de personnes avancent sans chariot. Les plus forts portent les enfants, les autres traînent des couvertures où il n’y a déjà plus rien à manger. |
| `reserve_trail:0a` | Kestrel | Six chariots quittent la route principale sous escorte légère. Les marques effacées sur les bâches sont celles de Bois-Clair : grain, outils, remèdes et probablement la paie de la garnison. |
| `village_choice:1a` | Marian | Les blessés remplissent la chapelle, mais les flammes coupent la place en deux. Au nord, les captifs. Au sud, les réserves et les puits que les Serpents veulent empoisonner avant leur retraite. |
| `mystery_treasure:1` | Intendant Maelor | La marque des réfugiés est encore visible sous la boue. Les traces quittent la route vers le ruisseau : leurs propriétaires peuvent être morts… ou chercher encore ce chariot. Ses provisions, elles, couvriraient plusieurs jours de marche. |
| `post_young_dragon_roost:1` | Elara | La bête s’éloigne, blessée, et le nid cesse de luire. Sous les gemmes, les mêmes veines sombres que dans les ruines courent à travers la roche. |
| `bear_raven_traps:1` | Kestrel | Des fils tendus en travers du sentier, et de la poudre dans des outres sous les pierres. Ce sont des pièges du Corbeau, posés pour les patrouilles de l’Ours. |
| `bear_ancient_relic:1` | Kestrel | Cette galerie s’est effondrée il y a longtemps. Sous la poussière, un objet sculpté : un ours dressé, taillé dans une pierre sombre et sertie d’une gemme rouge. |
| `bear_raven_camp:1` | Kestrel | Le campement du Corbeau, abandonné en hâte. Les feux sont encore tièdes, les tentes renversées. |
| `bear_raven_camp:2` | Kestrel | Des ordres, pliés dans un coffre. La même écriture partout, la même signature : le Maître Espion. Celui qui dirigeait les mineurs recevait ses ordres de plus haut. |
| `bear_mountain_shrine:1` | Sage Séraphine | Un sanctuaire de l’Ours. Des offrandes laissées à la montagne : des outils de mineur, des pierres polies, une bourse de pièces anciennes. |
| `bear_ore_convoy:open` | Kestrel | Un convoi descend des galeries : des chariots bâchés, chargés de pierres noires qui ne brillent pas. Escorte légère, deux gardes et un conducteur. |
| `bear_ore_convoy:escort` | Kestrel | Les gardes ne s’enfuient pas. Ils se serrent autour des chariots, lames tirées. |
| `bear_sacred_mines:open` | Kestrel | L’entrée des galeries sacrées. Des tentes du Corbeau, des treuils, des chariots. Ils creusent encore, et leur chef surveille la descente. |
| `bear_dark_vein:open` | Kestrel | Le filon. Une veine noire dans la roche, qui ne renvoie pas la lumière des torches. Elle semble respirer, quand on la regarde trop longtemps. |
| `dragon_wolf_envoy:1` | Kestrel | Un guerrier du Loup, seul, sous un drapeau de trêve. Il a laissé son arme plantée dans la neige, loin de lui. |
| `dragon_wolf_traps:1` | Kestrel | Des collets d’acier sous la neige, en travers du sentier des pèlerins. Le Loup les a posés pour ceux qui montent prier le Dragon. |
| `dragon_captive_wolf:1` | Kestrel | Un guerrier du Loup, blessé, abandonné par les siens au bord des terrasses. Il est encore conscient. |
| `dragon_crystal_clues:1` | Sage Séraphine | Une paroi gravée par les anciens du Dragon. Elle parle du Cristal d’Écho : il tient l’équilibre des Pics, mais une main qui saurait le tourner pourrait en faire une arme. |
| `dragon_terrorized_village:1` | Marian | Des portes barricadées, des enfants cachés dans les granges. Ce hameau attend une attaque. |
| `dragon_terrorized_village:lyra_open_e` | Marian | Une femme sort de la grange la plus proche, une rapière à la main et de la suie jusqu’aux coudes. Les villageois s’écartent devant elle avec respect. |
| `dragon_wolf_lair:open` | Kestrel | Le repaire du Loup, creusé dans la paroi. Le Cristal brille au fond, posé sur un autel qui n’est pas celui du Dragon. Le chef du Loup le garde lui-même. |
| `dragon_shaman_traces:open` | Kestrel | Le camp du Loup, plus haut que le repaire, déserté en hâte. Une tente à l’écart des autres, pleine de cendres froides et de symboles tracés au sol. |
| `dragon_crystal_altar:open` | Kestrel | L’autel du Cristal, au sommet des Pics. La pierre est fendue, et une souillure noire suinte de la fente, comme de l’encre gelée. |
| `dragon_young_dragon:1` | Kestrel | Un nid dans la roche. Un jeune dragon, blessé, le flanc noirci par une souillure qui n’est pas une brûlure. |
| `scorpion_phoenix_faithful:1` | Kestrel | Des fidèles du Phénix gardent la route de leur temple. Ils ne portent pas d’armes, seulement des lampes allumées en plein jour. |
| `scorpion_sand_riddle:1` | Sage Séraphine | Une porte de pierre, couverte de signes anciens. Une énigme y est gravée. Les textes du Phénix en donnent la réponse à qui prend le temps de les lire. |
| `scorpion_warded_path:1` | Kestrel | Des sceaux de garde tracés au sol, en travers de la route des ruines. Le premier qui marche dessus s’embrase. |
| `scorpion_buried_library:1` | Kestrel | Une bibliothèque du Phénix, à moitié ensevelie. Le sable a gardé ses rouleaux mieux que n’importe quel gardien. |
| `scorpion_sacred_ashes:1` | Kestrel | Un sanctuaire creusé dans la roche. Les cendres sacrées du Phénix y couvent encore. Des braises rouges luisent sous la cendre grise. |
| `scorpion_scholars:1` | Kestrel | Un camp d’érudits du Scorpion sur la piste du temple. Ils ont attaché un fidèle du Phénix au pied d’une tente, et ils l’interrogent depuis l’aube. |
| `scorpion_phoenix_temple:open` | Kestrel | Le Temple du Phénix. Une flamme brûle au cœur de la nef, et le codex repose devant elle, gardé par le chef des gardiens en personne. |
| `scorpion_prophet_traces:open` | Kestrel | Une cellule à l’écart du temple, vidée en hâte. Des feuillets épars, couverts d’une écriture serrée qui n’est pas celle du Phénix. |
| `scorpion_corrupted_texts:open` | Kestrel | Une page arrachée au codex, cachée au fond du sanctuaire. Son encre est noire et froide, et ses lignes ne sont pas des prophéties. |

## N4. Veillées et résultats d’un choix (15)

| Réplique | Attribuée à | Texte |
| --- | --- | --- |
| `ate_first_refuge_watch:1` | Marian | Les feux sont bas. Derrière les palissades, les voyageurs échangent déjà des récits sur notre passage. Certains prononcent le nom du clan avec gratitude, d’autres comptent ce que notre marche leur a coûté. |
| `ate_first_refuge_watch:1~` | Marian | Les feux sont bas. Une famille arrivée après nous raconte que notre compagnie lui a vendu le chemin du refuge contre ses quarante dernières pièces. Le refuge écoute cette version avec une attention que notre bannière ne peut pas commander. |
| `ate_bois_clair_night_watch:1` | Villageoise de Bois-Clair | La nuit est tombée, mais personne ne dort. Les survivants dressent des listes : maisons perdues, familles retrouvées, réserves intactes ou dispersées. Votre décision est écrite entre chaque nom. |
| `ate_bois_clair_night_watch:1~` | Villageoise de Bois-Clair | La nuit est tombée sur des registres impossibles : Bois-Clair y apparaît à la fois secouru et abandonné aux réserves. Cette contradiction appartient au dossier désormais. Personne ne doit la lisser pour rendre notre route plus simple. |
| `refugee_trial:3b` | Kestrel | La colonne reprend sa marche sans nous. Une enfant retient la couleur de notre bannière. Que nous le voulions ou non, ce souvenir voyagera jusqu’au camp du Lion. |
| `bear_dark_vein:shattered` | Kestrel | La veine éclate en mille éclats ternes. Ce qu’elle était, nous ne le saurons plus. |
| `dragon_terrorized_village:raid` | Kestrel | Des torches sur le sentier, et des loups devant les hommes. Le Loup descend, comme chaque nuit. Cette fois, nous l’attendons. |
| `dragon_terrorized_village:extorted_night` | Kestrel | Le Loup a vu nos feux et il a tourné bride sans combattre. Pour cette nuit, du moins. |
| `dragon_crystal_altar:purged` | Kestrel | La souillure fond sous la flamme. L’autel est propre, et nous ne saurons jamais ce qu’elle était. |
| `scorpion_sand_riddle:solved` | Sage Séraphine | La réponse était dans le troisième texte. La porte s’ouvre sans un bruit, comme si elle nous attendait. |
| `scorpion_sand_riddle:forced` | Kestrel | Le mécanisme a cédé. Il y avait des pièces dans sa niche, une offrande oubliée. La porte, elle, ne se refermera plus. |
| `scorpion_warded_path:respected` | Sage Séraphine | Les sceaux s’éteignent un à un, sans fumée. Les fidèles du Phénix sauront que quelqu’un a respecté leur rite. |
| `scorpion_warded_path:broken` | Kestrel | Les sceaux ont volé en éclats. La route est ouverte, et noire de suie. |
| `scorpion_sacred_ashes:taken` | Marian | Maelor emporte une braise, rouge comme une gemme. Derrière nous, les cendres pâlissent. |
| `scorpion_corrupted_texts:burned` | Kestrel | La page se tord dans la flamme sans faire de fumée. Nous ne saurons jamais ce qu’elle ordonnait. |

## N5. À trancher (proposé : laisser au personnage) (11)

| Réplique | Attribuée à | Texte |
| --- | --- | --- |
| `pre_valmir_road:1` | Kestrel | La fumée de Bois-Clair passe maintenant au-dessus des pins. Entre elle et nous, la chaussée est ravagée : bêtes paniquées, chariots renversés et traces Serpent sur chaque talus. |
| `witnesses_on_road:0a` | Kestrel | Les survivants ont dressé leur camp loin du nôtre. Ils ont posté des veilleurs tournés vers la compagnie plutôt que vers la forêt. Ils craignent encore les Serpents, mais ils nous surveillent aussi. |
| `mystery_recruit:0a` | Kestrel | Un homme attend sous la lanterne verte sans porter les couleurs du Serpent. Il a déplacé leurs balises juste assez pour que nous voyions le piège avant d’y entrer. |
| `serpent_duelist_trial:3` | Intendant Maelor | La route se referme derrière vous. Le duelliste ne tombe pas, mais nous gagnons quelques heures de vie. |
| `old_shrine_event:1` | Sage Séraphine | Un vieux sanctuaire de bûcherons. La pierre est encore chaude et le foyer protège du vent. Nous pourrions y reprendre souffle sans rien déplacer. Le reliquaire, lui, contient assez de métal ancien pour être utile au clan. |
| `finale_capital_arrival:1` | Alistair | La capitale. Des rues entières en flammes, et la brèche ouverte au-dessus des toits. |
| `bear_raven_messenger:1` | Kestrel | Quelqu’un nous attend sous les sapins, à l’écart du sentier. Plumes noires sur l’épaule, mains bien visibles. Il veut qu’on le voie. |
| `bear_mountain_shrine:aldric_open_h` | Sage Séraphine | Quelqu’un veillait derrière l’autel. Un chevalier en armure claire, une masse posée sur les genoux. Il nous observe depuis notre arrivée. |
| `bear_ore_convoy:gunnar_open_r` | Kestrel | Quelqu’un nous suit depuis le pont. Un homme encapuchonné, un canon de poing à la ceinture et assez de poudre pour faire sauter une colline. |
| `scorpion_buried_library:morvan_open_r` | Kestrel | Un chevalier en armure noire est assis sur les marches ensablées, une faux contre l’épaule. Il nous regarde fouiller comme on regarde la pluie. |
| `scorpion_scholars:eldwin_open_a` | Kestrel | Un des érudits s’est tenu à l’écart pendant tout l’interrogatoire. Il nous rattrape sur la piste, un sceptre à la main et les doigts tachés d’encre. |
