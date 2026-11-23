# Manettes et navigation

Le parcours web repose sur la Gamepad API : mapping standard, boutons et axes, avec vibrations uniquement si un actuateur est exposé. La représentation utilise Three.js, chargé à la demande dans un module distinct (environ 132 ko gzip), avec trois géométries originales inspirées des DualShock 4, DualSense et Xbox. Les coques, les poignées et les commandes sont construites localement. Le rendu est plafonné à 20 Hz et ne se produit que lorsque les entrées ou la vue changent. Hors écran, le rendu du modèle est suspendu. Les commandes de rotation sont accessibles au clavier et à la manette.

## Association et menus

La première manette connectée devient hôte. Les suivantes ne naviguent pas dans les menus. Le changement d'hôte est explicite dans le gestionnaire. À sa déconnexion, le clavier et la souris restent disponibles pour choisir un autre hôte ; aucune autre manette ne prend le contrôle spontanément. Les boutons déjà enfoncés ne sont pas rejoués lors du transfert.

Les préférences existantes servent de valeurs initiales. Les réglages et profils des joueurs sont stockés séparément dans `homeconsole.controllers.v1`, sans migration destructive de la bibliothèque. Une association de profil ne change pas le profil actif de la bibliothèque.

`Gamepad.id` identifie généralement un modèle, et `index` est un emplacement de session : aucun des deux n'est un numéro de série. Les réglages des joueurs sont persistés, mais leur attribution à un matériel n'est pas restaurée automatiquement. Ouvrir « Réattribuer les joueurs », choisir « Associer Jn », puis presser un bouton du périphérique concerné. Cette pression est consommée et n'active pas de commande du menu. Après reconnexion, réassocier puis choisir l'hôte si nécessaire.

Un seul hôte navigateur émet des commandes. Dès qu'une manette navigateur a été vue, le pont natif est ignoré jusqu'au rechargement, pour éviter les doubles commandes. Cela ne permet pas d'identifier un doublon physique/virtuel : un pilote virtuel peut présenter un autre identifiant. Le choix explicite de l'hôte évite les entrées concurrentes, sans prétendre fusionner les périphériques.

## Choix technique et intégrations restantes

Aucun fork DS4Windows n’est ajouté. Three.js est la seule dépendance graphique, justifiée par la demande de modèles en véritable volume et de contrôles physiques reconnaissables. Le frontend garde l'API IPC existante. Les sources `src-tauri` ont depuis été restaurées depuis main ; `target` reste exclu du dépôt. Voir [le fonctionnement natif et ses limites](native-and-screensaver.md).

Un backend natif maintenu devra fournir : identifiant matériel durable lorsqu'il existe, capacités par périphérique, événements de connexion, sorties haptiques, commandes LED, calibration matérielle et arbitrage des périphériques virtuels. `gilrs` peut fournir les entrées multiplateformes ; les fonctions avancées Sony/HID nécessitent des implémentations spécifiques et des permissions explicites. Les capacités HID actuellement prises en charge sous Windows figurent dans la section sur la connexion guidée.

La calibration actuelle est un recentrage logiciel au repos ; la sensibilité et l'inversion s'appliquent aux axes de navigation de HomeConsole, pas aux jeux externes. La vibration proposée est un essai court et signale les rejets du navigateur. Aucun matériel physique n'a été testé.

## Test isolé

Réglages → Manettes & navigation → sélectionner une manette → **Tester la manette**. Les entrées de toutes les manettes sont captées avant les mappings, la navigation, les associations et le défilement ; seule la manette sélectionnée alimente les mesures. Boutons, gâchettes et axes affichent leurs valeurs brutes, sans appliquer la zone morte ni la compensation du drift. Chaque bouton reçu est marqué pour suivre le test. Une nouvelle pression sélectionne son inspecteur ; cliquer sur le modèle 3D ou la liste sélectionne aussi l’inspecteur, sans fabriquer de signal matériel. La liste reste utilisable au clavier si WebGL n’est pas disponible.

Pour sortir, utiliser Échap / Fermer, ou maintenir **View + Menu** (Xbox) / **Share + Options** (PlayStation) pendant deux secondes sur un mapping standard. Les commandes doivent ensuite être relâchées avant de retrouver la navigation ; un bouton encore enfoncé ne déclenche pas une action dans les menus. Sur un mapping non standard, utiliser le clavier ou la souris. Une déconnexion conserve le test ouvert et impose une reprise explicite : le nom de modèle ne permet pas de garantir l’identité physique après reconnexion. Si l’index a changé, fermer le test puis sélectionner la manette reconnectée.

