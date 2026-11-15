> Application native et veille : voir [le guide et les limites de validation](docs/native-and-screensaver.md).

# HomeConsole

Une interface React 19 / TypeScript / Vite pour retrouver ses jeux PC et ses classiques dans une expérience de salon. Les appels au backend Tauri v2 sont conservés ; **les sources `src-tauri` sont présentes**. Le dossier Rust `target` est un cache de compilation régénérable et n’est pas nécessaire dans Git.

## Développer

Node.js 24 et npm ont été validés dans l’environnement cloud.

```sh
npm ci
npm run dev -- --host 0.0.0.0
npm run build
npm run lint
```

Vite utilise le port strict 1420. Dans un navigateur, l’interface utilise la collection de démonstration existante et la conserve localement. Le scan, le choix de fichiers et le lancement effectif nécessitent le backend Tauri. Aucun lancement fictif n’est présenté comme réussi.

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

Le boot dure 3,4 secondes et peut être passé avec Entrée, A / Croix ou Retour. Réglages → Interface & son → Revoir l’introduction permet de le rejouer. Son et volume suivent les préférences ; le navigateur peut exiger une première interaction pour autoriser l’audio. Aucun son de démarrage n’est joué après la fermeture de l’intro.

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

La suite vérifie les profils, la persistance, la recherche, l’édition des jeux, la confirmation de retrait, le focus et les dialogues, des manettes Xbox et PlayStation **simulées**, sa reconnexion, la zone morte, la répétition du stick et les dimensions 1080p / 1440p / 4K / fenêtre / mobile. Un audit des déplacements directionnels contrôle l’accès aux commandes de chaque écran et panneau. Des parcours sans souris couvrent le clavier visuel, les réglages et les bandes-annonces. Les tests d’immersion vérifient également les réponses d’images retardées ou indisponibles avec des images de test locales, les retours pendant les transitions, le mode de mouvement réduit et la visibilité du focus au-dessus du footer. Un test avec un pont IPC simulé vérifie les noms et arguments de lancement/arrêt et le traitement d’un chemin invalide. Il ne valide pas le fonctionnement du backend absent ni une manette physique.

Les jaquettes de démonstration utilisent `cdn.cloudflare.steamstatic.com`. Si ce domaine est bloqué, les cartes procédurales prennent le relais. L’accès à Steam/RAWG, les chemins Windows, les fichiers locaux, le scan, les émulateurs et les manettes physiques restent à vérifier dans l’application native lorsque ses sources sont disponibles.
