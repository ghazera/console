use serde::Serialize;
#[derive(Serialize)]
pub struct LedDevice {
    path: String,
    name: String,
    transport: &'static str,
    rumble: bool,
}

#[cfg(windows)]
pub(crate) fn bluetooth(d: &hidapi::DeviceInfo) -> bool {
    matches!(d.bus_type(), hidapi::BusType::Bluetooth)
        || (matches!(d.bus_type(), hidapi::BusType::Unknown)
            && d.path().to_string_lossy().to_ascii_lowercase().contains("00001124-0000-1000-8000-00805f9b34fb"))
}
#[cfg(windows)]
pub(crate) fn supported(d: &hidapi::DeviceInfo) -> bool {
    d.vendor_id() == 0x054c
        && (bluetooth(d) || matches!(d.bus_type(), hidapi::BusType::Usb))
        && d.usage_page() == 1
        && d.usage() == 5
        && crate::led_report::supports(d.product_id(), bluetooth(d))
}
#[cfg(windows)]
fn open(path: &str) -> Result<(hidapi::HidDevice, u16, bool), String> {
    let api = hidapi::HidApi::new().map_err(|e| e.to_string())?;
    let d = api
        .device_list()
        .find(|d| supported(d) && d.path().to_string_lossy() == path)
        .ok_or("Manette déconnectée ou modèle/connexion non compatible.")?;
    let device = d
        .open_device(&api)
        .map_err(|e| format!("Accès HID refusé (pilote, Steam Input ou DS4Windows) : {e}"))?;
    Ok((device, d.product_id(), bluetooth(d)))
}
#[cfg(windows)]
fn write(device: &hidapi::HidDevice, report: &[u8], control_first: bool) -> Result<(), String> {
    let interrupt = || {
        let size = device.write(report).map_err(|e| e.to_string())?;
        crate::led_report::check_write_count(report.len(), size)
    };
    // Some Windows BT stacks require SET_REPORT on the control channel.
    if control_first {
        if let Err(control) = device.send_output_report(report) {
            interrupt().map_err(|e| {
                format!("Échec HID Bluetooth (contrôle : {control}, écriture : {e})")
            })?;
        }
        Ok(())
    } else {
        interrupt().or_else(|interrupt_error| {
            device.send_output_report(report).map_err(|control| {
                format!("Échec HID (écriture : {interrupt_error}, contrôle : {control})")
            })
        })
    }
}
// The DualSense sequence is shared by light and motor reports, even across handles.
#[cfg(windows)]
fn next_sequence() -> u8 {
    use std::sync::atomic::{AtomicU8, Ordering};
    static NEXT: AtomicU8 = AtomicU8::new(0);
    NEXT.fetch_add(1, Ordering::Relaxed) & 15
}

#[cfg(windows)]
fn has_long_output(device: &hidapi::HidDevice) -> bool {
    let mut descriptor = [0; hidapi::MAX_REPORT_DESCRIPTOR_SIZE];
    device.get_report_descriptor(&mut descriptor)
        .is_ok_and(|n| crate::led_report::ds4_has_long_output(&descriptor[..n]))
}

#[cfg(windows)]
pub(crate) fn enhance_ds4(device: &hidapi::HidDevice) {
    // Windows pads a short interrupt write to the descriptor's maximum
    // length. Use a matching CRC at the end of the declared 0x15 report.
    if has_long_output(device) {
        let _ = device.write(&crate::led_report::ds4_long_stream_request());
    }
    // Ask for calibration before reading enhanced wireless state. Some
    // revisions only enter enhanced mode after the Bluetooth feature.
    // SDL also switches to enhanced reports through a no-effect output.
    let _ = device.write(&crate::led_report::ds4_stream_request());
    for id in [0x02, 0x05] {
        let mut calibration = [0; 41];
        calibration[0] = id;
        let size = if id == 2 { 37 } else { 41 };
        let _ = device.get_feature_report(&mut calibration[..size]);
    }
}

#[cfg(windows)]
struct SonyOutput {
    device: hidapi::HidDevice,
    product: u16,
    bluetooth: bool,
    long_report: bool,
}

#[cfg(windows)]
impl SonyOutput {
    fn open(path: &str) -> Result<Self, String> {
        let (device, product, bluetooth) = open(path)?;
        let ds4_bt = bluetooth && matches!(product, 0x05c4 | 0x09cc);
        if ds4_bt && crate::sony_guide::power(path).is_none() {
            enhance_ds4(&device);
        }
        let long_report = ds4_bt && has_long_output(&device);
        Ok(Self { device, product, bluetooth, long_report })
    }

    fn send(&mut self, strong: u8, weak: u8) -> Result<(), String> {
        self.pulse(strong, weak, false)
    }

