use crate::store::Store;
use std::{
    path::{Path, PathBuf},
    sync::{
        Mutex,
        atomic::{AtomicBool, Ordering},
    },
};
use tauri::{Emitter, State};

static ACTIVE: AtomicBool = AtomicBool::new(false);
pub(crate) struct MediaSession(tauri::AppHandle);
impl MediaSession {
    pub fn begin(app: &tauri::AppHandle) -> Result<Self, String> {
        ACTIVE
            .compare_exchange(false, true, Ordering::AcqRel, Ordering::Acquire)
            .map_err(|_| "Une application multimédia est déjà ouverte.")?;
        let session = Self(app.clone());
        app.emit("media-session", true).map_err(|e| e.to_string())?;
        Ok(session)
    }
}
impl Drop for MediaSession {
    fn drop(&mut self) {
        #[cfg(windows)]
        desktop::release_pointer();
        let _ = self.0.emit("media-session", false);
        ACTIVE.store(false, Ordering::Release);
    }
}

#[derive(Clone, Copy, serde::Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Service {
    Twitch,
    Netflix,
    Disney,
    Prime,
}

impl Service {
    fn install_uri(self) -> &'static str {
        match self {
            Self::Twitch => "https://kodi.tv/download/windows/",
            Self::Netflix => "ms-windows-store://pdp/?ProductId=9WZDNCRFJ3TJ",
            Self::Disney => "ms-windows-store://pdp/?ProductId=9NXQXXLFST89",
            Self::Prime => "ms-windows-store://pdp/?ProductId=9P6RC76MSMMJ",
        }
    }
}

fn kodi_executable(path: &Path) -> bool {
    path.is_absolute()
        && path
            .file_name()
            .and_then(|v| v.to_str())
            .is_some_and(|s| s.eq_ignore_ascii_case("kodi.exe"))
        && path.is_file()
}

#[tauri::command]
pub fn select_kodi(store: State<Mutex<Store>>, path: String) -> Result<(), String> {
    if !kodi_executable(Path::new(&path)) {
        return Err("Choisissez kodi.exe dans le dossier de Kodi.".into());
    }
    store
        .lock()
        .map_err(|e| e.to_string())?
        .edit(|data| data.settings.kodi_path = Some(path))
}

#[tauri::command]
pub fn install_streaming(service: Service) -> Result<(), String> {
    if !cfg!(windows) {
        return Err("Windows requis.".into());
    }
    let root = std::env::var_os("SystemRoot").ok_or("Dossier Windows introuvable.")?;
    let mut child = std::process::Command::new(PathBuf::from(root).join("explorer.exe"))
        .arg(service.install_uri())
        .spawn()
        .map_err(|e| e.to_string())?;
    std::thread::spawn(move || {
        let _ = child.wait();
    });
    Ok(())
}

#[derive(serde::Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Outcome {
    Missing,
    Returned,
}

#[tauri::command]
pub async fn open_streaming(
    app: tauri::AppHandle,
    store: State<'_, Mutex<Store>>,
    service: Service,
    setup: bool,
) -> Result<Outcome, String> {
    #[cfg(windows)]
    {
        let custom = store
            .lock()
            .map_err(|e| e.to_string())?
            .data
            .settings
            .kodi_path
            .clone();
        let session = MediaSession::begin(&app)?;
        tauri::async_runtime::spawn_blocking(move || {
            let _session = session;
            if matches!(service, Service::Twitch) {
                let path = custom
                    .map(PathBuf::from)
                    .into_iter()
                    .chain(
                        ["ProgramFiles", "ProgramFiles(x86)"]
                            .into_iter()
                            .filter_map(std::env::var_os)
                            .map(|p| PathBuf::from(p).join("Kodi/kodi.exe")),
                    )
                    .find(|p| kodi_executable(p));
                let Some(path) = path else {
                    return Ok(Outcome::Missing);
                };
                crate::media::watch_client(
                    &app,
                    &path.canonicalize().map_err(|e| e.to_string())?,
                    "-fs",
                    || {
                        if setup {
                            Ok(())
                        } else {
                            crate::kodi_twitch::open()
                        }
                    },
                )?;
                Ok(Outcome::Returned)
            } else {
                desktop::launch(&app, service)
            }
        })
        .await
        .map_err(|e| e.to_string())?
    }
    #[cfg(not(windows))]
    {
        let _ = (app, store, service, setup);
        Err("Windows requis.".into())
    }
}

#[cfg(windows)]
pub mod desktop;
