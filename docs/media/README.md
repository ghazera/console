# Captures et démonstrations

Ces fichiers sont versionnés dans `homeconsole-refonte` pour rester accessibles depuis GitHub, sans dépendre du disque de l'environnement cloud. Ouvrir les vidéos puis utiliser **Download raw file** si GitHub ne propose pas de lecture intégrée.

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
