# Révélations des élites en tableaux animés — décision de l'opérateur (2026-12-20)

Statut : `APPROVED` par l'opérateur le 2026-12-20 : les dix rencontres, un plan court de 8 à 10 s, le squelette gardé comme créature, l'amendement 1.28.0 et le pilote du champion du Corbeau (« Approuver et appliquer »). Cette décision suit [OD-2026-12-15-C](BOSS_REVEALS_OPERATOR_DECISION_2026-12-15.md), où les élites avaient été laissées de côté « pour l'instant » ; l'opérateur les a demandées (« Les élites ») une fois les treize révélations de Boss livrées. Le pilote est construit ; sur l'acceptation de sa manière (« Construis les neuf », 2026-12-20) les neuf autres le sont aussi, dans le jeu et la salle QA.

## OD-2026-12-20-A — La mise en scène des élites que le clan affronte

**Pourquoi un amendement** : le contrat 1.27.0 ne couvre que treize combats de Boss, nommés, et deux moments (avant ou après le dialogue d'avant-combat), et dit qu'un combat hors de sa liste, élites comprises, n'a pas de révélation. Un élite n'a ni dialogue d'avant-combat ni peinture à lui. Le jeu de contrats **1.28.0** (`PRODUCTION-CONTRACTS-ELITE-REVEALS-1`) liste dix élites, ajoute un troisième moment, « à l'ouverture du combat », et fixe le rapport de taille de l'élite. Même procédure que 1.27.0 : relecture indépendante par `contracts-guardian`, commit d'amendement, puis commit qui note le SHA comme base immuable, puis construction.

## Ce que l'opérateur a décidé

- **Périmètre : les dix rencontres** (les trois champions du Tournoi et sept rencontres optionnelles ou de l'acte final). Les **sept gardiens de coffre** (`bear_guardian_foreman`, `bear_guardian_depths`, `dragon_guardian_champion`, `dragon_guardian_wyrm`, `scorpion_guardian_flamekeeper`, `scorpion_guardian_zealot`, `finale_guardian_ramparts`) restent sans révélation : leur écran de défi les annonce déjà. De même `finale_last_stand` (« Seuls contre tous »), `finale_arena_assault` et `finale_breach`.
- **Forme : un seul plan court de 8 à 10 s, aucun mot.** L'élite entre en marchant sur la peinture du lieu, ses compagnons avec lui, la caméra les suit et se pose. Même fondu partagé (`figureFadeIn`, 1,4 s), même rideau noir avant et après, même commande de saut (clic, Entrée, Échap, manette). Le mouvement réduit tient la caméra. Le contrat autorise jusqu'à 12 s, en un ou deux plans.
- **Squelette** de `bear_gallery_guardians` : gardé comme une créature du bestiaire, comme les bêtes (il montre un crâne, et non le visage d'un personnage).
- **Pilote** : `finale_raven_bout_reveal`, jugé en mouvement par l'opérateur avant les neuf autres.

## Les dix révélations (tableau des faits approuvé)

Chacune joue **une seule fois**, à l'ouverture en direct du combat, sur une **peinture approuvée existante du lieu**. Élite et compagnons sont ceux que la table de combat nomme, l'élite en premier, avec leurs sprites approuvés ; les ennemis de clan et les soutiens que RunSystem ajoute à un combat de l'acte final ne sont pas dessinés. Elle ne montre que les faits de la colonne « Faits montrés ».

| Identifiant | Combat | Peinture | Élite et compagnons | Faits montrés | Laissé au combat |
| --- | --- | --- | --- | --- | --- |
| `finale_raven_bout_reveal` | `finale_raven_bout` | `finale_pre_serpent_final` | `raven_champion`, `raven_scout` | L'arène vide sous les bannières, le champion du Corbeau qui entre par la grande herse, un éclaireur derrière lui | Tout l'affrontement et le verdict |
| `finale_wolf_bout_reveal` | `finale_wolf_bout` | `finale_pre_serpent_final` | `wolf_champion`, `wolf_hunter` | L'arène, le champion du Loup qui entre, un chasseur à ses côtés | Idem |
| `finale_phoenix_bout_reveal` | `finale_phoenix_bout` | `finale_pre_serpent_final` | `phoenix_champion`, `phoenix_guardian` | L'arène, le champion du Phénix qui entre, un gardien à ses côtés | Idem |
| `bear_corrupted_beast_reveal` | `bear_corrupted_beast` | `bear_dark_vein` | `corrupted_beast`, `cave_rat` | La veine sombre des galeries aux lampes, la bête corrompue qui sort de l'ombre des étais, un rat des caves | L'affrontement |
| `bear_gallery_guardians_reveal` | `bear_gallery_guardians` | `bear_dark_vein` | `depth_beast`, `skeleton`, `cave_rat` | La même veine, la bête des profondeurs qui avance entre les chariots, un squelette et un rat des caves derrière elle | L'affrontement |
| `dragon_corrupted_wyrm_reveal` | `dragon_corrupted_wyrm` | `dragon_young_dragon` | `shadow_wyrm`, `cave_rat` | Le sentier qui monte au nid sur la falaise, le wyrm corrompu qui descend les rochers, un rat des caves | L'affrontement |
| `dragon_shadow_touched_reveal` | `dragon_shadow_touched` | `dragon_shaman_traces` | `corrupted_beast`, `wolf` ×2 | Le camp aux tentes et aux signes noirs, la bête sous l'emprise des Ombres qui en sort, deux loups à ses flancs | L'affrontement |
| `scorpion_flamekeeper_reveal` | `scorpion_flamekeeper` | `scorpion_sacred_ashes` | `phoenix_flamekeeper`, `phoenix_guardian` | Le brasier des cendres sous son phénix de pierre, le gardien de flamme qui se place devant lui, un gardien du Phénix à ses côtés | L'affrontement |
| `scorpion_lost_faithful_reveal` | `scorpion_lost_faithful` | `scorpion_phoenix_faithful` | `shadow_zealot`, `venom_serpent`, `forest_spider` | La piste de pierres entre les stèles du Phénix, le zélote des Ombres qui avance sur la piste, un serpent et une araignée près de lui | L'affrontement |
| `finale_demon_square_reveal` | `finale_demon_square` | `finale_trapped_citizens` | `demon_brute`, `breach_demon` | La place en ruines, les gravats et le ciel de fumée, le démon brutal qui franchit les décombres, un démon de la brèche derrière lui | L'affrontement |

## Règles de construction

- **Déclenchement** : une seule fois par partie dans la session, à l'ouverture en direct du combat. Une rencontre de carte lancée par le joueur la joue ; un combat du Tournoi la joue quand la compagnie y vient en direct de la scène d'avant (l'arrivée au Tournoi pour le premier, le verdict du champion précédent pour les suivants). Un revisit, un rechargement, une reprise et un nouvel essai après une défaite vont droit au combat. Aucun champ de sauvegarde, rien de transitoire sérialisé, aucune vérité de jeu touchée.
- **Taille** (OD-2026-12-15-B) : lue sur la peinture, jamais à l'œil. Un élite humain à 1,1 à 1,2 fois une personne debout au même sol (1,15 prévu), un compagnon humain à 1, une créature à l'échelle de sa planche, réduite si elle écrase la scène. Les pieds sur le sol peint (`floorY` par peinture, vérifié à la construction et testé).
- **Visages** : tous les sprites humanoïdes d'élite ont casque, capuchon ou masque (relus sur planche) ; un sprite humain qui montrerait un visage serait signalé et sa révélation ne jouerait pas.
- **Son** : humeur et partie lues par les tables existantes à partir du dialogue de la peinture, sans nouvelle clé, piste ni cue ; la musique de combat démarre avec le combat. Les voix restent DEFERRED.

## Limites honnêtes

- Les sprites d'élite sont des figures de combat : leur finesse est celle du jeu, pas celle d'une peinture.
- Les peintures sont celles du lieu, non des peintures d'élite : la même peinture sert les deux rencontres des galeries de l'Ours et les trois champions du Tournoi. Une peinture dédiée serait une commande de l'opérateur, hors de ce chantier (aucune image n'est générée).
- Plusieurs peintures n'ont pas de repère mesurable (le sentier au nid, la piste du désert, la place) : leurs tailles sont posées contre leur architecture et à valider en mouvement.
- Le rythme, l'ambiance et le jugement artistique restent à l'opérateur ; seuls des plans fixes peuvent être jugés par moi.
- Les petites créatures sont réduites pour ne pas disparaître ni écraser le plan (le rat à 0,6, l'araignée à 0,8, le serpent à 0,7) et la brute démoniaque à 0,85 : le reste est à l'échelle de sa planche. Ces rapports sont à valider en mouvement.
- La place en ruines est sombre et les démons le sont aussi : leur lisibilité tient à l'éclairage du lieu, que je n'ai pas poussé au-delà de la peinture.
