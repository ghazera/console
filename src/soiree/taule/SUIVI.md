# Se faire la belle : suivi

Mode de « Furamingo » (`taule` dans le code), derrière la porte « Les grandes aventures ». Même salon, même code, mêmes téléphones ; Marcel raconte, perché sur le haut-parleur de la cour. Prison, personnages, dessins, textes et musiques originaux.

## Fait

- Moteur de règles séparé de l'affichage (`regles.ts`, `plan.ts`, `choses.ts`, `gens.ts`), déterministe par graine, un dixième de seconde à la fois ; le mur est la seule autorité.
- La prison de Morne-Butte : 14 lieux, journées de huit moments, rondes de gardes avec cône de vue, soupçons, mitard, descentes, timbres, réputation, fatigue.
- Huit détenus (talent par jour, force, faiblesse), huit anciens qui rendent service, Tarif qui vend.
- Cinq plans d'évasion tirés au sort, quatre étapes chacun ; objets à trouver, fabriquer, cacher ; planque commune ; épreuves montées à plusieurs.
- Douze mini-jeux de 14 à 28 secondes sur le téléphone, quatre niveaux.
- Quarante-quatre événements, dont votes, paris et défis collectifs.
- Dix-huit objectifs secrets ; alliances, messages privés, dons ; dénonciations au choix de l'hôte.
- Trois modes : Tous ensemble, Chacun pour soi, La balance. Trois durées, trois sévérités.
- Finale : les serrures, la cour sous le projecteur, le départ ; une sortie par plan, et les défaites.
- De deux à huit, un détenu chacun ; de neuf à douze, on en partage ; la maison complète et remplace quelqu'un d'absent plus de 25 secondes.
- Sauvegarde régulière, reprise après rechargement ou le lendemain, pause, revanche.
- Gorgées et taffes plafonnées ; rien en mode à l'eau.

## À faire

- Guerre des clans, détenus contre directeur, campagne, autres prisons.
- Mesure de fluidité sur le vidéoprojecteur lui-même : jamais faite d'ici.

## Essais vraiment passés

- Moteur : `tests/taule.spec.ts`, seize essais, dont vingt parties entières à un, deux, quatre et huit, et les quarante-quatre événements un par un.
- Navigateur, à deux : du menu à l'évasion, deux ordres en même temps, un don, un mot privé, un talent, le mitard, mur et téléphone rechargés, revanche, retour au menu.
- Navigateur, à dix : détenus partagés, la balance connue d'elle seule, un départ, une coupure, une arrivée en cours de partie.
- Évasions et défaites regardées en images.
- Pas essayé : de vrais téléphones, le vrai vidéoprojecteur.
