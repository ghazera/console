use crate::store::Store;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use tauri::State;

fn executable(path: &Path) -> bool {
    path.is_absolute()
        && path
            .file_name()
            .and_then(|v| v.to_str())
            .is_some_and(|n| n.eq_ignore_ascii_case("VacuumTube.exe"))
        && path.is_file()
}

fn locate(saved: Option<&str>) -> Option<PathBuf> {
    if let Some(p) = saved.map(PathBuf::from).filter(|p| executable(p)) {
        return Some(p);
    }
    ["LOCALAPPDATA", "ProgramFiles", "ProgramFiles(x86)"]
        .into_iter()
        .filter_map(std::env::var_os)
        .flat_map(|root| {
            let p = PathBuf::from(root);
            [
                p.join("Programs/VacuumTube/VacuumTube.exe"),
                p.join("VacuumTube/VacuumTube.exe"),
            ]
        })
        .find(|p| executable(p))
}

#[tauri::command]
pub fn youtube_tv_path(store: State<Mutex<Store>>) -> Result<Option<PathBuf>, String> {
    let s = store.lock().map_err(|e| e.to_string())?;
    Ok(locate(s.data.settings.youtube_tv_path.as_deref()))
}

#[tauri::command]
pub fn select_youtube_tv(store: State<Mutex<Store>>, path: String) -> Result<(), String> {
    if !executable(Path::new(&path)) {
        return Err("Choisissez VacuumTube.exe dans le dossier du client installé.".into());
    }
    let mut s = store.lock().map_err(|e| e.to_string())?;
    s.edit(|data| data.settings.youtube_tv_path = Some(path))
}

#[tauri::command]
pub fn open_youtube_tv(store: State<Mutex<Store>>, downloads: bool) -> Result<(), String> {
    if !cfg!(windows) {
        return Err("Le client TV intégré au menu nécessite Windows.".into());
    }
    let mut cmd = if downloads {
        let root = std::env::var_os("SystemRoot").ok_or("Dossier Windows introuvable.")?;
        let mut cmd = std::process::Command::new(PathBuf::from(root).join("explorer.exe"));
        cmd.arg("https://github.com/shy1132/VacuumTube/releases/latest");
        cmd
    } else {
        let path =
            youtube_tv_path(store)?.ok_or("Installez VacuumTube ou choisissez son exécutable.")?;
        let mut cmd = std::process::Command::new(&path);
        cmd.current_dir(path.parent().ok_or("Dossier inaccessible.")?)
            .arg("--fullscreen");
        cmd
    };
    let mut child = cmd
        .spawn()
        .map_err(|e| format!("Ouverture impossible : {e}"))?;
    std::thread::spawn(move || {
        let _ = child.wait();
    });
    Ok(())
}
