# Vidéo de présentation du jeu — décision de l'opérateur (2026-12-27)

Statut : `ACTIVE`. Montage accepté par l'opérateur le 2026-12-28, publication à sa décision.

## OD-2026-12-27-A — une vidéo filmée dans le jeu, montée autour des combats et des décisions

**Ce que l'opérateur a demandé, mot à mot.**

- « bon il nous faudra une video de presentation avec des scenes runtime ( combat, map dialogue ) ainsi on peut presenter notre projets concretement »
- Après la proposition d'un déroulé de 90 secondes, en français, avec la musique du jeu et sans voix : « il faudra des effets de competences en combat pour mettre du rythme a notre video et de maniere generale des evenements decisionnel et impactant »

C'est le quatrième chantier annoncé le 2026-11-15 dans `AGENTS.md`, qui devait être cadré par une décision avant d'être ouvert.

## Le cadre

- **Tout est filmé dans le jeu**, scène par scène, avec les images, les effets, les sons et la musique du jeu. Rien n'est généré et aucune voix n'est ajoutée.
- **La vidéo reste hors du jeu** (OD-2026-10-24-A) : elle n'est ni livrée avec le jeu, ni commitée, ni chargée par lui. Les emplacements vidéo actifs restent à zéro.
- **Le combat porte le rythme** : les coupes suivent la mesure du thème de boss et chaque impact de compétence tombe sur un temps.
- **Les décisions portent le récit** : le vrai choix de Bois-Clair avec son prix, le village sauvé puis sacrifié, l'entrée des chefs, le jugement du Lion.
- **Seulement ce qu'un joueur peut faire** : les douze Ultimes des héros, fermés dans la campagne par contrat, n'apparaissent pas, et chaque boss n'utilise que ses propres compétences.
- **Aucune fin n'est montrée**, ni la confrontation finale, ni les épilogues.
- **Textes à l'écran** : le titre du jeu et quatre mots d'action (« Choisissez », « Explorez », « Combattez », « Préparez votre compagnie »), proposés à l'opérateur dans le déroulé. Toutes les autres paroles viennent des dialogues du jeu, sans changement.

## Le montage accepté

Le premier montage s'ouvrait sur trois grands coups de boss, avant Bois-Clair. L'opérateur l'a refusé : « je ne comprends pas les 4 premiers secondes.. on a des actions de combat puis transition brutale vers la scene de bois clair... qui a partir de la commence bien et s'enchaine comme on veut ». Ces trois plans sont retirés et la vidéo s'ouvre en fondu sur Bois-Clair. Elle dure 1 min 31 et l'opérateur l'a acceptée : « Oui, elle est bonne ».

Une prochaine vidéo du jeu s'ouvre donc sur une situation que le spectateur comprend, jamais sur des combats sans contexte.

## La version anglaise (2026-12-28)

L'opérateur a demandé : « la video devrait etre en anglais aussi ». La version française reste, et une version anglaise reprend le même montage, plan par plan et sur la même musique. Tous les plans qui portent du texte sont refilmés dans le jeu réglé en anglais (choix, carte, registre, menus, combats, écran titre). Les cinq textes ajoutés deviennent « Choose », « The Way of the Seals », « Explore », « Fight » et « Prepare Your Company ».

Ce tournage a relevé dix textes jamais traduits dans le jeu anglais, corrigés le même jour : huit noms de classe (« Rôdeur » → « Ranger », « Lancier » → « Lancer », « Milicien lancier », « Milicien frondeur », « Chef des mineurs », « Chef du Loup », « Chef des gardiens », « Entité ») et deux mots qui flottent en combat (« SOUFFLE » → « BREATH », « PERCE » → « PIERCE »). L'extracteur ignorait `className`, qu'il prenait pour une classe CSS : une valeur qui commence par une majuscule est désormais un texte du joueur.

Vus de près, les plans anglais ont montré d'autres défauts du jeu, corrigés à la source le même jour :

- **Lignes de compétence.** « Damage Physical, power 12 » devient « Physical damage, power 12 ». Une ligne faite de morceaux joints par « · » est maintenant coupée à ces points avant toute autre lecture (`src/i18n/i18n.ts`) : 124 des 450 descriptions de compétences étaient à l'envers, plus aucune ne l'est.
- **Textes restés en français.** Le bouton « Afficher stats / Masquer stats », « 0 / 4 prêtes » au déploiement, la ligne des coups chargés (« perce 50% END · préc +10% »), le don « Garde Brisée », la description de l'objet qui relève un allié, « devient » et « accorde » dans la fiche des armes, et les filtres lus par les lecteurs d'écran à la boutique et à la forge. L'extracteur prenait une phrase avec « 20% » pour un style CSS.
- **Choix de dialogue.** Les réponses anglaises, plus longues, passaient sur le bas de la boîte de dialogue. La boîte se place maintenant toujours au-dessus de la liste, quelle que soit sa hauteur. Sur PC, le placement français mesuré ne change pas. En 390 × 844, la liste mordait aussi de quelques pixels en français : c'est corrigé.

Une recherche automatique de français sur les écrans anglais (titre, étape, compagnie, boutique, compétences, repos, déploiement, tour de combat) ne trouve plus rien. Elle ne couvre ni tous les dialogues ni tous les plateaux.

Le même jour, l'opérateur demande que le titre du jeu soit en anglais dans les deux langues ([OD-2026-12-28-A](TITLE_AND_ALARIC_OPERATOR_DECISION_2026-12-28.md)). La vidéo française est remontée avec « The Way of the Seals » au carton, et l'écran titre sans phrase est refilmé pour les deux vidéos. Alaric et le Champion du Lion ne font plus qu'un (même décision) : le seul plan où se lisait « Champion du Lion », l'Exécution à 1 min 08, est refilmé dans les deux langues avec « Alaric », calé sur le même instant. Tout le reste du montage accepté est identique.

## Ce qui reste à l'opérateur

Juger la version anglaise et décider où les deux vidéos seront publiées. Aucune publication n'est faite sans son ordre.
