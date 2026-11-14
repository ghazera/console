# Manettes et navigation

Le parcours web repose sur la Gamepad API : mapping standard, boutons et axes, avec vibrations uniquement si un actuateur est exposé. La représentation utilise Three.js, chargé à la demande dans un module distinct (environ 132 ko gzip), avec géométries originales Xbox et PlayStation, sans actifs distants. Le rendu est plafonné à 20 Hz et ne se produit que lorsque les entrées ou la vue changent. Elle n'a pas d'animation automatique. Les commandes de rotation sont accessibles au clavier et à la manette.

## Association et menus

La première manette connectée devient hôte. Les suivantes ne naviguent pas dans les menus. Le changement d'hôte est explicite dans le gestionnaire. À sa déconnexion, le clavier et la souris restent disponibles pour choisir un autre hôte ; aucune autre manette ne prend le contrôle spontanément. Les boutons déjà enfoncés ne sont pas rejoués lors du transfert.

Les préférences existantes servent de valeurs initiales. Les réglages et profils des joueurs sont stockés séparément dans `homeconsole.controllers.v1`, sans migration destructive de la bibliothèque. Une association de profil ne change pas le profil actif de la bibliothèque.

`Gamepad.id` identifie généralement un modèle, et `index` est un emplacement de session : aucun des deux n'est un numéro de série. Les réglages des joueurs sont persistés, mais leur attribution à un matériel n'est pas restaurée automatiquement. Utiliser « Associer Jn », puis presser un bouton du périphérique concerné. Cette pression est consommée et n'active pas de commande du menu. Après reconnexion, réassocier puis choisir l'hôte si nécessaire.

Un seul hôte navigateur émet des commandes. Dès qu'une manette navigateur a été vue, le pont natif est ignoré jusqu'au rechargement, pour éviter les doubles commandes. Cela ne permet pas d'identifier un doublon physique/virtuel : un pilote virtuel peut présenter un autre identifiant. Le choix explicite de l'hôte évite les entrées concurrentes, sans prétendre fusionner les périphériques.

## Choix technique et intégrations restantes

Aucun fork DS4Windows n’est ajouté. Three.js est la seule dépendance graphique, justifiée par la demande de modèles en véritable volume et de contrôles physiques reconnaissables. Le frontend garde l'API IPC existante. Sur `homeconsole-refonte`, `src-tauri` est absent (contrairement à `main` inspectée précédemment) ; l'absence de `target` est normale.

Un backend natif maintenu devra fournir : identifiant matériel durable lorsqu'il existe, capacités par périphérique, événements de connexion, sorties haptiques, commandes LED, calibration matérielle et arbitrage des périphériques virtuels. `gilrs` peut fournir les entrées multiplateformes ; les fonctions avancées Sony/HID nécessitent des implémentations spécifiques et des permissions explicites. Bluetooth, HID, LED et création d'une manette virtuelle ne sont pas disponibles dans cette version. La couleur est celle du joueur dans l'interface.

La calibration actuelle est un recentrage logiciel au repos ; la sensibilité et l'inversion s'appliquent aux axes de navigation de HomeConsole, pas aux jeux externes. La vibration proposée est un essai court et signale les rejets du navigateur. Aucun matériel physique n'a été testé.

## Médias

Les captures et vidéos se trouvent dans `docs/media`. La démonstration utilise deux périphériques simulés (Xbox et DualSense). Le son du boot est rendu depuis `composeBoot` avec `OfflineAudioContext`, puis ajouté à la capture vidéo ; il ne s'agit pas d'une capture du son système.

## Validation

Les tests couvrent le retour Hero → Récents → Favoris → Hero, des fenêtres de faible hauteur, un zoom CSS à 150 %, le plein écran, les associations explicites, la perte de l'hôte et la reconnexion. Les suites existantes vérifient également clavier physique/visuel, navigation directionnelle, dialogues, animations et IPC simulé. Les impulsions de manette simulées attendent deux frames du navigateur afin d'être réellement échantillonnées.

Résultat de validation : build TypeScript/Vite et lint réussis. La dernière suite complète a validé 32 scénarios ; le 33e a été corrigé pour sélectionner explicitement le profil après rechargement, puis validé par une relance ciblée. Les deux MP4 ont été décodés sans erreur ; le boot contient une piste H.264 et une piste AAC. Le module 3D déclenche l'avertissement Vite de taille de chunk (>500 ko bruts), mais il est séparé et chargé uniquement à l'ouverture du gestionnaire.
