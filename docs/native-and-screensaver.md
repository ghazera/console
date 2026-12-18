# Application native et veille

Le commit e688a59 avait déjà restauré les sources Tauri de main. Elles sont conservées ; aucun cache de compilation n’est versionné. Le linker absolu d’une autre machine a été retiré. Les archives `linklibs` historiques sont conservées, mais ne sont pas nécessaires avec MSVC.

## Développer et construire

Node 24, `npm ci`, `npm run build`, `npm run lint`, `npm run test:e2e`.
Rust stable >= 1.90 : `cargo test --locked --manifest-path native-tests/Cargo.toml` vérifie directement les modules Rust de production sans WebView.
Pour l’application : `cargo test --locked --manifest-path src-tauri/Cargo.toml`, puis `npx tauri dev`.
Sous Windows : installer Visual Studio Build Tools (C++ / Windows SDK), Rust MSVC et WebView2. `npx tauri build --bundles nsis` génère l’installeur. Le workflow Windows construit un artefact **non signé** ; sa présence et son résultat doivent être vérifiés dans GitHub Actions. Le runner Linux cloud n’a pas les paquets de développement GTK/WebKit ; il ne valide pas la fenêtre native.
Sous Debian/Ubuntu, les prérequis Tauri incluent `build-essential pkg-config libwebkit2gtk-4.1-dev libgtk-3-dev libudev-dev libayatana-appindicator3-dev librsvg2-dev`.

Les étapes de configuration et de lancement des jeux Windows sont détaillées dans le guide. [Steam, émulateurs et manette Xbox virtuelle](lancement-jeux.md)

## Processus et données

Le backend existant assure scan, ajout, profils et configuration des émulateurs. Les chemins absents et les doubles lancements sont maintenant refusés. Les arguments entre guillemets conservent les espaces et les antislashs Windows ; aucun shell n’est invoqué. Les sorties de processus sont collectées par le polling, ajoutent le temps de jeu global et émettent `game-exited` pour tenter de rendre le focus à la console. Un code de sortie non nul est signalé sans le confondre avec une preuve de plantage. Alt+Tab reste une récupération si Windows refuse l’activation.

Le suivi concerne le processus lancé directement : un launcher qui délègue à un autre processus, un jeu déjà lancé par Steam et l’arrêt de tout un arbre de processus ne sont pas pris en charge. Les sessions interrompues par un arrêt de Xeeron ne sont pas récupérées. L’historique et le temps restent globaux. Ce ne sont pas des fonctionnalités validées sur des jeux Windows réels.

Une bibliothèque JSON invalide est préservée et interdit les sauvegardes au lieu d’être remplacée par une bibliothèque vide. Chaque sauvegarde écrit un fichier temporaire et conserve une copie `library.backup.json`. Restaurer cette copie exige de fermer l’application et de préserver le fichier endommagé.

Les favoris par joueur sont conservés séparément dans `homeconsole.player-library.v1`. Les anciens favoris partagés restent les valeurs initiales ; les changements d’un joueur ne réécrivent pas ceux des autres. Les métadonnées et les fichiers de jeu restent partagés. Un profil ne change ni le compte Steam ni les sauvegardes des jeux. Les préférences d’interface restent propres à l’appareil ; les réglages de manettes restent dans leur stockage existant.

## Manettes : limites explicites

Le pont gilrs expose les périphériques déjà présents au démarrage et leurs noms. Les identifiants sont ceux de la session, pas des numéros de série. Les événements de connexion/déconnexion sont conservés. Si l’hôte natif disparaît, Start sur une autre manette reprend explicitement la navigation. Le pont navigateur garde la priorité pour éviter les doubles entrées.

Le transport USB ou Bluetooth et les capacités HID sont lus sous Windows. Les résultats automatisés couvrent les événements d’entrée, les rapports LED et le mapping Xbox. Le retour physique sur une manette branchée reste à vérifier sous Windows. [Fonctionnement des manettes](controllers.md)

## Veille

