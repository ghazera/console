# Xeeron

[![Xeeron](docs/media/intro-signal.webp)](docs/media/intro-signal.mp4)

> Application native et veille : voir [le guide et les limites de validation](docs/native-and-screensaver.md).

[Télécharger Xeeron pour Windows x64](https://github.com/ghazera/console/raw/refs/heads/homeconsole-refonte/downloads/Xeeron-Windows-x64.zip) · [SHA-256](downloads/SHA256SUMS)

Décompressez le ZIP puis lancez **Xeeron.exe** avec WebView2 installé. En jeu ou en streaming, appuyez sur **PS**, **Guide Xbox** ou **Ctrl + Alt + Origine** pour rappeler la console. [Périphériques, plein écran et raccourcis](docs/lancement-jeux.md#choisir-son-périphérique-et-rappeler-la-console)

[Écouter un extrait des sons de navigation](docs/media/xeeron-sons.mp3) · [Voir le panneau d’écoute](docs/media/xeeron-sons.png). Retrouvez les 15 sons dans **Réglages → Interface & son → Musique & audio → Écouter les sons**. Les niveaux par action se règlent dans **Accessibilité**.

Trois jeux originaux Xeeron sont dans la bibliothèque dès l’installation, avec leur carte, leur fiche, leurs favoris et leur temps de jeu comme les autres. Tant qu’ils n’ont pas été lancés, ils ouvrent la rangée « Mes jeux ».

**Monolith — Beyond the Structure** : survivre, explorer et bâtir à deux dans une mégastructure abandonnée que la nature a reprise. Écran partagé côte à côte ou superposé, chacun libre d’aller où il veut, le second joueur entre et sort en appuyant sur Start. Un atelier où chacun modèle son explorateur sur sa moitié d’écran : corps et visage à tirer du bout du stick, coiffures, barbes, peau, tenues, couleurs. Six régions sur les douze prévues (Jardins oubliés, Marais de corrosion, Fonderie éternelle, Profondeurs luminescentes, Océan suspendu, Secteur cryogénique), chacune fermée par le gardien de la précédente ; récolte, fabrication, construction avec stabilité, électricité et machines, bêtes à apprivoiser et à monter, radeau, voilier, chariot et buggy, plongée, glace qui cède, avalanches, faim, froid, météo, saisons, trente-trois créatures ; une écriture à déchiffrer à deux et une histoire qui ne s’explique jamais toute seule ; une musique qui suit le lieu, l’heure et le danger, jouée en direct par des instruments fabriqués par le jeu ; sauvegardes à plusieurs emplacements et six modes de jeu. Les modèles et les textures se reconstruisent avec `tools/monolith`. [Voir le jeu](docs/media/monolith.jpg)

**Monolith sur téléphone (essai)** : la même partie, seul, dans le navigateur d’un téléphone tenu à l’horizontale, aux doigts ou avec une manette. La page mesure sa propre fluidité (« Bilan »). Elle se construit avec `npm run build:phone` dans `dist-phone/`, et `deploy/monolith-telephone.sh` l’installe derrière un nginx déjà en place, sans toucher aux autres sites, avec un code d’accès ; `retirer` défait tout.

**La Nuit du Flamant** : une soirée à deux au vidéoprojecteur, présentée par Marcel, un flamant rose. Le mur s’ouvre dans un navigateur, les deux téléphones rejoignent en visant un carré, et vous jouez ensemble contre lui (quand vous réussissez, c’est lui qui boit), l’un contre l’autre, ou un peu des deux. Trois ambiances (alcool, joint, à l’eau), 60 manches à deux contre Marcel (dont un feuilleton en papier découpé dont vous écrivez les mots, une bombe à désamorcer, un journal à la main, un pique-nique à défendre, une cuisine à tenir à quatre mains pendant que Marcel fait boire les cuisiniers, un labyrinthe à étages où chercher le papier d’Astérion, un mur troué où passer le corps, une phrase à dire à l’envers, un dessin à deux boutons, un joint à rouler à quatre pouces, un GPS vexé dont l’un tient le volant et l’autre les pédales, une bâche de pompiers où tout le monde saute et des philosophes à démasquer), 31 duels (**La baston**, une bataille de cartes en temps réel, en dessin animé : vingt-quatre cartes par ambiance, des decks tout prêts, les vôtres à composer et à garder, la carte que l’on pose là où le doigt la lâche et la table en petit sur chaque téléphone ; l’un contre l’autre, ou à deux contre la famille de Marcel ; **Tous au fond**, une bataille navale où l’on tire en même temps, où les bateaux bougent, plongent et se font mordre, et où Marcel ment parfois sur ce qu’il entend tomber à l’eau ; **C’est qui ?** en face à face, course de caddies à travers six terrains, traite d’une vache qui surveille, vol de moustaches aux sourcils, visiteurs qui arrivent dans votre dos et ne se chassent pas tous de la même façon, planche de ouija tirée à deux doigts, vannes écrites en cachette, intrus à toucher dans une foule, procès où cacher trois mots, doublage de films que l’on découvre après, rot du siècle qui souffle un village, western aux pistolets à prouts, sumo au beurre sur une pizza, saucisson à chiper, patate chaude, verre à remplir à la goutte près, flamant-pong contre le vent, surenchère, limbo, concours de bisous, cache-cache de téléphones, course d’escargots où le dernier gagne, photomaton jugé par un jury à vendre) où le perdant voit arriver ses gorgées ou ses taffes une par une et peut les renvoyer, des gorgées ou des taffes qui se comptent et se multiplient, des règles tordues qui se collent sur une épreuve, 25 versions inédites qui changent les épreuves déjà connues (le chat sur le plateau, Marcel qui joue aussi, le duel de nuit, le crocodile sous les nénuphars), des gags qui reviennent toute la soirée (le voisin du dessus, la pizza qui se perd, la crevette cachée, le mot interdit, les missions secrètes, les textos de Marcel et sa maman au téléphone), une roue, une machine à sous, des tickets à gratter, une pince à peluches, une planche à billes et un vide-grenier qui les redistribuent, un quitte ou double à sept épreuves, des pannes de courant, une mouche, un Minotaure qui s’invite, un vieux colonel roulé dans son papier qui passe l’ambiance « joint » en revue, un Marcel qui rote, qui vomit ou qui prend racine dans un pot selon ce qu’on lui a servi, un œuf à couver d’où sort un petit à nourrir, à bercer et à voir grandir, un zapping à garnir de vos propres clips, et une affiche de la soirée à garder. L’accueil demande d’abord où l’on va, puis à quoi l’on joue ; « Vos jeux » cherche, trie et enlève ce que vous ne voulez plus voir, « À la carte » compose une soirée épreuve par épreuve, un interrupteur retire tous les gages (il ne reste que les gorgées ou les taffes), les clips se gardent sur le téléphone, et Marcel se souvient de ce qu’il a déjà dit. Sous le cabaret, **le sous-sol** : les plombs ont sauté, il y a cinq étages, trois bougies et un homme de deux mètres dix qui avance quand vous clignez des yeux ; on y hurle sans bruit devant la caméra, on traverse une maison dont l’occupant ne voit rien mais entend tout, micros ouverts, on surveille six caméras où un détail change, on répond à quelqu’un qui murmure dans un seul des deux téléphones derrière quelle porte il est, on cherche la sortie au flash et à la flamme d’une bougie, on cherche des fusibles à la lampe, on pousse à deux une goutte de bois qu’un troisième pousse aussi, on remonte un couloir en 3D où l’un marche, l’autre regarde, et où un détail a peut-être changé, et l’on ressort par la boutique, avec les photos. **N’ouvre pas** : une maison isolée, trois nuits, des gens qui frappent, et certains n’en sont pas. L’un tient la lampe et pose les questions, l’autre tient le carnet des signes ; il faut être d’accord pour ouvrir, et les invités, les signes, le temps qu’il fait et ce qui se passe la nuit changent à chaque partie. **L’enquête** : quelqu’un est mort, en plusieurs fois. Un manoir coupé comme une maison de poupée, dessiné comme un dessin animé pour adultes, et du sang jusqu’au plafond : on y suit tout le monde de pièce en pièce, on interroge des témoins qui mentent mal, on fouille du doigt (un congélateur, une baignoire, un ventre), on recolle le corps sur la table, on se cache quand la lumière saute, et à la fin le meurtre se rejoue comme vous l’avez raconté. Chaque affaire est inventée sur le moment, avec une seule solution possible ; ensemble contre Marcel, ou l’un contre l’autre. Derrière une porte, **l’arrière-salle** : une table à trois, où chacun joue pour soi, Marcel compris (sauf quand on lui demande de regarder). La Der, un jeu de cartes à quatre familles où l’addition grossit jusqu’à ce que quelqu’un la boive sur place, sans gage ; C’est qui ?, vingt-quatre têtes inventées à chaque partie, dont une à cacher : on pose des questions en oui ou non, les têtes se rabattent, chacun a droit à un seul mensonge (Marcel aussi, et il transpire), et une mauvaise accusation se règle sur place, à trois ou rien que vous deux ; Tous au fond, l’un contre l’autre ou vous deux contre lui ; Le Tromblon, chargé de tartes à la crème et de prouts, avec huit objets pour tricher ; Menteur !, des cartes face cachée et un crocodile qui n’aime pas les menteurs ; le 421 ; un 21 pourri où l’on refile ses cartes ; un tiercé de flamants où tout le monde triche ; un plinko où l’on lâche sa propre tête ; une pièce posée sur un papier que l’on perce à la braise, chacun son tour, jusqu’au trou de trop ; des tartines qui craquent au-dessus d’une fondue ; un plateau d’huîtres où la dernière coûte cher ; une chorale à répéter, parfois à l’envers ; des dés menteurs ; une pile à monter à la grue ; et les vannes, avec un Marcel qui écrit aussi. « Mon look », qui s’ouvre après le choix de sa bête et reste sous le doigt entre les épreuves, habille son personnage (tenues toutes prêtes, chapeau, lunettes, yeux, joues, bouche, pelage, cou, allure, fond, et la couleur des accessoires) et lui donne un petit nom. [Voir le jeu](docs/media/nuit-du-flamant.jpg), [les gags de la soirée](docs/media/fils-rouges.jpg), [Saint-Glinglin et les vannes](docs/media/saint-glinglin.jpg), [l’arrière-salle](docs/media/arriere-salle.jpg), [l’enquête et La Der](docs/media/enquete-et-der.jpg), [La baston et Tous au fond](docs/media/baston-et-flotte.jpg), [C’est qui ?](docs/media/cest-qui.jpg), [l’horreur](docs/media/n-ouvre-pas.jpg). Certaines manches se jouent avec la caméra ou le micro des téléphones : yeux, bouche, sourire, signes de la main, corps entier, moteur à la voix, chant, rot, silence. Tout est lu sur le téléphone, qui n’envoie que des nombres, sauf deux choses que l’on voit et que l’on entend au mur : les photos du photomaton, et les quelques secondes de voix que Marcel retourne ou colle sur un film. Rien n’est gardé après la soirée, et un refus change simplement de manche. Il faut une adresse en `https`. Le jeu s’installe comme une application, sur le mur et sur les téléphones (« Installer l’appli » dans le menu du téléphone) ; ouverte depuis l’écran d’accueil, elle retrouve la salle ou lit elle-même le carré du mur. Elle se construit avec `npm run build:soiree` dans `dist-soiree/`, `python3 deploy/soiree-relais.py 8791 dist-soiree` la sert chez soi, et `deploy/soiree.sh` l’installe à côté de Monolith ; `retirer` défait tout. Voix de synthèse : [ElevenLabs](https://elevenlabs.io) pour Marcel et le colonel, [Supertonic 3](https://github.com/supertone-inc/supertonic) (Supertone, modèle sous licence OpenRAIL-M) pour le Minotaure, enregistrées une fois pour toutes : le jeu n’appelle personne pendant la soirée. Reconnaissance des visages, des mains et des corps : [MediaPipe](https://github.com/google-ai-edge/mediapipe) (Google, licence Apache 2.0), servi par le jeu lui-même, à rapporter de nouveau avec `node tools/soiree/oeil.mjs`. Visages et corps de l’horreur et de l’enquête : personne de réel, ils sortent du maillage et des peaux de [MakeHuman](https://static.makehumancommunity.org/) (domaine public, CC0), refaits et éclairés dans Blender avec `tools/soiree/gens3d`. Lecture du carré depuis l’appli : [qr](https://github.com/paulmillr/qr) (licence MIT ou Apache 2.0). Les clips du zapping sont lus chez YouTube, Twitch et TikTok par leurs lecteurs officiels : aucun n’est copié ici.

**Le Fil** : deux lumières reliées par un fil, six chapitres et trois gardiens, à deux manettes, au clavier ou seul avec deux sticks. [Voir le jeu](docs/media/le-fil.jpg)

**Mortes-Eaux** : un jeu d’horreur en 3D et en écran partagé. À marée basse, ce que la mer avait pris refait surface : deux scaphandriers le pillent dans le noir et doivent rejoindre le bateau avant qu’elle ne le reprenne. Avant chaque sortie, la carte marine propose quatre lieux, un hôtel, un paquebot coupé en deux, un sanatorium et une fête foraine, chacun avec ses pièces, ses habitants, sa météo et son prix. Neuf créatures, une marchande, cinq nuits puis des nuits sans fin, à deux manettes, au clavier ou seul. Chaque joueur voit les boutons de sa propre manette, PlayStation, Xbox ou Nintendo. Les modèles se reconstruisent avec `tools/mortes-eaux`. [Voir le jeu](docs/media/mortes-eaux.jpg)

Pour [associer une manette ou un autre appareil](docs/lancement-jeux.md#associer-un-appareil-bluetooth), ouvrez [Réglages → Manettes & navigation → Bluetooth](docs/media/xeeron-bluetooth.png). Vous pouvez y activer le Bluetooth, rechercher un appareil et confirmer l’association.

Pour convertir une manette PlayStation en manette Xbox 360, ouvrez [Explorer → Système → Centre des pilotes](docs/media/xeeron-pilotes.png). Xeeron vérifie si ViGEmBus est disponible et vous propose de [l’installer](docs/lancement-jeux.md#centre-des-pilotes) si nécessaire.

Pour jouer en dehors de Xeeron, activez **Réglages → Manettes & navigation → Matériel → Mode bureau · Xbox 360**. [Configurer la sortie virtuelle](docs/lancement-jeux.md#utiliser-une-manette-playstation-comme-manette-xbox)

Dans [Ajouter](docs/media/xeeron-add.jpg), choisissez un dossier, Steam, un jeu PC ou une ROM. La [grille Steam](docs/media/xeeron-steam.jpg) propose une recherche et un filtre **À ajouter**. Sélectionnez **Ouvrir** pour accéder à la fiche d’un titre déjà présent.

Dans les réglages, [Manettes et navigation](docs/media/xeeron-pad.jpg) regroupe le modèle 3D, les profils et le guide des commandes. [Interface et son](docs/media/xeeron-display.jpg) donne accès à l’apparence, à la [musique](docs/media/xeeron-music.jpg) et à la veille.

L’accueil affiche les huit derniers jeux lancés dans les 14 derniers jours, puis les favoris et la collection. Les rangées vides sont masquées. L’expiration ne supprime ni les jeux ni le temps de jeu.

Choisissez parmi 47 avatars et 16 couleurs dans **Réglages → Votre espace → Personnaliser**. [Profils](docs/media/xeeron-profiles.webp) · [Avatars](docs/media/xeeron-edit.webp) · [Réglages](docs/media/xeeron-settings.webp)

Le portrait du joueur reste animé en haut à droite, même sans survol. Retrouvez le poulpe, le requin, la tortue, la manta, le crabe et le morse dans la [collection Océan](docs/media/avatars-ocean.jpg). Le réglage de réduction des mouvements s’applique aussi aux avatars.

L’accueil garde son thème Xeeron. Dans **Réglages → Interface & son → Écran de veille → Mes morceaux**, [importez vos titres](docs/media/morceaux-veille.jpg) et choisissez celui qui ouvre la veille. **Source musicale** propose les deux pistes de veille de Xeeron, vos morceaux seuls ou une alternance des deux. **Minuterie musicale** permet de laisser le décor à l’écran en silence après 15, 30, 60 ou 90 minutes.

Dans **Apparence**, choisissez une des [six palettes de la console](docs/media/palettes.jpg). Dans **Écran de veille**, personnalisez aussi l’horloge avec les styles Classique, [Cadran](docs/media/veille-cadran.jpg) et [Pixels](docs/media/veille-pixels.jpg).

Dans **Menu rapide**, choisissez **Lancer la veille** pour afficher l’une des neuf ambiances. **Quitter Xeeron** vous ramène au bureau Windows en laissant le PC allumé.

[Galerie des neuf ambiances](docs/media/ambiances-xeeron.jpg) · [Voir chaque décor en plein écran](docs/media/README.md#les-neuf-ambiances)

Dans **Réglages → Émulateurs**, sélectionnez une machine pour vérifier le chemin de son programme. Ouvrez sa fiche pour retrouver les options de lancement et le nombre de jeux associés. [Voir les neuf machines](docs/media/emulateurs-xeeron.jpg)

Les profils et réglages de HomeConsole restent disponibles. Si vous utilisiez le lancement à la connexion Windows, réactivez-le depuis Xeeron après avoir remplacé l’ancien exécutable.

Une interface React 19 / TypeScript / Vite pour retrouver ses jeux PC et ses classiques dans une expérience de salon. Les appels au backend Tauri v2 sont conservés ; **les sources `src-tauri` sont présentes**. Le dossier Rust `target` est un cache de compilation régénérable et n’est pas nécessaire dans Git.

## Développer

Node.js 24 et npm ont été validés dans l’environnement cloud.

```sh
npm ci
npm run dev -- --host 0.0.0.0
npm run build
npm run lint
```

Vite utilise le port strict 1420. Sur une installation neuve, vous créez le premier profil et votre bibliothèque démarre vide. Le navigateur conserve vos profils et votre collection localement. Le scan, le choix de fichiers et le lancement effectif nécessitent le backend Tauri. Aucun lancement fictif n’est présenté comme réussi.

## Commandes

| Entrée                              | Fonction                                           |
| ----------------------------------- | -------------------------------------------------- |
| Croix directionnelle / stick gauche | Navigation spatiale                                |
| A Xbox / Croix PlayStation          | Confirmer                                          |
| B Xbox / Rond PlayStation           | Retour, fermer un panneau                          |
| LB / L1 et RB / R1                  | Onglet précédent / suivant                         |
| Start / Options, H ou F1            | Menu rapide                                        |
| Y / Triangle ou F2                  | Options du jeu sur une fiche, menu rapide ailleurs |
| X / Carré                           | Effacer dans le clavier virtuel                    |
| Stick droit vertical                | Défiler dans la zone active                        |
| Flèches ou Tab / Maj+Tab            | Naviguer au clavier                                |
| Entrée / Échap                      | Confirmer / retour                                 |
| Q / E                               | Changer d’onglet hors saisie de texte              |

Dans le clavier visuel, Entrée / A / Croix active la touche sélectionnée ; « Valider » termine la saisie. Entrée depuis le champ de texte valide directement. La saisie physique, le curseur, les sélections, les majuscules, les accents et l’effacement restent disponibles.

L’introduction dure 5,8 secondes. Le passage des quatre faisceaux, l’assemblage de l’emblème Xeeron et la signature stéréo sont enregistrés ensemble en 1080p à 60 images/s. Le film remplit la fenêtre, y compris en ultra-large. La console prépare ensuite la bibliothèque et ouvre les profils. Vous pouvez revoir la séquence dans **Réglages → Interface & son → Apparence → Revoir l’introduction**. Le son suit le volume et la sourdine. Le mode mouvement réduit et la désactivation des effets affichent une image fixe. [Voir l’introduction avec le son](docs/media/intro-signal.mp4)

Le mode **Téléviseur** agrandit les textes et réserve une marge autour des réglages. Activez-le dans **Réglages → Interface & son → Apparence → Distance de lecture**. Sur Windows, **Bibliothèque → Applications** regroupe YouTube sur TV, Twitch via Kodi, Netflix, Disney+ et Prime Video. [Réglages sur téléviseur](docs/media/reglages-televiseur.webp) · [Applications de streaming](docs/media/applications-streaming.webp) · [Installation et commandes](docs/lancement-jeux.md#twitch-netflix-disney-et-prime-video)

Les indications suivent la dernière source d’entrée utilisée. Dans Réglages → Manettes & navigation, on peut choisir une manette prioritaire et régler la zone morte, la répétition, les indices de boutons et les axes. Le navigateur doit exposer la manette via `navigator.getGamepads()` ; une première pression peut être nécessaire. Les appareils non standard nécessitent parfois un mapping manuel. Le pont gilrs existant est conservé et ne produit pas de doublons lorsqu’une manette est exposée par le navigateur.

## Architecture

- `src/navigation/FocusScope.tsx` : focus DOM partagé, sélection géométrique, voisins explicites possibles avec `data-left/right/up/down`, exclusions des éléments désactivés, défilement, mémoire par écran et confinement des dialogues.
- `src/navBus.ts` : commandes normalisées, priorité des overlays et actions globales. Les abonnements restent stables pendant les rafraîchissements.
- `src/useConsoleInput.ts` : une boucle Gamepad API, détection à chaud, axes, fronts des boutons et répétition des directions ; adaptation des événements natifs.
- `src/components/Modal.tsx` : panneaux portallés, fond inerte et restauration du focus.
- `src/components/Artwork.tsx` : jaquettes avec repli et fonds paysage décodés avant transition. Les jaquettes portrait ne servent pas de fond étiré.
- `src/artworkCache.ts` : préchargement limité aux panoramas voisins, cache borné et conservation des URL originales. Une réponse tardive ne peut pas remplacer la sélection courante.
- `src/useDeparture.ts` : sorties visuelles brèves et inertes ; les composants libèrent immédiatement leurs commandes et leur focus. Aucun ajout de dépendance d’animation.
- `src/preferences.ts` : préférences locales versionnées, indépendantes du contrat Rust existant.
- `src/gameActions.ts` : lancement/arrêt via les commandes IPC existantes et erreurs compréhensibles.
- `src/index.css` : tokens, compositions responsive et animations respectant `prefers-reduced-motion` et le réglage local.

Les jeux, émulateurs, profils et paramètres natifs continuent d’utiliser l’API existante. Les nouvelles préférences d’affichage et d’entrée sont conservées sur cet appareil (`homeconsole.preferences.v1`). En mode web seulement, la collection utilise `homeconsole.library.v1`. Aucune migration des structures Rust n’est imposée.

## Validation navigateur

```sh
# Une fois : installer Chromium si le système n’en fournit pas.
npx playwright install chromium
npm run test:e2e
```

La configuration utilise `/usr/bin/chromium` lorsqu’il existe, sinon le Chromium géré par Playwright. `CHROMIUM_PATH` permet de choisir un autre exécutable. Les tests démarrent Vite si nécessaire ; en CI, le port 1420 doit être libre.

La suite vérifie les profils, la persistance, la recherche, l’édition des jeux, la confirmation de retrait, le focus et les dialogues, des manettes Xbox et PlayStation **simulées**, sa reconnexion, la zone morte, la répétition du stick et les dimensions 1080p / 1440p / 4K / fenêtre / mobile. Un audit des déplacements directionnels contrôle l’accès aux commandes de chaque écran et panneau. Des parcours sans souris couvrent le clavier visuel, les réglages et les bandes-annonces. Les tests d’immersion vérifient également les réponses d’images retardées ou indisponibles avec des images de test locales, les retours pendant les transitions, le mode de mouvement réduit et la visibilité du focus au-dessus du footer. Un test avec un pont IPC simulé vérifie les noms et arguments de lancement/arrêt et le traitement d’un chemin invalide. Les tests du lanceur Rust et du matériel se vérifient séparément.

Le guide décrit l’import Steam, les formats d’émulation et la sortie Xbox pour les jeux. [Configurer le lancement et les manettes](docs/lancement-jeux.md) · [Tester les vibrations](docs/controllers.md#tester-les-vibrations)
