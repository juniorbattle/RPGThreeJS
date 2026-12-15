# Présence des personnages dans les cutscenes — décision de l'opérateur (2026-12-15)

Statut : `APPROVED` par l'opérateur le 2026-12-15, sur ses propres mots, après avoir vu les images des moments à enjeu.

## OD-2026-12-15-B — Taille et apparition des personnages

**Demande de l'opérateur** : « les personnes semblent parfois trop petit dans leur environnement, il faut bien optimiser cet aspect », et **règle ajoutée** : « lors de l'apparition des personnages dans les cutscenes, on peut intégrer un fade in progressif pour optimiser leur entrée dans toutes les cutscenes avec la présence de personnages, ce qui rend plus stylé ».

### Règle permanente

1. **Apparition progressive.** Tout personnage qui entre dans une cutscene (tableau animé, séquence d'entrée de plateau, séquence d'ouverture, moment à enjeu) apparaît par un fondu progressif, jamais d'un coup. Une seule durée pour tous : `FIGURE_FADE_IN_SECONDS` (1,4 s) et une seule courbe, `figureFadeIn` (`src/ui/opening/openingLayer.ts`). Elle vaut pour celui qui marche, celui qui est déjà là, les figurants debout et les marcheurs de passage. En mouvement réduit, ils apparaissent là où ils se tiennent, avec la même durée et la même courbe.
2. **Taille.** Dans un plan qui montre la compagnie, chaque personnage mesure au moins 30 % de la hauteur de l'image à l'écran (le plan large de la trahison, voulu large pour montrer les bannières de l'arène, au moins 20 %). Le levier est la `presence` de la scène (`MomentScene.presence`, un multiplicateur de la profondeur pour les acteurs seulement), jamais l'échelle globale `LIVING_STATURE`, pour ne pas toucher aux scènes déjà validées.

### Ce qui change

- Fondu : actors 0,6 s → 1,4 s ; figurants debout 1,2 s → 1,4 s ; marcheurs de passage 0,12 de leur course → 1,4 s ; héros de l'ouverture 0,5 / 0,9 s → 1,4 s. Les sorties (ouverture) gardent leur durée.
- Taille : `presence` posée sur les scènes des moments de l'Ours, du Dragon, du Scorpion, de l'acte final, des neuf moments à enjeu et des séquences d'entrée (1,1 à 1,9 selon la peinture). Les scènes de Bois-Clair, du jugement du Lion, de l'audience d'Alaric et des deux fins de route du Lion ne changent pas de taille (déjà validées) ; leur fondu suit la règle.
- Garde-fou : `src/ui/living/figurePresence.test.ts` (taille minimale par plan, courbe et durée du fondu, marche, immobile, mouvement réduit).

### Hors périmètre

Aucun contrat touché (le mouvement réduit « fait apparaître les figures là où elles se tiennent » était déjà dit), aucun dialogue, aucune image générée, aucune sauvegarde. À juger en jeu par l'opérateur : la taille de chaque plan et le rythme du fondu ; un levier par scène (`presence`) permet de retoucher une peinture seule.
