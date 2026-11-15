# Application native et veille

Le commit e688a59 avait déjà restauré les sources Tauri de main. Elles sont conservées ; aucun cache de compilation n’est versionné. Le linker absolu d’une autre machine a été retiré. Les archives `linklibs` historiques sont conservées, mais ne sont pas nécessaires avec MSVC.

## Développer et construire

Node 24, `npm ci`, `npm run build`, `npm run lint`, `npm run test:e2e`.
Rust stable >= 1.90 : `cargo test --locked --manifest-path native-tests/Cargo.toml` vérifie directement les modules Rust de production sans WebView.
Pour l’application : `cargo test --locked --manifest-path src-tauri/Cargo.toml`, puis `npx tauri dev`.
Sous Windows : installer Visual Studio Build Tools (C++ / Windows SDK), Rust MSVC et WebView2. `npx tauri build --bundles nsis` génère l’installeur. Le workflow Windows construit un artefact **non signé** ; sa présence et son résultat doivent être vérifiés dans GitHub Actions. Le runner Linux cloud n’a pas les paquets de développement GTK/WebKit ; il ne valide pas la fenêtre native.
Sous Debian/Ubuntu, les prérequis Tauri incluent `build-essential pkg-config libwebkit2gtk-4.1-dev libgtk-3-dev libudev-dev libayatana-appindicator3-dev librsvg2-dev`.

## Processus et données

Le backend existant assure scan, ajout, profils et configuration des émulateurs. Les chemins absents et les doubles lancements sont maintenant refusés. Les arguments entre guillemets conservent les espaces et les antislashs Windows ; aucun shell n’est invoqué. Les sorties de processus sont collectées par le polling, ajoutent le temps de jeu global et émettent `game-exited` pour tenter de rendre le focus à la console. Un code de sortie non nul est signalé sans le confondre avec une preuve de plantage. Alt+Tab reste une récupération si Windows refuse l’activation.

Le suivi concerne le processus lancé directement : un launcher qui délègue à un autre processus, un jeu déjà lancé par Steam et l’arrêt de tout un arbre de processus ne sont pas pris en charge. Les sessions interrompues par un arrêt de HomeConsole ne sont pas récupérées. L’historique et le temps restent globaux. Ce ne sont pas des fonctionnalités validées sur des jeux Windows réels.

Une bibliothèque JSON invalide est préservée et interdit les sauvegardes au lieu d’être remplacée par une bibliothèque vide. Chaque sauvegarde écrit un fichier temporaire et conserve une copie `library.backup.json`. Restaurer cette copie exige de fermer l’application et de préserver le fichier endommagé.

Les favoris par joueur sont conservés séparément dans `homeconsole.player-library.v1`. Les anciens favoris partagés restent les valeurs initiales ; les changements d’un joueur ne réécrivent pas ceux des autres. Les métadonnées et les fichiers de jeu restent partagés. Un profil ne change ni le compte Steam ni les sauvegardes des jeux. Les préférences d’interface restent propres à l’appareil ; les réglages de manettes restent dans leur stockage existant.

## Manettes : limites explicites

Le pont gilrs expose les périphériques déjà présents au démarrage et leurs noms. Les identifiants sont ceux de la session, pas des numéros de série. Les événements de connexion/déconnexion sont conservés. Si l’hôte natif disparaît, Start sur une autre manette reprend explicitement la navigation. Le pont navigateur garde la priorité pour éviter les doubles entrées.

Aucun périphérique physique n’a été testé ici. USB/Bluetooth, batterie, vibration et LED matérielles ne sont pas déclarés disponibles par ce travail. Les couleurs des joueurs sont visuelles. Pas de pilote virtuel ni de remapping injecté dans les jeux : configurer l’ordre et les entrées dans chaque émulateur/jeu. Les modèles 3D originaux et la calibration existante sont conservés.

## Veille

Réglages → Interface & son : activation, 1/5/10/30 minutes, Aurores/Constellation/Vagues lumineuses, animation, vitesse, luminosité, horloge et aperçu. Tous sont des boutons accessibles par le système de navigation existant. Les réglages persistent dans les préférences existantes.
La veille ne démarre pas pendant un jeu connu actif, une vidéo en lecture, un dialogue, une commande native bloquante ou lorsque la fenêtre est cachée. Le réveil consomme l’entrée et ses répétitions immédiates avant de restaurer le focus. Le stick droit passe aussi par cette protection. Les mouvements nuls de souris ne comptent pas comme activité. L’animation utilise 18 éléments CSS, aucun canvas ni boucle de rendu JS ; mouvements réduits et animation désactivée donnent une image fixe. L’horloge se rafraîchit une fois par seconde.

## Installation quotidienne et mises à jour

