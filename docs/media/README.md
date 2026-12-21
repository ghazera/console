# Captures et démonstrations

Ces fichiers sont versionnés dans `homeconsole-refonte` pour rester accessibles depuis GitHub, sans dépendre du disque de l'environnement cloud. Ouvrir les vidéos puis utiliser **Download raw file** si GitHub ne propose pas de lecture intégrée.

## Introduction actuelle

Le film local dure 5,8 secondes. Quatre faisceaux traversent le champ stéréo. Les facettes du X se rejoignent à 2,96 s et le nom Xeeron apparaît à 3,52 s. Le fichier ci-dessous est celui que lit l’application. Sur un affichage de plus de 2560 × 1440 pixels au total, la console interroge les capacités du décodeur. Elle utilise une version 1080p à 30 images/s si le navigateur ne confirme pas un décodage fluide et économe. Les deux films utilisent la même piste sonore. L’image fixe et la piste audio seule servent au mode mouvement réduit ou à la désactivation des effets. [Film avec son](intro-signal.mp4) · [Image fixe](intro-signal.webp) · [Signature stéréo](intro-signal.m4a)

Pour régénérer les médias, lancer le serveur Vite puis exécuter `node scripts/render-boot.mjs` avec Chromium et FFmpeg disponibles. Le script dessine les 348 images et réalise le mixage stéréo à 48 kHz à partir des mêmes repères temporels.

Le logo des menus et la géométrie de l’introduction utilisent les coordonnées de `src/xeeron.ts`. Pour recréer les icônes de bureau, lancer `node scripts/brand-icon.mjs`, puis `npm run tauri -- icon public/favicon.svg -o /tmp/xeeron-icons` et copier les fichiers PNG, ICO et ICNS produits dans `src-tauri/icons`.

## Écrans de Xeeron

[Aperçu Liquid Glass](xeeron-liquid-glass.jpg) · [Menu rapide](xeeron-menu-rapide.jpg) · [Commandes d’un jeu](xeeron-commandes.jpg)

Ces captures de Xeeron 9 utilisent une bibliothèque de démonstration et des services Windows simulés dans Chromium à 1 920 × 1 080. Les jaquettes locales illustrent le rendu hors connexion.

[Choisir un profil](xeeron-profiles.webp) · [Personnaliser un avatar](xeeron-edit.webp) · [Réglages](xeeron-settings.webp)

[Collection Océan](avatars-ocean.jpg) · [Galerie des émulateurs](emulateurs-xeeron.jpg)

## Les neuf ambiances

[Galerie de sélection](ambiances-xeeron.jpg)

[Aurores](veille-aurores.jpg) · [Constellation](veille-constellation.jpg) · [Vagues lumineuses](veille-vagues.jpg)

[Dunes d’or](veille-dunes.jpg) · [Sanctuaire](veille-sanctuaire.jpg) · [Abysses](veille-abysses.jpg)

[Lac du soir](veille-lac.jpg) · [Anneaux](veille-anneaux.jpg) · [Néon](veille-neon.jpg)

## Interface de salon

Les captures montrent le rendu de la console à 1920 × 1080 et celui du démarrage à 2520 × 1080. La capture de reconnexion utilise deux places de jeu simulées. [Réglages en mode Téléviseur](reglages-televiseur.webp) · [YouTube dans la bibliothèque](bibliotheque-youtube.webp) · [Reconnexion en jeu](reconnexion-en-jeu.webp) · [Démarrage ultra-large](intro-ultralarge.webp)

Les options de Netflix sont accessibles depuis sa tuile avec Triangle / Y, F2 ou un clic droit. Cet enregistrement montre les transitions de l’interface et le traitement d’un refus du Store et d’une redirection Netflix simulés. [Capture des commandes](netflix-commandes.webp) · [Vidéo du parcours](options-streaming.mp4)

## Démonstrations précédentes

- [Boot avec son — MP4](boot-son.mp4)
- [Gestion des manettes — MP4](manettes-demo.mp4)
- [Capture Xbox](controllers.png)
- [Capture PlayStation](playstation.png)
- [Capture du boot](boot.png)

