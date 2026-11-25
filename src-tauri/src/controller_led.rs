use serde::Serialize;
#[derive(Serialize)]
pub struct LedDevice { path: String, name: String, transport: &'static str, rumble: bool }

#[cfg(windows)]
fn bluetooth(d:&hidapi::DeviceInfo) -> bool { matches!(d.bus_type(),hidapi::BusType::Bluetooth) }
#[cfg(windows)]
fn supported(d: &hidapi::DeviceInfo) -> bool {
    d.vendor_id()==0x054c && matches!(d.bus_type(),hidapi::BusType::Usb|hidapi::BusType::Bluetooth) &&
    d.usage_page()==1 && d.usage()==5 && crate::led_report::supports(d.product_id(),bluetooth(d))
}
#[cfg(windows)]
fn open(path:&str) -> Result<(hidapi::HidDevice,u16,bool),String> {
    let api=hidapi::HidApi::new().map_err(|e|e.to_string())?;
    let d=api.device_list().find(|d| supported(d) && d.path().to_string_lossy()==path)
        .ok_or("Manette déconnectée ou modèle/connexion non compatible.")?;
    let device=d.open_device(&api).map_err(|e|format!("Accès HID refusé (pilote, Steam Input ou DS4Windows) : {e}"))?;
    Ok((device,d.product_id(),bluetooth(d)))
}
#[cfg(windows)]
fn write(device:&hidapi::HidDevice, report:&[u8]) -> Result<(),String> {
    let size=device.write(report).map_err(|e|format!("Écriture HID refusée : {e}"))?;
    if size!=report.len() {return Err("Écriture HID incomplète.".into());} Ok(())
}
#[derive(Serialize)]
pub struct ControllerDevice {
    path: String,
    name: String,
    vendor: u16,
    product: u16,
    transport: &'static str,
    led: bool,
    rumble: bool,
}

#[tauri::command]
pub async fn controller_devices() -> Result<Vec<ControllerDevice>, String> {
    #[cfg(windows)]
    {
        tauri::async_runtime::spawn_blocking(enumerate_controllers).await.map_err(|e| e.to_string())?
    }
    #[cfg(not(windows))]
    { Ok(vec![]) }
}

#[cfg(windows)]
fn enumerate_controllers() -> Result<Vec<ControllerDevice>, String> {
    let api = hidapi::HidApi::new().map_err(|e| e.to_string())?;
    Ok(api.device_list()
        .filter(|d| d.usage_page() == 1 && matches!(d.usage(), 4 | 5))
        .map(|d| ControllerDevice {
            path: d.path().to_string_lossy().into_owned(),
            name: d.product_string().unwrap_or("Manette").into(),
            vendor: d.vendor_id(),
            product: d.product_id(),
            transport: match d.bus_type() {
                hidapi::BusType::Bluetooth => "Bluetooth",
                hidapi::BusType::Usb => "USB",
                _ => "Inconnu",
            },
            led: supported(d),
            rumble: supported(d) && matches!(d.product_id(), 0x05c4 | 0x09cc),
        }).collect())
}
#[tauri::command]
pub fn led_devices() -> Result<Vec<LedDevice>, String> {
    #[cfg(windows)] {
        let api=hidapi::HidApi::new().map_err(|e|e.to_string())?;
        Ok(api.device_list().filter(|d| supported(d)).map(|d| LedDevice {
            path:d.path().to_string_lossy().into_owned(),
            name:d.product_string().unwrap_or("Manette PlayStation").into(),
            transport:if bluetooth(d) {"Bluetooth"} else {"USB"},
            rumble:matches!(d.product_id(),0x05c4|0x09cc),
        }).collect())
    }
    #[cfg(not(windows))] { Ok(vec![]) }
}
#[tauri::command]
pub fn set_controller_led(path: String, rgb: [u8; 3]) -> Result<(), String> {
    #[cfg(windows)] {
        let (device,product,bt)=open(&path)?;
        if bt && matches!(product, 0x0ce6 | 0x0df2) {
            use std::sync::{Mutex, OnceLock};
            static SEQUENCES: OnceLock<Mutex<std::collections::HashMap<String, u8>>> = OnceLock::new();
            let mut sequences = SEQUENCES.get_or_init(Default::default).lock().map_err(|e| e.to_string())?;
            let seq = sequences.entry(path).or_default();
            for color in [None, Some(rgb)] {
                let report = crate::led_report::dualsense_bt_light(*seq, color);
                *seq = (*seq + 1) & 15;
                write(&device, &report)?;
            }
            return Ok(());
        }
        write(&device,&crate::led_report::light_report(product,bt,rgb)?)
    }
    #[cfg(not(windows))] { let _=(path,rgb); Err("Sortie HID disponible sous Windows.".into()) }
}
#[tauri::command]
pub async fn rumble_controller(path:String, strong:u8, weak:u8, duration:u64) -> Result<(),String> {
    if !(1..=1000).contains(&duration) {return Err("Durée de vibration hors limites (1–1000 ms).".into());}
    #[cfg(windows)] {
        // One bounded pulse per device. Navigation cannot replace a running manual test.
        static BUSY: std::sync::OnceLock<std::sync::Mutex<std::collections::HashSet<String>>> = std::sync::OnceLock::new();
        tauri::async_runtime::spawn_blocking(move || {
            let busy=BUSY.get_or_init(Default::default);
            if !busy.lock().map_err(|e|e.to_string())?.insert(path.clone()) {return Err("Une vibration est déjà en cours.".into());}
            let result=(|| {
                let (device,product,bt)=open(&path)?;
                let start=crate::led_report::rumble_report(product,bt,strong,weak)?;
                let stop=crate::led_report::rumble_report(product,bt,0,0)?;
                let started=write(&device,&start);
                if started.is_ok() {std::thread::sleep(std::time::Duration::from_millis(duration));}
                let stopped=write(&device,&stop);
                started.and(stopped)
            })();
            if let Ok(mut guard)=busy.lock() {guard.remove(&path);}
            result
        }).await.map_err(|e|e.to_string())?
    }
    #[cfg(not(windows))] { let _=(path,strong,weak); Err("Vibrations HID disponibles sous Windows.".into()) }
}
