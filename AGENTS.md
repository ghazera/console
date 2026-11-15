# HomeConsole

Console de jeu maison : launcher de jeux PC + émulation, UI style PlayStation/Xbox.

## Stack
- Frontend : React 19 + TypeScript + Vite (`src/`)
- Backend : Rust + Tauri v2 (`src-tauri/src/`)
- Manettes : crate `gilrs` (Xbox/PS/Switch), events émis vers le frontend via `gamepad`

## Commandes
- `npm run dev` : frontend seul (http://localhost:1420)
- `npx tauri dev` : app complète (nécessite cargo dans le PATH : `export PATH="$HOME/.cargo/bin:$PATH"`)
- `npm run build` : build frontend
- `cd src-tauri && cargo build` : build backend
- `npx tauri build` : installeur Windows

## Toolchain Windows
La configuration portable utilise la toolchain installée ; MSVC est recommandé pour l’installeur Windows (Build Tools C++ et WebView2 requis).
Pour un linker GNU personnalisé, définir `CARGO_TARGET_X86_64_PC_WINDOWS_GNU_LINKER` localement. Ne pas versionner de chemin absolu propre à une machine.
`src-tauri/linklibs/` conserve les archives historiques — ne pas supprimer.
`cargo test --locked --manifest-path native-tests/Cargo.toml` teste les modules natifs sans GTK/WebKit. Cela ne remplace pas la compilation et le test Tauri sur le système cible.
Voir `docs/native-and-screensaver.md` pour les fonctionnalités et limites vérifiées.

## Structure backend
- `models.rs` : Game, EmulatorProfile, ScannedItem, GamepadEvent (Game a des champs `hero`/`trailer` optionnels)
- `store.rs` : persistance JSON dans `%APPDATA%/com.tauri.dev/library.json` + émulateurs par défaut
- `scanner.rs` : scan dossier → exes (natifs) + ROMs (par extension d'émulateur)
- `launcher.rs` : spawn process (exe direct ou émulateur + args `{rom}`)
- `gamepad.rs` : thread gilrs → events Tauri `gamepad`
- `steam.rs` : API Steam gratuite (sans clé) → description, poster vertical, artwork héro, bande-annonce (`reqwest` blocking + rustls)
- `rawg.rs` : API RAWG (clé gratuite rawg.io/api, configurable dans Réglages → API) → jeux hors Steam : description, visuels, note Metacritic, genres, clip vidéo
- `commands.rs` : commandes IPC appelées depuis `src/api.ts` (fetch_game_info bascule RAWG → repli Steam)

## Navigation
`src/navBus.ts` : chaque page enregistre un handler via `useNavHandler`.
Actions : up/down/left/right/confirm/back/prev/next/home/menu.
Mapping manette : South=A=confirm, East=B=back, DPad/stick gauche=navigation,
LeftShoulder/RightShoulder=LB/RB=changer d'onglet, Start=home.
Clavier : flèches, Entrée, Échap, Q/E (onglets), H (home).
