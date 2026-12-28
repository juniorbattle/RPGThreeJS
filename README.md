# RPGThreeJS — The Way of the Seals

RPG narratif et tactique HD-2D sous Three.js. L'héritier d'un clan déchu mène sa compagnie de Sceau en Sceau : ses choix changent les alliances, les combats et la fin.

- **Cinq parties** : le Lion, l'Ours, le Dragon, le Scorpion et l'acte final, avec trois fins.
- **Une carte par partie**, où l'on se déplace de lieu en lieu entre dialogues, refuges, coffres gardés et combats tactiques au tour par tour.
- **Anglais au départ, français complet** : la langue se choisit dans Réglages › Affichage.

Le jeu est complet ; son auteur mène les derniers essais sur PC, et la version mobile viendra ensuite. `main` est la version publiée, `dev` la branche de travail. Les sauvegardes sont en V6.

```bash
npm install
npm run dev
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

- Pour tester le build de production, ouvrir [la campagne locale](http://127.0.0.1:4173/) après les deux dernières commandes. Utiliser un port libre ; `--strictPort` évite de changer silencieusement d'adresse.
- `/` : entrée de campagne, carte POI, dialogues, refuges et combats intégrés. Le bouton Continuer reprend une sauvegarde existante dans ce navigateur et à cette adresse.
- `/legacy-combat.html` : entrée technique du moteur tactique ; le parcours de playtest passe par la campagne.
- [Parcours de playtest PC et limites connues](docs/project/PC_PLAYTEST.md). Ce document date de la démo du Lion ; ses contrôles restent utiles pour les autres parties.

Principes actuels :

- une seule arme équipée par héros et deux emplacements d'accessoires ;
- déploiement et résolution tactique selon la rencontre ;
- progression par armes et accessoires, sans niveau ni XP ;
- déplacements et exploration sur les connexions autorisées de la carte ;
- récompenses utilisables aussitôt ; une défaite recharge la dernière sauvegarde ;
- réputation et relation avec chaque clan, qui influencent les prix, les événements, les alliés et les adversaires ;
- préparation et services aux refuges selon leur disponibilité ;
- inspection des unités au survol et aperçu contextuel des actions ;
- arrière-plans atmosphériques ancrés à la caméra, sans raycast ni collision.