Réglages → Interface & son → Écran de veille : activation, 1/5/10/30 minutes, galerie de neuf ambiances, animation, vitesse, luminosité, horloge et aperçu. Les choix et curseurs restent accessibles par le système de navigation existant. Les réglages persistent dans les préférences existantes.
La veille ne démarre pas pendant un jeu connu actif, une vidéo en lecture, un dialogue, une commande native bloquante ou lorsque la fenêtre est cachée. Le réveil consomme l’entrée et ses répétitions immédiates avant de restaurer le focus. Le stick droit passe aussi par cette protection. Les mouvements nuls de souris ne comptent pas comme activité. Les décors combinent CSS et SVG. Le mode mouvements réduits ou la désactivation de l’animation fige le décor. L’horloge se rafraîchit une fois par seconde.

## Installation quotidienne et mises à jour

Le plein écran existant reste accessible dans Interface & son. Pour un démarrage Windows facultatif, placer un raccourci de l’application installée dans le dossier `shell:startup` du compte souhaité ; le retirer désactive ce comportement. Aucune inscription automatique au démarrage n’est effectuée.

La mise à jour est manuelle via un nouvel installeur. Avant un updater automatique, il faut un canal de publication, une clé de signature Tauri conservée en secret, des artefacts signés et un manifeste HTTPS. La signature Windows demande également un certificat/code signing. Aucun service de mise à jour n’est simulé. La sortie de veille de Windows, les permissions de lancement, les manettes physiques et le parcours de jeu complet restent à valider sur le PC cible.

## Ambiance musicale et transitions

**Mes morceaux** enregistre des copies locales dans IndexedDB, dans les données de l’application. Les profils de ce PC partagent cette bibliothèque. La lecture utilise une seule URL temporaire à la fois et la libère au changement de piste. **Source musicale** s’applique uniquement à la veille. Le lecteur reprend la préférence des versions précédentes pour la veille et conserve le thème Xeeron dans les menus. Le mode mixte alterne entre les fichiers personnels et les pistes de veille intégrées. Les fichiers illisibles sont ignorés jusqu’à la prochaine veille. La minuterie facultative coupe le son en gardant le décor affiché. Retirer le dernier morceau réactive la source Xeeron.

Les trois fichiers du dossier `music/` sont intégrés par Vite dans les assets de production : `consoleambient.mp3` tourne en boucle dans l’interface, `veille01.mp3` et `veille02.mp3` alternent pendant la veille. Une seule piste joue à la fois. Chaque changement passe par un fondu de sortie, un silence, puis un fondu d’entrée. Interface & son permet d’activer la musique, de régler séparément accueil/veille, les fondus (0,5–5 secondes) et le silence (0–3 secondes). Les sons d’interface, dont les nouvelles signatures d’entrée/sortie de veille, gardent leur propre volume et activation. La musique s’efface pendant un jeu actif, une vidéo ou lorsque la fenêtre est cachée. Un refus d’autoplay reste silencieux jusqu’à une nouvelle interaction ; selon le navigateur, une première pression clavier/clic est nécessaire.

L’entrée en veille dure 1,1 seconde et la sortie 0,8 seconde, avec fondu et léger mouvement de profondeur. Maintenir une touche, le clic ou un bouton de la manette hôte remplit une jauge ; relâcher annule. Le retour par simple pression est disponible dans **Sortir de veille**. La durée du maintien est réglable (1–3 secondes, 1,5 par défaut). La souris et les sticks seuls ne quittent pas la veille. Les commandes restent consommées jusqu’à la fin de la transition et le focus est ensuite restauré. Les mouvements réduits retirent le déplacement et raccourcissent les transitions.

L’accueil conserve les artworks disponibles et ajoute un lent mouvement panoramique ainsi qu’une respiration lumineuse derrière les commandes. Ces animations ne déplacent pas les zones de navigation, s’arrêtent derrière la veille et respectent les mouvements réduits.

## Fond vivant de l’accueil

