# Moments à enjeu en tableaux animés — décision de l'opérateur (2026-12-15)

Statut : `APPROVED` par l'opérateur le 2026-12-15 (« Approuver et appliquer » : le tableau des neuf moments, le remplacement d'« Avant les épilogues » par la confrontation avec Maelor, et le pilote). L'amendement 1.26.0 est écrit dans les contrats, relu par `contracts-guardian` (sans bloquant) ; son SHA devient la base immuable dans le commit suivant. Le jeu ne joue encore aucun de ces moments : le pilote est en construction.

## OD-2026-12-15-A — Moments à enjeu

**Demande de l'opérateur** : « continuer à intégrer quelques cutscenes runtime dans le jeu à des endroits essentiels du jeu, comme celui de Bois-Clair, afin de mettre en avant les enjeux ou finalités importantes ».

**Choix de l'opérateur** (2026-12-15)

| Question | Réponse |
| --- | --- |
| Moments | « Les fourches » (défendre ou prendre les mines, le repaire, le temple) et « La fin de l'acte final » |
| Forme | « Silencieux, comme Bois-Clair » : lumière, figures et caméra, aucun mot à l'écran, donc rien à faire approuver mot pour mot |
| Méthode | « Un pilote d'abord » : un seul moment, jugé en mouvement, avant les huit autres |

**Déjà en jeu** (ne change pas) : Bois-Clair (arrivée, sauvé, sacrifié), le jugement et l'audience d'Alaric, les deux fins de route du Lion, l'arrivée et les deux issues de chaque plateau, la trahison du Tournoi, les trois épilogues, les quatre entrées de chapitre.

## Les neuf moments (tableau des faits à approuver)

Chacun joue **avant** le dialogue nommé, sur **la peinture approuvée de ce dialogue**, une seule fois, à la première ouverture en direct de ce dialogue (jamais à la reprise, au rechargement ni à la reprise de partie). Aucun mot à l'écran. Trente secondes au plus. Quatre acteurs au plus, pris parmi ceux que le dialogue place déjà sur les lieux, visages couverts (OD-2026-11-11-G). Chaque moment ne montre que des faits déjà établis à ce point de la route, jamais ce que le dialogue dit en premier, jamais le choix, la conséquence ou le verdict qu'un autre propriétaire résout.

| Identifiant | Avant le dialogue | Peinture | Faits montrés | Laissé au dialogue |
| --- | --- | --- | --- | --- |
| `bear_mines_defense_moment` | `bear_mines_defense_aftermath` | « les galeries rendues à l'Ours » | Les galeries des mines sacrées après le combat, treuils et chariots, lampes qui se rallument, la compagnie debout au milieu | Le cri des mineurs, Borin, le commanditaire du Corbeau |
| `bear_mines_seizure_moment` | `bear_mines_seizure_aftermath` | « le filon sombre aux mains de la compagnie » | Le filon sombre à nu dans la galerie, la compagnie à son pied, la poussière et la lueur du minerai | La bannière plantée, la phrase de Maelor, la réplique de Marian |
| `dragon_lair_assault_moment` | `dragon_lair_assault_aftermath` | « le Cristal d'Écho repris » | Le repaire du Loup, le Cristal d'Écho au fond, sa lueur sur la glace, la compagnie devant | Les mots de Séraphine sur le Cristal, le fuyard par le fond du repaire |
| `dragon_lair_seizure_moment` | `dragon_lair_seizure_aftermath` | « le Cristal aux mains de la compagnie » | Le repaire, le Cristal d'Écho à portée de la compagnie, sa lueur | La phrase de Maelor, la réponse de Marian |
| `scorpion_temple_assault_moment` | `scorpion_temple_assault_aftermath` | « le codex pris pour le Grand Inquisiteur » | La nef du temple, les braseros, le codex sur son pupitre, la compagnie | Les pages chaudes, la cellule vidée |
| `scorpion_temple_seizure_moment` | `scorpion_temple_seizure_aftermath` | « le codex aux mains de la compagnie » | La nef, les braseros, le codex à portée de la compagnie | La phrase de Maelor, la réponse de Marian |
| `finale_arena_chaos_moment` | `finale_arena_chaos` | « les démons dans l'arène et la foule qui fuit » | L'arène, la brèche au-dessus, les démons qui en sortent, la foule des tribunes qui se presse vers les portes, la compagnie sur le sable | Le choix de couvrir la fuite ou de fuir, toute conséquence pour la foule, le champion changé en démon |
| `finale_breach_confrontation_moment` | `finale_breach_confrontation` | « Maelor au cœur de la brèche » | La capitale en flammes, la brèche ouverte au-dessus des toits, Maelor en son cœur, la compagnie qui approche | Les mots de Maelor, ce qui se tient derrière lui |
| `finale_breach_aftermath_moment` | `finale_breach_aftermath` | « la brèche vacille après la chute de l'entité » | La brèche qui vacille mais reste ouverte, la lumière qui change, la compagnie debout | La chute de Maelor et de l'entité (première réplique), la fermeture de la brèche |

