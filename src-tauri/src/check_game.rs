use crate::{launcher::Launcher, models::GameKind, store::Store};
use serde::Serialize;
use std::sync::Mutex;
use tauri::State;

#[derive(Serialize)]
pub struct Check {
    title: &'static str,
    ok: bool,
    detail: String,
}

impl Check {
    fn from_result(title: &'static str, result: Result<String, String>) -> Self {
        match result {
            Ok(detail) => Self {
                title,
                ok: true,
                detail,
            },
            Err(detail) => Self {
                title,
                ok: false,
                detail,
            },
        }
    }
}

#[tauri::command]
pub async fn check_game(
    store: State<'_, Mutex<Store>>,
    id: String,
    virtual_output: bool,
) -> Result<Vec<Check>, String> {
    let (game, emu) = {
        let s = store.lock().map_err(|e| e.to_string())?;
        s.check()?;
        let g = s
            .data
            .games
            .iter()
            .find(|g| g.id == id)
            .ok_or("Jeu introuvable.")?
            .clone();
        let emu = s
            .data
            .emulators
            .iter()
            .find(|e| Some(&e.id) == g.emulator.as_ref())
            .cloned();
        (g, emu)
    };
    tauri::async_runtime::spawn_blocking(move || inspect(game, emu, virtual_output))
        .await
        .map_err(|e| e.to_string())
}

fn inspect(
    game: crate::models::Game,
    emu: Option<crate::models::EmulatorProfile>,
    virtual_output: bool,
) -> Vec<Check> {
    let mut checks = Vec::new();
    if let Some(raw) = game.path.strip_prefix("steam://rungameid/") {
        let steam=raw.parse::<u32>().map_err(|_|"AppID Steam invalide.".to_string()).and_then(|id|{
                #[cfg(windows)]
                crate::steam_library::executable()?;
                let target=format!("steam://rungameid/{id}");
                let found=crate::steam_library::discover()?.into_iter().find(|g|g.path==target)
                    .ok_or("Ce titre est absent des bibliothèques installées. Vérifiez son installation dans Steam.")?;
                Ok(format!("{} · AppID {id}",found.name))
            });
        checks.push(Check::from_result("Installation Steam", steam));
    } else {
        checks.push(Check::from_result(
            "Fichier du jeu",
            if std::path::Path::new(&game.path).is_file() {
                Ok(game.path.clone())
            } else {
                Err(format!("Fichier introuvable : {}", game.path))
            },
        ));
        if game.kind == GameKind::Emulated {
            checks.push(Check::from_result(
                "Émulateur",
                emu.as_ref()
                    .filter(|e| std::path::Path::new(&e.exe_path).is_file())
                    .map(|e| e.exe_path.clone())
                    .ok_or_else(|| {
                        "Choisissez son exécutable dans Réglages → Émulateurs.".to_string()
                    }),
            ));
        }
        if game.kind == GameKind::Emulated && checks.iter().all(|c| c.ok) {
            checks.push(Check::from_result(
                "Commande de lancement",
                Launcher::local_command(&game, emu.as_ref()).and_then(|(p, args)| {
                    if game.emulator.as_deref()==Some("retroarch") {
                        for (i,arg) in args.iter().enumerate(){
                            let value=match arg.as_str(){
                                "-L"|"--libretro"=>Some(args.get(i+1).ok_or("Le profil RetroArch attend un chemin de cœur.")?.as_str()),
                                _=>arg.strip_prefix("--libretro=").or_else(||arg.strip_prefix("-L").filter(|v|!v.is_empty())),
                            };
                            if let Some(core)=value {
                                let path=p.parent().ok_or("Dossier RetroArch inaccessible.")?.join(core);
                                if !path.is_file(){return Err(format!("Cœur du profil introuvable : {}. Choisissez le cœur de ce jeu dans ses options.",path.display()));}
                            }
                        }
                    }
                    Ok(std::iter::once(p.display().to_string())
                        .chain(args)
                        .collect::<Vec<_>>()
                        .join(" · "))
                }),
            ));
        }
    }
    if virtual_output {
        #[cfg(windows)]
        let driver = vigem_client::Client::connect()
            .map(|_| "Pilote ViGEmBus accessible.".to_string())
            .map_err(|e| format!("ViGEmBus indisponible : {e}"));
        #[cfg(not(windows))]
        let driver = Err("ViGEmBus nécessite Windows.".to_string());
        checks.push(Check::from_result("Pilote Xbox virtuelle", driver));
    }
    checks
}