L’accueil possède désormais une scène continue derrière l’en-tête, le Hero et les rangées de jeux : quatre rubans dont les contours se déforment, deux nappes de lumière et 26 particules. La sélection d’un jeu fait évoluer doucement la température de couleur et la lumière. Le portrait de remplacement flotte légèrement, avec un reflet lent ; le contour de la carte sélectionnée respire sans déplacer sa zone de focus. Les artworks Steam gardent leurs URL et leur priorité lorsqu’ils sont disponibles.

Le précédent fond de remplacement opaque cachait une grande partie du mouvement. Il est transparent sur l’accueil pour laisser voir cette scène commune. Un seul canvas 2D travaille au maximum à 30 images/s, avec une surface limitée à 1280 × 800 pixels. Il est figé pendant le menu rapide, la sélection de profil, un jeu, la veille, lorsque le document est caché, avec les mouvements réduits ou le mode d’effets discret. La scène continue désormais entre les pages. Les animations de décoration CSS s’arrêtent également lorsque ce canvas est en pause ; les animations finies d’apparition des textes et des images peuvent se terminer pour préserver leur lisibilité.

`tests/living-home.spec.ts` compare des captures de la zone visible en neutralisant les autres animations CSS, vérifie que le focus ne bouge pas, conserve la priorité des images chargées, vérifie l’arrêt/reprise et borne le rendu en 4K. Ce contrôle du mouvement visible complète les tests de navigation ; il ne constitue pas une mesure de performances sur tous les PC.

Le Hero chargé possède maintenant un fond opaque : le masque transparent de son bord supérieur laissait auparavant traverser les rubans. Seul son bord inférieur se dissout dans le fond commun ; aucune URL ni image Steam n’est remplacée. Le test compare les pixels du bord supérieur avec les animations CSS figées pendant que le fond continue de bouger.

La sélection déclenche un reflet bref dans la jaquette, une légère mise en relief de l’image, l’apparition décalée des métadonnées et du compteur de jeu. Le repère lumineux glisse entre les onglets sans déplacer les boutons. Dans l’en-tête, quatre barres indiquent la lecture musicale effective et permettent de couper/rétablir la musique ; il s’agit d’un indicateur d’activité, pas d’un analyseur de spectre. Il s’arrête lors d’une pause, d’un volume nul ou d’une erreur. Les mouvements réduits et le mode discret désactivent ces animations.

## Réglages visuels, fond continu et veilles organiques

Les réglages utilisent des sélecteurs avec **Appliquer / Annuler**, des cartes de choix et des curseurs numériques. Gauche/droite ajuste un curseur sélectionné ; les valeurs ne bouclent plus du maximum au minimum. Le stockage n’est modifié qu’après application. Un échec d’enregistrement conserve le panneau ouvert. Interface & son est séparé en Apparence, Musique & audio et Écran de veille. Les manettes sont séparées en Joueur, Sticks, Touches et Matériel, avec profils nommés, palette visuelle et réglages de vibration (intensité et durée du test).

Le canvas d’ambiance est désormais unique et continu sur Accueil, Bibliothèque, Ajouter, Réglages et Détail. Il conserve son temps d’animation lors des changements de page et change progressivement de teinte. Le plafond de 30 images/s et 1280 × 800 pixels reste inchangé, ainsi que les pauses pendant un jeu, un menu rapide, la veille, une fenêtre cachée et les mouvements réduits. Les icônes réagissent au focus ; les panneaux apparaissent doucement sans modifier leurs destinations de navigation.

Le raccord Hero/Récents dissout uniquement le bas de l’artwork dans le fond commun, sans dégradé noir horizontal. Le haut du Hero reste opaque. Les reflets et le léger zoom d’une jaquette sont contenus dans une surface qui découpe les coins arrondis ; le contour de focus reste visible à l’extérieur.

