use std::time::{Duration, Instant};
use windows_sys::Win32::{
    Foundation::{HWND, POINT, RECT},
    Graphics::Gdi::{
        ClientToScreen, GetMonitorInfoW, MONITOR_DEFAULTTONEAREST, MONITORINFO, MonitorFromWindow,
    },
    UI::{Input::KeyboardAndMouse::VK_F11, WindowsAndMessaging::*},
};

fn monitor(window: HWND) -> Option<RECT> {
    let mut m = MONITORINFO {
        cbSize: std::mem::size_of::<MONITORINFO>() as u32,
        ..Default::default()
    };
    (unsafe { GetMonitorInfoW(MonitorFromWindow(window, MONITOR_DEFAULTTONEAREST), &mut m) } != 0)
        .then_some(m.rcMonitor)
}
fn covers_monitor(window: HWND, bounds: RECT) -> bool {
    let mut client = RECT::default();
    let mut at = POINT::default();
    unsafe {
        GetClientRect(window, &mut client) != 0
            && ClientToScreen(window, &mut at) != 0
            && at.x <= bounds.left
            && at.y <= bounds.top
            && at.x + client.right >= bounds.right
            && at.y + client.bottom >= bounds.bottom
    }
}
pub(super) fn class(window: HWND) -> String {
    let mut name = [0u16; 128];
    let len = unsafe { GetClassNameW(window, name.as_mut_ptr(), name.len() as i32) };
    String::from_utf16_lossy(&name[..len as usize])
}

struct Placement {
    window: HWND,
    pid: u32,
    style: isize,
    placement: WINDOWPLACEMENT,
}
impl Drop for Placement {
    fn drop(&mut self) {
        unsafe {
            let mut current = 0;
            GetWindowThreadProcessId(self.window, &mut current);
            if current != self.pid
                || IsWindow(self.window) == 0
                || IsWindowVisible(self.window) == 0
            {
                return;
            }
            let style = GetWindowLongPtrW(self.window, GWL_STYLE);
            let frame = (WS_CAPTION | WS_THICKFRAME) as isize;
            if style & frame != 0 {
                return;
            }
            SetWindowLongPtrW(self.window, GWL_STYLE, style | (self.style & frame));
            SetWindowPos(
                self.window,
                std::ptr::null_mut(),
                0,
                0,
                0,
                0,
                SWP_NOACTIVATE | SWP_NOZORDER | SWP_FRAMECHANGED | SWP_NOMOVE | SWP_NOSIZE,
            );
            if IsIconic(self.window) != 0 {
                self.placement.showCmd = SW_SHOWMINNOACTIVE as u32;
            }
            SetWindowPlacement(self.window, &self.placement);
        }
    }
}

#[derive(Default)]
pub(super) struct Fullscreen {
    window: Option<HWND>,
    attempt: Option<Instant>,
    saved: Option<Placement>,
    done: bool,
}
impl Fullscreen {
    pub fn apply(&mut self, window: HWND) {
        if self.window != Some(window) {
            *self = Self {
                window: Some(window),
                ..Default::default()
            };
        }
        if self.done
            || unsafe {
                GetForegroundWindow() != window
                    || IsIconic(window) != 0
                    || !GetWindow(window, GW_OWNER).is_null()
            }
        {
            return;
        }
        let Some(bounds) = monitor(window) else {
            return;
        };
        if covers_monitor(window, bounds) {
            self.done = true;
            return;
        }
        // Chromium owns its title bar. Give it time to enter its native fullscreen first.
        if self.attempt.is_none() && class(window).starts_with("Chrome_WidgetWin") {
            super::desktop::press(window, VK_F11, false);
            self.attempt = Some(Instant::now());
            return;
        }
        if self
            .attempt
            .is_some_and(|t| t.elapsed() < Duration::from_millis(850))
        {
            return;
        }
        self.done = true;
        unsafe {
            let style = GetWindowLongPtrW(window, GWL_STYLE);
            if style as u32 & WS_THICKFRAME == 0 {
                return;
            }
            let mut placement = WINDOWPLACEMENT {
                length: std::mem::size_of::<WINDOWPLACEMENT>() as u32,
                ..Default::default()
            };
            if GetWindowPlacement(window, &mut placement) == 0 {
                return;
            }
            let mut pid = 0;
            GetWindowThreadProcessId(window, &mut pid);
            if SetWindowLongPtrW(
                window,
                GWL_STYLE,
                style & !((WS_CAPTION | WS_THICKFRAME) as isize),
            ) == 0
            {
                return;
            }
            self.saved = Some(Placement {
                window,
                pid,
                style,
                placement,
            });
            if SetWindowPos(
                window,
                std::ptr::null_mut(),
                bounds.left,
                bounds.top,
                bounds.right - bounds.left,
                bounds.bottom - bounds.top,
                SWP_NOZORDER | SWP_NOACTIVATE | SWP_FRAMECHANGED,
            ) == 0
            {
                self.saved.take();
            }
        }
    }
}
