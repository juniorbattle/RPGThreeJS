# Présence des personnages dans les cutscenes — décision de l'opérateur (2026-12-15)

Statut : `APPROVED` par l'opérateur le 2026-12-15, sur ses propres mots, après avoir vu les images des moments à enjeu.

## OD-2026-12-15-B — Taille et apparition des personnages

**Demande de l'opérateur** : « les personnes semblent parfois trop petit dans leur environnement, il faut bien optimiser cet aspect », et **règle ajoutée** : « lors de l'apparition des personnages dans les cutscenes, on peut intégrer un fade in progressif pour optimiser leur entrée dans toutes les cutscenes avec la présence de personnages, ce qui rend plus stylé ».

### Règle permanente

1. **Apparition progressive.** Tout personnage qui entre dans une cutscene (tableau animé, séquence d'entrée de plateau, séquence d'ouverture, moment à enjeu) apparaît par un fondu progressif, jamais d'un coup. Une seule durée pour tous : `FIGURE_FADE_IN_SECONDS` (1,4 s) et une seule courbe, `figureFadeIn` (`src/ui/opening/openingLayer.ts`). Elle vaut pour celui qui marche, celui qui est déjà là, les figurants debout et les marcheurs de passage. En mouvement réduit, ils apparaissent là où ils se tiennent, avec la même durée et la même courbe.
2. **Taille : à l'échelle de la peinture.** Un personnage se lit contre les objets de sa peinture (une porte, une arche, un escalier), pas contre l'écran : environ 1,75 m contre une porte d'environ 3 m, à la même ligne de sol. Là où la peinture a une référence mesurée, la profondeur de la scène, sa `presence` et la stature (`LIVING_STATURE`) donnent cette taille à 0,9 à 1,3 fois près (le 1,3 est la marge « un peu plus grand que nature » que la stature accorde déjà). La référence est écrite dans `figurePresence.test.ts` (porte de l'arène à 113 px au pied du mur, y 718 ; porte de l'arène en flammes à 127 px, y 752). Pour qu'un plan reste présent à la bonne échelle, on rapproche la compagnie de la caméra (la perspective la grandit) et on resserre le cadrage, jamais on ne gonfle les personnages. Là où la peinture n'a pas de référence, l'échelle que l'opérateur a validée reste.

### Ce qui change

- Fondu : actors 0,6 s → 1,4 s ; figurants debout 1,2 s → 1,4 s ; marcheurs de passage 0,12 de leur course → 1,4 s ; héros de l'ouverture 0,5 / 0,9 s → 1,4 s. Les sorties (ouverture) gardent leur durée.
- Arène de la finale (« La finale gagnée ») : les trois personnages dépassaient les portes de côté (97 px contre 113 px de porte, soit 1,5 fois trop grands). Profondeur recalée sur la porte (66 px pour 1,75 m, 75 px avec la stature), compagnie avancée sur le sable (y 800) et cadrage resserré en fin de plan (zoom 1,4).
- Arène en flammes : le premier agrandissement (1,4) les faisait 1,8 fois trop grands ; retiré, l'échelle d'origine tombe juste sur la porte.
- Repaires du Dragon (assaut et prise) : trop petits contre leur escalier ; `presence` 1,75, et la compagnie de la prise écartée pour ne plus se chevaucher.
- Séquences d'entrée de plateau : `presence` 1,3 sur les routes (aucun repère mesurable).
- Les autres scènes déjà validées (Bois-Clair, jugement et audience du Lion, fins de route, moments de l'Ours, du Dragon, du Scorpion et de l'acte final, moments à enjeu de l'Ours, du Scorpion et de la brèche) gardent leur échelle ; un premier passage les avait grossies sans repère, il est annulé.
- Garde-fou : `src/ui/living/figurePresence.test.ts` (taille contre la porte, compagnie de l'arène sur le sable, courbe et durée du fondu, marche, immobile, mouvement réduit).

### Hors périmètre

Aucun contrat touché (le mouvement réduit « fait apparaître les figures là où elles se tiennent » était déjà dit), aucun dialogue, aucune image générée, aucune sauvegarde. À juger en jeu par l'opérateur : la taille de chaque plan et le rythme du fondu ; un levier par scène (`presence`) permet de retoucher une peinture seule.
