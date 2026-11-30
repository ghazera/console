// Read the same optional extended capabilities as SDL's Windows XInput driver.
use windows_sys::Win32::{
    System::LibraryLoader::{GetModuleHandleW, GetProcAddress},
    UI::Input::XboxController::{
        XINPUT_CAPABILITIES, XINPUT_CAPS_WIRELESS, XINPUT_STATE, XInputGetState,
    },
};

pub fn recall_held(slots: &[u32]) -> bool {
    use windows_sys::Win32::UI::Input::XboxController::{
        XINPUT_GAMEPAD_LEFT_SHOULDER, XINPUT_GAMEPAD_RIGHT_SHOULDER, XINPUT_GAMEPAD_START,
    };
    let combo = XINPUT_GAMEPAD_LEFT_SHOULDER | XINPUT_GAMEPAD_RIGHT_SHOULDER | XINPUT_GAMEPAD_START;
    slots.iter().any(|slot| {
        let mut state = XINPUT_STATE::default();
        unsafe { XInputGetState(*slot, &mut state) == 0 && state.Gamepad.wButtons & combo == combo }
    })
}

pub fn slots() -> Vec<u32> {
    (0..4)
        .filter(|i| unsafe { XInputGetState(*i, &mut XINPUT_STATE::default()) == 0 })
        .collect()
}

#[repr(C)]
#[derive(Default)]
struct Extended {
    caps: XINPUT_CAPABILITIES,
    vendor: u16,
    product: u16,
    version: u16,
    reserved: u16,
    reserved2: u32,
}

pub fn hardware(slot: u32) -> Option<(u16, u16, u16)> {
    unsafe {
        let library = GetModuleHandleW(windows_sys::core::w!("xinput1_4.dll"));
        if library.is_null() {
            return None;
        }
        let addr = GetProcAddress(library, 108usize as *const u8)?;
        let read: unsafe extern "system" fn(u32, u32, u32, *mut Extended) -> u32 =
            std::mem::transmute(addr);
        let mut data = Extended::default();
        if read(1, slot, 0, &mut data) != 0 || data.caps.SubType != 1 {
            return None;
        }
        if data.product == 0 && data.caps.Flags & XINPUT_CAPS_WIRELESS != 0 {
            return Some((0x045e, 0x028e, data.version));
        }
        (data.vendor != 0).then_some((data.vendor, data.product, data.version))
    }
}

pub fn unique_slot(vendor: u16, product: u16) -> Option<u32> {
    let matches: Vec<_> = slots()
        .into_iter()
        .filter(|i| hardware(*i).is_some_and(|(v, p, _)| v == vendor && p == product))
        .collect();
    match matches.as_slice() {
        [slot] => Some(*slot),
        _ => None,
    }
}
