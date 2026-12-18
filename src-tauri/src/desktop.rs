use crate::{launcher::Launcher, store::Store};
use std::sync::{Arc, Mutex};
use tauri::{State, WebviewWindow};

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DesktopOptions {
    install_emulators: bool,
    windows: bool,
    startup: Option<bool>,
    fullscreen: bool,
    start_fullscreen: bool,
}

#[cfg(windows)]
mod startup {
    use std::{ffi::OsString, io};
    use winreg::{RegKey, enums::*};
    const PATH: &str = r"Software\Microsoft\Windows\CurrentVersion\Run";
    const NAME: &str = "Xeeron";
    fn command() -> io::Result<OsString> {
        let mut value = OsString::from("\"");
        value.push(std::env::current_exe()?);
        value.push("\"");
        Ok(value)
    }
    pub fn read() -> io::Result<bool> {
        let root = RegKey::predef(HKEY_CURRENT_USER);
        let value = root
            .open_subkey(PATH)
            .and_then(|k| k.get_value::<OsString, _>(NAME));
        match value {
            Ok(value) => Ok(value == command()?),
            Err(e) if e.kind() == io::ErrorKind::NotFound => Ok(false),
            Err(e) => Err(e),
        }
    }
    pub fn set(enabled: bool) -> io::Result<()> {
        let (key, _) = RegKey::predef(HKEY_CURRENT_USER).create_subkey(PATH)?;
        if enabled {
            key.set_value(NAME, &command()?)?;
            // Retire only our previous portable launcher in this same location.
            let previous = std::env::current_exe()?.with_file_name("HomeConsole.exe");
            let mut quoted = OsString::from("\"");
            quoted.push(previous);
            quoted.push("\"");
            if key.get_value::<OsString, _>("HomeConsole").ok() == Some(quoted) {
                key.delete_value("HomeConsole")?;
            }
            return Ok(());
        }
        match key.delete_value(NAME) {
            Err(e) if e.kind() == io::ErrorKind::NotFound => Ok(()),
            result => result,
        }
    }
}

#[tauri::command]
pub fn desktop_options(
    window: WebviewWindow,
    store: State<Mutex<Store>>,
) -> Result<DesktopOptions, String> {
    let start_fullscreen = store
        .lock()
        .map_err(|e| e.to_string())?
        .data
        .settings
        .start_fullscreen;
    Ok(DesktopOptions {
        windows: cfg!(windows),
        install_emulators: cfg!(all(windows,target_arch="x86_64")),
        #[cfg(windows)]
        startup: startup::read().ok(),
        #[cfg(not(windows))]
        startup: None,
        fullscreen: window.is_fullscreen().map_err(|e| e.to_string())?,
        start_fullscreen,
    })
}

#[tauri::command]
pub fn set_windows_startup(enabled: bool) -> Result<(), String> {
    #[cfg(windows)]
    {
        startup::set(enabled).map_err(|e| format!("Démarrage Windows : {e}"))
    }
    #[cfg(not(windows))]
    {
        let _ = enabled;
        Err("Cette option nécessite Windows.".into())
    }
}

#[tauri::command]
pub fn set_fullscreen_now(window: WebviewWindow, enabled: bool) -> Result<(), String> {
    window.set_fullscreen(enabled).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn set_start_fullscreen(store: State<Mutex<Store>>, enabled: bool) -> Result<(), String> {
    store
        .lock()
        .map_err(|e| e.to_string())?
        .edit(|data| data.settings.start_fullscreen = enabled)
}

#[tauri::command]
pub fn quit_console(window: WebviewWindow) -> Result<(), String> {
    window.close().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn shutdown_pc(launcher: State<Arc<Launcher>>) -> Result<(), String> {
    let _reservation = launcher.reserve()?;
    if !launcher.running()?.is_empty() {
        return Err("Quittez le jeu avant d’éteindre le PC.".into());
    }
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        let root = std::env::var_os("SystemRoot")
            .map(std::path::PathBuf::from)
            .filter(|p| p.is_absolute())
            .ok_or("Dossier Windows introuvable.")?;
        let result = std::process::Command::new(root.join("System32").join("shutdown.exe"))
            .args(["/s", "/t", "0"])
            .creation_flags(0x08000000)
            .output()
            .map_err(|e| e.to_string())?;
        if !result.status.success() {
            return Err(format!("Windows a refusé l’arrêt ({}).", result.status));
        }
        Ok(())
    }
    #[cfg(not(windows))]
    {
        Err("L’arrêt du PC nécessite Windows.".into())
    }
}

#[tauri::command]
pub async fn emulator_paths(
    store: State<'_, Mutex<Store>>,
) -> Result<std::collections::HashMap<String, &'static str>, String> {
    let entries = store
        .lock()
        .map_err(|e| e.to_string())?
        .data
        .emulators
        .clone();
    tauri::async_runtime::spawn_blocking(move || {
        entries
            .into_iter()
            .map(|entry| {
                let state = if entry.exe_path.trim().is_empty() {
                    "unset"
                } else {
                    match std::fs::metadata(entry.exe_path) {
                        Ok(meta) if meta.is_file() => "found",
                        Ok(_) => "missing",
                        Err(e) if e.kind() == std::io::ErrorKind::NotFound => "missing",
                        Err(_) => "unavailable",
                    }
                };
                (entry.id, state)
            })
            .collect()
    })
    .await
    .map_err(|e| e.to_string())
}
