use super::{Outcome, Service};
use std::sync::atomic::{AtomicBool, AtomicIsize, Ordering};
use std::time::{Duration, Instant};
use tauri::Manager;
use windows::{
    Management::Deployment::PackageManager,
    Win32::{
        Storage::EnhancedStorage::PKEY_AppUserModel_ID,
        System::{
            Com::StructuredStorage::{PropVariantClear, PropVariantToString},
            WinRT::{RO_INIT_MULTITHREADED, RoInitialize, RoUninitialize},
        },
        UI::Shell::PropertiesSystem::{IPropertyStore, SHGetPropertyStoreForWindow},
    },
    core::HSTRING,
};
use windows_sys::Win32::{
    Foundation::{CloseHandle, HWND, POINT, RECT},
    Storage::Packaging::Appx::GetApplicationUserModelId,
    System::Threading::{OpenProcess, PROCESS_QUERY_LIMITED_INFORMATION},
    UI::{Input::KeyboardAndMouse::*, WindowsAndMessaging::*},
};

static TARGET: AtomicIsize = AtomicIsize::new(0);
static RETURN: AtomicBool = AtomicBool::new(false);
pub fn release_pointer() {
    TARGET.store(0, Ordering::Release);
    RETURN.store(false, Ordering::Release);
}

struct Apartment;
impl Drop for Apartment {
    fn drop(&mut self) {
        unsafe { RoUninitialize() }
    }
}

fn matches_window(hwnd: HWND, id: &str) -> bool {
    unsafe {
        // A PWA or ApplicationFrameHost may share a process with other applications.
        if let Ok(store) =
            SHGetPropertyStoreForWindow::<IPropertyStore>(windows::Win32::Foundation::HWND(hwnd))
            && let Ok(mut value) = store.GetValue(&PKEY_AppUserModel_ID)
        {
            let mut s = [0u16; 512];
            let converted = PropVariantToString(&value, &mut s).is_ok();
            let _ = PropVariantClear(&mut value);
            if converted && s[0] != 0 {
                return String::from_utf16_lossy(
                    &s[..s.iter().position(|v| *v == 0).unwrap_or(s.len())],
                )
                .eq_ignore_ascii_case(id);
            }
        }
        let mut pid = 0;
        GetWindowThreadProcessId(hwnd, &mut pid);
        let process = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid);
        if process.is_null() {
            return false;
        }
        let mut s = [0u16; 512];
        let mut len = s.len() as u32;
        let ok = GetApplicationUserModelId(process, &mut len, s.as_mut_ptr()) == 0;
        CloseHandle(process);
        ok && String::from_utf16_lossy(&s[..len.saturating_sub(1) as usize])
            .eq_ignore_ascii_case(id)
    }
}

pub(super) fn launch(app: &tauri::AppHandle, service: Service) -> Result<Outcome, String> {
    let family = match service {
        Service::Netflix => "4DF9E0F8.Netflix_mcm4njqhnhss8",
        Service::Disney => "Disney.37853FC22B2CE_6rarf9sa4v8jt",
        Service::Prime => "AmazonVideo.PrimeVideo_pwbj9vvecjh7j",
        Service::Twitch => return Err("Twitch nécessite Kodi.".into()),
    };
    unsafe { RoInitialize(RO_INIT_MULTITHREADED) }.map_err(|e| e.to_string())?;
    let _apartment = Apartment;
    let packages = PackageManager::new()
        .and_then(|pm| {
            pm.FindPackagesByUserSecurityIdPackageFamilyName(
                &HSTRING::new(),
                &HSTRING::from(family),
            )
        })
        .map_err(|e| e.to_string())?;
    let main = app
        .get_webview_window("main")
        .ok_or("Console introuvable.")?;
    let home = main.hwnd().map_err(|e| e.to_string())?.0;
    for package in packages {
        let entries = package
            .GetAppListEntriesAsync()
            .and_then(|op| op.join())
            .map_err(|e| e.to_string())?;
        for entry in entries {
            let id = entry
                .AppUserModelId()
                .map_err(|e| e.to_string())?
                .to_string();
            if !entry
                .LaunchAsync()
                .and_then(|op| op.join())
                .map_err(|e| e.to_string())?
            {
                return Err("Windows a refusé le lancement de cette application.".into());
            }
            let start = Instant::now();
            let mut away = false;
            let mut inspected = std::ptr::null_mut();
            let mut checked_at: Option<Instant> = None;
            let mut target = std::ptr::null_mut();
            loop {
                let front = unsafe { GetForegroundWindow() };
                if RETURN.swap(false, Ordering::AcqRel) && front == target && !target.is_null() {
                    crate::recall::desktop::activate(home)?;
                    break;
                }
                if away && front == home {
                    break;
                }
                let check = front != inspected
                    || checked_at.is_none_or(|t| t.elapsed() >= Duration::from_secs(1));
                if !front.is_null() && front != home {
                    away = true;
                    if check && matches_window(front, &id) {
                        if front != target
                            && unsafe {
                                GetWindow(front, GW_OWNER).is_null()
                                    && GetWindowLongPtrW(front, GWL_STYLE) as u32 & WS_MAXIMIZEBOX
                                        != 0
                                    && IsZoomed(front) == 0
                            }
                        {
                            unsafe {
                                ShowWindowAsync(front, SW_MAXIMIZE);
                            }
                        }
                        target = front;
                    } else if check && front == target {
                        target = std::ptr::null_mut();
                    }
                }
                if check {
                    inspected = front;
                    checked_at = Some(Instant::now());
                }
                if !target.is_null() && unsafe { IsWindowVisible(target) } == 0 {
                    release_pointer();
                    if front.is_null()
                        || front == unsafe { GetShellWindow() }
                        || front == unsafe { GetDesktopWindow() }
                    {
                        let _ = crate::recall::desktop::activate(home);
                    }
                    break;
                }
                TARGET.store(
                    if front == target { target as isize } else { 0 },
                    Ordering::Release,
                );
                if !away && start.elapsed() > Duration::from_secs(20) {
                    return Err(
                        "Windows a accepté le lancement, mais la fenêtre ne s’est pas affichée."
                            .into(),
                    );
                }
                std::thread::sleep(Duration::from_millis(160));
            }
            return Ok(Outcome::Returned);
        }
    }
    Ok(Outcome::Missing)
}

