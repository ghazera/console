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
pub async fn open_youtube_tv(
    app: tauri::AppHandle,
    store: State<'_, Mutex<Store>>,
    downloads: bool,
) -> Result<(), String> {
    if !cfg!(windows) {
        return Err("Le client YouTube TV nécessite Windows.".into());
    }
    if downloads {
        let root = std::env::var_os("SystemRoot").ok_or("Dossier Windows introuvable.")?;
        let mut child = std::process::Command::new(PathBuf::from(root).join("explorer.exe"))
            .arg("https://github.com/shy1132/VacuumTube/releases/latest")
            .spawn()
            .map_err(|e| e.to_string())?;
        std::thread::spawn(move || {
            let _ = child.wait();
        });
        return Ok(());
    }
    let _session = crate::streaming::MediaSession::begin(&app)?;
    let path = youtube_tv_path(store)?
        .ok_or("Installez VacuumTube ou choisissez son exécutable.")?
        .canonicalize()
        .map_err(|e| e.to_string())?;
    #[cfg(windows)]
    return tauri::async_runtime::spawn_blocking(move || {
        watch_client(&app, &path, "--fullscreen", || Ok(()))
    })
    .await
    .map_err(|e| e.to_string())?;
    #[cfg(not(windows))]
    {
        let _ = (app, path);
        Err("Windows requis.".into())
    }
}

#[cfg(windows)]
pub(crate) fn watch_client(
    app: &tauri::AppHandle,
    path: &Path,
    argument: &str,
    ready: impl FnOnce() -> Result<(), String>,
) -> Result<(), String> {
    use std::{
        ptr::null_mut,
        time::{Duration, Instant},
    };
    use tauri::Manager;
    use windows_sys::Win32::{
        Foundation::{HWND, LPARAM},
        UI::WindowsAndMessaging::*,
    };
    struct Search<'a> {
        path: &'a Path,
        window: HWND,
    }
    unsafe extern "system" fn visit(window: HWND, data: LPARAM) -> i32 {
        unsafe {
            if IsWindowVisible(window) == 0
                || GetWindowLongPtrW(window, GWL_EXSTYLE) as u32 & WS_EX_TOOLWINDOW != 0
            {
                return 1;
            }
            let search = &mut *(data as *mut Search);
            let mut pid = 0;
            GetWindowThreadProcessId(window, &mut pid);
            if crate::recall::desktop::image_path(pid).as_deref() == Some(search.path) {
                search.window = window;
                return 0;
            }
        }
        1
    }
    let window = || {
        let mut search = Search {
            path,
            window: null_mut(),
        };
        unsafe {
            EnumWindows(Some(visit), &mut search as *mut _ as LPARAM);
        }
        search.window
    };
    let name = path.file_stem().unwrap_or_default().to_string_lossy();
    let mut child = std::process::Command::new(path)
        .current_dir(path.parent().ok_or("Dossier inaccessible.")?)
        .arg(argument)
        .spawn()
        .map_err(|e| format!("Ouverture de {name} impossible : {e}"))?;
    std::thread::spawn(move || {
        let _ = child.wait();
    });
    // Electron may hand off to an already-running instance. Follow its actual window.
    let deadline = Instant::now() + Duration::from_secs(18);
    let mut tv = window();
    while tv.is_null() && Instant::now() < deadline {
        std::thread::sleep(Duration::from_millis(200));
        tv = window();
    }
    if tv.is_null() {
        return Err(format!("La fenêtre de {name} ne s’est pas ouverte."));
    }
    crate::recall::desktop::activate(tv)?;
    if let Err(error) = ready() {
        if unsafe { GetForegroundWindow() } == tv
            && let Some(main) = app.get_webview_window("main")
            && let Ok(handle) = main.hwnd()
        {
            let _ = crate::recall::desktop::activate(handle.0);
        }
        return Err(error);
    }
    let mut last_active = unsafe { GetForegroundWindow() } == tv;
    loop {
        std::thread::sleep(Duration::from_millis(350));
        if unsafe { IsWindowVisible(tv) } == 0 {
            tv = window();
            if tv.is_null() {
                let foreground = unsafe { GetForegroundWindow() };
                if last_active
                    && (foreground.is_null()
                        || foreground == unsafe { GetShellWindow() }
                        || foreground == unsafe { GetDesktopWindow() })
                    && let Some(main) = app.get_webview_window("main")
                    && let Ok(handle) = main.hwnd()
                {
                    let _ = crate::recall::desktop::activate(handle.0);
                }
                break;
            }
        }
        last_active = unsafe { GetForegroundWindow() } == tv;
    }
    Ok(())
}