La galerie présente neuf ambiances avec aperçu. Aurores, Constellation et Vagues lumineuses montrent un chalet sous les aurores polaires, un observatoire et un phare. Dunes d’or, Sanctuaire et Abysses remplacent Respiration, Brume vivante et Cellules de lumière aux mêmes emplacements. Lac du soir, Anneaux et Néon restent inchangés. La rotation facultative change le décor toutes les cinq minutes à partir du thème choisi. L’horloge, la date et le titre en cours peuvent être masqués séparément.

## Batterie et sorties audio : périmètre réel

L’IPC `get_native_gamepads` ajoute un champ `power` fourni par `gilrs::Gamepad::power_info()`. Le thread natif le rafraîchit toutes les 5 secondes ; le panneau Matériel affiche chaque périphérique natif séparément avec les états inconnu, filaire, en charge, sur batterie ou chargé. Une valeur absente ou invalide ne devient jamais 100 %. Le navigateur seul n’expose pas cette information. Les identifiants natifs ne sont pas automatiquement associés aux indices Gamepad API : deux modèles identiques ne constituent pas une identité fiable. Les mises à jour de télémétrie ne réinitialisent pas le délai d’inactivité.

Les vibrations sont proposées lorsque `vibrationActuator` existe, avec un test court réglable de 100 à 1000 ms. La fin de la commande doit être confirmée physiquement. Les LED matérielles, le gyroscope et un pilote de haut-parleur HID ne sont pas ajoutés.

La sortie **des musiques et du test sonore** peut être choisie parmi les sorties audio exposées et autorisées par le système (`setSinkId`, et `selectAudioOutput` si disponible). Aucun microphone n’est demandé. Une manette qui expose un haut-parleur USB peut être choisie explicitement ; Xeeron ne déduit pas un périphérique audio de son nom de manette. Les sons d’interface, bandes-annonces et jeux gardent leur sortie système. Le test joue deux notes courtes gauche/droite, générées localement, avec un volume réglable ; il ne prouve pas que le son a été entendu sur un matériel donné. Le routage musical est conservé dans `homeconsole.audio-output.v1`. Une sortie refusée conserve l’ancien choix ; une sortie enregistrée qui disparaît entraîne un retour système clairement signalé.

Les tests navigateur simulent les capacités et l’IPC, en complément de la lecture réelle des fichiers audio. Les tests Rust couvrent le contrat de batterie, les valeurs inconnues/invalides et la compatibilité avec les anciens messages. La tentative de compilation Tauri dans ce cloud reste bloquée par `glib-2.0.pc` absent, avant la compilation de l’application ; Windows, les pilotes, la batterie et les sorties physiques restent à vérifier sur le PC cible.

Les changements de page ne conservent plus de copie des anciens textes au-dessus du nouvel écran. Les dialogues gardent leur sortie courte, avec leur défilement capturé avant le démontage des enfants 3D. Les slogans des réglages ont été retirés. Validation finale : build et lint réussis, 62 scénarios Playwright et 8 tests Rust réussis.

## Boot « Origine »

Séquence originale de 5,8 secondes : nappes lumineuses procédurales, tracé du symbole, apparition de sa matière puis du nom. Canvas 2D plafonné à 30 images/s et 1600 × 1000 pixels, SVG et animations CSS ; aucune texture distante, moteur 3D supplémentaire ni vidéo embarquée. Le canvas s’arrête lorsque le document est caché et est détruit en quittant le boot. Avec les mouvements réduits, le symbole reste fixe et la sortie se fait par un court fondu.

L’introduction ne peut plus être passée, y compris lors de sa relecture dans les réglages. Le réglage historique `intro` reste stocké pour préserver les données mais n’abrège plus le boot. Le clavier, la manette et la souris ne valident aucune action sous l’introduction. Les sons d’interface et les retours haptiques de navigation sont bloqués durant cette phase ; le volume et l’activation du son restent respectés. La signature sonore originale a été recomposée pour suivre la nouvelle durée. Un navigateur peut exiger une interaction pour autoriser le son : l’animation ne dépend pas de cette autorisation.