    fn pulse(&mut self, strong: u8, weak: u8, alternate: bool) -> Result<(), String> {
        let packet = crate::led_report::rumble_report(
            self.product, self.bluetooth, strong, weak, next_sequence(),
        )?;
        let interrupt = alternate && self.bluetooth && matches!(self.product, 0x05c4 | 0x09cc);
        if self.long_report {
            // Keep the entire pulse (including stop) on the same transport.
            // A successful 0x11 write can be silent on some Windows stacks.
            let long = crate::led_report::ds4_long_rumble(strong, weak);
            return if interrupt {
                write(&self.device, &long, false).or_else(|_| write(&self.device, &packet, true))
            } else {
                write(&self.device, &packet, true).or_else(|_| write(&self.device, &long, false))
            };
        }
        write(&self.device, &packet, self.bluetooth && !interrupt)
    }
}

// Keep HID I/O off the 4 ms virtual input loop. Effects supersede one another.
#[cfg(windows)]
pub struct GameRumble {
    latest: std::sync::Arc<std::sync::Mutex<[u8; 2]>>,
    wake: std::sync::mpsc::SyncSender<()>,
    errors: std::sync::mpsc::Receiver<String>,
}
#[cfg(windows)]
impl GameRumble {
    pub fn open(path: &str, hardware: Option<(u16, u16)>) -> Result<Self, String> {
        let mut output = SonyOutput::open(path)?;
        if hardware.is_some_and(|ids| ids != (0x054c, output.product)) {
            return Err("La sortie HID ne correspond pas à la manette Sony sélectionnée.".into());
        }
        let latest = std::sync::Arc::new(std::sync::Mutex::new([0, 0]));
        let state = latest.clone();
        let (wake, requests) = std::sync::mpsc::sync_channel(1);
        let (fail, errors) = std::sync::mpsc::channel();
        std::thread::spawn(move || {
            while requests.recv().is_ok() {
                let Ok(motors) = state.lock().map(|v| *v) else {
                    break;
                };
                if let Err(e) = output.send(motors[0], motors[1]) {
                    let _ = fail.send(e);
                    break;
                }
            }
            let _ = output.send(0, 0);
        });
        Ok(Self {
            latest,
            wake,
            errors,
        })
    }
    pub fn check(&self) -> Result<(), String> {
        match self.errors.try_recv() {
            Ok(e) => Err(e),
            Err(std::sync::mpsc::TryRecvError::Empty) => Ok(()),
            Err(_) => Err("Sortie de vibration déconnectée.".into()),
        }
    }
    pub fn set(&self, motors: [u8; 2]) -> Result<(), String> {
        *self.latest.lock().map_err(|e| e.to_string())? = motors;
        match self.wake.try_send(()) {
            Ok(()) | Err(std::sync::mpsc::TrySendError::Full(())) => Ok(()),
            Err(_) => Err("Sortie de vibration déconnectée.".into()),
        }
    }
}

#[derive(Serialize)]
pub struct ControllerDevice {
    path: String,
    name: String,
    vendor: u16,
    product: u16,
    #[serde(skip)]
    release: u16,
    transport: &'static str,
    power: Option<crate::models::GamepadPower>,
    sticks: Option<bool>,
    led: bool,
    rumble: bool,
}

#[tauri::command]
pub async fn controller_devices() -> Result<Vec<ControllerDevice>, String> {
    #[cfg(windows)]
    {
        tauri::async_runtime::spawn_blocking(enumerate_controllers)
            .await
            .map_err(|e| e.to_string())?
    }
    #[cfg(not(windows))]
    {
        Ok(vec![])
    }
}

