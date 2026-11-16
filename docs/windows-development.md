# Développement Windows

`npm run dev` lance seulement le navigateur. `npm run tauri -- dev` (ou
`npx tauri dev`) lance Vite et la fenêtre native. Fermer tout serveur Vite
indépendant utilisant le port 1420 avant de lancer Tauri.

## Erreur MinGW : `unable to find library -lgcc_eh` / `-lgcc`

Ces erreurs indiquent que la compilation utilise Windows GNU avec un linker
qui ne trouve pas les bibliothèques GCC nécessaires. Elles peuvent apparaître
dans les scripts de compilation des dépendances, avant de compiler HomeConsole.
La configuration Cargo versionnée ne force ni GNU ni un chemin de linker.

Pour ce projet, utiliser la chaîne MSVC :

1. Installer les [Build Tools Visual Studio](https://visualstudio.microsoft.com/visual-cpp-build-tools/)
   avec **Développement Desktop en C++**, les outils MSVC x64/x86 et un SDK Windows.
2. Ouvrir **x64 Native Tools Command Prompt for VS** depuis le menu Démarrer.
3. Dans ce terminal **cmd**, exécuter :

```bat
cd /d C:\Users\slykers\Desktop\consoleweb
rustup toolchain install stable-x86_64-pc-windows-msvc
set "RUSTUP_TOOLCHAIN=stable-x86_64-pc-windows-msvc"
rustc -vV
npx tauri dev --target x86_64-pc-windows-msvc
```

La ligne `host` de `rustc -vV` doit indiquer `x86_64-pc-windows-msvc`.
La variable ne concerne que ce terminal : la chaîne par défaut des autres
projets n'est pas modifiée. Le choix explicite de la cible et de la chaîne
permet aussi aux scripts de compilation hôtes d'utiliser MSVC.

Après récupération du script npm, la dernière commande peut être remplacée par :

```bat
npm run tauri -- dev --target x86_64-pc-windows-msvc
```

`npm run tauri --dev` n'est pas équivalent : npm interprète `--dev` lui-même.
Ne pas effacer `target`, les fichiers source ou les bibliothèques `linklibs`
pour corriger cette sélection de chaîne. La première compilation MSVC peut
recompiler les dépendances.

Si GNU est encore utilisé, consulter `rustup show`, `where rustc`, `where cargo`
et les configurations Cargo locales/globales pour détecter un exécutable hors
rustup ou une surcharge de linker. Si `link.exe` est introuvable, vérifier
l'installation des outils C++ et l'utilisation du terminal Visual Studio.

WebView2 doit également être disponible pour la fenêtre native. Aucun
installeur HomeConsole n'est nécessaire pour `tauri dev`. Cette procédure
résout la sélection de chaîne ; la compilation Windows et les fonctionnalités
matérielles doivent être vérifiées sur le PC cible.