Après la séquence, une préparation dure au moins 1,2 seconde. Elle importe réellement les modules Accueil, Bibliothèque, Ajouter, Réglages, Détail et sélection des profils, et attend les polices ainsi que les données de l’application. Les mêmes chargeurs servent à React.lazy ; le modèle Three.js demeure chargé uniquement à la demande. La barre reflète ces tâches, sans pourcentage fictif affiché. La durée minimale donne son rythme à la transition, même si les composants sont déjà en cache. La sortie prend 700 ms (200 ms en mouvements réduits).

Une erreur de chargement ou une attente de plus de 12 secondes pendant la préparation ouvre Réessayer / Relancer. Relancer recharge l’application et ses modules ; aucune donnée de bibliothèque n’est effacée. Les tests bloquent réellement une requête de module, simulent son échec, puis vérifient la récupération, l’absence de passage manuel, le retour du focus et le rendu fixe en 4K. Les délais des anciens parcours de test ont été ajustés pour attendre ce boot obligatoire.

Validation de cette version : build TypeScript/Vite et lint réussis ; 66 scénarios navigateur validés au total, par suite complète puis relances ciblées après correction des délais de démarrage et de la stabilité de l’accueil. Le test audio hors ligne vérifie le niveau, les valeurs finies et la fin silencieuse. Un parcours sur le build de production vérifie le démarrage, la bibliothèque et les réglages sans erreur JavaScript, avec Three.js toujours absent des téléchargements initiaux. L’accueil est monté sous le fondu final pour que ses commandes soient stables lorsqu’il devient accessible. La signature attend les réglages audio persistés avant de démarrer. Aucun essai natif Windows ni matériel physique n’est ajouté par ces vérifications.

## Navigation des réglages et boot Sculpture

Les catégories, les onglets et les lignes de réglage ont désormais des chemins explicites : droite entre dans le panneau actif, gauche retourne à sa catégorie, haut/bas parcourt les réglages dans leur ordre. Le passage Apparence → Musique & audio → Volume accueil est testé avec des boutons de manette simulés, en 1920 × 1080 et 1280 × 600. Les changements de catégorie/onglet appliquent leur nouveau contenu immédiatement pour éviter de naviguer dans le panneau précédent.

Les curseurs de volume répondent aussi à la navigation au clavier : gauche/droite ajuste, bas rejoint les commandes et Échap annule sans enregistrer. Les champs de texte conservent leur saisie physique et leur gestion du curseur.

Une activation dans la barre supérieure conserve le focus dans cette barre, y compris après les mutations de la page. Bas entre dans le contenu. LB/RB depuis la barre conserve le focus sur l’onglet de destination ; depuis une page, la nouvelle page reçoit le focus. La récupération du focus attend le montage du panneau suivant, et le conteneur général ne choisit plus le logo comme destination intermédiaire.

La version antérieure du boot, « Sculpture », remplaçait les nappes et rubans du boot Origine. Un shader WebGL original fait évoluer une matière liquide vers un prisme triangulaire biseauté, traversé d’une coupe réelle, avec éclairage et reflets calculés sur sa surface. Il ne réutilise pas le fond de l’accueil et ne charge pas Three.js. La surface est plafonnée à 720 × 560 pixels et 24 images/s ; le rendu s’arrête à la fin de la séquence ou lorsque la fenêtre est cachée. Les mouvements réduits rendent une sculpture fixe. Sans WebGL, ou en cas de perte du contexte graphique, un symbole vectoriel assure le démarrage. Les shaders, buffers, observateurs et callbacks sont libérés au démontage. La préparation réelle et le boot non passable sont conservés.

Les parcours nouveaux couvrent des pressions isolées de manette, la conservation du focus, le choix du volume, le retour à la catégorie et le changement d’onglet. Le délai de répétition de cette fixture est fixé à 1 seconde pour que la compilation 3D sur le moteur logiciel du cloud ne transforme pas une impulsion simulée en maintien ; les tests existants continuent de vérifier la répétition normale. Les tests graphiques vérifient des pixels animés, le rendu réduit, la perte du contexte et l’absence de WebGL. Ils ne constituent pas un test de performance sur une console Windows réelle.

