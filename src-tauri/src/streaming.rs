use crate::store::Store;
use std::{
    path::{Path, PathBuf},
    sync::{
        Mutex,
        atomic::{AtomicUsize, Ordering},
    },
};
use tauri::{Emitter, State};

// Even nonzero values identify sessions. Bit zero requests a recall for that session only.
static ACTIVE: AtomicUsize = AtomicUsize::new(0);
static NEXT: AtomicUsize = AtomicUsize::new(2);
#[cfg(windows)]
pub fn active_session() -> usize {
    ACTIVE.load(Ordering::Acquire) & !1
}
#[cfg(windows)]
pub fn request_return(session: usize) {
    if session != 0 {
        let _ = ACTIVE.compare_exchange(session, session | 1, Ordering::AcqRel, Ordering::Acquire);
    }
}
#[cfg(windows)]
pub fn recall_if_requested(app: &tauri::AppHandle) -> Result<bool, String> {
    use tauri::Manager;
    if ACTIVE.load(Ordering::Acquire) & 1 == 0 {
        return Ok(false);
    }
    let main = app
        .get_webview_window("main")
        .ok_or("Console introuvable.")?;
    crate::recall::show_console(&main)?;
    Ok(true)
}
pub(crate) struct MediaSession(tauri::AppHandle);
impl MediaSession {
    pub fn begin(app: &tauri::AppHandle) -> Result<Self, String> {
        ACTIVE
            .compare_exchange(
                0,
                NEXT.fetch_add(2, Ordering::Relaxed),
                Ordering::AcqRel,
                Ordering::Acquire,
            )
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
        ACTIVE.store(0, Ordering::Release);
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

pub(crate) fn open_link(uri: &str) -> Result<(), String> {
    #[cfg(windows)]
    {
        use windows_sys::Win32::UI::{Shell::ShellExecuteW, WindowsAndMessaging::SW_SHOWNORMAL};
        let uri: Vec<u16> = uri.encode_utf16().chain(Some(0)).collect();
        let status = unsafe {
            ShellExecuteW(
                std::ptr::null_mut(),
                windows_sys::w!("open"),
                uri.as_ptr(),
                std::ptr::null(),
                std::ptr::null(),
                SW_SHOWNORMAL,
            )
        } as isize;
        if status > 32 {
            return Ok(());
        }
        Err(format!(
            "Windows ne peut pas ouvrir ce lien (code {status})."
        ))
    }
    #[cfg(not(windows))]
    {
        let _ = uri;
        Err("Windows requis.".into())
    }
}

#[tauri::command]
pub fn install_streaming(service: Service, website: Option<bool>) -> Result<(), String> {
    let uri = service.install_uri();
    if website == Some(true)
        && let Some(product) = uri.strip_prefix("ms-windows-store://pdp/?ProductId=")
    {
        return open_link(&format!("https://apps.microsoft.com/detail/{product}"));
    }
    open_link(uri)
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
    dedicated: Option<bool>,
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
            if matches!(service, Service::Netflix) && dedicated == Some(true) {
                return netflix::launch(&app);
            }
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
        let _ = (app, store, service, setup, dedicated);
        Err("Windows requis.".into())
    }
}

#[cfg(windows)]
pub mod desktop;

#[cfg(windows)]
mod fullscreen;

#[cfg(windows)]
mod netflix;