**À trancher** : « Avant les épilogues » (`finale_act_end`), que j'avais cité en décrivant « La fin de l'acte final », est **retiré** de la liste. Sa peinture, « la capitale au matin », est déjà celle des trois moments d'épilogue qui jouent juste après : le moment aurait répété la même image quelques secondes avant. Je propose à sa place **la confrontation avec Maelor** (`finale_breach_confrontation_moment`). Si tu préfères une autre fin de l'acte (les habitants sous les décombres, la dernière veillée), dis-le : la liste se change avant l'amendement, pas après.

**Pilote proposé** : `bear_mines_seizure_moment` (« Le filon pris »), l'équivalent, pour la force, de Bois-Clair sacrifié : prendre pour soi ce qui appartient à l'Ours, avec l'avertissement de Marian qui suit. Les huit autres suivent le même procédé une fois la manière jugée.

## Amendement appliqué (set 1.26.0, `PRODUCTION-CONTRACTS-STAKES-MOMENTS-1`)

Le texte qui fait foi est celui de [PRESENTATION_AND_MEDIA](../contracts/PRESENTATION_AND_MEDIA.md), section « Stakes moments — OD-2026-12-15-A » (avec la preuve exigée dans [AUTHORING_AND_QA](../contracts/AUTHORING_AND_QA.md), la fiche du manifeste et le README), et non une copie ici. Il rétrécit une troisième fois les deux règles de la retraite (« Stop new cinematic … production, including pilot generalization » et « No video delay or empty replacement interlude ») pour ces neuf moments seulement.

Ce que la relecture indépendante a fait préciser, sans bloquant : les deux règles de la retraite nommées en tête de section, la phrase de renvoi de la retraite mise à jour, la fiche du manifeste qui cite aussi les entrées de chapitre, une puce de mouvement (mouvement réduit, 0,5 s, 4 s), la foule de l'arène classée en figurants existants avec aucune figure adverse dessinée (les démons, le champion et l'entité n'apparaissent que tels que la peinture les montre), aucun décor ajouté au dialogue, et les tests de plafonds, de sprites existants et d'absence de nouvelle clé sonore.

## Ce qui reste, dans l'ordre

1. Fait : approbation par l'opérateur du tableau, de la liste et du pilote.
2. Amendement 1.26.0 appliqué aux contrats et validé (`npm run contracts:validate`), puis SHA consigné comme base immuable ; la décision ajoutée à `OPERATOR_DECISIONS.md` et à `AGENTS.md`.
3. Pilote `bear_mines_seizure_moment` : branchement sur le point d'ouverture du dialogue, mouvement normal et réduit, Passer, Échap, manette, repli, tests, vérification dans le navigateur.
4. Jugement de l'opérateur, puis les huit autres moments.