Les vibrations utilisent la sortie HID associée si elle prend en charge les moteurs, sinon l’actionneur exposé par le navigateur ; la fin de la commande n’est pas une preuve de vibration physique. Les boutons système peuvent être interceptés par Windows. **Gyroscope / Sixaxis, batterie et LED matérielle ne sont pas exposés par ce test brut.** Le panneau Matériel affiche séparément les informations de batterie fournies par l’application native, lorsque le pilote les expose. Gamepad API et le pont gilrs actuel ne fournissent pas les mouvements ; un adaptateur natif spécifique au périphérique, avec calibration et validation USB/Bluetooth, serait nécessaire. Ne pas confondre la rotation manuelle du modèle avec un capteur, ni utiliser l’orientation du PC/téléphone comme mesure de la manette.

`tests/controller-tester.spec.ts` utilise des périphériques simulés Xbox et DualSense pour vérifier l’isolation, les valeurs analogiques, les boutons 3D cliquables, la sortie maintenue, la consommation des entrées et la reconnexion. Ce sont des tests navigateur, pas une validation matérielle.

## Médias

Les trois modèles sont des créations HomeConsole. La démonstration utilise des entrées simulées et montre la sélection par clic, les axes, la pression analogique et la rotation dans le test isolé.

[DualShock 4](media/manette-ds4.png) · [DualSense](media/manette-dualsense.png) · [Xbox](media/manette-xbox.png) · [Vue 1280 × 650](media/manette-compacte.png) · [Vidéo](media/manettes-en-action.mp4)


Les captures et vidéos se trouvent dans `docs/media`. La démonstration utilise deux périphériques simulés (Xbox et DualSense). Le son du boot est rendu depuis `composeBoot` avec `OfflineAudioContext`, puis ajouté à la capture vidéo ; il ne s'agit pas d'une capture du son système.

## Validation

Le retour haptique des menus utilise seulement l’actuateur de la manette hôte exposé par le navigateur. Impulsions courtes (18 ms, 35 ms pour valider), espacées d’au moins 90 ms ; intensité par joueur de 0 à 50 % dans Matériel, 0 désactive. Le réglage global Vibrations reste prioritaire. Pas d’impulsion au clavier, pendant le test isolé ou pour les entrées bloquées par la veille. Un refus du pilote ne bloque pas la navigation. Aucun essai physique effectué.

Les tests couvrent le retour Hero → Récents → Favoris → Hero, des fenêtres de faible hauteur, un zoom CSS à 150 %, le plein écran, les associations explicites, la perte de l'hôte et la reconnexion. Les suites existantes vérifient également clavier physique/visuel, navigation directionnelle, dialogues, animations et IPC simulé. Les impulsions de manette simulées attendent deux frames du navigateur afin d'être réellement échantillonnées.

Résultat de validation : build TypeScript/Vite et lint réussis ; 62 scénarios Playwright validés dans la suite complète, dont quatre pour le test isolé, les nouveaux sélecteurs, la navigation directionnelle et les capacités matérielles simulées. Huit tests Rust valident les modules natifs indépendants de la WebView. Le module 3D déclenche l'avertissement Vite de taille de chunk (>500 ko bruts, environ 132 ko gzip), mais il est séparé et chargé uniquement à l'ouverture du gestionnaire. Ces résultats concernent le navigateur et des entrées simulées ; ils ne remplacent pas un essai Tauri ou matériel sur le PC cible.


## Organisation des réglages

Choisir une manette dans les cartes de périphériques, puis **Joueur / Sticks / Touches / Matériel**. Les profils et couleurs disposent d’une liste visuelle ; les paramètres numériques utilisent un curseur avec application explicite. Retour annule et rend le focus à l’élément d’origine. Un changement de mapping échange deux commandes plutôt que de créer un doublon.