Le son du boot a été rendu depuis le synthétiseur `composeBoot` du projet, puis ajouté à la vidéo. La démonstration utilise des périphériques simulés ; elle ne valide ni une manette physique, ni les vibrations, ni une LED matérielle. Les modèles 3D sont des géométries originales reprenant les dispositions Xbox et PlayStation, et non des actifs fournis par Microsoft ou Sony.

![Xbox](controllers.png)
![PlayStation](playstation.png)

## Veilles configurables

`veille-aurores.png`, `veille-constellation.png`, `veille-vagues.png` et `veilles-demo.mp4` montrent le vrai rendu navigateur, capturé avec `node scripts/capture-screensavers.mjs` pendant que Vite tourne. La vidéo est silencieuse : aucune piste audio ajoutée. Elle ne constitue pas un test matériel ni un test Tauri.

La capture des veilles a été renouvelée pour montrer les transitions et le maintien de sortie. L’enregistrement Playwright reste **sans audio**, même si l’application lit maintenant les MP3 : aucune piste n’a été ajoutée à cette vidéo. Les tests `tests/music.spec.ts` vérifient séparément la lecture réelle des trois MP3, les volumes, les fondus, le silence, l’alternance et le refus d’autoplay. Pour reproduire la capture, Playwright doit disposer de FFmpeg ; dans ce cloud, `PLAYWRIGHT_BROWSERS_PATH=/workspace/.playwright` utilise un lien vers le FFmpeg système. Encoder ensuite le WebM produit avec `ffmpeg -y -i /tmp/homeconsole-video/veilles.webm -an -c:v libx264 -crf 24 -pix_fmt yuv420p -movflags +faststart docs/media/veilles-demo.mp4`.

## Accueil vivant

- `accueil-vivant.png` : capture du rendu réel en 1920 × 1080.
- `accueil-vivant.mp4` : séquence montrant l’ondulation continue, le flottement du portrait et deux changements de jeu.
- Capture : `PLAYWRIGHT_BROWSERS_PATH=/workspace/.playwright node scripts/capture-living-home.mjs`, puis `ffmpeg -y -i /tmp/homeconsole-living/accueil.webm -an -c:v libx264 -preset fast -crf 23 -pix_fmt yuv420p -movflags +faststart docs/media/accueil-vivant.mp4`.

La vidéo est silencieuse, sans piste ajoutée. Les images Steam étant indisponibles dans le cloud lors de la capture, le repli existant est visible ; les URLs et la priorité des artworks disponibles n’ont pas été remplacées. La conservation de l’artwork chargé est vérifiée séparément par un test avec une image servie localement.

## Accueil interactif et test isolé des manettes

- [Nouvel accueil](accueil-interactif.png)
- [Test de la DualSense simulée](test-manette.png)
- [Démonstration — MP4](accueil-et-test-manettes.mp4)

La vidéo montre les sélections de jeux, le changement d’onglet, l’inspection par clic sur le modèle 3D, les boutons reçus, les axes et gâchettes, l’indisponibilité du gyroscope et la sortie par maintien de Share + Options. La musique est réellement lue dans l’application mais l’enregistrement est **silencieux, sans piste audio ajoutée**. Les signaux de la DualSense sont simulés : aucun gyroscope, matériel physique ou moteur de vibration n’est validé. Les artworks indisponibles utilisent le repli existant ; aucun remplacement permanent des médias Steam.

Reproduire avec Vite actif : `PLAYWRIGHT_BROWSERS_PATH=/workspace/.playwright node scripts/capture-controller-test.mjs`, puis `ffmpeg -y -i /tmp/homeconsole-controller-test/demo.webm -an -c:v libx264 -preset fast -crf 23 -pix_fmt yuv420p -movflags +faststart docs/media/accueil-et-test-manettes.mp4`.

## Console continue, réglages visuels et nouvelles veilles

- [Accueil sans coupure sombre](accueil-continu.png)
- [Panneau manettes](reglages-console.png)
- [Palette des joueurs](palette-joueurs.png)
- [Galerie des six ambiances](galerie-veilles.png)
- [Respiration](veille-respiration.png), [Brume vivante](veille-brume.png), [Cellules de lumière](veille-cellules.png)
- [Parcours animé — MP4](console-organique.mp4)