#[cfg(windows)]
fn enumerate_controllers() -> Result<Vec<ControllerDevice>, String> {
    let api = hidapi::HidApi::new().map_err(|e| e.to_string())?;
    Ok(api
        .device_list()
        .filter(|d| d.usage_page() == 1 && matches!(d.usage(), 4 | 5))
        .map(|d| ControllerDevice {
            path: d.path().to_string_lossy().into_owned(),
            name: d.product_string().unwrap_or("Manette").into(),
            vendor: d.vendor_id(),
            product: d.product_id(),
            release: d.release_number(),
            power: crate::sony_guide::power(&d.path().to_string_lossy()),
            sticks: crate::sony_guide::sticks(&d.path().to_string_lossy()),
            transport: match d.bus_type() {
                _ if bluetooth(d) => "Bluetooth",
                hidapi::BusType::Usb => "USB",
                _ => "Inconnu",
            },
            led: supported(d),
            rumble: supported(d),
        })
        .collect())
}
#[cfg(windows)]
pub fn emulator_inputs(
    requested: &[(u8, String)],
) -> Result<(Vec<crate::emulator_input::SonyPad>, Vec<(u8,u32)>, bool), String> {
    let inventory = enumerate_controllers()?;
    let model = |d: &ControllerDevice| match (d.vendor, d.product) {
        (0x054c, 0x05c4 | 0x09cc) => Some("PS4 Controller"),
        (0x054c, 0x0ce6) => Some("DualSense Wireless Controller"),
        (0x054c, 0x0df2) => Some("DualSense Edge Wireless Controller"),
        _ => None,
    };
    let mut physical = Vec::new();
    let mut result = Vec::new();
    for (seat, path) in requested {
        let Some(d) = inventory.iter().find(|d| &d.path == path) else {
            continue;
        };
        if d.vendor == 0x045e && (1..=4).contains(seat) && inventory.iter().filter(|p|p.vendor==d.vendor && p.product==d.product).count()==1 && let Some(slot) = crate::xinput::unique_slot(d.vendor,d.product) {
            physical.push((*seat, slot));
        }
        let Some(name) = model(d) else {
            continue;
        };
        if (1..=4).contains(seat)
            && inventory
                .iter()
                .filter(|other| model(other) == Some(name))
                .count()
                == 1
        {
            result.push(crate::emulator_input::SonyPad {
                player: *seat,
                model: name,
                product: d.product,
                release: d.release,
            });
        }
    }
    Ok((result, physical, inventory.len() == 1))
}
#[tauri::command]
pub fn led_devices() -> Result<Vec<LedDevice>, String> {
    #[cfg(windows)]
    {
        let api = hidapi::HidApi::new().map_err(|e| e.to_string())?;
        Ok(api
            .device_list()
            .filter(|d| supported(d))
            .map(|d| LedDevice {
                path: d.path().to_string_lossy().into_owned(),
                name: d.product_string().unwrap_or("Manette PlayStation").into(),
                transport: if bluetooth(d) { "Bluetooth" } else { "USB" },
                rumble: true,
            })
            .collect())
    }
    #[cfg(not(windows))]
    {
        Ok(vec![])
    }
}
#[tauri::command]
pub async fn set_controller_led(path: String, rgb: [u8; 3]) -> Result<(), String> {
    #[cfg(windows)]
    {
        return tauri::async_runtime::spawn_blocking(move || {
            let output = SonyOutput::open(&path)?;
            let product = output.product;
            let bt = output.bluetooth;
            let device = &output.device;
            let rgb = crate::led_report::lightbar_rgb(rgb);
            if bt && matches!(product, 0x0ce6 | 0x0df2) {
                for color in [None, Some(rgb)] {
                    let report = crate::led_report::dualsense_bt_light(next_sequence(), color);
                    write(device, &report, bt)?;
                }
                return Ok(());
            }
            let standard = crate::led_report::light_report(product, bt, rgb)?;
            if output.long_report {
                return write(device, &crate::led_report::ds4_long_light(rgb), false)
                    .or_else(|_| write(device, &standard, true));
            }
            write(device, &standard, bt)
        })
        .await
        .map_err(|e| e.to_string())?;
    }
    #[cfg(not(windows))]
    {
        let _ = (path, rgb);
        Err("Sortie HID disponible sous Windows.".into())
    }
}
#[tauri::command]
pub async fn rumble_controller(
    path: String,
    strong: u8,
    weak: u8,
    duration: u64,
    alternate: Option<bool>,
) -> Result<(), String> {
    if !(1..=1000).contains(&duration) {
        return Err("Durée de vibration hors limites (1–1000 ms).".into());
    }
    #[cfg(windows)]
    {
        // One bounded pulse per device. Navigation cannot replace a running manual test.
        static BUSY: std::sync::OnceLock<std::sync::Mutex<std::collections::HashSet<String>>> =
            std::sync::OnceLock::new();
        tauri::async_runtime::spawn_blocking(move || {
            let busy = BUSY.get_or_init(Default::default);
            if !busy.lock().map_err(|e| e.to_string())?.insert(path.clone()) {
                return Err("Une vibration est déjà en cours.".into());
            }
            let result = (|| {
                let mut output = SonyOutput::open(&path)?;
                let alternate = alternate.unwrap_or(false);
                // Short, low-amplitude menu pulses may not overcome motor inertia.
                // Keep navigation ticks strong for their whole (brief) length, and
                // only spin up longer pulses. Never energise a disabled channel.
                // Game feedback bypasses this menu envelope.
                let tick = duration <= 150;
                let boost = |v: u8| if v == 0 { 0 } else { v.max(if tick { 140 } else { 105 }) };
                let duration = if tick { duration.max(90) } else { duration };
                let attack = if tick { duration } else { 32 };
                let started = (|| -> Result<(), String> {
                    output.pulse(boost(strong), boost(weak), alternate)?;
                    std::thread::sleep(std::time::Duration::from_millis(attack));
                    if duration > attack {
                        output.pulse(strong, weak, alternate)?;
                        std::thread::sleep(std::time::Duration::from_millis(duration - attack));
                    }
                    Ok(())
                })();
                let stopped = output.pulse(0, 0, alternate).or_else(|_| output.send(0, 0));
                started.and(stopped)
            })();
            if let Ok(mut guard) = busy.lock() {
                guard.remove(&path);
            }
            result
        })
        .await
        .map_err(|e| e.to_string())?
    }
    #[cfg(not(windows))]
    {
        let _ = (path, strong, weak, alternate);
        Err("Vibrations HID disponibles sous Windows.".into())
    }
}
