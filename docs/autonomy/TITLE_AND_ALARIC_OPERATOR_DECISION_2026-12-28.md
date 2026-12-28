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

## Alaric et le Champion du Lion : proposition, en attente de l'accord de l'opérateur

Rien n'est changé dans le jeu. Les répliques ci-dessous demandent un accord mot à mot.

**Constats.**

- Borin, Kaelen et le Grand Inquisiteur se battent eux-mêmes pour leur Sceau. Alaric est le seul chef qui envoie quelqu'un d'autre.
- La feuille de route (§3.1, issue 2) prévoyait un combat contre « le Vieux Lion Alaric ». La note du 2026-11-04 l'avait aligné sur la démo, où le boss était déjà le Champion.
- Le Champion porte une couronne, un heaume de lion et un manteau d'hermine : il a l'allure du chef. Il n'a pas de nom et ne reparaît jamais après l'épreuve.
- Aucun contrat verrouillé n'exige deux personnages. La scène animée du jugement montre déjà Alaric seul.

**Recommandation.** Fusionner. Alaric en robe pour les audiences et le jugement, Alaric en armure (l'image actuelle du Champion) du défi à la fin de l'épreuve. Aucune image à générer, aucune sauvegarde touchée : l'identifiant technique `lion_champion` reste.

| Où | Aujourd'hui | Proposé |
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

**Travail si l'opérateur accepte.** Quatre dialogues à remettre en scène, les lignes anglaises correspondantes, les répliques de secours de `pre_lion_chief` et `lion_trial_aftermath`, les tests, puis une partie jouée sur les deux routes du Lion.
