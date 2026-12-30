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
- Quatre modes en plus, sur le même moteur (réglages dans `MODES_H`) ; le classique n'en reçoit rien :
  - Chaos : un imprévu surprise par manche, parmi onze, et une carte spéciale chacun (dynamite, lasso, faire les poches).
  - Équipes : la bande du Cactus contre celle du Vautour, magot commun, on voit les cartes des siens, on ne tire pas dessus. La maison complète.
  - Le Grand Braquage, tous ensemble : trois mallettes et une somme à ramener en cinq manches, des gardes qui font leur ronde, un marshal qui avance, un nombre de balles à ne pas dépasser. Gagné ou perdu ensemble.
  - Dernier Train : trois trains de deux manches, de plus en plus gardés, peu de balles, un contrat secret chacun par train.
- Imprévus : tempête de sable, pont, rocher trop bas, chevaux, bande rivale, wagon en feu, arrêt en gare, orage, mine, attelage rompu, embuscade.

## À faire

- Mesure de fluidité sur le vidéoprojecteur lui-même : jamais faite d'ici.

## Essais vraiment passés

- Moteur : 25 essais (déplacements, tirs, poing, butin, marshal, événements, tours, variante à deux, compte, graine, puis les onze imprévus, les cartes spéciales, les gardes, les bandes, les contrats, une vieille sauvegarde), dont 126 parties entières en classique, express et duel, et 96 dans les quatre autres modes.
- Le Grand Braquage joué par la machine : gagné environ deux fois sur cinq à deux, une fois sur deux à trois et plus.
- Navigateur, à deux avec deux bandits chacun : du menu au terminus, mains privées vérifiées, mur rechargé, téléphone rechargé, revanche, retour au menu.
- Navigateur, à deux en Équipes et au Grand Braquage : choix du mode et de la bande, cartes des siens seulement, imprévu jamais envoyé d'avance, jusqu'au terminus.
- Navigateur, à neuf : bandits partagés, un départ, une coupure, une arrivée en cours de partie, aucune carte d'un autre reçue.
- Parties entières jouées par des doigts automatiques et regardées en images : classique à deux, quatre et six, duel ; Chaos à trois et à sept, Équipes à deux et à quatre, Grand Braquage à deux, Dernier Train à deux et à trois ; téléphones de 320 × 568 compris.
- Pas essayé : de vrais téléphones, le vrai vidéoprojecteur, dix à douze téléphones à la fois.
