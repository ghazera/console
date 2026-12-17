// Some stores relaunch the title through an unrelated, already-running client.
// Parent PIDs cannot identify that process. Restrict adoption to a new game
// window in this installation, and retain its process handle across Alt+Tab.
use std::path::{Path, PathBuf};

fn installation(exe: &Path) -> Option<PathBuf> {
    let dir = exe.parent().unwrap();
    // Common Unreal and publisher layouts where the bootstrapper is in bin/.
    for ancestor in dir.ancestors() {
        let Some(name) = ancestor.file_name() else {
            break;
        };
        if matches!(
            name.to_string_lossy().to_ascii_lowercase().as_str(),
            "ea games"
                | "origin games"
                | "ubisoft game launcher"
                | "games"
                | "common"
                | "epic games"
        ) {
            if let Some(game) = dir
                .strip_prefix(ancestor)
                .ok()
                .and_then(|p| p.iter().next())
            {
                return Some(ancestor.join(game));
            }
            return None;
        }
    }
    Some(dir.to_owned())
}

fn eligible(exe: &Path, candidate: &Path) -> bool {
    if candidate == exe {
        return true;
    }
    let Some(root) = installation(exe) else {
        return false;
    };
    let name = candidate
        .file_stem()
        .unwrap_or_default()
        .to_string_lossy()
        .to_ascii_lowercase();
    root.parent().is_some()
        && candidate.starts_with(&root)
        && ![
            "launcher",
            "crashpad",
            "crashreport",
            "anticheat",
            "updater",
            "unins",
            "overlay",
            "helper",
            "reporter",
            "setup",
            "ubisoftconnect",
            "eadesktop",
        ]
        .iter()
        .any(|token| name.contains(token))
}

// Use the session clock (no suspend time). While there is no process,
// keep the menu and virtual outputs reserved but pause playtime accounting.
#[derive(Default)]
struct Transition {
    visible: u32,
    adopted: bool,
    waiting: Option<u64>,
    paused: u64,
}

impl Transition {
    fn playing(&self, elapsed: u64) -> u64 {
        self.waiting.unwrap_or(elapsed).saturating_sub(self.paused)
    }

    fn adopt(&mut self, elapsed: u64) {
        if let Some(start) = self.waiting.take() {
            self.paused += elapsed.saturating_sub(start);
        }
        self.adopted = true;
        self.visible = 1;
    }

    fn finished(&mut self, elapsed: u64, success: bool) -> Option<bool> {
        let start = *self.waiting.get_or_insert(elapsed);
        let limit = if self.visible >= 5 || start >= 120 {
            0
        } else if self.adopted {
            8
        } else {
            90
        };
        (elapsed.saturating_sub(start) >= limit).then_some(self.adopted || success)
    }
}

#[cfg(windows)]
pub use desktop::Tracker;

#[cfg(windows)]
mod desktop {
    use super::*;
    use std::{
        ffi::OsString,
        os::windows::{
            ffi::OsStringExt,
            io::{AsRawHandle, FromRawHandle, OwnedHandle},
        },
    };
    use windows_sys::Win32::{
        Foundation::{FILETIME, HWND, LPARAM, RECT, WAIT_TIMEOUT},
        System::{SystemInformation::GetSystemTimeAsFileTime, Threading::*},
        UI::WindowsAndMessaging::*,
    };

    fn ticks(t: FILETIME) -> u64 {
        (u64::from(t.dwHighDateTime) << 32) | u64::from(t.dwLowDateTime)
    }

    unsafe extern "system" fn visit(hwnd: HWND, data: LPARAM) -> i32 {
        unsafe {
            let mut r = RECT::default();
            if IsWindowVisible(hwnd) != 0
                && GetWindowLongPtrW(hwnd, GWL_EXSTYLE) as u32 & WS_EX_TOOLWINDOW == 0
                && GetWindowRect(hwnd, &mut r) != 0
                && r.right - r.left >= 320
                && r.bottom - r.top >= 200
            {
                let mut pid = 0;
                GetWindowThreadProcessId(hwnd, &mut pid);
                let area = i64::from(r.right - r.left) * i64::from(r.bottom - r.top);
                (*(data as *mut Vec<(i64, u32)>)).push((area, pid));
            }
        }
        1
    }

    pub struct Tracker {
        exe: PathBuf,
        since: u64,
        replacement: Option<(u32, OwnedHandle)>,
        state: Transition,
    }

