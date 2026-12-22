# Jouer depuis Xeeron sous Windows

L’application Windows x64 utilise Microsoft Edge WebView2. Si vous utilisez l’archive portable, décompressez son contenu dans un même dossier et ouvrez **Xeeron.exe**. [Runtime WebView2](https://developer.microsoft.com/microsoft-edge/webview2/)

## Accueil, bibliothèque et fiches de jeux

Aperçus avec des données de démonstration · [Accueil](https://raw.githubusercontent.com/ghazera/console/homeconsole-refonte/docs/media/xeeron-accueil.jpg) · [Bibliothèque](https://raw.githubusercontent.com/ghazera/console/homeconsole-refonte/docs/media/xeeron-bibliotheque.jpg) · [Fiche de jeu](https://raw.githubusercontent.com/ghazera/console/homeconsole-refonte/docs/media/xeeron-fiche-jeu.jpg)

- **Accueil** affiche le panorama du titre sélectionné. Une bande-annonce compatible démarre sans son après environ cinq secondes. Dans **Options du jeu**, indiquez une adresse directe de vidéo si nécessaire. Pour couper les aperçus ou afficher le temps de jeu de la semaine ou le prochain succès, ouvrez **Personnalisation** ou **Réglages → Interface & son → Apparence**.
- **Bibliothèque** propose les vues **Grille**, **Étagère** et **Liste**. Sélectionnez **Vue** pour passer à la suivante. Le profil conserve votre choix. Le tri passe de la dernière session au titre puis à l’ordre personnalisé de la rangée **Mes jeux**. Le bouton **A–Z** trie et place le curseur sur la lettre choisie. **Filtres** combine plateforme et progression. Xeeron reconnaît Steam par son lien de lancement et certains autres lanceurs par le dossier d’installation.
- **Mon carnet** conserve une note et la progression par profil. Le mode **Automatique** distingue les jeux commencés des jeux à découvrir. Choisissez **Terminé** ou **En pause** vous-même. **Masquer** retire la vignette de l’accueil et des vues ordinaires de la bibliothèque. Pour la retrouver, ouvrez **Bibliothèque → Filtres → Jeux masqués** puis réaffichez-la depuis son carnet. Ce réglage ne verrouille pas le jeu.
- Quand une illustration manque, Xeeron crée un paysage local à partir du titre. Pour les jeux lancés par Steam, la console peut charger les visuels publics à partir de leur AppID. Le logo du cache Steam est utilisé en priorité lorsqu’il est disponible.

## Liquid Glass

Dans **Personnalisation** ou **Réglages → Interface & son → Apparence**, ouvrez **Liquid Glass** et validez avec **Appliquer**. Le choix reste enregistré sur cette console.

- **Performance** garde les surfaces teintées et désactive le flou, les reflets mobiles et le déplacement des jaquettes entre les écrans.
- **Équilibré**, le réglage initial, ajoute du verre dépoli et des transitions entre la jaquette et la fiche.
- **Ultra** ajoute des reflets qui suivent le pointeur et un effet de réfraction sur la barre supérieure et le menu rapide. Le rendu peut varier selon la version de WebView2 et la carte graphique.

Xeeron suspend le flou et les transitions de sélection pendant les parties. Les réglages de contraste, de réduction du flou et de réduction des animations restent prioritaires.

[Aperçu des trois niveaux](https://raw.githubusercontent.com/ghazera/console/homeconsole-refonte/docs/media/xeeron-liquid-glass.jpg)

## Menu rapide

Ouvrez le [menu rapide](https://raw.githubusercontent.com/ghazera/console/homeconsole-refonte/docs/media/xeeron-menu-rapide.jpg) avec **H**, **Options** ou **Start**. Sélectionnez votre avatar pour afficher **Mon profil**. Le bouton **Changer de profil** ouvre la liste des joueurs. Pour fermer le panneau et retrouver votre sélection, utilisez **Retour**, **Échap** ou **Revenir à Xeeron**.

- Les boutons **−** et **+** ajustent le volume musical de l’accueil par pas de 5 points. Le volume de veille reste indépendant. Le bouton **Musique** active ou coupe la musique pour les deux modes.
- La liste des manettes indique l’hôte et le niveau de batterie lorsqu’il est disponible. Sélectionnez **Passer hôte** sur la manette qui doit prendre le contrôle des menus.
- **Lancer la veille** affiche l’écran de veille de Xeeron. **Quitter Xeeron** revient au bureau Windows. **Éteindre le PC** ferme la session Windows et arrête l’ordinateur après confirmation.

## Explorer

Depuis le bandeau supérieur, ouvrez **Explorer**. Le menu rapide (**H**, Options ou Start) donne aussi accès au profil, à la recherche globale (**F3**) et au tirage **Surprends-moi**. Le tirage montre une fiche avant de lancer un jeu.

[Aperçu d’Explorer](https://raw.githubusercontent.com/ghazera/console/homeconsole-refonte/docs/media/xeeron-explorer.jpg) · [Aperçu de Mon profil](https://raw.githubusercontent.com/ghazera/console/homeconsole-refonte/docs/media/xeeron-mon-profil.jpg)

Aperçus avec des données de démonstration · [Succès](https://raw.githubusercontent.com/ghazera/console/homeconsole-refonte/docs/media/xeeron-succes.jpg) · [Apparence](https://raw.githubusercontent.com/ghazera/console/homeconsole-refonte/docs/media/xeeron-apparence.jpg) · [Activité](https://raw.githubusercontent.com/ghazera/console/homeconsole-refonte/docs/media/xeeron-activite.jpg) · [Collections](https://raw.githubusercontent.com/ghazera/console/homeconsole-refonte/docs/media/xeeron-collections.jpg) · [Système](https://raw.githubusercontent.com/ghazera/console/homeconsole-refonte/docs/media/xeeron-systeme.jpg)

- **Mon profil** affiche votre classement par temps de jeu, votre activité de la semaine, vos trophées et vos favoris. Utilisez **Modifier le profil** pour changer de nom ou d’avatar. Dans **Bannière**, sélectionnez une des 14 palettes du panorama animé, puis confirmez avec **Appliquer**. Le choix est propre au profil et indépendant de la veille.
- **Activité** affiche les sessions terminées du profil. Sélectionnez un jour du calendrier, puis **Semaine**, **Mois** ou **Année** pour élargir la période autour de cette date. **Tout voir** affiche toutes les sessions enregistrées. Les anciens compteurs restent visibles et servent de point de départ commun. Les nouvelles parties sont attribuées au profil qui lance le jeu.
- **Succès** présente les six trophées locaux de Xeeron. Filtrez les médailles obtenues ou à débloquer. Ouvrez une fiche et choisissez **Suivre sur mon profil** pour afficher sa progression sur votre profil et au retour de chaque partie. Un seul trophée peut être suivi à la fois. Le suivi s’arrête au déblocage.
- Les objectifs de durée et de nombre de sessions se règlent en haut de **Succès**. Les compteurs de la semaine repartent de zéro le lundi. Les trophées sont attribués en fin de partie et restent acquis. Ils sont indépendants des trophées des éditeurs.
- **Collections** permet de créer un dossier vide ou de le remplir à partir des modèles **Jeux entre amis**, **Rétro** et **À découvrir**. Les modèles utilisent les jeux présents au moment de la création. Modifiez la sélection et la couverture à tout moment. La touche Retour quitte d’abord la modification, puis le dossier. Supprimer un dossier conserve ses jeux.
- **Surprends-moi** propose un tirage parmi tous les jeux, les favoris, les jeux jamais lancés ou les jeux multijoueurs. Chaque sélection a son propre tirage sans répétition jusqu’à épuisement des titres, pour la session en cours. **Voir le jeu** ouvre sa fiche.
- **Applications** propose les raccourcis vidéo, Spotify, Kodi et les programmes Windows que vous ajoutez. L’accès aux services peut nécessiter un compte ou une installation.
- **Centre de notifications** conserve les 100 derniers événements de la console. Filtrez les messages et retirez une alerte avec la croix. **Effacer le journal** supprime toutes les catégories après confirmation. L’indicateur de manettes affiche les niveaux fournis par les pilotes. Le tiret indique une valeur indisponible. En cas d’ambiguïté, associez les périphériques dans les réglages des manettes.
- **Personnalisation** regroupe thèmes, palette, fond personnel, sons, vitesse des animations et disposition. Ces commandes et leur aperçu sont également accessibles dans **Réglages → Interface & son → Apparence**. Ouvrez **Disposition de l’accueil** pour réorganiser la page depuis les réglages. Pour déplacer un jeu dans **Mes jeux**, sélectionnez-le puis validez sa nouvelle position. La même méthode déplace une rangée.
- **Centre de stockage** mesure les volumes et les dossiers accessibles. Sélectionnez un disque pour filtrer les installations, puis triez par taille ou par nom. **Actualiser** relance la mesure. Pour les jeux PC sans chemin d’installation connu, la taille du dossier de l’exécutable peut inclure des fichiers partagés ou manquer une partie du jeu.
- **Système** regroupe le mode salon, les mises à jour de Xeeron et la détection des jeux au-dessus des sauvegardes et des installations détectées.

## Navigation et accessibilité

Dans **Explorer**, remontez avec la croix directionnelle ou le stick gauche pour sélectionner **Mon profil** depuis l’une des tuiles juste en dessous. Un nouvel appui vers le haut permet de rejoindre la barre de navigation. Redescendez pour retrouver votre colonne.

Dans **Réglages → Interface & son → Musique & audio → Écouter les sons**, validez une tuile pour écouter l’un des 15 sons. Les déplacements changent selon la zone. La hauteur varie légèrement à chaque pas et les sons s’adoucissent lors d’un défilement rapide.

Pour ajuster les volumes, ouvrez **Réglages → Accessibilité → Sons individuels**. **Déplacement** couvre les six variantes de navigation. **Clic et confirmation** règle les touches et les validations. **Interrupteurs et curseurs** règle aussi les sons de réglage des valeurs. Un volume à zéro coupe la famille correspondante, y compris dans le panneau d’écoute.

En bibliothèque, **L2/R2** ou **LT/RT** sautent deux rangées si les gâchettes sont libres. Le filtre **Multijoueur** utilise le nombre de manettes connectées avec un minimum de deux joueurs. Renseignez la capacité de chaque titre dans ses options.

**Réglages → Accessibilité** regroupe le contraste, les filtres de couleur, la taille du texte, le cadre de sélection, les marges TV, la lecture vocale, les effets et le volume par action. Le mode à une main donne la validation à la gâchette gauche et le retour au bouton supérieur gauche. La confirmation prolongée demande 600 ms. La lecture vocale utilise les voix installées sur le système.

## Profil protégé et invité

Dans **Mon profil**, créez un PIN à quatre chiffres avant d’activer le mode famille et de bloquer des jeux. Terminez la modification pour refermer les commandes parentales. Le code est requis pour changer de profil depuis le mode famille. Le profil invité conserve son journal et ses favoris en mémoire jusqu’à la fermeture de Xeeron.

Cette protection locale limite les menus de Xeeron. Une personne ayant accès à Windows peut toujours lancer un programme en dehors de la console ou réinitialiser ses données. Utilisez aussi les contrôles de compte Windows si nécessaire.

## Outils système

**Explorer → Système** propose le mode salon, la recherche de mises à jour, les copies de sauvegardes et la détection des installations. Le mode salon active le lancement à la connexion et le démarrage en plein écran. Pour revenir au mode fenêtré, utilisez les réglages d’apparence.

Les fichiers locaux de Steam et Epic et les entrées Windows d’EA et Ubisoft servent à détecter les jeux. Quand seul le dossier est connu, choisissez vous-même le bon exécutable. Vérifiez le chemin avant l’ajout. La recherche automatique se répète toutes les quatre minutes hors jeu.

Fermez le jeu avant de choisir son dossier de sauvegardes. Les copies sont conservées dans le dossier **Copies** des données locales de Xeeron. **Restaurer une copie** exporte les fichiers dans un nouveau sous-dossier. Vérifiez-les avant de les replacer dans le dossier utilisé par le jeu. Les liens symboliques sont ignorés.

Le centre de mises à jour lit la version de la branche **homeconsole-refonte** sur GitHub. Si une version plus récente est accessible, choisissez un nouveau nom pour le ZIP. Xeeron vérifie son empreinte SHA-256. Quittez la console, décompressez l’archive dans un nouveau dossier et ouvrez **Xeeron.exe**.

## Démarrage et arrêt du PC

Dans **Réglages → Interface & son → Apparence**, « Ouvrir Xeeron à la connexion Windows » lance la console quand votre utilisateur ouvre sa session. Activez « Plein écran à l’ouverture » pour chaque lancement, automatique ou manuel. « Affichage » change immédiatement la fenêtre actuelle. [Réglages Windows](media/demarrage-pc.png)

Dans le **Menu rapide**, choisissez **Éteindre le PC**, puis confirmez. Quittez d’abord le jeu et enregistrez vos documents. Un mouvement de souris fait revenir le pointeur après la navigation à la manette. [Parcours vidéo dans l’interface avec commandes Windows simulées](media/commandes-pc.mp4)

Pour revenir au bureau en laissant le PC allumé, ouvrez le **Menu rapide** (touche H), choisissez **Quitter Xeeron** et confirmez. Fermer Xeeron arrête le suivi des parties et ses manettes virtuelles.

## Musique et veille

La musique personnalisée est réservée à la veille. Le thème d’accueil de Xeeron revient au réveil. Les anciens morceaux restent disponibles sur cet appareil.

1. Dans **Réglages → Interface & son → Écran de veille → Mes morceaux**, choisissez **Ajouter des morceaux**. Sélectionnez un ou plusieurs fichiers. Xeeron enregistre une copie locale et laisse les originaux intacts. Les formats lisibles dépendent des codecs de WebView2.
2. Choisissez le premier titre, puis **Terminer**. La suite est lue par ordre alphabétique et la liste tourne en boucle. Retirer le dernier morceau rétablit les pistes de veille intégrées.
3. Dans **Source musicale**, choisissez **Xeeron** pour les deux pistes intégrées, **Mes morceaux** pour vos fichiers ou **Mixte** pour alterner les deux sources. Le premier import direct active **Mes morceaux**. Vous pouvez aussi choisir **Mixte** avant d’importer.
4. Si vous le souhaitez, réglez **Minuterie musicale** sur 15, 30, 60 ou 90 minutes. À chaque entrée en veille, le décompte repart de zéro. À la fin du délai, la musique s’efface et le décor reste visible.
5. Sélectionnez **Écouter en veille**. Si le bouton est grisé, vérifiez **Musique** et **Volume veille** dans **Musique & audio**. Le volume de l’accueil se règle séparément.

Dans **Apparence → Palette de la console**, sélectionnez une couleur et validez avec **Appliquer**. Le fond animé et les sélections adoptent la nouvelle palette. Dans **Écran de veille**, activez l’horloge pour accéder au choix **Style de l’horloge**. Le réglage **Titre en lecture** affiche aussi la progression du morceau.

**Menu rapide → Lancer la veille** affiche l’ambiance choisie sans suspendre Windows. Dans **Réglages → Interface & son → Écran de veille**, choisissez l’une des quatorze ambiances, la rotation toutes les cinq minutes, l’affichage de la date, de l’heure et du titre en cours. Par défaut, maintenez une touche ou un bouton pendant 1,5 seconde pour revenir. **Sortir de veille** permet aussi un retour par simple pression.

Dans le même onglet, choisissez les décors inclus dans la rotation, la position de l’horloge et la météo simulée selon l’heure locale. Le visualiseur réagit au son de veille via Web Audio si WebView2 permet la capture du morceau. Vous pouvez aussi importer une vidéo MP4 ou WebM muette en boucle. La réduction des animations conserve une image fixe du décor.

Pour créer une playlist, importez vos morceaux puis saisissez le nom de la liste et sélectionnez les titres à inclure. Choisissez la source **Mes morceaux** ou **Mixte**. **Tous mes morceaux** désactive le filtrage par playlist.

## Choisir son profil

À la première ouverture, choisissez parmi 55 avatars répartis en huit collections, puis une des 16 couleurs et votre nom. Dans **Réglages → Votre espace → Personnaliser**, vous pouvez renommer le joueur ou changer son portrait. Enregistrer conserve le même profil, ses jeux et ses associations de manettes. [Galerie des avatars](media/galerie-avatars.png) · [Voir le changement de profil et le catalogue en vidéo](media/profil-et-emulateurs.mp4)

Une nouvelle manette ouvre le choix du joueur avec son numéro et la mention Hôte si elle pilote les menus. [Choix du joueur](media/joueur-hote.png) Si deux manettes arrivent ensemble, la console pose la question pour chacune. La première prend la navigation hôte. Le panneau **Manettes & navigation** permet de changer d’hôte ou de réattribuer un joueur. À la reconnexion, choisissez le profil pour retrouver ses réglages. [Aperçu des profils](media/profils-en-action.mp4)

## Steam et jeux PC

Dans **Ajouter**, choisissez un dossier pour rechercher plusieurs jeux ou ouvrez directement un exécutable ou une ROM. Dans la grille, sélectionnez **À ajouter** pour masquer les jeux déjà présents. Pour une ROM, vérifiez l’émulateur sous la vignette avant de confirmer l’ajout. **Retour** ramène au choix de la source.

La grille Steam utilise les bannières JPEG disponibles dans le cache local du client. Sans bannière compatible, un paysage prend le relais. La lecture des bannières ne transmet pas la liste des jeux à un service externe.

Dans **Ajouter**, **Jeux Steam installés** lit les manifestes des bibliothèques du client Steam de l’utilisateur Windows, y compris sur d’autres disques. Si un disque est hors ligne ou qu’un index est illisible, Xeeron continue à rechercher les jeux accessibles. Cliquez sur **Choisir une bibliothèque** pour sélectionner le dossier Steam, SteamLibrary, steamapps ou steamapps/common. Xeeron conserve le dernier dossier choisi en complément des bibliothèques trouvées automatiquement. Après avoir reconnecté un disque, choisissez **Actualiser**.

Ajoutez un titre, ouvrez sa fiche puis choisissez **Jouer**. Xeeron lance son AppID avec Steam et suit l’état communiqué par le client. Si Steam demande de se connecter ou de confirmer un lancement, utilisez sa fenêtre. Quittez le jeu depuis son menu ou depuis Steam pour revenir à la console.

Pour les autres jeux, **Ajouter un exe** sélectionne le programme local. Choisissez l’exécutable dans le dossier du titre, y compris pour EA et Ubisoft. Si ce programme se ferme avant de montrer une fenêtre stable, Xeeron attend jusqu’à 90 secondes une nouvelle fenêtre de jeu dans cette installation. La musique reste coupée et les sorties Xbox restent réservées. Le temps passé à attendre est exclu du compteur. Si vous annulez la connexion au lanceur, utilisez **Arrêter** dans la console pour terminer l’attente.

Le suivi dépend de la visibilité de la fenêtre et des droits de lecture du processus Windows. Un programme lancé hors du dossier du titre ou un jeu protégé qui masque son exécutable peut échapper à la détection. Évitez de sélectionner le client EA ou Ubisoft lui-même.

### Commandes de la fiche du jeu

Ouvrez **Commandes** sur la fiche, ou **Ajuster les commandes** dans le menu rapide après une partie. Les deux raccourcis ouvrent directement [l’éditeur de manette](https://raw.githubusercontent.com/ghazera/console/homeconsole-refonte/docs/media/xeeron-commandes.jpg).

1. Choisissez **Réglages des joueurs**, **Entrée directe** ou **Xbox virtuelle**. Les affectations personnalisées concernent les sorties Xbox virtuelles.
2. Sélectionnez une commande puis le bouton physique voulu. Les deux boutons échangent leurs fonctions. **Retour** dans le sélecteur de bouton revient à la commande sans la modifier.
3. **Enregistrer** applique la configuration au jeu. **Annuler** ou **Retour** dans l’éditeur abandonne les changements. Pour revenir au comportement commun, choisissez **Rétablir les réglages des joueurs** puis **Enregistrer**.

Depuis **Options du jeu → Manette pour ce jeu**, utilisez **Revenir aux options** puis **Enregistrer** pour valider avec les autres changements du jeu.

### Steam Input par jeu

Sur un profil sans restriction, ouvrez **Steam Input** dans la fiche du jeu ou après **Jouer**, dans **Choisir le périphérique**. L’option apparaît pour les jeux PC lancés par Steam avec un AppID (liens `steam://rungameid/…` ou `steam://run/…`). Pour un jeu ajouté directement par son exécutable, utilisez **Ajouter → Jeux Steam installés** afin de passer par Steam.

1. Choisissez **Activer**, **Désactiver** ou **Par défaut** pour revenir aux préférences générales de Steam. Le choix concerne ce jeu et le compte Steam indiqué. Tous les profils Xeeron qui utilisent ce compte partagent ce réglage.
2. Si Steam est ouvert, enregistrez vos parties et fermez les jeux. **Redémarrer Steam et appliquer** demande une fermeture normale du client puis le rouvre. Les téléchargements peuvent être interrompus. Si Steam est fermé, choisissez **Appliquer**.
3. En cas de conflit, choisissez **Actualiser** ou **Propriétés Steam** puis ouvrez **Contrôleur** dans Steam. Si une touche agit deux fois, vérifiez également **Commandes → Entrée directe** pour éviter de superposer Steam Input et une sortie Xbox virtuelle de Xeeron.

Cette intégration utilise le réglage local `UseSteamControllerConfig` du client Windows. Steam peut faire évoluer le format. Xeeron vérifie le compte et le fichier, écrit lorsque Steam est fermé et garde la version précédente dans `userdata/<compte>/config/localconfig.vdf.xeeron.bak`. Si le format est inconnu, passez par **Propriétés Steam**.

## Choisir son périphérique et rappeler la console

**Jouer** ouvre un choix pour cette session. Sélectionnez **Clavier et souris**, une manette connectée ou **Tous les joueurs** pour conserver les places multijoueurs. Une manette choisie seule prend le port J1 du jeu, même si elle appartient à J2 dans la console. Avec **Clavier et souris**, Xeeron démarre le jeu sans créer de sortie Xbox virtuelle. Sur un jeu PC ou Steam, les périphériques physiques restent visibles selon les réglages du titre et de Steam Input. **Profil actuel de l’émulateur** lance une ROM avec les commandes déjà enregistrées dans son émulateur. [Écran de sélection](media/choix-peripherique.png)

Après avoir choisi une manette ou le clavier, **Commandes du jeu** affiche la disposition qui sera envoyée. Pour Wii, GameCube et Nintendo DS, sélectionnez une commande, puis son entrée physique. **Enregistrer** conserve le réglage pour ce jeu et cette famille de périphériques. **Lancer le jeu** applique aussi les changements. Le clavier et la manette peuvent avoir des dispositions différentes. En sortie Xbox virtuelle, les boutons tiennent compte de la permutation du joueur. Les axes marqués Xbox désignent les axes virtuels après calibration. [Manette PlayStation en 1080p](media/commandes-playstation-wii.png) · [Clavier en faible hauteur](media/commandes-wii-clavier.png) · [Vidéo de la modification avec une manette simulée](media/modifier-commandes-wii.mp4)

Pour Dolphin, Xeeron lit l’en-tête du disque ISO, GCM, RVZ, WIA ou WBFS. La configuration de la session utilise le profil de cette révision du jeu. Les anciens réglages sont rétablis après la sortie. Pour melonDS, Xeeron applique les entrées du joueur dans la configuration de l’émulateur, puis rétablit les entrées précédentes. Les autres jeux peuvent utiliser le remappage de la sortie Xbox virtuelle. Leurs actions internes se règlent dans le jeu ou dans l’émulateur, accessible depuis cet écran.

Le menu en jeu apparaît dans une fenêtre au-dessus du jeu quand Windows le permet. Le plein écran exclusif peut basculer le jeu en arrière-plan. Le menu affiche la charge du processeur et de la mémoire du PC et permet de régler le volume Windows. **Capture et reprise** rend la main au jeu puis utilise Windows + Impr. écran si le jeu est au premier plan. La capture Windows peut inclure tous vos écrans. **Accueil** laisse la partie ouverte. Depuis l’accueil ou le menu rapide, choisissez **Retourner au jeu**. **Menu du jeu** rouvre les outils de la session.

Hors partie, **PS** ou **Guide** ouvre et referme le menu rapide si Windows transmet ce bouton. **Start / Options** et **F1** restent disponibles. **L1 / R1**, **LB / RB** ou **Q / E** parcourent les onglets dans l’ordre **Accueil → Bibliothèque → Ajouter → Réglages → Explorer → Mon profil**. **L2 / R2** ou **LT / RT** ouvrent directement **Explorer** et **Mon profil**, sauf dans la bibliothèque où ils sautent plusieurs jeux. Les commandes personnalisées et le mode à une main restent prioritaires. Le stick droit fait défiler le panneau actif. Sur une fiche de jeu, remontez sur les actions principales puis sur **Retour à vos jeux** pour retrouver le début.

Dans **Système → Jeux à ajouter**, ouvrez **Jeux Steam installés** pour retrouver les mêmes filtres et jaquettes que dans **Ajouter**. Les autres lanceurs gardent leur sélection de programme.

Pendant le jeu, appuyez une fois sur **PS** (DualShock 4 ou DualSense), **Guide Xbox** si le pilote le transmet, ou **Ctrl + Alt + Origine** (touche Home). Si Steam Input, la Game Bar ou un autre logiciel intercepte le bouton central, maintenez **L1 + R1 + Options** sur PlayStation ou **LB + RB + Menu** sur Xbox pendant environ une seconde. Le menu **Jeu en cours** passe au premier plan. Répétez le raccourci ou choisissez **Reprendre le jeu** pour retrouver la fenêtre du jeu. **Fermer le jeu** lui transmet la demande de fermeture Windows. S’il demande une confirmation ou propose de sauvegarder, son dialogue revient au premier plan. À la fin du processus suivi, Xeeron revient automatiquement en plein écran sur la jaquette. [Menu de rappel](media/rappel-session.png) · [Vidéo du parcours avec événements de session simulés](media/choix-et-rappel.mp4)

Sous Windows, le rappel cible les fenêtres du processus lancé ou, pour Steam, celles des exécutables de son dossier d’installation. Un lanceur tiers qui démarre le jeu ailleurs peut nécessiter Alt + Tab. Le plein écran utilise les options de l’émulateur et ajuste les fenêtres de jeu redimensionnables sur leur propre moniteur. Un titre réglé sur **Réglage de l’émulateur** conserve son choix d’affichage.

**Arrêter un jeu Wii ou GameCube.** Xeeron demande à Dolphin de terminer l’émulation et attend la sortie du processus. Si Dolphin est encore ouvert après huit secondes, **Forcer l’arrêt de Dolphin** demande une confirmation. Dolphin reçoit une dernière occasion de terminer avant que Windows ferme le processus. Un arrêt forcé peut perdre la progression non sauvegardée.

**Rebrancher une manette en partie.** Avec ViGEmBus installé, choisissez **Réserver le port en jeu** dans les commandes Wii, GameCube ou DS, ou utilisez la sortie Xbox virtuelle du jeu. Le port reste présent si la manette se déconnecte. Si toutes les entrées sont virtuelles et que la dernière manette disparaît pendant que le jeu est au premier plan, le menu de session s’ouvre. Une manette reconnue sans ambiguïté peut reprendre sa place si l’association automatique est autorisée. Pour choisir explicitement une autre manette, maintenez **Partager / Vue + une direction** pendant une seconde (↑ J1, → J2, ↓ J3, ← J4). Relâchez les commandes, puis choisissez **Reprendre le jeu**. En entrée directe, le jeu ou l’émulateur gère la reconnexion. [Menu de reconnexion](media/reconnexion-en-jeu.webp)

**Reprendre après la veille de Windows.** La console actualise les sessions et les sorties des manettes, puis réapplique la couleur aux périphériques retrouvés. Relâchez le bouton ou le stick maintenu au réveil pour naviguer. Le temps de jeu enregistré sous Windows exclut la veille et l’hibernation.

## Émulation

La galerie présente les neuf émulateurs avec leur machine et l’état du programme. Placez la sélection sur une machine pour lire le chemin enregistré. Ouvrez sa fiche pour voir le nombre de jeux associés et modifier les options de lancement. Les mises à jour ajoutent les entrées manquantes et conservent vos chemins, arguments et extensions. [Catalogue des émulateurs](media/emulateurs-xeeron.jpg)

Sur Windows x64, ouvrez **Réglages → Émulateurs**, sélectionnez le système, puis **Installer et configurer**. Xeeron affiche la version et le site de téléchargement, vérifie le SHA-256 de l’archive, l’extrait dans son dossier local et enregistre le chemin de l’exécutable. Les arguments et les extensions du profil restent personnalisables. Un exécutable valide déjà configuré est réutilisé. Pour Nintendo Switch, la version proposée est le fork Ryubing de Ryujinx. [Installation depuis les réglages](media/installation-emulateur.png)

**Ouvrir l’émulateur pour le configurer** donne accès au premier démarrage de l’émulateur. Selon le système, ajoutez votre BIOS, votre firmware, vos clés ou vos jeux installés. Pour RetroArch, installez un cœur adapté à la console et associez-le au contenu. Vous pouvez aussi préciser le cœur dans les arguments du profil, par exemple `-L "cores/snes9x_libretro.dll" "{rom}"` pour des jeux Super Nintendo avec Snes9x installé.

Les paquets 7z de Dolphin, PCSX2, RPCS3 et RetroArch utilisent le décodeur LZMA/LZMA2 intégré à Xeeron. La vérification SHA-256 précède toujours l’extraction.

Pour utiliser votre propre installation, choisissez son exécutable dans les mêmes réglages. L’application vérifie les fichiers à l’ouverture du catalogue et au retour dans la fenêtre. « Chemin introuvable » permet de repérer un exécutable déplacé. Dans **Ajouter**, sélectionnez la ROM ou scannez son dossier. L’émulateur proposé peut être changé avant l’ajout ou dans les options du jeu. Le lanceur conserve les chemins contenant des espaces.

| Système | Profil | Fichier ou titre à sélectionner |
| --- | --- | --- |
| GameCube et Wii | Dolphin | Profils GameCube et Wii pour clavier/souris, manette PlayStation associée ou port XInput identifié. Sur Wii, le stick droit ou la souris pointe, R2 ou le clic droit actionne B, R1 ou Espace secoue la Wiimote. Le choix **Profil actuel de l’émulateur** conserve les profils spécifiques configurés dans Dolphin. |
| melonDS 1.1 | Le clavier conserve les touches déjà affectées. Pour une nouvelle configuration, K et J commandent A et B, les flèches la croix et la souris le tactile. Une manette Sony seule utilise les boutons SDL. Une Xbox identifiée ou virtuelle utilise son index XInput et sa croix directionnelle. |
| PCSX2 | Après l’assistant initial, Xeeron complète les affectations clavier ou ajoute les commandes du périphérique choisi aux ports pris en charge. Les profils particuliers d’un jeu restent prioritaires. |
| Cemu | Le profil Wii U GamePad utilise le clavier, SDL pour la manette Sony ou XInput pour la Xbox. Lors d’un changement, Xeeron archive le profil du périphérique précédent et le retrouve à sa prochaine sélection. Un profil composé peut être lancé en choisissant **Profil actuel de l’émulateur**. |
| RPCS3 | Un profil nommé est passé à RPCS3 pour le lancement en mode sans interface. Il sélectionne le clavier, le pilote PlayStation ou XInput. Un argument de profil déjà défini dans vos options reste prioritaire. |
| Ryujinx | Sur les installations SDL2 prises en charge et déjà initialisées, le choix prépare J1 en clavier, en manette Sony ou en XInput. Xeeron conserve les affectations du joueur par périphérique ainsi que les autres joueurs. |
| PPSSPP, Vita3K, RetroArch | Ces émulateurs utilisent leurs profils natifs pour le clavier et la manette. Le choix du joueur filtre également les sorties Xbox virtuelles créées par Xeeron. |

Les fichiers de configuration existants que Xeeron modifie sont sauvegardés à côté de l’original avec le suffixe `.homeconsole.bak`. Pendant une session, la navigation de Xeeron reste suspendue jusqu’au rappel explicite du menu ou à la fermeture du jeu. Dans le menu de rappel, la sortie Xbox virtuelle reste au repos. Relâchez les commandes en quittant le jeu pour reprendre la navigation. Un second jeu DS de test lit directement le bouton A. Avec la configuration produite par Xeeron, un appui SDL simulé a fait passer l’écran du rouge au vert et son relâchement l’a ramené au rouge. Le même test a été joué au clavier avec la configuration générée, avec passage au vert à l’appui sur K et retour au rouge au relâchement. Les fenêtres de Dolphin 2503 et de melonDS 1.1 ont été mesurées à 1280 × 720 sur un écran Linux virtuel de même taille avec des jeux de test. [Capture GameCube](media/dolphin-plein-ecran.png) · [Capture Nintendo DS](media/melonds-plein-ecran.png) · [Trois captures du véritable essai clavier dans melonDS, au repos, à l’appui et au relâchement](media/test-clavier-melonds.gif)

### Essais sur émulateurs

Dans melonDS 1.1 sous Linux, un programme de test lit le bouton A de la DS. Avec le profil par jeu produit par Xeeron, l’ancienne touche K a laissé l’écran rouge. L’appui sur Z l’a fait passer au vert, puis son relâchement l’a ramené au rouge. [Quatre captures de l’essai](media/melonds-verification-remappage.png)

Dans Dolphin 2503 sous Linux, deux exécutables de test en modes Wii et GameCube ont démarré en plein écran. La fermeture de la fenêtre de rendu a terminé chaque processus avec le code 0. Le chemin de fermeture Windows est compilé pour x64. La veille physique et la fermeture sur un PC Windows avec une DualShock restent à vérifier.

## Associer un appareil Bluetooth

Dans **Réglages → Manettes & navigation**, choisissez **Bluetooth**. Ce bouton est disponible même sans manette connectée. Vous pouvez aussi ouvrir **Explorer → Système → Centre des pilotes → Réglages Bluetooth**.

1. Si le Bluetooth est désactivé, choisissez **Activer le Bluetooth**. Windows peut demander votre autorisation. Xeeron vérifie ensuite que la radio est active.
2. Placez l’appareil en mode appairage. La recherche dure 40 secondes et couvre le Bluetooth classique et le Bluetooth Low Energy. Vous pouvez la relancer.
3. Dans **À proximité**, choisissez votre appareil puis **Associer**. Vérifiez le nom et, si Windows le demande, confirmez le code sur les deux appareils. En cas de doute, annulez.
4. Attendez la confirmation de Windows et choisissez **Terminé**. Pour une manette, appuyez sur une touche afin qu’elle rejoigne Xeeron. Le groupe **Déjà associés** peut inclure des appareils actuellement déconnectés.

| Manette | Mode appairage |
| --- | --- |
| DualShock 4 | Manette éteinte, maintenez **PS + SHARE** jusqu’au clignotement rapide. |
| DualSense | Manette éteinte, maintenez **PS + Création** jusqu’au clignotement rapide. |
| Xbox compatible Bluetooth | Allumez la manette et maintenez le bouton de synchronisation jusqu’au clignotement rapide. |
| 8BitDo | Choisissez le mode Bluetooth et maintenez **Pair** si le modèle le permet. Les variantes uniquement USB ou 2,4 GHz nécessitent le câble ou leur récepteur. |

Si Windows bloque l’activation ou si l’appareil nécessite une procédure particulière, utilisez **Ouvrir les paramètres Windows**. Revenez dans Xeeron et relancez la recherche. Pour réassocier un appareil déjà enregistré, supprimez-le d’abord dans les paramètres Windows. Fermer le menu arrête la recherche et laisse le Bluetooth activé.

## Centre des pilotes

Ouvrez **Explorer → Système → Centre des pilotes**, même sans manette branchée. Le centre est aussi disponible dans **Réglages → Manettes & navigation**, sous **Matériel** si une manette est connectée.

Pour convertir une DualShock 4 ou une DualSense en manette Xbox 360, Xeeron utilise [ViGEmBus](https://github.com/nefarius/ViGEmBus/releases/tag/v1.22.0). Son éditeur a archivé le projet. Si vous jouez en entrée directe, vous pouvez ignorer cette installation.

1. Fermez les jeux et DS4Windows. Si le pilote manque, choisissez **Installer les pilotes manquants**, puis **Installer ViGEmBus**.
2. Xeeron télécharge la version officielle 1.22.0 depuis GitHub (6,3 Mo). Il vérifie la taille du fichier, son empreinte SHA-256 et sa signature avec Windows. Si une vérification échoue, l’installation est bloquée.
3. Vérifiez le nom de l’éditeur **Nefarius Software Solutions e.U.** dans la demande de Windows. L’installation concerne tous les utilisateurs du PC. Seul l’installateur demande les droits administrateur.
4. Xeeron vérifie ensuite si la sortie Xbox est disponible. Si un redémarrage est nécessaire, enregistrez votre travail et redémarrez le PC vous-même. Si le pilote reste inaccessible, consultez **Applications installées** puis **Vérifier à nouveau**.

Windows gère les pilotes USB, Bluetooth et XInput. Le centre indique si Windows détecte un adaptateur Bluetooth et affiche les entrées de manettes USB HID et XInput. Une manette peut apparaître dans les deux compteurs. **Windows Update** ouvre les mises à jour facultatives du PC. **Réglages Bluetooth** permet d’associer une manette.

## Utiliser une manette PlayStation comme manette Xbox

**Pour Rayman Legends sur Ubisoft Connect**, ouvrez le jeu dans Xeeron, choisissez **Jouer** puis votre DualShock 4. Dans **Compatibilité Xbox 360**, laissez **Automatique**. Si ViGEmBus manque, ouvrez le **Centre des pilotes** directement depuis cet écran. Après l’installation, choisissez **Terminé** et vérifiez que le sous-titre indique **Sortie Xbox virtuelle** avant de lancer le jeu. Fermez DS4Windows et évitez une seconde conversion par Steam Input.

En automatique, les DualShock 4 et DualSense passent en Xbox 360 sur les jeux PC hors Steam lorsque le pilote est disponible et que DS4Windows est fermé. Les jeux Steam, les émulateurs et les autres manettes conservent leurs réglages. **Entrée directe** laisse le jeu ou DS4Windows gérer la manette. **Xbox virtuelle** force la conversion pour ce jeu. Un choix explicite dans **Commandes** a priorité sur le réglage automatique.

Pour jouer à plusieurs, choisissez **Tous les joueurs**. Avec deux manettes Sony identiques, utilisez **L3 + R3** sur une seule manette dans le menu rapide avant le lancement. Xeeron lit chaque connexion Sony associée séparément, en USB comme en Bluetooth. Si une connexion est perdue, sa sortie revient au repos. Reconnectez la même manette avec le même type de connexion pour retrouver cette place, puis relâchez les boutons et recentrez les sticks. Windows peut attribuer les ports Xbox dans un ordre différent des joueurs Xeeron si une manette XInput est déjà branchée.

Dans **Réglages → Manettes & navigation → Matériel**, sélectionnez la manette physique.

- **Jeu lancé par Xeeron** — Dans **Manette dans les jeux**, choisissez **Automatique · selon le jeu** pour utiliser le comportement décrit ci-dessus. Vous pouvez également choisir **Xbox virtuelle · reconnaître à la connexion** ou une entrée physique précise.
- **Jeu lancé par une autre application** — Dans **Mode bureau · Xbox 360**, activez la sortie pour le joueur choisi puis ouvrez le jeu. Gardez Xeeron ouvert. Le bouton d’arrêt libère la sortie. Un lancement depuis Xeeron termine le mode bureau et utilise les réglages de la session.

Vérifiez la sortie dans `joy.cpl` sous Windows. Les sticks, les gâchettes, les boutons et les vibrations compatibles passent par la sortie Xbox. Si le jeu réagit deux fois, choisissez uniquement la sortie Xbox dans ses paramètres. Xeeron ne masque pas la manette physique au système et ne convertit ni le pavé tactile ni le gyroscope.

## Changer de manette hôte

Ouvrez le **menu rapide** avec Start, Options ou H et sélectionnez **Définir J2 comme hôte** pour passer la main à J2. Pour la rendre à J1, répétez la même opération en choisissant J1. Lorsque plusieurs manettes sont connectées, une étoile près de la batterie indique l’hôte des menus de Xeeron. Les profils et les numéros de joueur restent en place. Si l’hôte se déconnecte, appuyez sur Start ou Options sur la manette qui doit prendre le relais.

Dans **Réglages → Manettes & navigation**, sélectionnez la carte de la manette à régler. Son joueur peut alors participer directement aux réglages avec les flèches, les sticks, la validation et le retour. En cas d’actions simultanées, l’hôte a la priorité. La carte donne aussi accès au changement d’hôte.

## Régler la DualShock 4 ou la DualSense

Dans **Manettes & navigation**, le bouton ⓘ affiche les commandes par défaut. Choisissez **Sticks** pour voir les positions brutes et la limite de la zone morte. **Touches** permet de modifier les commandes. Dans **Joueur**, vous pouvez associer un profil et sa couleur.

Une 8BitDo filaire peut rejoindre une DualShock Bluetooth même si les deux manettes passent par des interfaces Windows différentes. Si la manette apparaît uniquement comme périphérique USB, appuyez sur une touche. Vérifiez le câble de données et le mode PC ou XInput du modèle si elle reste absente de `joy.cpl`. En XInput, Windows peut la nommer Xbox.

Pour la DualShock 4 Bluetooth, la barre du haut et le menu rapide privilégient les mesures HID de la manette associée. Le pourcentage est une estimation par paliers. Un tiret indique qu’aucune mesure exploitable n’est disponible. Si les deux sorties habituelles restent silencieuses, sélectionnez **Manettes & navigation → Matériel → Sortie de vibration des menus → Bluetooth · compatibilité** puis **Appliquer** et **Tester les vibrations**. Ce mode utilise le canal d’interruption Bluetooth et privilégie le rapport long de 334 octets quand la DualShock 4 le prend en charge. Seule la sensation dans la main confirme que les moteurs ont réagi.

Références techniques pour la DualShock 4 · [pilote HID de SDL](https://github.com/libsdl-org/SDL/blob/main/src/joystick/hidapi/SDL_hidapi_ps4.c), [DS4Windows](https://github.com/ds4windowsapp/DS4Windows/blob/master/DS4Windows/DS4Library/DS4Device.cs) et [pilote PlayStation de Linux](https://github.com/torvalds/linux/blob/v6.12/drivers/hid/hid-playstation.c).

Si deux manettes PlayStation identiques sont déjà allumées au démarrage, ouvrez le **Menu rapide** ou **Réglages → Manettes & navigation**. Sur la manette de J2 uniquement, enfoncez les deux sticks **L3 + R3** et maintenez-les jusqu’à la confirmation. Xeeron peut alors associer automatiquement J1 si une seule manette compatible reste libre. Le menu rapide affiche séparément les mesures disponibles tant que le joueur est inconnu.

Si l’association est désactivée, choisissez **Joueur → Connexion matérielle → Détection automatique**. Vous pouvez aussi utiliser **Joueur → Connexion matérielle** pour associer chaque carte à sa sortie USB ou Bluetooth. Utilisez **Identifier** ou **Renvoyer la couleur** pour vérifier l’association. Xeeron pilote les barres lumineuses des DualShock 4, DualSense et DualSense Edge compatibles. Sur une 8BitDo, la couleur choisie sert au repérage du joueur dans Xeeron. Les possibilités d’éclairage physique dépendent du modèle et du mode de connexion.

Dans **Joueur → Couleur du joueur**, choisissez une des 23 teintes ou ajustez les canaux rouge, vert et bleu, puis appliquez. La console convertit la couleur de l’écran en intensités lumineuses. Le diffuseur et les LED de chaque exemplaire influencent le rendu. La couleur du joueur est renvoyée en quittant le jeu. [Palette RVB](media/joueur-couleur-usb.png)

Dans **Matériel → Tester les vibrations**, vérifiez que les vibrations sont activées et que l’intensité est supérieure à zéro. Xeeron envoie le démarrage puis l’arrêt des moteurs à la manette associée. Si Windows refuse une écriture, la console essaie l’autre canal HID. Pour un test dans l’interface, elle peut également utiliser le moteur exposé par la Gamepad API. En jeu, la sortie Xbox virtuelle peut transmettre les demandes de vibration à la DualShock 4, à la DualSense et à la DualSense Edge par HID. Pour les retours dans les menus, réglez **Retour haptique des menus** au-dessus de 0 %. Si la manette ne répond pas, vérifiez **Joueur → Connexion matérielle**. Une application externe qui détient un accès exclusif à la manette peut empêcher cet envoi.

## YouTube depuis le canapé

Dans **Bibliothèque → Applications**, sélectionnez **YouTube sur TV**. La tuile apparaît aussi dans **Tout** et dans la recherche. Au premier lancement, Xeeron détecte VacuumTube ou propose de choisir **VacuumTube.exe** et d’ouvrir les téléchargements du projet. Les fois suivantes, la tuile lance directement le client TV en plein écran. VacuumTube possède sa propre fenêtre et gère le compte, la navigation et la lecture. Xeeron suspend sa musique et ses commandes jusqu’à la fermeture du client. [Tuile dans la bibliothèque](media/bibliotheque-youtube.webp) · [Projet VacuumTube](https://github.com/shy1132/VacuumTube)

## Twitch, Netflix, Disney+ et Prime Video

Ouvrez **Bibliothèque → Applications**. Les quatre services apparaissent aussi dans **Tout** et dans la recherche. Les abonnements, les profils, les sous-titres et l’identification sont gérés par le service dans sa propre fenêtre. [Les applications dans la bibliothèque](media/applications-streaming.webp) · [Vidéo de navigation avec lancements simulés](media/navigation-streaming.mp4)

**Twitch.** Xeeron ouvre Kodi pour Windows en plein écran et affiche l’extension vidéo Twitch. À la première utilisation, installez Kodi 21 ou ultérieur, puis Twitch depuis les extensions vidéos de Kodi. Si Kodi est installé ailleurs, utilisez **Choisir kodi.exe**. Si l’extension manque ou que le contrôle local est désactivé, **Configurer Kodi** ouvre ses réglages et ses menus. Le lanceur dialogue avec Kodi sur `127.0.0.1:9090`. Laissez le contrôle à distance sur le réseau désactivé. La navigation utilise la prise en charge des manettes de Kodi. Quittez Kodi pour revenir à la console. [Kodi pour Windows](https://kodi.tv/download/windows/) · [Extension Twitch](https://github.com/anxdpanic/plugin.video.twitch)

**Netflix, Disney+ et Prime Video.** Chaque tuile ouvre l’application Microsoft Store de l’utilisateur Windows connecté. Si elle manque, choisissez **Ouvrir le Microsoft Store**, installez-la, puis revenez sur **Réessayer**. En cas de refus du protocole Store, **Voir la fiche Microsoft en ligne** ouvre la même fiche dans votre navigateur. Les applications utilisent leur propre lecteur et leurs protections de lecture. [Netflix](https://apps.microsoft.com/detail/9WZDNCRFJ3TJ) · [Disney+](https://apps.microsoft.com/detail/9NXQXXLFST89) · [Prime Video](https://apps.microsoft.com/detail/9P6RC76MSMMJ)

| Dans une fenêtre de streaming reconnue | Commande |
| --- | --- |
| Parcourir les éléments dans l’ordre du lecteur | L1 / R1 ou LB / RB |
| Envoyer les flèches du clavier | Croix directionnelle |
| Valider le focus après une direction ou une gâchette haute | Croix / A |
| Revenir au pointeur | Déplacer le stick gauche |
| Cliquer sur un profil, un titre ou une commande du lecteur | Croix / A |
| Faire défiler sous le pointeur | Stick droit vertical |
| Envoyer Échap au lecteur | Rond / B |
| Rappeler Xeeron | PS, Guide Xbox ou Ctrl + Alt + Origine. Dans le lecteur avec pointeur, Partager / Vue + Options / Menu maintenus une seconde fonctionne aussi. |

Les fenêtres reconnues passent en plein écran sur leur moniteur. Pour afficher les commandes depuis la bibliothèque, sélectionnez la tuile puis appuyez sur **Triangle / Y** ou **F2** (clic droit à la souris). Si la redirection du Store vers Netflix empêche Windows d’identifier la fenêtre, choisissez **Ouvrir Netflix dans une fenêtre Edge dédiée**. Ce mode utilise le site officiel avec un profil Edge réservé à Xeeron. La première connexion à Netflix peut être nécessaire. [Commandes de Netflix](media/netflix-commandes.webp)

La musique et la veille de Xeeron sont suspendues pendant la session. Le pointeur assisté s’arrête quand une autre fenêtre prend le premier plan. Si Windows ne fournit pas l’identité de la fenêtre, utilisez la souris ou le clavier. La connexion et certaines recherches peuvent demander une saisie au clavier. Une fermeture ou un retour avec **Alt + Tab** rend la main à Xeeron.

Les tests automatisés couvrent la bibliothèque, l’installation manquante, le retour du focus et les échanges JSON-RPC avec un serveur de test. La lecture sur compte abonné, les DRM et les commandes sur manette physique restent à vérifier sous Windows.
