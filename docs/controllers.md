# Manettes et navigation

Le parcours web repose sur la Gamepad API : mapping standard, boutons et axes, avec vibrations uniquement si un actuateur est exposé. La représentation utilise Three.js, chargé à la demande dans un module distinct (environ 132 ko gzip), avec trois géométries originales inspirées des DualShock 4, DualSense et Xbox. Les coques, les poignées et les commandes sont construites localement. Le rendu est plafonné à 20 Hz et ne se produit que lorsque les entrées ou la vue changent. Hors écran, le rendu du modèle est suspendu. Les commandes de rotation sont accessibles au clavier et à la manette.

## Association et menus

La première manette connectée devient hôte. Les suivantes ne naviguent pas dans les menus. Le changement d'hôte est explicite dans le gestionnaire. À sa déconnexion, appuyez sur Start ou Options sur une autre manette pour reprendre le contrôle. Le clavier et la souris permettent aussi de choisir un hôte. Les boutons déjà enfoncés ne sont pas rejoués lors du transfert.

Les préférences existantes servent de valeurs initiales. Les réglages et profils des joueurs sont stockés séparément dans `homeconsole.controllers.v1`, sans migration destructive de la bibliothèque. Une association de profil ne change pas le profil actif de la bibliothèque.

`Gamepad.id` identifie généralement un modèle, et `index` est un emplacement de session : aucun des deux n'est un numéro de série. Les réglages des joueurs sont persistés, mais leur attribution à un matériel n'est pas restaurée automatiquement. Ouvrir « Réattribuer les joueurs », choisir « Associer Jn », puis presser un bouton du périphérique concerné. Cette pression est consommée et n'active pas de commande du menu. Après reconnexion, réassocier puis choisir l'hôte si nécessaire.

La WebView et le pont natif gilrs peuvent voir la même pression. La console utilise une seule source pour la navigation. Quand la WebView ne fournit aucune manette, une pression sur la source native active le choix de profil, les réglages et le test isolé pour cette entrée.

## Sorties vers les jeux

Le mode Xbox virtuel sous Windows applique le mapping des touches et la calibration au jeu lancé. Il transmet les vibrations vers les moteurs pris en charge par le pilote physique. Chaque sortie appartient à la connexion choisie et à la session de jeu en cours. Le transport USB ou Bluetooth et les capacités LED viennent de la découverte HID native. [Configurer la sortie pour Steam et les émulateurs](lancement-jeux.md)

## Test isolé

Réglages → Manettes & navigation → sélectionner une manette → **Tester la manette**. Les entrées de toutes les manettes sont captées avant les mappings, la navigation, les associations et le défilement ; seule la manette sélectionnée alimente les mesures. Boutons, gâchettes et axes affichent leurs valeurs brutes, sans appliquer la zone morte ni la compensation du drift. Chaque bouton reçu est marqué pour suivre le test. Une nouvelle pression sélectionne son inspecteur ; cliquer sur le modèle 3D ou la liste sélectionne aussi l’inspecteur, sans fabriquer de signal matériel. La liste reste utilisable au clavier si WebGL n’est pas disponible.

Pour sortir, utiliser Échap / Fermer, ou maintenir **View + Menu** (Xbox) / **Share + Options** (PlayStation) pendant deux secondes sur un mapping standard. Les commandes doivent ensuite être relâchées avant de retrouver la navigation ; un bouton encore enfoncé ne déclenche pas une action dans les menus. Sur un mapping non standard, utiliser le clavier ou la souris. Une déconnexion conserve le test ouvert et impose une reprise explicite : le nom de modèle ne permet pas de garantir l’identité physique après reconnexion. Si l’index a changé, fermer le test puis sélectionner la manette reconnectée.

