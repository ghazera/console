// Alternate player for a Store installation which redirects into a shared browser.
use super::{Outcome, desktop::watch, fullscreen::class};
use std::{
    path::PathBuf,
    process::{Child, Command},
    sync::Mutex,
};
use tauri::Manager;
use windows_sys::Win32::{Foundation::HWND, UI::WindowsAndMessaging::*};

struct Player {
    processes: Vec<Child>,
    window: isize,
}
static PLAYER: Mutex<Player> = Mutex::new(Player {
    processes: Vec::new(),
    window: 0,
});

impl Player {
    fn owns(&mut self, window: HWND) -> bool {
        let mut pid = 0;
        unsafe {
            GetWindowThreadProcessId(window, &mut pid);
        }
        self.processes
            .retain_mut(|p| p.try_wait().is_ok_and(|status| status.is_none()));
        self.processes.iter().any(|p| p.id() == pid)
            && class(window).starts_with("Chrome_WidgetWin")
            && unsafe { GetWindow(window, GW_OWNER).is_null() }
    }
}
pub fn launch(app: &tauri::AppHandle) -> Result<Outcome, String> {
    let home = app
        .get_webview_window("main")
        .ok_or("Console introuvable.")?
        .hwnd()
        .map_err(|e| e.to_string())?
        .0;
    let mut player = PLAYER.lock().map_err(|e| e.to_string())?;
    let previous = player.window as HWND;
    if unsafe { IsWindowVisible(previous) != 0 } && player.owns(previous) {
        crate::recall::desktop::activate(previous)?;
    } else {
        let edge = ["ProgramFiles(x86)", "ProgramFiles", "LOCALAPPDATA"]
            .into_iter()
            .filter_map(std::env::var_os)
            .map(|dir| PathBuf::from(dir).join("Microsoft/Edge/Application/msedge.exe"))
            .find(|p| p.is_file())
            .ok_or("Microsoft Edge est nécessaire pour la fenêtre Netflix dédiée.")?;
        let profile = app
            .path()
            .app_local_data_dir()
            .map_err(|e| e.to_string())?
            .join("Netflix");
        let mut profile_arg = std::ffi::OsString::from("--user-data-dir=");
        profile_arg.push(profile);
        let child = Command::new(edge)
            .arg(profile_arg)
            .args([
                "--no-first-run",
                "--no-default-browser-check",
                "--disable-background-mode",
                "--start-fullscreen",
                "--app=https://www.netflix.com/browse",
            ])
            .spawn()
            .map_err(|e| e.to_string())?;
        player.window = 0;
        player.processes.push(child);
    }
    watch(app, home, |hwnd| {
        if player.window != 0
            && hwnd != player.window as HWND
            && unsafe { IsWindowVisible(player.window as HWND) != 0 }
        {
            return false;
        }
        let ok = player.owns(hwnd);
        if ok {
            player.window = hwnd as isize;
        }
        ok
    })
}