Matériel regroupe les essais de vibration avec intensité et durée, les informations d’alimentation natives disponibles et les sorties musicales/audio de test. La palette du joueur ne modifie aucune LED. Le routage audio vise une sortie système choisie explicitement, pas un canal propriétaire vers une manette. Voir [les capacités et limites exactes](native-and-screensaver.md#batterie-et-sorties-audio--périmètre-réel).

## Connexion guidée et couleur USB

Chaque nouvelle connexion exposée par la Gamepad API ouvre un choix de profil, dans l’ordre des joueurs disponibles. Au démarrage, le choix du profil principal associe aussi la première manette. Les autres connexions sont mises en attente et traitées une à une. La manette invitée peut piloter son propre dialogue ; en dehors de ce dialogue, l’hôte garde les menus. Une reconnexion demande un nouveau choix, puisque le nom de modèle ne prouve pas l’identité physique. Annuler laisse la manette sans profil. Les réglages du numéro de joueur sont restaurés lors de l’association explicite, et son profil est enregistré dans `homeconsole.controllers.v1`. Ces numéros sont ceux de HomeConsole, pas une réaffectation des ports dans Windows, Steam Input ou les émulateurs.

Sous Windows, HomeConsole interroge HID au démarrage, lors des changements de manette, au retour du focus et toutes les cinq secondes. Le pilote fournit le transport USB ou Bluetooth. Une entrée navigateur et une seule interface HID compatibles en VID/PID permettent une association automatique. Une entrée sans identifiants exploitables ou plusieurs exemplaires identiques demandent un choix dans Manettes & navigation → Joueur → Connexion matérielle. « Aucune association » mémorise le refus pour le joueur. « Détection automatique » le réactive. Cette action envoie sa couleur actuelle ; « Couleur du joueur » modifie ensuite l’interface et cette barre. L’association native est limitée à la session et supprimée à la déconnexion. Sans association, le réglage reste visuel. Un refus HID empêche la validation de la nouvelle couleur et affiche l’erreur. Aucun rapprochement automatique par nom n’est utilisé.

Pour les LED, lancer `npm ci` puis `npx tauri dev` sous Windows (Rust, outils C++ MSVC et WebView2 nécessaires). Fermer le serveur Vite indépendant pour libérer le port 1420 ; Tauri le démarre lui-même. Aucun installeur n’est nécessaire pour ce mode de développement. DualShock 4 USB/Bluetooth (LED et moteurs), DualSense USB (LED) dans cette intégration.

Pour les vibrations sur localhost, utiliser Chrome/Edge, appuyer sur un bouton pour rendre la manette visible, puis vérifier Matériel → Vibrations et Retour haptique des menus. Le contrôle n’apparaît que si le navigateur expose un actionneur ; le retour des menus utilise la manette hôte (ou celle du dialogue de connexion). Essayer une connexion USB et le bouton de test. Une DualShock 4 associée dans Joueur utilise désormais les moteurs HID natifs sous Windows, même sans actionneur WebView. Les tests automatisés utilisent des actionneurs simulés, pas du matériel physique.

Validation de cette évolution : build et lint réussis ; six scénarios navigateur validés par suite puis relances ciblées (trois connexions, reconnexion, isolation de l’hôte, réglages et calibration conservés, annulation/appliquer, haptique et couleur USB). Le retour du focus entre dialogues successifs est vérifié. La vidéo de la palette utilise des périphériques et un pont HID simulés, sans piste audio.


## DualShock 4 Bluetooth et sons au premier démarrage

Le transport est affiché dans le choix du périphérique. Les DualShock 4 Sony 054c:05c4 et 054c:09cc sont reconnues en USB et Bluetooth ; les clones et les adaptateurs propriétaires ne sont pas annoncés compatibles. Les paquets Bluetooth 0x11 (78 octets) comportent les drapeaux HID/CRC et un CRC32 calculé avec le préfixe HIDP 0xa2. Les commandes LED et moteurs utilisent des drapeaux distincts : changer une couleur ne modifie pas les moteurs, et une impulsion ne change pas la LED. Les rapports suivent le format documenté dans `drivers/hid/hid-playstation.c` du noyau Linux.

Dans Joueur, « Connexion matérielle » indique le périphérique associé. En cas d’ambiguïté, choisir l’entrée « DualShock 4 · Bluetooth … ». La couleur du joueur s’applique à cette entrée. Dans Matériel, activer Vibrations et tester les moteurs ; le même périphérique assure ensuite le retour haptique des menus. Une association ne commande jamais simultanément le navigateur et HID. Elle est effacée à la déconnexion. Steam Input, DS4Windows ou HidHide peuvent bloquer l’accès : le test affiche le refus du pilote au lieu de prétendre que les moteurs ont vibré. DualSense Bluetooth reste non pris en charge par ce backend.

Les tests manuels sont prioritaires sur les retours de navigation, y compris lorsque A/Croix lance le test. Le backend refuse une impulsion concurrente sur le même périphérique, borne chaque impulsion à 1 seconde et envoie un rapport d’arrêt sur le même handle. L’écriture d’arrêt est aussi tentée si l’écriture initiale échoue ; un refus est remonté. Aucun mapping de jeu, gyroscope ou haut-parleur de manette n’est ajouté.

Les nouvelles bibliothèques natives activent maintenant les sons d’interface : la valeur Rust `Default` correspond à celle de la désérialisation. Un mute explicitement enregistré est préservé. Une installation créée avec l’ancien défaut nécessite d’activer une fois Réglages → Interface & son → Musique & audio → Sons d’interface ; aucun fichier de bibliothèque ne doit être supprimé.

Validation : build frontend et lint réussis, 12 tests Rust (dont CRC Bluetooth, séparation LED/moteurs et défaut audio) et 6 scénarios navigateur distincts validés par suite puis relances ciblées. Les scénarios reproduisent la préemption d’un test par le retour de validation, une DualShock sans actionneur navigateur, les refus HID et le mute conservé. La compilation Tauri complète dans le cloud reste bloquée avant le code applicatif par `gio-2.0.pc` absent. Aucune réponse physique USB/Bluetooth ni compilation Windows de cette évolution n’est affirmée.
