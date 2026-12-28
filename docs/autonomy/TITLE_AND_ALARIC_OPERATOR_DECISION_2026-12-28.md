# Titre anglais, anglais au départ et Alaric combattant — OD-2026-12-28-A

Demande de l'opérateur, le 2026-12-28, après la vidéo anglaise :

> le titre du jeu devrait etre en anglais pas defaut donc The Way of the Seals ?
>
> je pense que concernant le chef Alaric et le champion du Lion, il devrait etre une seule et meme personne peut etre, qu'en penses tu ? mais je sais que cela impliquerait de retoucher dialogue et tableau ...

## Le titre : décidé et appliqué

Devant l'écran titre corrigé, l'opérateur ajoute : « il reste du texte francais je pense que le sous-texte peut etre enleve aussi ». À la question « Dans quelle langue le jeu doit-il démarrer ? », il choisit « Anglais au départ ».

- **Titre.** « The Way of the Seals » et « Chronicles of Élyndra » dans les deux langues : écran titre, onglet du navigateur, README et vidéos de présentation.
- **Phrase sous le titre.** « Honneur ou force : chaque Sceau se gagne à votre façon. » est retirée de l'écran titre. Ce point remplace la phrase retenue par OD-2026-11-15-D.
- **Langue de départ.** Le jeu s'ouvre en anglais tant que le joueur n'a pas choisi. Le français reste complet dans Réglages › Affichage, et le choix est gardé sur l'appareil, hors des sauvegardes. La langue du navigateur n'est pas lue. Ce point remplace le départ en français d'OD-2026-11-15-C. Le français reste la source de tous les textes. Si le catalogue anglais ne se charge pas, le jeu s'ouvre en français.
- **Dans le jeu en français,** « Chroniques d'Élyndra » en tête des dialogues et la phrase de fin « la Voie des Sceaux s'achève ici » restent en français : ce sont des textes de l'histoire, pas le titre.
- **Outils.** Les pilotes de contrôle qui lisent les écrans français demandent maintenant le français eux-mêmes.

## Alaric et le Champion du Lion : décidé et appliqué

Devant la proposition ci-dessous, lue avec ses répliques, l'opérateur répond : « Oui, fusionne ». Alaric se bat lui-même pour son Sceau. Les répliques sont appliquées mot pour mot.

**Constats.**

- Borin, Kaelen et le Grand Inquisiteur se battent eux-mêmes pour leur Sceau. Alaric est le seul chef qui envoie quelqu'un d'autre.
- La feuille de route (§3.1, issue 2) prévoyait un combat contre « le Vieux Lion Alaric ». La note du 2026-11-04 l'avait aligné sur la démo, où le boss était déjà le Champion.
- Le Champion porte une couronne, un heaume de lion et un manteau d'hermine : il a l'allure du chef. Il n'a pas de nom et ne reparaît jamais après l'épreuve.
- Aucun contrat verrouillé n'exige deux personnages. La scène animée du jugement montre déjà Alaric seul.

**Principe.** Alaric en robe pour les audiences et le jugement, Alaric en armure (l'image actuelle du Champion) du défi à la fin de l'épreuve. Aucune image à générer, aucune sauvegarde touchée : l'identifiant technique `lion_champion` reste.

| Où | Avant | Maintenant |
| --- | --- | --- |
| Camp du Lion, deux scènes courtes, 3 répliques | dites par le Champion du Lion | texte inchangé, dites par un « Garde du Lion » |
| Jugement, réponse au mensonge et rappel des fautes | dites par le Champion du Lion | texte inchangé, dites par Alaric |
| Avant l'épreuve, demande refusée | « […] la loi du Lion offre encore une voie : vaincre son champion. » | « […] la loi du Lion offre encore une voie : me vaincre. » |
| Avant l'épreuve, dernière réplique | « Si vous tombez, le Sceau reste ici. Si vous tenez, il sera vôtre et Alaric acceptera le jugement. En garde. » | « Mon bras n'est plus ce qu'il était, mais il porte encore le poids du Lion. Si vous tombez, le Sceau reste ici. Si vous tenez, il sera vôtre et j'accepterai le jugement. En garde. » |
| Après l'épreuve demandée | « […] Mon champion est vaincu. Le Sceau est à vous, sans autre dette de sang. » | « […] Vous m'avez vaincu. Le Sceau est à vous, sans autre dette de sang. » |
| Après l'épreuve imposée | « Mon champion est vaincu. Votre reconnaissance avait été refusée […] » | « Vous m'avez vaincu. Votre reconnaissance avait été refusée […] » |
| Objectif du combat | « Défaites le champion du Lion et réclamez le Sceau. » | « Défaites Alaric et réclamez le Sceau. » |
| Nom et classe en combat | « Champion du Lion » | « Alaric », « Vieux Lion » |
| Rappel dans l'acte final | « le Sceau du Lion, gagné contre son Champion » | « le Sceau du Lion, gagné contre Alaric » |

**Ce qui en découle.**

- **Mise en scène.** Avant l'épreuve, Alaric est seul au centre, en armure. Après l'épreuve, Séraphine est face à lui. Au jugement, il est en robe et il est le seul du Lion à parler. Quand aucun compagnon ne parle, il se tient seul et s'adresse au joueur. `pre_lion_chief` passe de quatre à trois répliques.
- **Fin animée de l'épreuve** (`lion_trial_route_ending`). Alaric reste en armure sur les marches, à la taille d'un homme, sans geste de soumission. Cela remplace « sans le champion » du tableau d'OD-2026-11-04-B. La scène animée du jugement ne change pas.
- **Garde du Lion.** Aucune image n'est générée. Le lancier existant, déjà de garde dans la salle d'audience, prend par le code le bleu et l'or du Lion (`tools/pixel-sprites/recolor-lion-guard.cjs`, `masters/lion_guard.png`). Le milicien de Bois-Clair garde ses couleurs. L'opérateur juge cette image en jeu.
- **Combat.** Mêmes statistiques, mêmes compétences, même image. Le boss est choisi par son image et non plus par son nom.
- **Anglais.** « Lion Guard », « Old Lion », « defeat me », « You have defeated me », « Defeat Alaric and claim the Seal », « the Seal of the Lion, won against Alaric ».
- **Sauvegardes.** Rien ne change : `lion_champion` et `lion_chief` gardent leur identifiant.

**Contrôles.** Suite complète, contrats, version de production. Les scènes du camp, les deux réponses au mensonge, l'épreuve demandée et refusée, l'après et la fin animée sont vues en jeu, ainsi que l'ouverture du combat dans les deux langues.
