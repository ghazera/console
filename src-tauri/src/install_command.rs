use crate::store::Store;
use std::sync::{
    Mutex,
    atomic::{AtomicBool, Ordering},
};
use tauri::{AppHandle, Emitter, Manager, State};

#[tauri::command]
pub async fn install_emulator(
    app: AppHandle,
    store: State<'_, Mutex<Store>>,
    id: String,
) -> Result<String, String> {
    if !cfg!(all(windows, target_arch = "x86_64")) {
        return Err("L’installation intégrée nécessite HomeConsole Windows x64.".into());
    }
    static ACTIVE: AtomicBool = AtomicBool::new(false);
    if ACTIVE.swap(true, Ordering::AcqRel) {
        return Err("Une installation est déjà en cours.".into());
    }
    struct Guard;
    impl Drop for Guard {
        fn drop(&mut self) {
            ACTIVE.store(false, Ordering::Release);
        }
    }
    let _guard = Guard;
    let pkg = crate::emulator_install::package(&id)?;
    let saved = {
        let s = store.lock().map_err(|e| e.to_string())?;
        s.check()?;
        s.data
            .emulators
            .iter()
            .find(|e| e.id == id)
            .ok_or("Profil d’émulateur introuvable.")?
            .exe_path
            .clone()
    };
    if std::path::Path::new(&saved).is_file() {
        return Ok(saved);
    }
    let root = app
        .path()
        .app_local_data_dir()
        .map_err(|e| e.to_string())?
        .join("emulators");
    let tar = std::env::var_os("SystemRoot")
        .map(std::path::PathBuf::from)
        .filter(|p| p.is_absolute())
        .ok_or("Dossier Windows introuvable.")?
        .join("System32/tar.exe");
    let event_id = id.clone();
    let path = tauri::async_runtime::spawn_blocking(move || {
        crate::emulator_install::install(&pkg, &root, &tar, |stage, bytes, total| {
            let _ = app.emit(
                "emulator-install-progress",
                serde_json::json!({"id":event_id,"stage":stage,"bytes":bytes,"total":total}),
            );
        })
    })
    .await
    .map_err(|e| e.to_string())??;
    let path = path.to_str().ok_or("Chemin illisible.")?.to_string();
    let mut s = store.lock().map_err(|e| e.to_string())?;
    if !s
        .data
        .emulators
        .iter()
        .any(|e| e.id == id && e.exe_path == saved)
    {
        return Err("Le profil a changé pendant l’installation. Ouvrez-le à nouveau.".into());
    }
    s.edit(|data| {
        if let Some(e) = data.emulators.iter_mut().find(|e| e.id == id) {
            e.exe_path = path.clone();
        }
    })?;
    Ok(path)
}

#[tauri::command]
pub fn open_emulator_setup(
    store: State<Mutex<Store>>,
    launcher: State<std::sync::Arc<crate::launcher::Launcher>>,
    id: String,
) -> Result<(), String> {
    let _reservation = launcher.reserve()?;
    if !launcher.running()?.is_empty() {
        return Err("Quittez le jeu avant d’ouvrir les réglages de l’émulateur.".into());
    }
    let path = {
        let s = store.lock().map_err(|e| e.to_string())?;
        s.data
            .emulators
            .iter()
            .find(|e| e.id == id)
            .ok_or("Émulateur introuvable.")?
            .exe_path
            .clone()
    };
    let exe = std::path::Path::new(&path)
        .canonicalize()
        .map_err(|e| format!("Exécutable introuvable : {e}"))?;
    let mut child = std::process::Command::new(&exe)
        .current_dir(exe.parent().ok_or("Dossier inaccessible.")?)
        .spawn()
        .map_err(|e| format!("Impossible d’ouvrir l’émulateur : {e}"))?;
    std::thread::spawn(move || {
        let _ = child.wait();
    });
    Ok(())
}