Le test utilise la sortie de vibration choisie dans Matériel et indique laquelle a terminé la commande. La sensation se vérifie sur la manette. Les boutons système peuvent être interceptés par Windows. **Gyroscope / Sixaxis, batterie et LED matérielle ne sont pas exposés par ce test brut.** Le panneau Matériel affiche séparément les informations de batterie fournies par l’application native, lorsque le pilote les expose. Gamepad API et le pont gilrs actuel ne fournissent pas les mouvements ; un adaptateur natif spécifique au périphérique, avec calibration et validation USB/Bluetooth, serait nécessaire. Ne pas confondre la rotation manuelle du modèle avec un capteur, ni utiliser l’orientation du PC/téléphone comme mesure de la manette.

`tests/controller-tester.spec.ts` utilise des périphériques simulés Xbox et DualSense pour vérifier l’isolation, les valeurs analogiques, les boutons 3D cliquables, la sortie maintenue, la consommation des entrées et la reconnexion. Ce sont des tests navigateur, pas une validation matérielle.

## Médias

Les trois modèles sont des créations HomeConsole. La démonstration utilise des entrées simulées et montre la sélection par clic, les axes, la pression analogique et la rotation dans le test isolé.

[DualShock 4](media/manette-ds4.png) · [DualSense](media/manette-dualsense.png) · [Xbox](media/manette-xbox.png) · [Vue 1280 × 650](media/manette-compacte.png) · [Vidéo](media/manettes-en-action.mp4)


Les captures et vidéos se trouvent dans `docs/media`. La démonstration utilise deux périphériques simulés (Xbox et DualSense). Le son du boot est rendu depuis `composeBoot` avec `OfflineAudioContext`, puis ajouté à la capture vidéo ; il ne s'agit pas d'une capture du son système.

## Validation

Le retour haptique suit la manette qui navigue. Les impulsions sont espacées d’au moins 90 ms. Dans Matériel, chaque joueur règle leur intensité de 0 à 50 %. À 0 %, les menus restent silencieux sur la manette. Le réglage global Vibrations reste prioritaire. Pas d’impulsion au clavier, pendant le test isolé ou pour les entrées bloquées par la veille. Un refus du pilote ne bloque pas la navigation. Aucun essai physique effectué.

Les tests couvrent le retour Hero → Récents → Favoris → Hero, des fenêtres de faible hauteur, un zoom CSS à 150 %, le plein écran, les associations explicites, la perte de l'hôte et la reconnexion. Les suites existantes vérifient également clavier physique/visuel, navigation directionnelle, dialogues, animations et IPC simulé. Les impulsions de manette simulées attendent deux frames du navigateur afin d'être réellement échantillonnées.

Résultat de validation : build TypeScript/Vite et lint réussis ; 62 scénarios Playwright validés dans la suite complète, dont quatre pour le test isolé, les nouveaux sélecteurs, la navigation directionnelle et les capacités matérielles simulées. Huit tests Rust valident les modules natifs indépendants de la WebView. Le module 3D déclenche l'avertissement Vite de taille de chunk (>500 ko bruts, environ 132 ko gzip), mais il est séparé et chargé uniquement à l'ouverture du gestionnaire. Ces résultats concernent le navigateur et des entrées simulées ; ils ne remplacent pas un essai Tauri ou matériel sur le PC cible.


## Organisation des réglages

Choisir une manette dans les cartes de périphériques, puis **Joueur / Sticks / Touches / Matériel**. Les profils et couleurs disposent d’une liste visuelle ; les paramètres numériques utilisent un curseur avec application explicite. Retour annule et rend le focus à l’élément d’origine. Un changement de mapping échange deux commandes plutôt que de créer un doublon.

