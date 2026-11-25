# Jouer depuis HomeConsole sous Windows

L’application Windows x64 utilise Microsoft Edge WebView2. Si vous utilisez l’archive portable, décompressez son contenu dans un même dossier et ouvrez **HomeConsole.exe**. [Runtime WebView2](https://developer.microsoft.com/microsoft-edge/webview2/)

## Choisir son profil

À la première ouverture, choisissez parmi 33 avatars répartis en cinq collections, puis une des 16 couleurs et votre nom. Dans **Réglages → Votre espace → Personnaliser**, vous pouvez renommer le joueur ou changer son portrait. Enregistrer conserve le même profil, ses jeux et ses associations de manettes. [Galerie des avatars](media/galerie-avatars.png) · [Voir le changement de profil et le catalogue en vidéo](media/profil-et-emulateurs.mp4)

Une nouvelle manette ouvre le choix du joueur. Si deux manettes arrivent ensemble, la console pose la question pour chacune. La première prend la navigation hôte. Le panneau **Manettes & navigation** permet de changer d’hôte ou de réattribuer un joueur. À la reconnexion, choisissez le profil pour retrouver ses réglages. [Aperçu des profils](media/profils-en-action.mp4)

## Steam et jeux PC

Dans **Ajouter**, **Jeux Steam installés** lit les manifestes des bibliothèques du client Steam de l’utilisateur Windows, y compris sur d’autres disques. Ajoutez un titre, ouvrez sa fiche puis choisissez **Jouer**. HomeConsole lance son AppID avec Steam et suit l’état communiqué par le client. Si Steam demande de se connecter ou de confirmer un lancement, utilisez sa fenêtre. Quittez le jeu depuis son menu ou depuis Steam pour revenir à la console.

Pour les autres jeux, **Ajouter un exe** sélectionne le programme local. HomeConsole suit le processus lancé et enregistre le temps écoulé. Si un exécutable ouvre un autre lanceur puis se ferme, choisissez directement l’exécutable du jeu lorsque celui-ci le permet.

## Émulation

Le catalogue contient neuf profils sur PC et dans le navigateur. Les mises à jour ajoutent les entrées manquantes et conservent vos chemins, arguments et extensions. [Catalogue des émulateurs](media/catalogue-emulateurs.png)

Dans **Réglages → Émulateurs**, choisissez l’exécutable installé. Dans **Ajouter**, sélectionnez la ROM ou scannez son dossier. L’émulateur proposé peut être changé avant l’ajout ou dans les options du jeu. Le lanceur conserve les chemins contenant des espaces.

| Système | Profil | Fichier ou titre à sélectionner |
| --- | --- | --- |
| GameCube et Wii | Dolphin | RVZ, WBFS, GCM, ISO ou programme DOL |
| Nintendo DS | melonDS | NDS |
| Nintendo Switch | Ryujinx | XCI ou NSP compatible avec votre installation |
| PlayStation Vita | Vita3K | Le fichier `ux0/app/<TITLEID>/eboot.bin` du titre installé. Le lanceur passe `-r <TITLEID>` à Vita3K. |
| Wii U | Cemu | WUA, WUD, WUX ou RPX avec `-g {rom}` |

Les fichiers de jeu, les firmwares nécessaires et les réglages propres à chaque système viennent de votre installation. Plusieurs systèmes utilisent ISO. Vérifiez le profil sélectionné pour ce format. Pour une Wiimote émulée, le tactile DS ou les mouvements, configurez les entrées correspondantes dans l’émulateur.

Deux programmes originaux ont été exécutés sous Linux par le lanceur Rust. Dans melonDS 1.1, le programme Nintendo DS affiche deux bandes rouge et cyan sur le premier écran. Dans Dolphin 2503, le programme GameCube écrit une image bleue et verte dans le framebuffer. Dans les deux cas, le test a vérifié les couleurs rendues et l’arrêt du processus par HomeConsole. [Capture de melonDS](media/melonds-homebrew.png) · [Capture de Dolphin](media/dolphin-homebrew.png)

## Utiliser les réglages manette dans le jeu

**Entrée directe** laisse le jeu utiliser la manette physique. Pour appliquer les réglages de HomeConsole au jeu, installez le pilote Windows ViGEmBus puis ouvrez **Réglages → Manettes & navigation → Matériel → Manette dans les jeux**. Choisissez la sortie Xbox virtuelle pour le joueur. [Pilote ViGEmBus](https://github.com/nefarius/ViGEmBus/releases)

Le mode « reconnaître à la connexion » utilise les identifiants constructeur et produit quand une seule entrée correspond. Si Windows omet ces identifiants, si plusieurs exemplaires correspondent ou si l’association automatique a été désactivée, choisissez l’entrée numérotée. Cette sélection matérielle vaut pour la connexion en cours. Le choix du mode virtuel est mémorisé avec les réglages du joueur.

Au lancement, HomeConsole crée la sortie Xbox 360 avant de démarrer le jeu. Le lecteur natif continue à transmettre les boutons, gâchettes et sticks en arrière-plan. La calibration du stick de navigation et le mapping du joueur sont appliqués. Les vibrations demandées par le jeu suivent le réglage d’intensité si le pilote de la source expose ses moteurs. En cas de déconnexion, la sortie correspondante est retirée. La fin de session libère les sorties restantes.

Dans les réglages d’entrée du jeu, de Steam Input ou de l’émulateur, choisissez la manette Xbox virtuelle. La manette physique peut aussi rester visible. En cas de double commande, affectez uniquement la sortie virtuelle au joueur. Les titres qui choisissent automatiquement le premier périphérique peuvent nécessiter un masquage de la manette physique côté Windows. Les gâchettes adaptatives, le pavé tactile et le gyroscope PlayStation sortent du format Xbox 360.
