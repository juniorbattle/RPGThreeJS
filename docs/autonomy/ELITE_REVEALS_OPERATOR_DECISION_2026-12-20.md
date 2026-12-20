# Révélations des élites en tableaux animés — proposition à l'opérateur (2026-12-20)

Statut : `PROPOSED`, en attente de l'approbation de l'opérateur. Rien n'est construit, aucun contrat n'est touché. Cette proposition suit [OD-2026-12-15-C](BOSS_REVEALS_OPERATOR_DECISION_2026-12-15.md), où les élites avaient été laissées de côté « pour l'instant » ; l'opérateur les demande maintenant (« Les élites »), les treize révélations de Boss étant livrées.

## OD-2026-12-20-A — La mise en scène des élites que le clan affronte

**Pourquoi un amendement** : le contrat 1.27.0 (« Boss reveals ») ne couvre que les treize combats de Boss, nommés, et deux moments de déclenchement (avant le dialogue d'avant-combat, après lui). Un élite n'a ni dialogue d'avant-combat ni peinture à lui. Il faut donc un nouveau jeu de contrats, **1.28.0** (`PRODUCTION-CONTRACTS-ELITE-REVEALS-1`), approuvé par l'opérateur, avec une liste exhaustive d'élites, un troisième moment de déclenchement (« à l'ouverture du combat », pour un combat sans dialogue) et le rapport de taille de l'élite. Je ne le rédige qu'après ton accord, comme pour 1.27.0 (relecture par `contracts-guardian`, commit de base immuable, puis construction).

## Les dix-sept élites que le jeu connaît (après-démo)

Les combats de rang `elite` des quatre plateaux (le contenu du Lion, démo, est gelé). L'élite est le premier ennemi de la table du combat, ses compagnons sont les suivants (quatre figures au plus, jamais la compagnie). Les peintures sont des peintures approuvées existantes, choisies pour le lieu du combat ; je les ai toutes regardées sauf `bear_sacred_mines`, que je n'utilise pas.