Le plein écran existant reste accessible dans Interface & son. Pour un démarrage Windows facultatif, placer un raccourci de l’application installée dans le dossier `shell:startup` du compte souhaité ; le retirer désactive ce comportement. Aucune inscription automatique au démarrage n’est effectuée.

La mise à jour est manuelle via un nouvel installeur. Avant un updater automatique, il faut un canal de publication, une clé de signature Tauri conservée en secret, des artefacts signés et un manifeste HTTPS. La signature Windows demande également un certificat/code signing. Aucun service de mise à jour n’est simulé. La sortie de veille de Windows, les permissions de lancement, les manettes physiques et le parcours de jeu complet restent à valider sur le PC cible.

## Ambiance musicale et transitions

Les trois fichiers du dossier `music/` sont intégrés par Vite dans les assets de production : `consoleambient.mp3` tourne en boucle dans l’interface, `veille01.mp3` et `veille02.mp3` alternent pendant la veille. Une seule piste joue à la fois. Chaque changement passe par un fondu de sortie, un silence, puis un fondu d’entrée. Interface & son permet d’activer la musique, de régler séparément accueil/veille, les fondus (0,5–5 secondes) et le silence (0–3 secondes). Les sons d’interface, dont les nouvelles signatures d’entrée/sortie de veille, gardent leur propre volume et activation. La musique s’efface pendant un jeu actif, une vidéo ou lorsque la fenêtre est cachée. Un refus d’autoplay reste silencieux jusqu’à une nouvelle interaction ; selon le navigateur, une première pression clavier/clic est nécessaire.

L’entrée en veille dure 1,1 seconde et la sortie 0,8 seconde, avec fondu et léger mouvement de profondeur. Maintenir une touche, le clic ou un bouton de la manette hôte remplit une jauge ; relâcher annule. La durée du maintien est réglable (1–3 secondes, 1,5 par défaut). La souris et les sticks seuls ne quittent pas la veille. Les commandes restent consommées jusqu’à la fin de la transition et le focus est ensuite restauré. Les mouvements réduits retirent le déplacement et raccourcissent les transitions.

L’accueil conserve les artworks disponibles et ajoute un lent mouvement panoramique ainsi qu’une respiration lumineuse derrière les commandes. Ces animations ne déplacent pas les zones de navigation, s’arrêtent derrière la veille et respectent les mouvements réduits.

## Fond vivant de l’accueil

L’accueil possède désormais une scène continue derrière l’en-tête, le Hero et les rangées de jeux : quatre rubans dont les contours se déforment, deux nappes de lumière et 26 particules. La sélection d’un jeu fait évoluer doucement la température de couleur et la lumière. Le portrait de remplacement flotte légèrement, avec un reflet lent ; le contour de la carte sélectionnée respire sans déplacer sa zone de focus. Les artworks Steam gardent leurs URL et leur priorité lorsqu’ils sont disponibles.

Le précédent fond de remplacement opaque cachait une grande partie du mouvement. Il est transparent sur l’accueil pour laisser voir cette scène commune. Un seul canvas 2D travaille au maximum à 30 images/s, avec une surface limitée à 1280 × 800 pixels. Il est figé pendant les menus, la sélection de profil, un jeu, la veille, lorsque le document est caché, avec les mouvements réduits ou le mode d’effets discret. Quitter l’accueil annule sa boucle et ses observateurs. Les animations de décoration CSS s’arrêtent également lorsque ce canvas est en pause ; les animations finies d’apparition des textes et des images peuvent se terminer pour préserver leur lisibilité.

`tests/living-home.spec.ts` compare des captures de la zone visible en neutralisant les autres animations CSS, vérifie que le focus ne bouge pas, conserve la priorité des images chargées, vérifie l’arrêt/reprise et borne le rendu en 4K. Ce contrôle du mouvement visible complète les tests de navigation ; il ne constitue pas une mesure de performances sur tous les PC.

Le Hero chargé possède maintenant un fond opaque : le masque transparent de son bord supérieur laissait auparavant traverser les rubans. Le fondu inférieur reste interne à cette surface ; aucune URL ni image Steam n’est remplacée. Le test compare les pixels du bord supérieur avec les animations CSS figées pendant que le fond continue de bouger.

La sélection déclenche un reflet bref dans la jaquette, une légère mise en relief de l’image, l’apparition décalée des métadonnées et du compteur de jeu. Le repère lumineux glisse entre les onglets sans déplacer les boutons. Dans l’en-tête, quatre barres indiquent la lecture musicale effective et permettent de couper/rétablir la musique ; il s’agit d’un indicateur d’activité, pas d’un analyseur de spectre. Il s’arrête lors d’une pause, d’un volume nul ou d’une erreur. Les mouvements réduits et le mode discret désactivent ces animations.
