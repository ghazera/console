use serde::Serialize;
#[derive(Serialize)]
pub struct LedDevice { path: String, name: String }

// USB output reports: only the lightbar update flag is set. Audio, motors and
// adaptive triggers remain untouched. Layouts documented in Linux hid-playstation.
use crate::led_report::color_report;
#[cfg(windows)]
fn supported(d: &hidapi::DeviceInfo) -> bool {
    d.vendor_id() == 0x054c && matches!(d.bus_type(), hidapi::BusType::Usb) &&
    d.usage_page() == 1 && d.usage() == 5 && color_report(d.product_id(), [0;3]).is_ok()
}
#[tauri::command]
pub fn led_devices() -> Result<Vec<LedDevice>, String> {
    #[cfg(windows)] {
        let api = hidapi::HidApi::new().map_err(|e| e.to_string())?;
        Ok(api.device_list().filter(|d| supported(d)).map(|d| LedDevice {
            path: d.path().to_string_lossy().into_owned(),
            name: d.product_string().unwrap_or("Manette PlayStation USB").into(),
        }).collect())
    }
    #[cfg(not(windows))] { Ok(vec![]) }
}
#[tauri::command]
pub fn set_controller_led(path: String, rgb: [u8; 3]) -> Result<(), String> {
    #[cfg(windows)] {
        let api = hidapi::HidApi::new().map_err(|e| e.to_string())?;
        let d = api.device_list().find(|d| supported(d) && d.path().to_string_lossy() == path)
            .ok_or("Manette USB déconnectée ou non compatible.")?;
        let report = color_report(d.product_id(), rgb)?;
        let device = d.open_device(&api).map_err(|e| format!("Accès LED refusé (pilote ou autre application) : {e}"))?;
        let written = device.write(&report).map_err(|e| format!("Commande LED refusée : {e}"))?;
        if written != report.len() { return Err("Commande LED incomplète.".into()); }
        Ok(())
    }
    #[cfg(not(windows))] { let _ = (path, rgb); Err("Commande LED disponible sous Windows, en USB.".into()) }
}