| Famille | Combat | Élite et compagnons | Peinture proposée (lieu du combat) |
| --- | --- | --- | --- |
| Tournoi | `finale_raven_bout` | `raven_champion`, `raven_scout` | l'arène (la peinture de `finale_pre_serpent_final`) |
| Tournoi | `finale_wolf_bout` | `wolf_champion`, `wolf_hunter` | l'arène |
| Tournoi | `finale_phoenix_bout` | `phoenix_champion`, `phoenix_guardian` | l'arène |
| Rencontre | `bear_corrupted_beast` | `corrupted_beast`, `cave_rat` | `bear_dark_vein` (galeries, la veine sombre) |
| Rencontre | `bear_gallery_guardians` | `depth_beast`, `skeleton`, `cave_rat` | `bear_dark_vein` |
| Rencontre | `dragon_corrupted_wyrm` | `shadow_wyrm`, `cave_rat` | `dragon_young_dragon` (le sentier au nid) |
| Rencontre | `dragon_shadow_touched` | `corrupted_beast`, `wolf` ×2 | `dragon_shaman_traces` (le camp et ses signes) |
| Rencontre | `scorpion_flamekeeper` | `phoenix_flamekeeper`, `phoenix_guardian` | `scorpion_sacred_ashes` (le brasier des cendres) |
| Rencontre | `scorpion_lost_faithful` | `shadow_zealot`, `venom_serpent`, `forest_spider` | `scorpion_phoenix_faithful` (la piste de pierres dans le désert) |
| Rencontre | `finale_demon_square` | `demon_brute`, `breach_demon` | `finale_trapped_citizens` (la place en ruines) |
| Gardien de coffre | `bear_guardian_foreman` | `raven_foreman`, `raven_miner`, `raven_scout` | `bear_raven_traps` (le col et ses pièges) |
| Gardien de coffre | `bear_guardian_depths` | `depth_beast`, `cave_rat` ×2 | `bear_dark_vein` |
| Gardien de coffre | `dragon_guardian_champion` | `wolf_champion`, `wolf_raider`, `wolf` | `dragon_wolf_traps` (l'escalier de neige aux chaînes) |
| Gardien de coffre | `dragon_guardian_wyrm` | `shadow_wyrm`, `young_wyrm` ×2 | `dragon_young_dragon` |
| Gardien de coffre | `scorpion_guardian_flamekeeper` | `phoenix_flamekeeper`, `phoenix_guardian`, `venom_serpent` | `scorpion_sacred_ashes` |
| Gardien de coffre | `scorpion_guardian_zealot` | `shadow_zealot`, `phoenix_guardian`, `forest_spider` | `scorpion_phoenix_faithful` |
| Gardien de coffre | `finale_guardian_ramparts` | `demon_brute`, `breach_demon` ×2 | `finale_capital_arrival` (la capitale en feu) |

**Visages** : tous les sprites humanoïdes d'élite ont casque, capuchon ou masque (relus sur planche). Les bêtes et le démon sont des créatures. Une exception à signaler : le **squelette** de `bear_gallery_guardians` montre un crâne ; je le tiens pour une créature (comme les bêtes), pas pour un visage de personnage, mais c'est ton jugement, et à défaut je le retire de la révélation.

## Ce que je propose

- **Quel périmètre (ta décision).** Recommandé : **les dix rencontres** (les trois champions du Tournoi et les sept rencontres optionnelles ou de l'acte final). Ce sont les combats que le joueur choisit ou que l'histoire pose. Les **sept gardiens de coffre** sont des combats optionnels déjà annoncés par l'écran de défi (condition, coffre, gemme rouge) : je propose de les laisser pour une fois suivante. Alternatives : les dix-sept, ou les trois champions seuls.
- **Une forme plus courte que celle des Boss : un seul plan de 8 à 10 s, aucun mot.** L'élite entre en marchant sur la peinture du lieu, ses compagnons avec lui, la caméra les suit et se pose. Pas de plan de lieu séparé : un élite est une rencontre, pas une scène. Le même fondu partagé (`figureFadeIn`, 1,4 s), le même rideau noir avant et après, la même commande de saut (clic, Entrée, Échap, manette), le mouvement réduit tient la caméra. Alternative : les deux plans des Boss (17 s).
- **Déclenchement** : une seule fois par partie dans la session, à l'ouverture en direct du combat (le joueur a choisi le combat sur la carte, ou la scène vivante du Tournoi vient de finir). Une reprise, un rechargement ou un combat repris après une défaite vont droit au combat. Le crochet est déjà là (`startCombat` en direct) ; il ne lui manque que le troisième moment. Aucun champ de sauvegarde, rien de transitoire sérialisé, aucune vérité de jeu touchée.
- **Taille** (OD-2026-12-15-B) : lue sur la peinture, jamais à l'œil, comme pour les Boss : le garde humain à 1 fois un héros, le champion humain d'élite à **1,15 fois** (entre le garde et le Boss à 1,25), les bêtes à l'échelle de leur planche (réduite si elle écrase la scène), la garde de ligne du sol (`floorY`) par peinture, enforcée à la construction et testée.
- **Ordre** : un pilote d'abord (le champion du Corbeau, la première des trois épreuves, sur l'arène, une architecture mesurée), jugé en mouvement, puis les autres sur ton accord de manière.
- **Son** : humeur et partie du dialogue par les tables existantes, sans nouvelle clé, piste ni cue ; les voix restent DEFERRED.

## Limites honnêtes

- Les sprites d'élite sont des figures de combat : leur finesse est celle du jeu, pas celle d'une peinture.
- Les peintures sont celles du lieu, pas des peintures d'élite : une bête de la veine paraît dans les galeries déjà vues (la même peinture sert deux combats de l'Ours). Une peinture dédiée serait une commande de l'opérateur, hors de ce chantier (aucune image n'est générée).
- Quelques peintures n'ont pas de repère mesurable (le désert, le nid) : leurs tailles sont posées contre leur architecture et à valider en mouvement.
- Le rythme, l'ambiance et le jugement artistique restent à l'opérateur ; seuls des plans fixes peuvent être jugés par moi.

## À trancher

1. Le périmètre : les dix rencontres (recommandé), les dix-sept, ou les trois champions du Tournoi.
2. La forme : un plan court de 8 à 10 s (recommandé) ou les deux plans des Boss.
3. Le squelette de `bear_gallery_guardians` : gardé comme créature (recommandé) ou retiré.
4. L'approbation de l'amendement 1.28.0 et du pilote (le champion du Corbeau).