    impl Tracker {
        pub fn new(path: &str) -> Option<Self> {
            let mut now = FILETIME::default();
            unsafe { GetSystemTimeAsFileTime(&mut now) };
            Some(Self {
                exe: Path::new(path).canonicalize().ok()?,
                since: ticks(now),
                replacement: None,
                state: Transition::default(),
            })
        }

        fn candidate(&self, pid: u32) -> Option<OwnedHandle> {
            unsafe {
                let raw = OpenProcess(
                    PROCESS_QUERY_LIMITED_INFORMATION | PROCESS_SYNCHRONIZE,
                    0,
                    pid,
                );
                if raw.is_null() {
                    return None;
                }
                let handle = OwnedHandle::from_raw_handle(raw);
                let mut created = FILETIME::default();
                let mut scratch = [FILETIME::default(); 3];
                if GetProcessTimes(
                    raw,
                    &mut created,
                    &mut scratch[0],
                    &mut scratch[1],
                    &mut scratch[2],
                ) == 0
                    || ticks(created) < self.since
                {
                    return None;
                }
                let mut buf = vec![0u16; 32768];
                let mut len = buf.len() as u32;
                if QueryFullProcessImageNameW(raw, 0, buf.as_mut_ptr(), &mut len) == 0 {
                    return None;
                }
                let path = PathBuf::from(OsString::from_wide(&buf[..len as usize]))
                    .canonicalize()
                    .ok()?;
                eligible(&self.exe, &path).then_some(handle)
            }
        }

        pub fn playing(&self, elapsed: u64) -> u64 {
            self.state.playing(elapsed)
        }

        pub fn pid(&self, original: u32) -> Option<u32> {
            if self.state.waiting.is_some() {
                return None;
            }
            Some(self.replacement.as_ref().map_or(original, |p| p.0))
        }

        pub fn poll(&mut self, original: u32, exit: Option<bool>, elapsed: u64) -> Option<bool> {
            let running = self
                .replacement
                .as_ref()
                .map_or(exit.is_none(), |(_, handle)| unsafe {
                    WaitForSingleObject(handle.as_raw_handle(), 0) == WAIT_TIMEOUT
                });
            if running && self.state.visible >= 5 {
                return None;
            }
            let mut windows: Vec<(i64, u32)> = Vec::new();
            // EnumWindows calls visit synchronously on this thread.
            unsafe {
                EnumWindows(Some(visit), &mut windows as *mut _ as LPARAM);
            }
            if running {
                if windows.iter().any(|w| Some(w.1) == self.pid(original)) {
                    self.state.visible += 1;
                }
                return None;
            }
            self.replacement = None;
            windows.sort_unstable_by(|a, b| b.cmp(a));
            for (_, pid) in windows {
                if pid != original
                    && let Some(handle) = self.candidate(pid)
                {
                    self.replacement = Some((pid, handle));
                    self.state.adopt(elapsed);
                    return None;
                }
            }
            self.state.finished(elapsed, exit == Some(true))
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn publisher_can_change_pid_and_exe_but_not_title() {
        assert!(!eligible(
            Path::new("/Games/stub.exe"),
            Path::new("/Games/Other/game.exe")
        ));
        let exe = Path::new("/EA Games/FC/bin/start.exe");
        for path in ["/EA Games/FC/FC.exe", "/EA Games/FC/bin/start.exe"] {
            assert!(eligible(exe, Path::new(path)));
        }
        for path in [
            "/EA Games/FC2/game.exe",
            "/EA Games/FC/EAAntiCheat.exe",
            "/EA Games/FC/crashReporter.exe",
            "/EA Games/EADesktop.exe",
        ] {
            assert!(!eligible(exe, Path::new(path)));
        }
        assert!(eligible(
            Path::new("/Ubisoft Game Launcher/games/Siege/bin/start.exe"),
            Path::new("/Ubisoft Game Launcher/games/Siege/Siege.exe")
        ));
    }
    #[test]
    fn delayed_handoff_is_bounded_and_normal_quit_is_immediate() {
        let mut session = Transition::default();
        assert_eq!(session.finished(2, false), None);
        assert_eq!(session.finished(52, false), None);
        assert_eq!(session.playing(52), 2);
        session.adopt(56);
        assert_eq!(session.playing(66), 12);
        session.visible = 5;
        assert_eq!(session.finished(66, false), Some(true));

        let mut cancelled = Transition::default();
        assert_eq!(cancelled.finished(2, false), None);
        assert_eq!(cancelled.finished(92, false), Some(false));
        assert_eq!(cancelled.playing(92), 2);

        let mut normal = Transition {
            visible: 8,
            ..Default::default()
        };
        assert_eq!(normal.finished(10, true), Some(true));
    }
}
