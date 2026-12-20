// The session worker serializes requests from the global hotkey, gilrs and the WebView.
use tauri::{AppHandle, WebviewWindow};

pub fn show_console(window: &WebviewWindow) -> Result<(), String> {
    window
        .show()
        .and_then(|_| window.unminimize())
        .and_then(|_| window.set_fullscreen(true))
        .map_err(|e| e.to_string())?;
    #[cfg(windows)]
    {
        desktop::activate(window.hwnd().map_err(|e| e.to_string())?.0)?;
        // WebView2 owns keyboard navigation and document.hasFocus() inside the game menu.
        window.as_ref().set_focus().map_err(|e| e.to_string())
    }
    #[cfg(not(windows))]
    window.set_focus().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn session_home(window: WebviewWindow) -> Result<(), String> {
    show_console(&window)
}

#[cfg(windows)]
pub fn game_foreground(app: &AppHandle, id: &str) -> bool {
    use tauri::Manager;
    let launcher = app.state::<std::sync::Arc<crate::launcher::Launcher>>();
    desktop::foreground(&launcher, id)
}

pub fn start(app: AppHandle) {
    #[cfg(windows)]
    desktop::start(app);
    #[cfg(not(windows))]
    let _ = app;
}

#[tauri::command]
pub fn get_session_menu(
    launcher: tauri::State<std::sync::Arc<crate::launcher::Launcher>>,
) -> Result<Option<String>, String> {
    #[cfg(windows)]
    if desktop::menu_open() {
        return Ok(launcher.running()?.into_iter().next());
    }
    let _ = launcher;
    Ok(None)
}

#[tauri::command]
pub async fn resume_session(app: AppHandle, id: String) -> Result<(), String> {
    request(app, id, false).await
}
#[tauri::command]
pub async fn close_session_window(app: AppHandle, id: String) -> Result<(), String> {
    request(app, id, true).await
}
#[tauri::command]
pub async fn force_dolphin(
    launcher: tauri::State<'_, std::sync::Arc<crate::launcher::Launcher>>,
    id: String,
    pid: u32,
) -> Result<(), String> {
    #[cfg(windows)]
    {
        let launcher = launcher.inner().clone();
        return tauri::async_runtime::spawn_blocking(move || {
            desktop::finish_dolphin(&launcher, &id, pid)
        })
        .await
        .map_err(|e| e.to_string())?;
    }
    #[cfg(not(windows))]
    {
        let _ = (launcher, id, pid);
        Err("Cette commande nécessite Windows.".into())
    }
}
async fn request(app: AppHandle, id: String, close: bool) -> Result<(), String> {
    #[cfg(windows)]
    return tauri::async_runtime::spawn_blocking(move || desktop::request(&app, id, close))
        .await
        .map_err(|e| e.to_string())?;
    #[cfg(not(windows))]
    {
        let _ = (app, id, close);
        Err("Le rappel des fenêtres de jeu nécessite Windows.".into())
    }
}

#[cfg(windows)]
pub mod desktop {
    use super::*;
    use crate::launcher::Launcher;
    use std::{
        path::{Path, PathBuf},
        ptr::null_mut,
        sync::{Arc, mpsc},
        time::{Duration, Instant},
    };
    use tauri::{Emitter, Manager};
    use windows_sys::Win32::{
        Foundation::{CloseHandle, HWND, LPARAM, RECT},
        Graphics::Gdi::{
            GetMonitorInfoW, MONITOR_DEFAULTTONEAREST, MONITORINFO, MonitorFromWindow,
        },
        System::Threading::{
            AttachThreadInput, GetCurrentThreadId, OpenProcess, PROCESS_QUERY_LIMITED_INFORMATION,
            QueryFullProcessImageNameW,
        },
        UI::{Input::KeyboardAndMouse::*, WindowsAndMessaging::*},
    };

    use std::sync::atomic::{AtomicBool, Ordering};
    static MENU_OPEN: AtomicBool = AtomicBool::new(false);
    pub fn menu_open() -> bool {
        MENU_OPEN.load(Ordering::Relaxed)
    }

    enum Action {
        Toggle,
        Recover(String),
        Resume(String),
        Close(String),
    }
    struct Request(Action, Option<mpsc::Sender<Result<(), String>>>);
    struct Bus(mpsc::Sender<Request>);

    static PAD_HELD: AtomicBool = AtomicBool::new(false);
    static GUIDE_PRESSED: AtomicBool = AtomicBool::new(false);
    pub fn guide_pressed() {
        GUIDE_PRESSED.store(true, Ordering::Release);
    }
    pub fn set_pad_chord(held: bool) {
        PAD_HELD.store(held, Ordering::Relaxed);
    }
    pub fn lost_controllers(app: &AppHandle, game: String) {
        let _ = app
            .state::<Bus>()
            .0
            .send(Request(Action::Recover(game), None));
    }
    pub fn request(app: &AppHandle, id: String, close: bool) -> Result<(), String> {
        let (tx, rx) = mpsc::channel();
        let action = if close {
            Action::Close(id)
        } else {
            Action::Resume(id)
        };
        app.state::<Bus>()
            .0
            .send(Request(action, Some(tx)))
            .map_err(|_| "Rappel indisponible.")?;
        rx.recv_timeout(Duration::from_secs(5))
            .map_err(|_| "La fenêtre du jeu ne répond pas.")?
    }

    pub(crate) fn activate(window: HWND) -> Result<(), String> {
        unsafe {
            if IsIconic(window) != 0 {
                ShowWindowAsync(window, SW_RESTORE);
            }
            let foreground = GetForegroundWindow();
            if foreground == window || SetForegroundWindow(window) != 0 {
                return Ok(());
            }
            let active_thread = GetWindowThreadProcessId(foreground, null_mut());
            let current = GetCurrentThreadId();
            let attached = active_thread != 0
                && current != active_thread
                && AttachThreadInput(current, active_thread, 1) != 0;
            let success = SetForegroundWindow(window) != 0;
            if attached {
                AttachThreadInput(current, active_thread, 0);
            }
            if success {
                Ok(())
            } else {
                Err("Windows a refusé le premier plan. Utilisez Alt + Tab.".into())
            }
        }
    }

    pub(crate) fn image_path(pid: u32) -> Option<PathBuf> {
        use std::{ffi::OsString, os::windows::ffi::OsStringExt};
        unsafe {
            let handle = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid);
            if handle.is_null() {
                return None;
            }
            let mut buf = vec![0; 32768];
            let mut size = buf.len() as u32;
            let ok = QueryFullProcessImageNameW(handle, 0, buf.as_mut_ptr(), &mut size);
            CloseHandle(handle);
            if ok == 0 {
                return None;
            }
            PathBuf::from(OsString::from_wide(&buf[..size as usize]))
                .canonicalize()
                .ok()
        }
    }
    struct Search<'a> {
        pid: Option<u32>,
        root: Option<&'a Path>,
        found: HWND,
        area: i64,
    }
    unsafe extern "system" fn visit(window: HWND, data: LPARAM) -> i32 {
        unsafe {
            let search = &mut *(data as *mut Search);
            if IsWindowVisible(window) == 0
                || IsWindowEnabled(window) == 0
                || GetWindowLongPtrW(window, GWL_EXSTYLE) as u32 & WS_EX_TOOLWINDOW != 0
            {
                return 1;
            }
            let mut pid = 0;
            GetWindowThreadProcessId(window, &mut pid);
            if Some(pid) == search.pid
                || search
                    .root
                    .is_some_and(|root| image_path(pid).is_some_and(|path| path.starts_with(root)))
            {
                // Let a game confirmation dialog receive input when resuming.
                if window == GetForegroundWindow() {
                    search.found = window;
                    return 0;
                }
                let mut rect = RECT::default();
                if GetWindowRect(window, &mut rect) != 0 {
                    let area =
                        i64::from(rect.right - rect.left) * i64::from(rect.bottom - rect.top);
                    if search.found.is_null() || area > search.area {
                        search.found = window;
                        search.area = area;
                    }
                }
            }
        }
        1
    }
    fn target(launcher: &Launcher, id: &str) -> Result<HWND, String> {
        let (pid, root) = launcher.window_target(id)?;
        let mut search = Search {
            pid,
            root: root.as_deref(),
            found: null_mut(),
            area: 0,
        };
        unsafe {
            EnumWindows(Some(visit), &mut search as *mut _ as LPARAM);
        }
        if search.found.is_null() {
            Err("Fenêtre de jeu introuvable. Vérifiez si le jeu attend son lanceur.".into())
        } else {
            Ok(search.found)
        }
    }
    pub(super) fn finish_dolphin(launcher: &Launcher, id: &str, pid: u32) -> Result<(), String> {
        if !launcher.force_dolphin(id, pid, false)? {
            return Ok(());
        }
        // Dolphin handles a second close after a pending Wii power event internally.
        if let Ok(window) = target(launcher, id)
            && unsafe { PostMessageW(window, WM_CLOSE, 0, 0) } != 0
        {
            for _ in 0..15 {
                std::thread::sleep(Duration::from_millis(200));
                if !launcher.force_dolphin(id, pid, false)? {
                    return Ok(());
                }
            }
        }
        launcher.force_dolphin(id, pid, true).map(|_| ())
    }
    // Keep exclusive/full-monitor modes intact. Fit ordinary resizable game windows
    // on their own monitor, leaving launch dialogs and fixed-size tools alone.
    fn fit(window: HWND) -> bool {
        unsafe {
            if IsHungAppWindow(window) != 0
                || IsIconic(window) != 0
                || !GetWindow(window, GW_OWNER).is_null()
            {
                return false;
            }
            let monitor = MonitorFromWindow(window, MONITOR_DEFAULTTONEAREST);
            let mut info = MONITORINFO {
                cbSize: std::mem::size_of::<MONITORINFO>() as u32,
                ..Default::default()
            };
            let mut rect = RECT::default();
            if GetMonitorInfoW(monitor, &mut info) == 0 || GetWindowRect(window, &mut rect) == 0 {
                return false;
            }
            let bounds = info.rcMonitor;
            if rect.left <= bounds.left
                && rect.right >= bounds.right
                && rect.top <= bounds.top
                && rect.bottom >= bounds.bottom
            {
                return true;
            }
            let style = GetWindowLongPtrW(window, GWL_STYLE);
            if style as u32 & WS_THICKFRAME == 0 {
                return false;
            }
            let frame = (WS_CAPTION | WS_THICKFRAME) as isize;
            if SetWindowLongPtrW(window, GWL_STYLE, style & !frame) == 0 {
                return false;
            }
            if SetWindowPos(
                window,
                null_mut(),
                bounds.left,
                bounds.top,
                bounds.right - bounds.left,
                bounds.bottom - bounds.top,
                SWP_ASYNCWINDOWPOS | SWP_NOACTIVATE | SWP_NOZORDER | SWP_FRAMECHANGED,
            ) == 0
            {
                SetWindowLongPtrW(window, GWL_STYLE, style);
                return false;
            }
        }
        true
    }

    pub(super) fn foreground(launcher: &Launcher, id: &str) -> bool {
        target(launcher, id).is_ok_and(|w| w == unsafe { GetForegroundWindow() })
    }

    fn apply(
        app: &AppHandle,
        launcher: &Launcher,
        active: &str,
        menu: &mut Option<String>,
        action: Action,
    ) -> Result<(), String> {
        let console = app
            .get_webview_window("main")
            .ok_or("Fenêtre Xeeron indisponible.")?;
        let resume = match action {
            Action::Resume(id) | Action::Close(id) if id != active => {
                return Err("La session a changé.".into());
            }
            Action::Recover(ref id) => {
                if id != active || menu.is_some() {
                    return Ok(());
                }
                let foreground = unsafe { GetForegroundWindow() };
                if !target(launcher, active).is_ok_and(|w| w == foreground) {
                    return Ok(());
                }
                false
            }
            Action::Toggle => {
                menu.as_deref() == Some(active)
                    && console
                        .hwnd()
                        .is_ok_and(|w| w.0 == unsafe { GetForegroundWindow() })
            }
            Action::Resume(_) | Action::Close(_) => true,
        };
        if matches!(action, Action::Close(_))
            && let Some((pid, first)) = launcher.begin_dolphin_close(active)?
        {
            *menu = Some(active.into());
            MENU_OPEN.store(true, Ordering::Relaxed);
            app.emit("session-menu", menu.clone())
                .map_err(|e| e.to_string())?;
            app.emit(
                "dolphin-closing",
                serde_json::json!({"id":active,"pid":pid}),
            )
            .map_err(|e| e.to_string())?;
            if first {
                let window = target(launcher, active)?;
                if unsafe { PostMessageW(window, WM_CLOSE, 0, 0) } == 0 {
                    return Err("La fenêtre Dolphin ne répond pas.".into());
                }
            }
            return Ok(());
        }
        if resume {
            let window = target(launcher, active)?;
            activate(window)?;
            if !matches!(action, Action::Close(_)) && launcher.wants_fullscreen(active) {
                fit(window);
            }
            if matches!(action, Action::Close(_))
                && unsafe { PostMessageW(window, WM_CLOSE, 0, 0) } == 0
            {
                return Err("Le jeu a refusé la demande de fermeture.".into());
            }
            *menu = None;
        } else {
            console
                .show()
                .and_then(|_| console.unminimize())
                .and_then(|_| console.set_fullscreen(false))
                .and_then(|_| console.unmaximize())
                .and_then(|_| console.set_size(tauri::LogicalSize::new(740., 580.)))
                .and_then(|_| console.center())
                .map_err(|e| e.to_string())?;
            activate(console.hwnd().map_err(|e| e.to_string())?.0)?;
            console.as_ref().set_focus().map_err(|e| e.to_string())?;
            *menu = Some(active.into());
        }
        MENU_OPEN.store(menu.is_some(), Ordering::Relaxed);
        app.emit("session-menu", menu.clone())
            .map_err(|e| e.to_string())
    }

    // The power callback never touches Tauri or HWNDs on the OS notification thread.
    static RESUMED: AtomicBool = AtomicBool::new(false);
    unsafe extern "system" fn power_event(
        _: *const std::ffi::c_void,
        event: u32,
        _: *const std::ffi::c_void,
    ) -> u32 {
        if event == PBT_APMRESUMEAUTOMATIC {
            RESUMED.store(true, Ordering::Release);
        }
        0
    }
    pub fn start(app: AppHandle) {
        let (tx, rx) = mpsc::channel();
        app.manage(Bus(tx));
        std::thread::spawn(move || {
            use windows_sys::Win32::System::Power::{
                DEVICE_NOTIFY_SUBSCRIBE_PARAMETERS, PowerRegisterSuspendResumeNotification,
            };
            let parameters = DEVICE_NOTIFY_SUBSCRIBE_PARAMETERS {
                Callback: Some(power_event),
                Context: null_mut(),
            };
            let mut registration = null_mut();
            let power_error = unsafe {
                PowerRegisterSuspendResumeNotification(
                    DEVICE_NOTIFY_CALLBACK,
                    (&raw const parameters).cast_mut().cast(),
                    &mut registration,
                )
            };
            if power_error != 0 {
                log::warn!("Notifications de reprise Windows indisponibles ({power_error})");
            }
            let launcher = app.state::<Arc<Launcher>>();
            let mut menu = None;
            let mut tracked = None;
            let mut chord = crate::game_output::RecallChord::default();
            let mut xbox_slots = Vec::new();
            let mut rescan = Instant::now();
            let mut registered = false;
            let mut tracked_media = 0;
            let mut sony = None;
            let mut guide_edge = crate::guide::ButtonEdge::default();
            let mut key_edge = crate::guide::ButtonEdge::default();
            let mut gate = crate::guide::ShortcutGate::default();
            let mut prepare = None;
            let mut release_after_wake = false;
            loop {
                let request =
                    rx.recv_timeout(Duration::from_millis(if sony.is_some() { 24 } else { 80 }));
                let active = launcher
                    .running()
                    .ok()
                    .and_then(|ids| ids.into_iter().next());
                let media = crate::streaming::active_session();
                let listening = active.is_some() || media != 0;
                let woke = RESUMED.swap(false, Ordering::AcqRel);
                if woke {
                    let _ = app.emit("system-resumed", ());
                }
                if active != tracked || media != tracked_media || woke {
                    tracked_media = media;
                    if registered {
                        unsafe {
                            UnregisterHotKey(null_mut(), 1);
                        }
                    }
                    // Discard notifications from the previous registration before rearming.
                    unsafe {
                        let mut old = MSG::default();
                        while PeekMessageW(&mut old, null_mut(), WM_HOTKEY, WM_HOTKEY, PM_REMOVE)
                            != 0
                        {}
                    }
                    registered = listening
                        && unsafe {
                            RegisterHotKey(
                                null_mut(),
                                1,
                                MOD_CONTROL | MOD_ALT | MOD_NOREPEAT,
                                u32::from(VK_HOME),
                            ) != 0
                        };
                    sony = listening.then(crate::sony_guide::listen);
                    guide_edge = Default::default();
                    key_edge = Default::default();
                    gate = Default::default();
                    GUIDE_PRESSED.store(false, Ordering::Release);
                    chord = Default::default();
                    release_after_wake = true;
                    rescan = Instant::now();
                }
                if active != tracked {
                    prepare = active
                        .as_ref()
                        .filter(|id| launcher.wants_fullscreen(id))
                        .map(|_| (Instant::now() + Duration::from_secs(2), 12));
                    MENU_OPEN.store(false, Ordering::Relaxed);
                    if menu.take().is_some() {
                        if let Some(window) = app.get_webview_window("main") {
                            let _ = window.set_fullscreen(true);
                        }
                        let _ = app.emit("session-menu", Option::<String>::None);
                    }
                    tracked = active.clone();
                }
                if let (Some(id), Some((at, attempts))) = (&active, prepare)
                    && Instant::now() >= at
                {
                    let fitted = menu.is_none() && target(&launcher, id).is_ok_and(fit);
                    prepare = if attempts > 1 && !fitted {
                        Some((Instant::now() + Duration::from_secs(1), attempts - 1))
                    } else {
                        None
                    };
                }
                let now = Instant::now();
                if listening && now >= rescan {
                    xbox_slots = crate::xinput::slots();
                    rescan = now + Duration::from_secs(2);
                }
                let (shoulders, guide) = if listening {
                    crate::xinput::recall_buttons(&xbox_slots)
                } else {
                    (false, false)
                };
                let held = listening && (PAD_HELD.load(Ordering::Relaxed) || shoulders);
                release_after_wake &= held;
                let chord_pressed = chord.update(held && !release_after_wake, now);
                let mut msg = MSG::default();
                let hotkey = unsafe {
                    PeekMessageW(&mut msg, null_mut(), WM_HOTKEY, WM_HOTKEY, PM_REMOVE) != 0
                        && msg.wParam == 1
                };
                // Sample only the shortcut keys. This also covers a refused hotkey registration.
                let keyboard = listening
                    && [VK_CONTROL, VK_MENU, VK_HOME]
                        .iter()
                        .all(|key| unsafe { GetAsyncKeyState(i32::from(*key)) < 0 });
                let key_pressed = key_edge.pressed(keyboard);
                let xinput_pressed = guide_edge.pressed(guide);
                let gilrs_pressed = GUIDE_PRESSED.swap(false, Ordering::AcqRel);
                let sony_pressed = sony
                    .as_ref()
                    .is_some_and(|s| s.swap(false, Ordering::AcqRel));
                let toggle = listening
                    && gate.accept(
                        key_pressed
                            || (registered && hotkey)
                            || xinput_pressed
                            || gilrs_pressed
                            || sony_pressed
                            || chord_pressed,
                        now,
                    );
                let mut dispatch = |Request(action, reply): Request| {
                    let result = active
                        .as_deref()
                        .ok_or_else(|| "Aucun jeu en cours.".to_owned())
                        .and_then(|id| apply(&app, &launcher, id, &mut menu, action));
                    if let Some(reply) = reply {
                        let _ = reply.send(result);
                    } else if active.is_some()
                        && let Err(err) = result
                    {
                        let _ = app.emit("controller-output-error", err);
                    }
                };
                if let Ok(request) = request {
                    dispatch(request);
                }
                if toggle {
                    if media != 0 {
                        crate::streaming::request_return(media);
                    } else {
                        dispatch(Request(Action::Toggle, None));
                    }
                }
            }
        });
    }
}