#[derive(Default)]
pub struct Pointer {
    target: isize,
    sample: Option<Instant>,
    armed: bool,
    previous: [bool; 2],
    scroll: Option<Instant>,
    chord: Option<Instant>,
}
impl Pointer {
    pub fn tick(&mut self, input: &gilrs::Gilrs) {
        use gilrs::{Axis, Button};
        let hwnd = TARGET.load(Ordering::Acquire);
        if hwnd != self.target {
            *self = Self {
                target: hwnd,
                ..Default::default()
            };
        }
        if hwnd == 0
            || self
                .sample
                .is_some_and(|t| t.elapsed() < Duration::from_millis(16))
        {
            return;
        }
        self.sample = Some(Instant::now());
        let hwnd = hwnd as HWND;
        if unsafe { GetForegroundWindow() } != hwnd {
            self.armed = false;
            return;
        }
        let mut stick = (0f32, 0f32);
        let mut scroll = 0f32;
        let mut buttons = [false; 2];
        let mut chord = false;
        for (_, pad) in input.gamepads() {
            let axis = (pad.value(Axis::LeftStickX), pad.value(Axis::LeftStickY));
            if axis.0.abs() + axis.1.abs() > stick.0.abs() + stick.1.abs() {
                stick = axis;
            }
            let y = pad.value(Axis::RightStickY);
            if y.abs() > scroll.abs() {
                scroll = y;
            }
            buttons[0] |= pad.is_pressed(Button::South);
            buttons[1] |= pad.is_pressed(Button::East);
            chord |= pad.is_pressed(Button::Select) && pad.is_pressed(Button::Start);
        }
        if !self.armed {
            self.armed = !buttons.contains(&true)
                && !chord
                && scroll.abs() < 0.3
                && stick.0.abs().max(stick.1.abs()) < 0.24;
            return;
        }
        if chord {
            if self.chord.get_or_insert_with(Instant::now).elapsed() >= Duration::from_secs(1) {
                RETURN.store(true, Ordering::Release);
            }
        } else {
            self.chord = None;
        }
        let delta = |v: f32| ((v.abs() - 0.22).max(0.).powf(1.6) * 26. * v.signum()).round() as i32;
        unsafe {
            let mut pos = POINT::default();
            let mut rect = RECT::default();
            if GetCursorPos(&mut pos) == 0
                || GetWindowRect(hwnd, &mut rect) == 0
                || rect.right <= rect.left
                || rect.bottom <= rect.top
            {
                return;
            }
            let (dx, dy) = (delta(stick.0), -delta(stick.1));
            if dx != 0 || dy != 0 {
                pos.x = (pos.x + dx).clamp(rect.left, rect.right - 1);
                pos.y = (pos.y + dy).clamp(rect.top, rect.bottom - 1);
                SetCursorPos(pos.x, pos.y);
            }
            if buttons[0]
                && !self.previous[0]
                && GetAncestor(WindowFromPoint(pos), GA_ROOT) == hwnd
                && GetForegroundWindow() == hwnd
            {
                let events = [MOUSEEVENTF_LEFTDOWN, MOUSEEVENTF_LEFTUP].map(|flags| INPUT {
                    r#type: INPUT_MOUSE,
                    Anonymous: INPUT_0 {
                        mi: MOUSEINPUT {
                            dwFlags: flags,
                            ..Default::default()
                        },
                    },
                });
                SendInput(2, events.as_ptr(), std::mem::size_of::<INPUT>() as i32);
            }
            if scroll.abs() > 0.45
                && self
                    .scroll
                    .is_none_or(|t| t.elapsed() >= Duration::from_millis(150))
                && GetAncestor(WindowFromPoint(pos), GA_ROOT) == hwnd
                && GetForegroundWindow() == hwnd
            {
                let event = INPUT {
                    r#type: INPUT_MOUSE,
                    Anonymous: INPUT_0 {
                        mi: MOUSEINPUT {
                            dwFlags: MOUSEEVENTF_WHEEL,
                            mouseData: (120 * scroll.signum() as i32) as u32,
                            ..Default::default()
                        },
                    },
                };
                SendInput(1, &event, std::mem::size_of::<INPUT>() as i32);
                self.scroll = Some(Instant::now());
            }
            if buttons[1] && !self.previous[1] && GetForegroundWindow() == hwnd {
                let events = [0, KEYEVENTF_KEYUP].map(|flags| INPUT {
                    r#type: INPUT_KEYBOARD,
                    Anonymous: INPUT_0 {
                        ki: KEYBDINPUT {
                            wVk: VK_ESCAPE,
                            dwFlags: flags,
                            ..Default::default()
                        },
                    },
                });
                SendInput(2, events.as_ptr(), std::mem::size_of::<INPUT>() as i32);
            }
        }
        self.previous = buttons;
    }
}