Capture réelle de l’application dans Chromium : fond continu sur plusieurs pages, jaquettes avec reflet découpé, choix de couleur, curseur au clavier, galerie et trois nouvelles veilles. La DualSense est simulée ; aucune batterie, vibration ou sortie physique n’est validée par cette vidéo. Les captures de réglages ne présentent pas de niveau de batterie fictif. Les artworks indisponibles dans le cloud gardent leur repli, sans modification des URLs Steam.

La vidéo est **silencieuse, sans piste audio ajoutée**. Elle est produite avec `PLAYWRIGHT_BROWSERS_PATH=/workspace/.playwright node scripts/capture-organic-console.mjs`, puis `ffmpeg -y -i /tmp/homeconsole-organic/console.webm -an -c:v libx264 -preset fast -crf 23 -pix_fmt yuv420p -movflags +faststart docs/media/console-organique.mp4`. La luminosité de veille utilisée pour cette démonstration est 80 % ; elle reste réglable dans l’application.

## Boot Origine

- [Vidéo avec signature sonore](boot-origine.mp4)
- [Formation du symbole](boot-origine-formation.png)
- [Signature](boot-origine.png)
- [Préparation des composants](boot-preparation.png)

Rendu réel Chromium, 1920 × 1080, jusqu’à la sélection du profil. L’enregistrement Playwright est muet à l’origine : **la signature est rendue séparément depuis `composeBoot`, puis ajoutée à la vidéo avec un décalage de 180 ms**. Aucun enregistrement des haut-parleurs ou d’un appareil natif n’est présenté. Le son entendu dans le navigateur dépend de ses règles d’autoplay.

Reproduction, avec Vite actif : `PLAYWRIGHT_BROWSERS_PATH=/workspace/.playwright node scripts/capture-boot-origin.mjs`. Le script crée le WebM et le WAV dans `/tmp/boot-origin`. Encodage : `ffmpeg -y -i /tmp/boot-origin/origine.webm -i /tmp/boot-origin/signature.wav -filter_complex '[1:a]adelay=180|180,apad[a]' -map 0:v -map '[a]' -c:v libx264 -preset fast -crf 22 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart docs/media/boot-origine.mp4`.

## Boot Sculpture et navigation corrigée

- [Boot et parcours des réglages — MP4](boot-sculpture-navigation.mp4)
- [Matière en formation](boot-sculpture-matiere.png)
- [Emblème 3D](boot-sculpture.png)
- [Focus dans la barre supérieure](navigation-navbar.png)
- [Accès au volume accueil](navigation-musique.png)
- [Réglage du volume](navigation-volume.png)

Capture réelle dans Chromium, avec une manette simulée et une navigation au clavier pour la démonstration. Le boot utilise son shader WebGL, pas une vidéo précalculée. La signature sonore est rendue séparément depuis `composeBoot`, puis ajoutée au MP4 avec un décalage de 180 ms ; les sons de navigation ne sont pas enregistrés. Aucun son ou retour physique de manette n’est validé par cette vidéo.

Reproduction : `PLAYWRIGHT_BROWSERS_PATH=/workspace/.playwright node scripts/capture-boot-sculpture.mjs`, puis `ffmpeg -y -i /tmp/boot-sculpture/demo.webm -i /tmp/boot-sculpture/signature.wav -filter_complex '[1:a]adelay=180|180,apad[a]' -map 0:v -map '[a]' -c:v libx264 -preset fast -crf 22 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart docs/media/boot-sculpture-navigation.mp4`.

## Commande de barre lumineuse USB

[Palette](led-usb-choix.png) · [Parcours vidéo](led-usb-parcours.mp4).

Capture Chromium du test `tests/game-devices.spec.ts` : deux périphériques et le pont IPC sont simulés. Le parcours vérifie le choix explicite, les valeurs RGB adressées au bon périphérique et le refus d’accès. Il ne filme aucune manette ni LED physique. Vidéo silencieuse, sans piste audio ajoutée. Reproduction : `PLAYWRIGHT_BROWSERS_PATH=/workspace/.playwright npm run test:e2e -- tests/game-devices.spec.ts`, puis conversion du `video.webm` de ce test avec ffmpeg (`-an -c:v libx264 -crf 22 -pix_fmt yuv420p`).