Validation : build TypeScript/Vite et lint réussis. 72 scénarios navigateur distincts validés par suite complète puis relances ciblées : la suite initiale a passé 70 scénarios sur 71 ; l’ancienne attente de focus après un clic dans la barre a été adaptée au nouveau comportement et repassée. Les parcours clavier/manette ont été relancés après la correction des curseurs, avec un scénario supplémentaire pour annuler le volume au clavier. Aucun essai de manette physique ni de l’application native Windows dans cette validation.

## Sessions de jeu et LED USB

Le processus direct du jeu ou de l’émulateur démarre dans le dossier de son exécutable, avec les arguments de l’émulateur et le chemin absolu de la ROM. Un seul jeu est autorisé à la fois ; sa suppression est refusée tant qu’il est actif. L’ajout manuel propose un exécutable ou une ROM (choisir ensuite son émulateur dans Options du jeu). Les raccourcis Windows ne sont plus proposés comme des exécutables.

Un moniteur Rust surveille la fin du processus chaque seconde, même quand la WebView est ralentie. Il sauvegarde le temps toutes les 30 secondes et à la fin, sans additionner deux fois les points de contrôle. Un arrêt demandé n’est plus présenté comme un plantage. Les échecs de sauvegarde sont signalés et réessayés. La fenêtre est restaurée côté natif et l’interface retrouve son focus. Fermer Xeeron elle-même pendant le jeu interrompt ce suivi ; un crash peut perdre les secondes depuis le dernier point de contrôle. Les lanceurs qui détachent un autre processus (Steam/Epic, certains bootstrappeurs) ne sont pas suivis comme une arborescence : utiliser l’exécutable direct compatible. Aucune URL Steam n’a été modifiée.

Pendant le jeu : fond animé arrêté, animations CSS suspendues, vidéos mises en pause, musique avec fondu puis source libérée. Son ordonnanceur passe de 50 ms à 1 seconde au repos. Le polling des entrées passe à 500 ms lorsque le jeu est actif et que la console n’a plus le focus ; le pont natif n’active plus les menus dans cet état. Le contenu reste monté pour préserver le parcours et le focus, la mémoire de toute l’interface n’est donc pas libérée.

Dans Manettes → Matériel, la barre lumineuse dispose de son propre choix par périphérique USB. Backend HID Windows pour Sony DualShock 4 (054c:05c4/09cc), DualSense (054c:0ce6) et DualSense Edge (054c:0df2). Les rapports n’activent que la couleur, pas les moteurs, le haut-parleur ou les gâchettes. La connexion USB et l’usage HID gamepad sont vérifiés à l’énumération et avant chaque écriture. Les refus d’accès et écritures partielles remontent à l’interface. La couleur reste une commande manuelle de session ; elle n’est pas réappliquée silencieusement à un périphérique reconnecté. Bluetooth, Xbox, clones, gyroscope et mapping des jeux ne sont pas ajoutés. Steam Input, DS4Windows ou un jeu peuvent reprendre la main sur la LED. Référence du format : `drivers/hid/hid-playstation.c` du noyau Linux.

Validation locale : 10 tests Rust sur les modules de production (processus réels Linux, dossier de travail, points de contrôle, persistance, scanner et rapports LED). Build frontend et lint réussis. La compilation Tauri dans le cloud reste bloquée avant l’application par GLib absent. Le workflow Windows existant compile et prépare l’installeur lors du push ; son résultat doit être vérifié séparément. Aucune LED ou manette physique n’a été testée ; une écriture HID réussie ne prouve pas à elle seule l’effet matériel.

Cinq scénarios navigateur ciblés validés (suite puis relance ciblée du nouveau test) : lancement/arrêt et repos de l’interface, musique MP3 avec fondu, batterie native simulée, réglage des vibrations, couleur RGB et refus HID simulé. La lecture des résultats GitHub Actions depuis le cloud est refusée (Forbidden) ; le succès du build Windows n’est pas affirmé.
