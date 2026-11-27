# Jouer depuis HomeConsole sous Windows

L’application Windows x64 utilise Microsoft Edge WebView2. Si vous utilisez l’archive portable, décompressez son contenu dans un même dossier et ouvrez **HomeConsole.exe**. [Runtime WebView2](https://developer.microsoft.com/microsoft-edge/webview2/)

## Démarrage et arrêt du PC

Dans **Réglages → Interface & son → Apparence**, « Ouvrir HomeConsole à la connexion Windows » lance la console quand votre utilisateur ouvre sa session. Activez « Plein écran à l’ouverture » pour chaque lancement, automatique ou manuel. « Affichage » change immédiatement la fenêtre actuelle. [Réglages Windows](media/demarrage-pc.png)

Dans le **Menu rapide**, choisissez **Éteindre le PC**, puis confirmez. Quittez d’abord le jeu et enregistrez vos documents. Un mouvement de souris fait revenir le pointeur après la navigation à la manette. [Parcours vidéo dans l’interface avec commandes Windows simulées](media/commandes-pc.mp4)

## Choisir son profil

À la première ouverture, choisissez parmi 33 avatars répartis en cinq collections, puis une des 16 couleurs et votre nom. Dans **Réglages → Votre espace → Personnaliser**, vous pouvez renommer le joueur ou changer son portrait. Enregistrer conserve le même profil, ses jeux et ses associations de manettes. [Galerie des avatars](media/galerie-avatars.png) · [Voir le changement de profil et le catalogue en vidéo](media/profil-et-emulateurs.mp4)

Une nouvelle manette ouvre le choix du joueur avec son numéro et la mention Hôte si elle pilote les menus. [Choix du joueur](media/joueur-hote.png) Si deux manettes arrivent ensemble, la console pose la question pour chacune. La première prend la navigation hôte. Le panneau **Manettes & navigation** permet de changer d’hôte ou de réattribuer un joueur. À la reconnexion, choisissez le profil pour retrouver ses réglages. [Aperçu des profils](media/profils-en-action.mp4)

## Steam et jeux PC

Dans **Ajouter**, **Jeux Steam installés** lit les manifestes des bibliothèques du client Steam de l’utilisateur Windows, y compris sur d’autres disques. Ajoutez un titre, ouvrez sa fiche puis choisissez **Jouer**. HomeConsole lance son AppID avec Steam et suit l’état communiqué par le client. Si Steam demande de se connecter ou de confirmer un lancement, utilisez sa fenêtre. Quittez le jeu depuis son menu ou depuis Steam pour revenir à la console.

Pour les autres jeux, **Ajouter un exe** sélectionne le programme local. HomeConsole suit le processus lancé et enregistre le temps écoulé. Si un exécutable ouvre un autre lanceur puis se ferme, choisissez directement l’exécutable du jeu lorsque celui-ci le permet.

## Émulation

Le catalogue contient neuf profils sur PC et dans le navigateur. Les mises à jour ajoutent les entrées manquantes et conservent vos chemins, arguments et extensions. [Catalogue des émulateurs](media/catalogue-emulateurs.png)

Sur Windows x64, ouvrez **Réglages → Émulateurs**, sélectionnez le système, puis **Installer et configurer**. HomeConsole affiche la version et le site de téléchargement, vérifie le SHA-256 de l’archive, l’extrait dans son dossier local et enregistre le chemin de l’exécutable. Les arguments et les extensions du profil restent personnalisables. Un exécutable valide déjà configuré est réutilisé. Pour Nintendo Switch, la version proposée est le fork Ryubing de Ryujinx. [Installation depuis les réglages](media/installation-emulateur.png)

**Ouvrir l’émulateur pour le configurer** donne accès au premier démarrage de l’émulateur. Selon le système, ajoutez votre BIOS, votre firmware, vos clés ou vos jeux installés. Pour RetroArch, installez un cœur adapté à la console et associez-le au contenu. Vous pouvez aussi préciser le cœur dans les arguments du profil, par exemple `-L "cores/snes9x_libretro.dll" "{rom}"` pour des jeux Super Nintendo avec Snes9x installé.

Pour utiliser votre propre installation, choisissez son exécutable dans les mêmes réglages. L’application vérifie les fichiers à l’ouverture du catalogue et au retour dans la fenêtre. « Chemin introuvable » permet de repérer un exécutable déplacé. Dans **Ajouter**, sélectionnez la ROM ou scannez son dossier. L’émulateur proposé peut être changé avant l’ajout ou dans les options du jeu. Le lanceur conserve les chemins contenant des espaces.

| Système | Profil | Fichier ou titre à sélectionner |
| --- | --- | --- |
| GameCube et Wii | Dolphin | RVZ, WBFS, GCM, ISO ou programme DOL |
| Nintendo DS | melonDS | NDS |
| PlayStation 2 | PCSX2 | ISO ou CHD compatible |
| PSP | PPSSPP | ISO, CSO ou PBP compatible |
| PlayStation 3 | RPCS3 | Exécutable EBOOT.BIN d’un titre déchiffré et installé, avec RPCS3 sélectionné |
| Plusieurs systèmes | RetroArch | ROM compatible avec le cœur choisi |
| Nintendo Switch | Ryujinx / Ryubing | XCI ou NSP compatible avec votre installation |
| PlayStation Vita | Vita3K | Le fichier `ux0/app/<TITLEID>/eboot.bin` du titre installé. Le lanceur passe `-r <TITLEID>` à Vita3K. |
| Wii U | Cemu | WUA, WUD, WUX ou RPX avec `-g {rom}` |

Les fichiers de jeu, les firmwares nécessaires et les réglages propres à chaque système viennent de votre installation. Plusieurs systèmes utilisent ISO. Vérifiez le profil sélectionné pour ce format. Les jeux qui exigent un accessoire Wii particulier, le tactile DS ou des gestes spécifiques peuvent demander un réglage supplémentaire dans l’émulateur.

Le test d’installation a téléchargé et extrait les archives Windows de melonDS, PPSSPP, PCSX2, RPCS3, Cemu et Vita3K sous Linux avec libarchive. Pour chaque archive, il a vérifié le SHA-256, la présence de l’exécutable Windows et la réutilisation de l’installation au second appel. Les domaines de téléchargement de Dolphin, Ryubing et RetroArch étaient inaccessibles depuis cet environnement. Le premier démarrage des émulateurs sous Windows reste à vérifier.

Deux programmes originaux ont été exécutés sous Linux par le lanceur Rust. Dans melonDS 1.1, le programme Nintendo DS affiche deux bandes rouge et cyan sur le premier écran. Dans Dolphin 2503, le programme GameCube écrit une image bleue et verte dans le framebuffer. Dans les deux cas, le test a vérifié les couleurs rendues et l’arrêt du processus par HomeConsole. [Capture de melonDS](media/melonds-homebrew.png) · [Capture de Dolphin](media/dolphin-homebrew.png)

## Utiliser les réglages manette dans le jeu

**Entrée directe** laisse le jeu utiliser la manette physique. Pour appliquer les réglages de HomeConsole au jeu, installez le pilote Windows ViGEmBus puis ouvrez **Réglages → Manettes & navigation → Matériel → Manette dans les jeux**. Choisissez la sortie Xbox virtuelle pour le joueur. [Pilote ViGEmBus](https://github.com/nefarius/ViGEmBus/releases)

Le mode « reconnaître à la connexion » utilise les identifiants constructeur et produit quand une seule entrée correspond. Si Windows omet ces identifiants, si plusieurs exemplaires correspondent ou si l’association automatique a été désactivée, choisissez l’entrée numérotée. Cette sélection matérielle vaut pour la connexion en cours. Le choix du mode virtuel est mémorisé avec les réglages du joueur.

Au lancement, HomeConsole crée la sortie Xbox 360 avant de démarrer le jeu. Le lecteur natif continue à transmettre les boutons, gâchettes et sticks en arrière-plan. La calibration du stick de navigation et le mapping du joueur sont appliqués. Les vibrations demandées par le jeu suivent le réglage d’intensité si le pilote de la source expose ses moteurs. En cas de coupure, la sortie reste à sa place avec ses boutons et axes au repos. Une entrée reconnue sans ambiguïté peut la reprendre automatiquement. Pour choisir explicitement la place sur la manette reconnectée, maintenez Partager / Sélection et une direction pendant au moins une seconde, puis relâchez les deux. Les directions sont haut pour J1, droite pour J2, bas pour J3 et gauche pour J4. La fin de session libère les sorties restantes.

Dans les réglages d’entrée du jeu, de Steam Input ou de l’émulateur, choisissez la manette Xbox virtuelle. La manette physique peut aussi rester visible. En cas de double commande, affectez uniquement la sortie virtuelle au joueur. Les titres qui choisissent automatiquement le premier périphérique peuvent nécessiter un masquage de la manette physique côté Windows. Les gâchettes adaptatives, le pavé tactile et le gyroscope PlayStation sortent du format Xbox 360.

Dans **Manettes & navigation → Joueur → Couleur du joueur**, la couleur est aussi envoyée à la barre lumineuse associée des DualShock 4, DualSense et DualSense Edge Sony, en USB ou en Bluetooth. Choisissez la connexion matérielle si plusieurs périphériques correspondent.


## Identifier une manette et personnaliser un jeu

Dans **Réglages → Manettes & navigation**, sélectionnez la carte du joueur puis **Identifier J1**, **Identifier J2**, etc. La manette sélectionnée vibre brièvement à son intensité habituelle. Si la vibration est désactivée ou indisponible, sa barre lumineuse associée clignote puis reprend sa couleur. Si deux manettes identiques nécessitent une association matérielle, sélectionnez le périphérique du joueur.

Dans la fiche d’un jeu, ouvrez **Options du jeu → Manette pour ce jeu**. Vous pouvez conserver les réglages de chaque joueur, choisir l’entrée directe ou imposer la sortie Xbox virtuelle à tous les joueurs de ce titre. Pour la sortie virtuelle, sélectionnez un bouton Xbox puis le bouton physique souhaité. Les deux affectations s’échangent. La première modification part de la disposition Xbox standard. **Revenir aux options → Enregistrer** conserve le choix pour les prochains lancements du jeu. [Fiche de réglages manette](media/mapping-jeu.png)

La transition de lancement reprend le visuel du jeu. Pour Steam, elle indique quand la console attend que le client confirme le démarrage. À la fermeture, la console affiche la durée mesurée et vous rend la sélection sur la même jaquette. Les animations internes des icônes répondent aussi à la navigation au clavier et à la manette et respectent la préférence de mouvement réduit. [Vidéo du parcours avec les événements Steam simulés](media/session-jeu.mp4)

## Vérifier un jeu avant de jouer

Sur la fiche, **Vérifier ce jeu** contrôle le fichier local ou l’installation Steam. Pour un jeu émulé, la console vérifie aussi l’exécutable et prépare les mêmes arguments que pour le lancement, sans démarrer le jeu. Pour RetroArch, un cœur indiqué dans les arguments est vérifié sur le disque. La sélection automatique d’un cœur et les BIOS restent gérés par l’émulateur. Utilisez **Options du jeu → Retrouver le fichier du jeu** si un fichier a été déplacé, ou **Configurer l’émulateur** pour réparer un chemin d’installation. [Capture du diagnostic](media/verification-jeu.png)

Dans **Options du jeu**, un titre RetroArch peut employer son propre fichier de cœur. Les neuf émulateurs du catalogue démarrent avec leurs options natives de plein écran par défaut. Pour un titre qui doit suivre les préférences de son émulateur, choisissez **Affichage au lancement → Réglage de l’émulateur**. Les préférences déjà enregistrées pour un titre sont conservées.

Pour une sortie Xbox virtuelle, le diagnostic vérifie la disponibilité de ViGEmBus et indique l’entrée native de chaque joueur. **Comparer les boutons** montre les appuis physiques et leur affectation Xbox prévue pour ce jeu. Le jeu et Steam Input peuvent appliquer leurs propres réglages ensuite. Après avoir quitté un titre, **Menu rapide → Ajuster les commandes** rouvre ses réglages manette. Confirmez avec **Revenir aux options → Enregistrer**. [Vidéo du diagnostic avec entrées manette et réponses natives simulées](media/verification-jeu.mp4)

## Commandes des émulateurs sous Windows

Sélectionnez votre profil à la connexion de la manette. Dans **Réglages → Manettes & navigation → Joueur**, la ligne **Connexion matérielle** indique la connexion USB ou Bluetooth associée. Si deux exemplaires identiques sont branchés, choisissez la connexion. Pour attribuer des ports distincts dans Dolphin avec deux modèles identiques, la sortie Xbox virtuelle permet d’utiliser les indices XInput attribués par Windows.

| Émulateur | Préparation des commandes au lancement |
| --- | --- |
| Dolphin | HomeConsole configure les ports des joueurs reconnus pour les manettes GameCube et les Wiimotes émulées. Sur Wii, le stick gauche déplace le Nunchuk, le droit pointe, R2 actionne B et R1 secoue la Wiimote. Les affectations clavier restent disponibles. Les profils de manettes déjà personnalisés dans Dolphin gardent la priorité. |
| melonDS 1.1 | Avec une seule DualShock 4 en entrée directe, les boutons DS non affectés sont configurés sur la première manette SDL. Le cercle correspond à A, la croix à B. Les affectations existantes et les raccourcis sont conservés. |
| PCSX2 2.8 | Après l’assistant initial de PCSX2, les deux premiers ports acceptent la sortie Xbox virtuelle ou une manette Sony seule en SDL. Les affectations existantes au clavier restent disponibles. Un port déjà configuré pour une manette garde son profil. |
| Cemu 2.6 | Une DualShock 4 associée à J1 ou la sortie Xbox virtuelle de J1 reçoit un profil Wii U GamePad si le port est libre. |
| RPCS3 | Sur une installation sans profil global par défaut, HomeConsole crée les affectations du pilote DualShock 4, DualSense ou XInput pour les joueurs reconnus. |
| Ryujinx | Pour les installations SDL2 avec un fichier de configuration existant, HomeConsole prépare le Pro Controller de J1 avec une DualShock 4 et conserve les affectations personnalisées. Les autres variantes utilisent leur configuration native. |
| PPSSPP, Vita3K, RetroArch | Ces émulateurs utilisent leur gestion native des manettes. Pour un remappage HomeConsole, activez la sortie Xbox virtuelle et sélectionnez-la dans l’émulateur si nécessaire. |

Les fichiers de configuration existants que HomeConsole modifie sont sauvegardés à côté de l’original avec le suffixe `.homeconsole.bak`. Pendant une session, les boutons de navigation sont réservés au jeu, même si la fenêtre de HomeConsole reprend le focus. Relâchez les commandes en quittant le jeu pour reprendre la navigation. Un second jeu DS de test lit directement le bouton A. Avec la configuration produite par HomeConsole, un appui SDL simulé a fait passer l’écran du rouge au vert et son relâchement l’a ramené au rouge. Les fenêtres de Dolphin 2503 et de melonDS 1.1 ont été mesurées à 1280 × 720 sur un écran Linux virtuel de même taille avec des jeux de test. [Capture GameCube](media/dolphin-plein-ecran.png) · [Capture Nintendo DS](media/melonds-plein-ecran.png)

## Régler la DualShock 4

Dans **Joueur → Couleur du joueur**, choisissez une des 23 teintes ou ajustez les canaux rouge, vert et bleu, puis appliquez. La console convertit la couleur de l’écran en intensités lumineuses. Le diffuseur et les LED de chaque exemplaire influencent le rendu. La couleur du joueur est renvoyée en quittant le jeu. [Palette RVB](media/joueur-couleur-usb.png)

Dans **Matériel → Tester les vibrations**, vérifiez que les vibrations sont activées et que l’intensité est supérieure à zéro. HomeConsole envoie le démarrage puis l’arrêt des moteurs à la manette associée. Si Windows refuse une écriture, la console essaie l’autre canal HID. Pour un test dans l’interface, elle peut également utiliser le moteur exposé par la Gamepad API. En jeu, la sortie Xbox virtuelle peut transmettre les demandes de vibration à la DualShock 4 par HID. Une application externe qui détient un accès exclusif à la manette peut empêcher cet envoi.

## YouTube depuis le canapé

Dans **Menu rapide → YouTube sur TV**, ouvrez VacuumTube pour retrouver l’interface YouTube pour téléviseur. Le menu détecte les installations Windows courantes et accepte aussi la sélection de **VacuumTube.exe**. Si le client manque, **Téléchargements du projet** ouvre ses versions publiées. La console lance le client en plein écran et suspend sa musique pendant l’utilisation. La connexion au compte et la lecture sont gérées par VacuumTube. [Capture du menu](media/youtube-tv.png) · [Projet VacuumTube](https://github.com/shy1132/VacuumTube)
