# Ponctuation des dialogues et monologues — OD-2026-12-03-B

## Demande de l'opérateur, mot à mot (2026-12-03)

« les textes dialogues contiennent des ; alors que ce devrait être soit de , ou . et sur certains dialogue on observe des monologues ou le texte résume une situation mais pourtant le visuel montre qu'il parle à qqun d'autre souvent … donc logiquement on devrait afficher au début juste le personnage qui dialogue seul et fait son monologue puis on enchaîne avec la conversation à plusieurs personnages »

## Ce que la demande autorise

1. **Ponctuation.** Chaque « ; » d'un texte de récit vu par le joueur devient une virgule ou un point, choisi phrase par phrase. Après un point, la phrase prend une majuscule. Aucun autre mot ne change. Les répliques approuvées mot à mot sont couvertes pour ce seul changement. La règle vaut pour le français et pour l'anglais. Les textes d'interface ne sont pas concernés.
2. **Monologues.** Quand un personnage monologue alors que le tableau montre qu'il parle à d'autres, on affiche d'abord ce personnage seul, puis les autres entrent quand la conversation à plusieurs commence, avec les transitions existantes. La liste des cas est un jugement : elle passe par une fiche d'arbitrages avant d'être appliquée. Présentation seule : aucun texte, choix, effet ni sauvegarde ne change, le plafond de quatre personnages et les figurants muets du set 1.24.0 restent.

## Complément : les textes du narrateur (2026-12-03, mot à mot)

« sur la fiche je remarque plusieurs dialogue sont des dialogues narratifs et donc ne concerne  aucun personnage ... donc on ne devrait pas mettre de cadre et nom de personnage ni de visuel specifique a un personnage car ca donne limpression que c'est son discours alors que ce n;est oas le cas et cela rend incoherent »

3. **Narration.** Une réplique que personne ne prononce s'affiche sans cadre de portrait, sans nom et sans personnage désigné ou montré pour elle. La liste des répliques est un jugement : elle passe par la même fiche (N1 à N5, Q3, Q4) avant d'être appliquée. Présentation seule.

## Réponses de la fiche (2026-12-03)

Mot à mot, à la remise : « fiche remplie mais il y a des elements a revoir car il y a des dialogues de narrateur et donc cela rend confus ». Les cartes à revoir portent la remarque « a revoir (phrase narrateur) » : M2, M3, M5, Q1, Q2.

| Cartes | Choix de l'opérateur | Suite |
| --- | --- | --- |
| N1, N3, N4 | Narrateur pour toute la liste | appliqué : 53 répliques, 51 étapes |
| N2 (acte final et fins, 40), N5 (11) | Laisser au personnage | rien ne change |
| Q3, Q4 | Au milieu d'une scène, les personnages restent sans mise en avant. À l'ouverture, décor seul | appliqué |
| M2 | Appliquer sauf ceux que je note (narrateur) | appliqué aux 19 scènes dont la première réplique est une parole |
| M3 | Appliquer sauf ceux que je note (narrateur) | les 3 sont de la narration (N1) : rien d'autre à faire |
| M1, M4, K1 | Ne rien changer, d'accord | rien ne change |
| M5 | Appliquer sauf ceux que je note (narrateur) | appliqué aux 3 ouvertures qui parlent à l'héritier ; 11 en attente (ci-dessous) |
| Q1, Q2 | Locuteur seul, même quand le choix tombe à la réplique 1 | appliqué |
| L1, L7, L9 | Seul d'abord | appliqué |
| L2 | La villageoise seule d'abord | sa phrase est aussi de la narration (N4) : décor seul, puis les personnages |
| L3, L4, L5, L6, L8, L10, L11 | Garder | rien ne change |

La lecture de M2 (« sauf ceux que je note » = les phrases de narrateur, réglées par N1 et N3) est celle de Claude : chaque scène se retire par son nom.

## État

- Point 1 : appliqué le 2026-12-03 ([rapport](../reports/dialogue-punctuation-monologues-2026-12-03.md)).
- Points 2 et 3 : appliqués le 2026-12-03 selon le tableau ci-dessus ([inventaire](../content/drafts/MONOLOGUE_OPENINGS_INVENTORY_2026-12-03.md), [fiche](https://claude.ai/artifact/WKMRBKk6AtdkRSNrStpVPB)). Présentation seule : `src/cinematics/NarrationLines.ts` et `src/cinematics/SoloOpenings.ts`.
- Les 11 ouvertures de l'acte final que N2 laissait au personnage et que la remarque de M5 mettait à revoir (chaos et après-combat de l'arène, civils piégés, trahison, ralliement, après la brèche, trois verdicts, épilogues de la Peur et de l'Équilibre) : réponse de l'opérateur, « Oui, narrateur » (2026-12-03). Appliqué à leur première phrase seulement, les autres répliques de la liste N2 restent aux personnages.
