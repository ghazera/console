# Western Heist : suivi

Mode de « La Nuit du Flamant » (`train` dans le code). Mêmes salons, même code, mêmes téléphones ; Marcel raconte.

## Fait

- Moteur de règles séparé de l'affichage (`regles.ts`, `manches.ts`, `bandits.ts`), déterministe par graine ; le mur est la seule autorité.
- Classique, 3 à 6 joueurs : un bandit chacun, cinq manches, cartes communes, résolution carte par carte, choix sur le téléphone du joueur concerné. Une action impossible est perdue.
- Classique à deux : deux bandits chacun, équipes tirées au sort, placement secret, une carte gardée, à couvert après un tir.
- Duel à deux (un bandit chacun, variante maison) et Express (trois manches).
- De sept à douze : on partage les bandits, chacun son tour de main.
- Bandits joués par la maison pour compléter la table, ou pour remplacer quelqu'un d'absent plus de 25 secondes.
- Sept bandits, le marshal, neuf types de wagons, sept paysages, tunnels ; cinématique d'ouverture ; gare et affiches de fin ; distinctions sans effet sur le score.
- Téléphones : main, sac privé, petit plan du train, choix, règles, volumes musique / bruits / voix, vitesse des animations.
- Sauvegarde à chaque action, reprise après rechargement, revanche avec les mêmes bandits.
- Gorgées et taffes plafonnées selon les balles reçues ; rien en mode à l'eau.

## À faire

- Modes Chaos, Équipes, Grand Braquage (coopératif), Dernier Train.
- Événements réservés à ces modes : tempête de sable, pont, attaque à cheval, bande rivale, wagon en feu, arrêt en gare, mine, attelage rompu, embuscade.
- Mesure de fluidité sur le vidéoprojecteur lui-même : jamais faite d'ici.

## Essais vraiment passés

- Moteur : 17 essais (déplacements, tirs, poing, butin, marshal, événements, tours, variante à deux, compte, graine), dont 126 parties entières simulées.
- Navigateur, à deux avec deux bandits chacun : du menu au terminus, mains privées vérifiées, mur rechargé, téléphone rechargé, revanche, retour au menu.
- Navigateur, à neuf : bandits partagés, un départ, une coupure, une arrivée en cours de partie, aucune carte d'un autre reçue.
- Parties entières jouées par des doigts automatiques et regardées image par image : à deux, à quatre avec un bandit de la maison, à six, et en duel sur un téléphone de 320 × 568.
- Pas essayé : de vrais téléphones, le vrai vidéoprojecteur, trois, cinq ou douze téléphones à la fois (trois et cinq joueurs : simulés dans le moteur).
