# Cohérence des effets de compétences

| Field | Value |
| --- | --- |
| TASK | OD-2026-12-03-A |
| DOMAIN | combat (présentation des effets) |
| BASELINE | `bb844521` sur `dev`, rebasé sur `c44193d4` avant intégration |
| BRANCH | `claude/skill-vfx-coherence-b316dd` |
| HEAD | `adee302f` (code), puis le commit de ce rapport |
| STATUS | review (jugement en jeu et fiche d'arbitrages chez l'opérateur) |
| MERGED_IN | intégré sur `dev` en avance rapide |
| SUPERSEDES | NONE |
| SUPERSEDED_BY | NONE |
| PRODUCTION_IMPACT | effets visuels de combat, et les repères sonores que portent les recettes remplacées. Aucun dégât, PA, portée, statut, issue ni sauvegarde |
| CANONICAL_DOCS_UPDATED | `docs/autonomy/OPERATOR_DECISIONS.md` |
| EVIDENCE | tests `src/combat/fx/fxCoherence.test.ts` ; captures avant/après locales (`tmp/`, ignorées) ; sélection sur la [fiche d'arbitrages](https://claude.ai/artifact/E8NsjZ6HBJ4PdmafzrPW9r) |

CURRENT FACT, sauf mention contraire.

## Périmètre de l'audit

Les 67 recettes de compétences (héros et ennemis, élites et boss compris), les déplacements, les 14 attaques ennemies à effet propre, les attaques basiques qui passent par un préréglage partagé et les objets de combat. Comparaison du nom, de la description et des effets réels (`src/game/skills.ts`, définitions du combat) avec la recette jouée.

## Compétence : avant → après

| Action | Avant | Après |
| --- | --- | --- |
| Téléportation (mage noir) | braises au départ, flamme au sol à l'arrivée | faille d'ombre et d'arcane au départ et à l'arrivée (sceau, colonne sombre, orbe), aucune flamme ; son de départ « ruée » en élément ombre |
| Jugement Radieux | alliés soignés frappés de la même étoile que les ennemis | étoile sur les ennemis seuls ; halo vert et lueurs montantes sur les alliés |
| Cercle Écarlate | orbe et étoile de sang sur les alliés soignés | orbe et étoile sur les ennemis seuls ; soin vert sur les alliés |
| Dualité Parfaite | soin et barrière du lanceur invisibles | soin vert sur les alliés, dôme sur le lanceur |
| Purification | soin dessiné tout en glace, avec étoile d'impact | anneau blanc conservé, puis lueur et particules vertes de soin ; son inchangé |
| Bombe Fumigène | étincelles vertes de poison, barrière invisible | éclats d'acier, écran protecteur sur le ninja, aucune trace de poison |
| Apocalypse | pluie et flammes au sol alors qu'elle ne brûle pas | pluie rouge, ombre qui monte des cases, force qui s'écoule des victimes |
| Gel (boss) | la lance de glace sortait de la bouche | elle part du corps |
| Onde froide (attaque) | souffle sorti de la bouche d'ennemis encapuchonnés | part du corps |
| Lame du Lion, Lame Serpent, Grande hache, Épée d'éclaireur | tir d'une flèche | entaille sur la cible |
| Épée du Maître Espion, Épée de contremaître (portée 2 à 3) | tir d'une flèche | entaille sur la cible |
| Marteau de guerre, Marteau de l'Ours | tir d'une flèche | choc contondant |
| Pic de mineur | coupe d'épée | choc contondant |
| Lance de milice, Lance rouillée, Lance du temple, Lance-masse | tir d'une flèche | estoc |
| Lance de guerre (contact) | coupe d'épée | estoc |
| Lance de flamme | boule de feu lancée | estoc de feu, braises sur la blessure |
| Grenade entravante | explosion de feu et brûlure au sol | grenade lancée, liens et éclats de terre autour des jambes |
| Grenade aveuglante | explosion de feu et brûlure au sol | grenade lancée, éclair blanc et voile de fumée |
| Éther | dôme doré de protection | courant bleu qui remonte, sans dôme |
| Attaque de la crosse sur un allié | trait qui explose (fumée, secousse) | trait doux et lueur de soin |

## Comment

- `FxStep.side` (`ally` ou `foe`) limite une étape `each` à un camp ; `FxUnitRef.ally` est rempli par le combat.
- `enemyWeaponFxRecipe`, `itemFxRecipe` et `crosierMendFxRecipe` (`src/combat/fx/fxSkills.ts`) passent avant le préréglage partagé. Le préréglage `flame_thrust` est ajouté à `fxRecipes.ts`.
- Deux aides de QA, hors production : `__qaHelpers.playHero` (action réelle, déplacement compris) et l'option `mixed` de `fxSkill`.

## Jugé cohérent, laissé tel quel

Guerrier, chevalier noir, lancier, archer, voleur, artilleur, enchanteur, autres sorts blancs et rouges, Trait Noir, Vague de Flammes, compétences ennemies communes, signatures de boss restantes, les quatre attaques magiques lourdes approuvées. Provocation du Mur du Serment, Force de la roulade du voleur et statuts qui n'existent qu'après renforcement n'ont pas d'effet visible propre.

## UNDECIDED, sur la fiche

Garde d'ombre de tous les boss ; nuage de poison d'Assassinat Silencieux ; Météore Obscur presque entièrement de feu ; son de départ d'arc sur les armes de mêlée à portée 2 ou 3 (non modifié) ; entaille ou lame lancée pour les deux épées à distance.

## Vérification

- `npm test` : 3 650 tests réussis, 5 ignorés. 3 fichiers cinématiques historiques échouent (5 tests) faute de `ffprobe` et des médias ignorés de `tmp/cinematics` dans ce worktree. La suite `node:test` lancée à part : 26 sur 26.
- `npx tsc --noEmit`, `npm run build`, `npm run contracts:validate`, `git diff --check`, garde des contrats : verts.
- Navigateur (Chromium sans fenêtre, GPU) : bandes avant/après des effets modifiés ; mouvement réduit sur neuf d'entre eux ; labo `/?qa=1` avec toutes les compétences et AP plein, graphismes normaux puis réduits. Seule erreur console vue : `favicon.ico` absent.

## Limites

- Cadence relevée en enregistrant : au-delà de 60 images/s sur ce poste, ce qui ne vaut pas pour un appareil plus faible.
- Les sons n'ont pas été écoutés. Les recettes d'armes remplacées font entendre leur geste (lame, estoc, arme lourde) à la place du tir.
- Le coup et son chiffre de dégâts s'affichent un peu plus tôt pour les armes qui ne tirent plus de flèche.
- Le jugement artistique reste à l'opérateur, en jeu.