Matériel regroupe les essais de vibration avec intensité et durée, les informations d’alimentation natives disponibles et les sorties musicales/audio de test. La palette du joueur ne modifie aucune LED. Le routage audio vise une sortie système choisie explicitement, pas un canal propriétaire vers une manette. Voir [les capacités et limites exactes](native-and-screensaver.md#batterie-et-sorties-audio--périmètre-réel).

## Connexion guidée et couleur USB

Chaque nouvelle connexion exposée par la Gamepad API ouvre un choix de profil, dans l’ordre des joueurs disponibles. Au démarrage, le choix du profil principal associe aussi la première manette. Les autres connexions sont mises en attente et traitées une à une. La manette invitée peut piloter son propre dialogue ; en dehors de ce dialogue, l’hôte garde les menus. Une reconnexion demande un nouveau choix, puisque le nom de modèle ne prouve pas l’identité physique. Annuler laisse la manette sans profil. Les réglages du numéro de joueur sont restaurés lors de l’association explicite, et son profil est enregistré dans `homeconsole.controllers.v1`. Ces numéros sont ceux de HomeConsole, pas une réaffectation des ports dans Windows, Steam Input ou les émulateurs.

Sous Windows, HomeConsole interroge HID au démarrage, lors des changements de manette, au retour du focus et toutes les cinq secondes. Le pilote fournit le transport USB ou Bluetooth. Une entrée navigateur et une seule interface HID compatibles en VID/PID permettent une association automatique. Une entrée sans identifiants exploitables ou plusieurs exemplaires identiques demandent un choix dans Manettes & navigation → Joueur → Connexion matérielle. « Aucune association » mémorise le refus pour le joueur. « Détection automatique » le réactive. Cette action envoie sa couleur actuelle ; « Couleur du joueur » modifie ensuite l’interface et cette barre. L’association native est limitée à la session et supprimée à la déconnexion. Sans association, le réglage reste visuel. Un refus HID empêche la validation de la nouvelle couleur et affiche l’erreur. Aucun rapprochement automatique par nom n’est utilisé.

Pour les LED, lancer `npm ci` puis `npx tauri dev` sous Windows (Rust, outils C++ MSVC et WebView2 nécessaires). Fermer le serveur Vite indépendant pour libérer le port 1420 ; Tauri le démarre lui-même. Aucun installeur n’est nécessaire pour ce mode de développement. DualShock 4 USB/Bluetooth (LED et moteurs), DualSense et DualSense Edge USB/Bluetooth (LED).

Pour les vibrations sur localhost, utiliser Chrome/Edge, appuyer sur un bouton pour rendre la manette visible, puis vérifier Matériel → Vibrations et Retour haptique des menus. Le contrôle n’apparaît que si le navigateur expose un actionneur ; le retour des menus utilise la manette hôte (ou celle du dialogue de connexion). Essayer une connexion USB et le bouton de test. Une DualShock 4 associée dans Joueur utilise désormais les moteurs HID natifs sous Windows, même sans actionneur WebView. Les tests automatisés utilisent des actionneurs simulés, pas du matériel physique.

Validation de cette évolution : build et lint réussis ; six scénarios navigateur validés par suite puis relances ciblées (trois connexions, reconnexion, isolation de l’hôte, réglages et calibration conservés, annulation/appliquer, haptique et couleur USB). Le retour du focus entre dialogues successifs est vérifié. La vidéo de la palette utilise des périphériques et un pont HID simulés, sans piste audio.


## DualShock 4 Bluetooth et sons au premier démarrage

Le transport est affiché dans le choix du périphérique. Les DualShock 4 Sony 054c:05c4 et 054c:09cc sont reconnues en USB et Bluetooth ; les clones et les adaptateurs propriétaires ne sont pas annoncés compatibles. Les paquets Bluetooth 0x11 (78 octets) comportent les drapeaux HID/CRC et un CRC32 calculé avec le préfixe HIDP 0xa2. Les commandes LED et moteurs utilisent des drapeaux distincts : changer une couleur ne modifie pas les moteurs, et une impulsion ne change pas la LED. Les rapports suivent le format documenté dans `drivers/hid/hid-playstation.c` du noyau Linux.

### Tester les vibrations

Dans **Matériel → Vibrations**, le bouton de test utilise l’intensité et la durée du joueur. À 0 %, il indique le réglage à augmenter. Le message indique quelle sortie a reçu la commande. Si vous ne sentez rien et que les deux sorties sont disponibles, ouvrez **Sortie de vibration des menus**, sélectionnez **Gamepad en priorité**, puis relancez le test. Le choix est enregistré avec les réglages du joueur. Les mouvements dans les menus envoient une impulsion de 60 ms et la validation une impulsion de 90 ms. [Capture du choix de sortie](media/sortie-vibration.png) · [Vidéo du test avec une manette simulée](media/test-sortie-vibration.mp4)

Sous Windows, le moteur natif libère les vibrations au repos pour laisser agir HID, WebView2 et les jeux. Pour la DualShock 4 Bluetooth, HomeConsole demande le mode étendu et privilégie le rapport 0x11. Si les deux canaux le refusent et que le descripteur annonce 0x15, la console essaie le rapport long. Sur DualSense et DualSense Edge, elle utilise les vibrations compatibles des rapports 0x02 en USB et 0x31 en Bluetooth. Pour les faibles intensités, les impulsions HID de menu démarrent les moteurs à environ 41 % pendant 32 ms, puis reviennent au niveau demandé. Un canal réglé à zéro reste éteint. Le test et la sortie Xbox virtuelle utilisent le même code pour transmettre ces rapports aux moteurs. [Correction du pilote gilrs](https://gitlab.com/gilrs-project/gilrs/-/commit/5d30414d345fc9e823dc1a2879fe94561c944ec8)

Dans Joueur, « Connexion matérielle » indique le périphérique associé. En cas d’ambiguïté, choisir l’entrée « DualShock 4 · Bluetooth … ». La couleur du joueur s’applique à cette entrée. Dans Matériel, activer Vibrations et tester les moteurs ; le même périphérique assure ensuite le retour haptique des menus. Une association ne commande jamais simultanément le navigateur et HID. Elle est effacée à la déconnexion. Steam Input, DS4Windows ou HidHide peuvent bloquer l’accès : le test affiche le refus du pilote au lieu de prétendre que les moteurs ont vibré. La DualSense et la DualSense Edge utilisent le rapport Bluetooth 0x31 avec un compteur de séquence et un CRC32. Le premier envoi libère la barre lumineuse et le suivant applique la couleur.

Les tests manuels sont prioritaires sur les retours de navigation, y compris lorsque A/Croix lance le test. Le backend refuse une impulsion concurrente sur le même périphérique, borne chaque impulsion à 1 seconde et envoie un rapport d’arrêt sur le même handle. L’écriture d’arrêt est aussi tentée si l’écriture initiale échoue ; un refus est remonté. Aucun mapping de jeu, gyroscope ou haut-parleur de manette n’est ajouté.

Les nouvelles bibliothèques natives activent maintenant les sons d’interface : la valeur Rust `Default` correspond à celle de la désérialisation. Un mute explicitement enregistré est préservé. Une installation créée avec l’ancien défaut nécessite d’activer une fois Réglages → Interface & son → Musique & audio → Sons d’interface ; aucun fichier de bibliothèque ne doit être supprimé.

### Vérifier sur un PC Windows

Les tests automatisés contrôlent les rapports USB et Bluetooth, les commandes de vibration et le routage avec des manettes simulées. Un envoi accepté ne permet pas de confirmer la réponse physique des moteurs.

1. Associez la manette et vérifiez sa connexion dans **Joueur**. Testez les moteurs, puis déplacez le focus avec la croix directionnelle.
2. Pour vérifier la conversion Xbox en dehors de la console, suivez le [guide du mode bureau](lancement-jeux.md#utiliser-une-manette-playstation-comme-manette-xbox). Dans `joy.cpl`, vérifiez les deux sticks, les gâchettes et les boutons de la sortie virtuelle, puis désactivez-la.
3. Lancez un jeu compatible XInput avec **Xbox virtuelle**. Vérifiez le retour de vibration en jeu et le retour à l’interface après fermeture. Répétez en USB et en Bluetooth.
