# Révélations des Boss en tableaux animés — proposition à l'opérateur (2026-12-15)

Statut : `PROPOSED`, en attente de l'approbation de l'opérateur. Rien n'est construit ni amendé avant elle.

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

## Amendement proposé (set 1.27.0, `PRODUCTION-CONTRACTS-BOSS-REVEALS-1`)

Une section « Boss reveals — OD-2026-12-15-C » de PRESENTATION_AND_MEDIA, avec la preuve exigée dans AUTHORING_AND_QA, la fiche du manifeste et le README. Texte proposé :

> Dedicated `PRODUCTION-CONTRACTS-BOSS-REVEALS-1`, set 1.27.0. For thirteen named code-animated reveals on existing approved paintings only, it narrows a fourth time, as sets 1.13.0, 1.25.0 and 1.26.0 did, two rules of the cinematic retirement section ("Stop new cinematic … production, including pilot generalization" and "No video delay or empty replacement interlude"), and it narrows the rule "No adversary figure is drawn" of set 1.26.0 for these thirteen reveals only. Every other rule of OD-2026-10-24-A stays in force: zero active video; no video playback, preload, video-derived hold or shipped MP4; no generated or new illustrated image; no illustrated montage; no video or keyframe generation; no MiniMax; the eight historical identities and every archive. "No new text" applies unchanged: no caption and no on-screen line.
>
> - **Reveals, exhaustively.** The thirteen ids of the table above, each with the combat, the painting and the placement (before or after the pre-combat dialogue) that the table gives. These ids name the reveal only: no video slot, descriptor or `ApprovedProductionVideos` entry is opened or activated. A reveal that the table leaves out does not play: the Lion combats, `finale_arena_assault`, `finale_breach` and every elite.
> - **When it plays.** Once, when its combat opens live for the first time in the session. A revisit, a reload and a resume go straight to the dialogue or the combat. This needs no new save field and nothing transient is serialized.
> - **Cast.** The boss and the escort that the combat table already names (`bossVisualId`, `escortVisualIds`), with their existing approved sprites, every face covered (OD-2026-11-11-G), at most four visible figures, no extra and no figure of the company. A figure that the table does not name is never drawn. No phase, outcome, consequence or choice is shown before its owner resolves it.
> - **Size.** A figure is read against its painting (OD-2026-12-15-B): a boss about 1.2 to 1.3 times a standing person at the same ground line, an escort one time, against a measured object of the painting.
> - **Motion, length and agency.** At most 20 seconds. A figure, atmosphere or a visible camera move within 0.5 seconds, nothing more than 4 seconds without a new one. Every figure enters with the progressive fade-in. Click, Enter, the visible skip control, Escape and the gamepad move to the next step. Reduced motion, the in-game setting alone, holds the camera and fades the figures in where they stand. A reveal never blocks input and never delays a save, reward, choice, combat or defeat recovery. A missing image or a script failure opens the dialogue or the combat on the same first step as without the reveal. The game's black curtain frames it, with no hard cut.
> - **Audio.** The mood and the part of the dialogue that it precedes or follows through the existing tables, no new key, track or cue; the boss music keeps starting with the combat. Voices stay DEFERRED.
> - **Truth.** Presentation only. A reveal reads no route, choice, reputation, relation or outcome beyond the existing presentation trigger, creates none, and serializes nothing. V6 saves and durable ids are unchanged.
> - **Order.** `bear_borin_reveal` is built first and judged in motion by the operator; the twelve others are built only on the operator's acceptance of its manner. Operator artistic acceptance is by viewing.
> - **Unchanged.** Dialogue text, choices, staging, the four-actor cap, the living tableaux, the 1.25.0 entries, the 1.26.0 stakes moments and their painting rule, the boss music and combat presentation, zero active video and every other rule.

## Ce qui est à trancher

1. Les treize révélations, ou une partie (par exemple les quatre épreuves seules : Borin, Kaelen, le Grand Inquisiteur, le champion du Serpent).
2. Les élites : pas maintenant (proposé) ou une brève apparition dès cette fois.
3. La forme : silencieuse (proposé) ou avec une carte de nom, ce qui demande un texte canon, approuvé mot à mot, et sa traduction.
4. L'approbation de l'amendement 1.27.0 et du pilote Borin.

## Limites honnêtes

- Les sprites de combat des Boss sont des figures de combat de 100 à 300 px de cellule : à l'écran d'une révélation, leur finesse est celle du jeu, pas celle d'une peinture.
- Les visages couverts de chaque sprite sont vérifiés à la construction ; un Boss dont le sprite montre un visage serait signalé, pas retouché ni remplacé.
- Le rythme, l'ambiance et le jugement artistique restent à l'opérateur, en mouvement.