[Préparation du boot centrée](boot-preparation-centree.png) : capture Chromium 1920 × 1080 pendant le chargement réel d’un module retenu par le test. L’animation verticale conserve désormais le centrage horizontal du texte et de la barre.

## Couleur du joueur et LED associée

[Palette du joueur](joueur-couleur-usb.png) · [Parcours vidéo](joueur-couleur-usb.mp4).

Capture du test `tests/game-devices.spec.ts` : connexion d’une manette simulée, choix du profil, association explicite à une entrée USB, puis application de la couleur du joueur à cette entrée. Les périphériques et le pont HID sont simulés ; aucune LED physique n’est filmée. Vidéo silencieuse, sans piste audio ajoutée. Le test vérifie le destinataire et les valeurs RGB transmis, ainsi que la suppression de l’association à la déconnexion.

## DualShock 4 Bluetooth — sortie native

[Association Bluetooth](dualshock-bluetooth.png) · [Parcours filmé](dualshock-bluetooth.mp4).

Capture réelle de l’interface Chromium du test `tests/bluetooth-rumble.spec.ts`, avec manette et IPC simulés. La manette simulée ne fournit aucun actionneur navigateur : le test contrôle les commandes RGB et les impulsions natives (test manuel, navigation, refus HID). Ce média ne prouve pas une réponse matérielle Bluetooth. Vidéo silencieuse, sans piste audio ajoutée. Reproduction : `PLAYWRIGHT_BROWSERS_PATH=/workspace/.playwright npm run test:e2e -- tests/bluetooth-rumble.spec.ts`, puis encodage du WebM du scénario DS4 avec ffmpeg, `-an -c:v libx264 -crf 22 -pix_fmt yuv420p`.

## Modèles interactifs et réglages manette

Captures de l’interface en 1920 × 1080 et en 1280 × 650. La vidéo montre les trois géométries originales dans Chromium avec des entrées simulées. Pour reproduire le parcours, démarrer Vite puis exécuter `PLAYWRIGHT_BROWSERS_PATH=/workspace/.playwright node scripts/capture-controller-models.mjs` depuis la racine du dépôt. Le script vérifie la sélection 3D et les valeurs reçues avant d’encoder la vidéo avec FFmpeg.

[DualShock 4](manette-ds4.png) · [DualSense](manette-dualsense.png) · [Xbox](manette-xbox.png) · [Faible hauteur](manette-compacte.png) · [Vidéo MP4](manettes-en-action.mp4)

## Profils et lancement de jeux

- [Création et personnalisation du profil](profils-en-action.mp4). Capture de l’interface sur une première installation navigateur.
- [Programme DS exécuté dans melonDS](melonds-homebrew.png). Le lanceur Rust a ouvert puis fermé melonDS 1.1 avec une ROM de test originale.
- [Programme GameCube exécuté dans Dolphin](dolphin-homebrew.png). Le lanceur Rust a ouvert Dolphin 2503 avec son argument de lancement direct et un programme DOL original.

## Réglages et import des jeux

Captures de Xeeron dans Chromium en 1280 × 720 avec une manette, une bibliothèque Steam et les commandes Windows simulées. Les illustrations de remplacement apparaissent lorsque la bannière locale manque.

[Manettes](xeeron-pad.jpg) · [Interface](xeeron-display.jpg) · [Musique](xeeron-music.jpg) · [Ajouter des jeux](xeeron-add.jpg) · [Jeux Steam installés](xeeron-steam.jpg)

## Couleurs et musique de veille

[Palettes](palettes.jpg) · [Sélection musicale](morceaux-veille.jpg) · [Cadran sur Anneaux](veille-cadran.jpg) · [Pixels sur Néon](veille-pixels.jpg)

Captures de Xeeron en 1280 × 720 dans Chromium. Les morceaux d’exemple utilisent les pistes intégrées renommées pour vérifier l’import de fichiers locaux.
