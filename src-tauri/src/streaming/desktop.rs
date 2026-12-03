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
    Storage::Packaging::Appx::GetPackageFamilyName,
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

fn package_matches(window: HWND, family: &str) -> bool {
    unsafe {
        let mut pid = 0;
        GetWindowThreadProcessId(window, &mut pid);
        let process = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid);
        if process.is_null() {
            return false;
        }
        let mut value = [0u16; 256];
        let mut len = value.len() as u32;
        let ok = GetPackageFamilyName(process, &mut len, value.as_mut_ptr()) == 0;
        CloseHandle(process);
        ok && String::from_utf16_lossy(&value[..len.saturating_sub(1) as usize])
            .eq_ignore_ascii_case(family)
    }
}
fn matches_window(hwnd: HWND, id: &str, family: &str) -> bool {
    unsafe {
        if let Ok(store) =
            SHGetPropertyStoreForWindow::<IPropertyStore>(windows::Win32::Foundation::HWND(hwnd))
            && let Ok(mut value) = store.GetValue(&PKEY_AppUserModel_ID)
        {
            let mut s = [0u16; 512];
            let converted = PropVariantToString(&value, &mut s).is_ok();
            let _ = PropVariantClear(&mut value);
            if converted
                && String::from_utf16_lossy(&s[..s.iter().position(|v| *v == 0).unwrap_or(s.len())])
                    .eq_ignore_ascii_case(id)
            {
                return true;
            }
        }
        if package_matches(hwnd, family) {
            return true;
        }
        // UWP can render inside a shared ApplicationFrameHost. Only accept its packaged child.
        if super::fullscreen::class(hwnd) != "ApplicationFrameWindow" {
            return false;
        }
        unsafe extern "system" fn visit(child: HWND, data: isize) -> i32 {
            let state = unsafe { &mut *(data as *mut (&str, bool)) };
            if package_matches(child, state.0) {
                state.1 = true;
                return 0;
            }
            1
        }
        let mut state = (family, false);
        EnumChildWindows(hwnd, Some(visit), &mut state as *mut _ as isize);
        state.1
    }
}
pub(super) fn press(hwnd: HWND, key: u16, shift: bool) {
    if unsafe { GetForegroundWindow() } != hwnd {
        return;
    }
    let event = |key, up| INPUT {
        r#type: INPUT_KEYBOARD,
        Anonymous: INPUT_0 {
            ki: KEYBDINPUT {
                wVk: key,
                dwFlags: if up { KEYEVENTF_KEYUP } else { 0 },
                ..Default::default()
            },
        },
    };
    let keys = [
        event(VK_SHIFT, false),
        event(key, false),
        event(key, true),
        event(VK_SHIFT, true),
    ];
    let batch = if shift { &keys[..] } else { &keys[1..3] };
    unsafe {
        SendInput(
            batch.len() as u32,
            batch.as_ptr(),
            std::mem::size_of::<INPUT>() as i32,
        );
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
            return watch(app, home, |hwnd| matches_window(hwnd, &id, family));
        }
    }
    Ok(Outcome::Missing)
}

pub(super) fn watch(
    app: &tauri::AppHandle,
    home: HWND,
    mut matches: impl FnMut(HWND) -> bool,
) -> Result<Outcome, String> {
    let start = Instant::now();
    let mut away = false;
    let mut identified = false;
    let mut fullscreen = super::fullscreen::Fullscreen::default();
    let mut inspected = std::ptr::null_mut();
    let mut checked_at: Option<Instant> = None;
    let mut target = std::ptr::null_mut();
    loop {
        let front = unsafe { GetForegroundWindow() };
        if RETURN.swap(false, Ordering::AcqRel) && front == target && !target.is_null() {
            super::request_return(super::active_session());
        }
        if super::recall_if_requested(app)? {
            break;
        }
        if away && front == home {
            if !identified {
                return Err("La fenêtre de streaming n’a pas été reconnue par Windows.".into());
            }
            break;
        }
        let check =
            front != inspected || checked_at.is_none_or(|t| t.elapsed() >= Duration::from_secs(1));
        if !front.is_null() && front != home {
            away = true;
            if check && matches(front) {
                identified = true;
                target = front;
            } else if check && front == target {
                target = std::ptr::null_mut();
            }
        }
        if front == target && !target.is_null() {
            fullscreen.apply(target);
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
        if !identified && start.elapsed() > Duration::from_secs(20) {
            return Err(
                        "Windows n’a pas identifié la fenêtre de streaming. Revenez dans HomeConsole avec Alt + Tab."
                            .into(),
                    );
        }
        std::thread::sleep(Duration::from_millis(160));
    }
    Ok(Outcome::Returned)
}

#[derive(Default)]
pub struct Pointer {
    target: isize,
    sample: Option<Instant>,
    armed: bool,
    previous: [bool; 2],
    navigation: crate::media_navigation::Navigation,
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
        use crate::media_navigation::Direction::*;
        let mut direction = None;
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
            direction = direction.or_else(|| {
                [
                    (Button::DPadUp, Up),
                    (Button::DPadDown, Down),
                    (Button::DPadLeft, Left),
                    (Button::DPadRight, Right),
                    (Button::LeftTrigger, Previous),
                    (Button::RightTrigger, Next),
                ]
                .into_iter()
                .find(|(b, _)| pad.is_pressed(*b))
                .map(|(_, d)| d)
            });
            chord |= pad.is_pressed(Button::Select) && pad.is_pressed(Button::Start);
        }
        if !self.armed {
            self.armed = !buttons.contains(&true)
                && direction.is_none()
                && !chord
                && scroll.abs() < 0.3
                && stick.0.abs().max(stick.1.abs()) < 0.24;
            if self.armed {
                self.previous = buttons;
                self.navigation = Default::default();
                self.chord = None;
            }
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
            if let Some(d) = self.navigation.step(
                Instant::now(),
                direction,
                dx != 0 || dy != 0 || scroll.abs() > 0.45,
            ) {
                let key = match d {
                    Up => VK_UP,
                    Down => VK_DOWN,
                    Left => VK_LEFT,
                    Right => VK_RIGHT,
                    Previous | Next => VK_TAB,
                };
                press(hwnd, key, d == Previous);
            }
            if dx != 0 || dy != 0 {
                pos.x = (pos.x + dx).clamp(rect.left, rect.right - 1);
                pos.y = (pos.y + dy).clamp(rect.top, rect.bottom - 1);
                SetCursorPos(pos.x, pos.y);
            }
            if buttons[0] && !self.previous[0] && self.navigation.keyboard {
                press(hwnd, VK_RETURN, false);
            }
            if buttons[0]
                && !self.navigation.keyboard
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
            if buttons[1] && !self.previous[1] {
                press(hwnd, VK_ESCAPE, false);
            }
        }
        self.previous = buttons;
    }
}
