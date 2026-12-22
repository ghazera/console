#[cfg(any(windows, test))]
mod config;

#[derive(serde::Serialize)]
pub struct Status {
    mode: i8,
    account: u32,
    running: bool,
}
#[derive(serde::Deserialize)]
pub struct Change {
    mode: i8,
    expected: i8,
    account: u32,
    restart: bool,
}

#[tauri::command]
pub async fn steam_input(
    id: String,
    change: Option<Change>,
    properties: bool,
    store: tauri::State<'_, std::sync::Mutex<crate::store::Store>>,
    launcher: tauri::State<'_, std::sync::Arc<crate::launcher::Launcher>>,
) -> Result<Option<Status>, String> {
    let app = store
        .lock()
        .map_err(|e| e.to_string())?
        .data
        .games
        .iter()
        .find(|g| g.id == id && g.kind == crate::models::GameKind::Native)
        .and_then(|g| crate::steam_library::app_id(&g.path))
        .ok_or("Ce jeu ne se lance pas avec Steam.")?;
    let reservation = if change.is_some() {
        let guard = launcher.reserve()?;
        if !launcher.running()?.is_empty() {
            return Err("Fermez le jeu avant de modifier Steam Input.".into());
        }
        Some(guard)
    } else {
        None
    };
    tauri::async_runtime::spawn_blocking(move || {
        let _reservation = reservation;
        #[cfg(windows)]
        {
            client::configure(app, change, properties)
        }
        #[cfg(not(windows))]
        {
            let _ = (app, change, properties);
            Err("Steam Input nécessite le client Steam pour Windows.".into())
        }
    })
    .await
    .map_err(|e| e.to_string())?
}

#[cfg(windows)]
mod client {
    use super::*;
    use crate::steam_library::{executable, steam_key};
    use std::{
        fs,
        path::PathBuf,
        process::Command,
        thread::sleep,
        time::{Duration, Instant},
    };
    fn active() -> Result<bool, String> {
        crate::process_list::running("steam.exe")
    }

    fn location() -> Result<(u32, PathBuf), String> {
        let root = executable()?.parent().ok_or("Dossier Steam introuvable.")?.to_owned();
        let login = fs::read_to_string(root.join("config/loginusers.vdf"))
            .map_err(|_| "Connectez-vous une fois à Steam.")?;
        let account = config::account(&login)?;
        let file = root
            .join("userdata")
            .join(account.to_string())
            .join("config/localconfig.vdf");
        if !file.is_file() {
            return Err("Configuration Steam locale introuvable.".into());
        }
        Ok((account, file))
    }
    fn close_client() -> Result<(), String> {
        let apps = steam_key()?
            .open_subkey("Apps")
            .map_err(|e| e.to_string())?;
        for entry in apps.enum_keys() {
            let name = entry.map_err(|e| e.to_string())?;
            if let Ok(id) = name.parse::<u32>() {
                if crate::steam_library::running(id)? {
                    return Err(
                        "Fermez les jeux ouverts dans Steam avant de redémarrer le client.".into(),
                    );
                }
            }
        }
        let mut shutdown = Command::new(executable()?)
            .arg("-shutdown")
            .spawn()
            .map_err(|e| e.to_string())?;
        let start = Instant::now();
        while active()? || shutdown.try_wait().map_err(|e| e.to_string())?.is_none() {
            if start.elapsed() > Duration::from_secs(30) {
                return Err("Steam est toujours ouvert. Fermez-le puis réessayez.".into());
            }
            sleep(Duration::from_millis(300));
        }
        Ok(())
    }

    pub(super) fn configure(
        app: u32,
        change: Option<Change>,
        properties: bool,
    ) -> Result<Option<Status>, String> {
        if properties {
            Command::new(executable()?)
                .arg(format!("steam://gameproperties/{app}/controller"))
                .spawn()
                .map_err(|e| e.to_string())?;
            return Ok(None);
        }
        let (account, file) = location()?;
        let running = active()?;
        if running {
            let active_id = steam_key()?
                .open_subkey("ActiveProcess")
                .and_then(|k| k.get_value::<u32, _>("ActiveUser"))
                .unwrap_or(0);
            if active_id != account {
                return Err(
                    "Vérifiez le compte actif dans Steam ou ouvrez les propriétés du jeu.".into(),
                );
            }
        }
        let mode = config::read(&fs::read_to_string(&file).map_err(|e| e.to_string())?, app)?;
        let Some(change) = change else {
            return Ok(Some(Status {
                account,
                mode,
                running,
            }));
        };
        if change.account != account || mode != change.expected || !(-1..=1).contains(&change.mode)
        {
            return Err("Le compte ou le réglage a changé. Actualisez Steam Input.".into());
        }
        if running {
            if !change.restart {
                return Err("Steam vient de s’ouvrir. Actualisez le réglage.".into());
            }
            close_client()?;
        }
        let result = config::apply(&file, app, mode, change.mode, || {
            if active()? || location()? != (account, file.clone()) {
                return Err("Steam ou le compte a changé. Réessayez.".into());
            }
            Ok(())
        });
        if running && !active()? {
            Command::new(executable()?)
                .arg("-silent")
                .spawn()
                .map_err(|_| "Rouvrez Steam manuellement et vérifiez le réglage.")?;
        }
        result?;
        Ok(Some(Status {
            account,
            mode: change.mode,
            running,
        }))
    }
}
