use crate::models::{GamepadEvent, GamepadInfo, GamepadPower};
use gilrs::{Axis, Button, Event, EventType, GamepadId, Gilrs};
use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use tauri::{AppHandle, Emitter, Manager};

pub type Devices = Arc<Mutex<HashMap<u64, GamepadInfo>>>;
#[tauri::command]
pub fn get_native_gamepads(devices: tauri::State<Devices>) -> Result<Vec<GamepadInfo>, String> {
    Ok(devices.lock().map_err(|e| e.to_string())?.values().cloned().collect())
}

pub fn start(app: AppHandle) {
    let connected: Arc<Mutex<HashMap<u64, GamepadInfo>>> = Arc::new(Mutex::new(HashMap::new()));
    let connected_clone = connected.clone();
    app.manage(connected);
    let (tx,requests) = std::sync::mpsc::channel::<crate::virtual_pads::Request>();
    app.manage(crate::virtual_pads::OutputBus(tx));

    std::thread::spawn(move || {
        let mut gilrs = match Gilrs::new() {
            Ok(g) => g,
            Err(e) => {
                log::error!("gilrs init failed: {}", e);
                return;
            }
        };

        // map opaque gilrs GamepadId -> stable numeric id for the frontend
        let mut id_map: HashMap<GamepadId, u64> = HashMap::new();
        let mut next_id: u64 = 1;

        let gid_of = |id: GamepadId, map: &mut HashMap<GamepadId, u64>, next: &mut u64| -> u64 {
            if let Some(&g) = map.get(&id) {
                return g;
            }
            let g = *next;
            *next += 1;
            map.insert(id, g);
            g
        };

        for (id, pad) in gilrs.gamepads() {
            let gid = gid_of(id, &mut id_map, &mut next_id);
            if let Ok(mut devices) = connected_clone.lock() {
                devices.insert(gid, info(gid, &pad));
                emit(&app, "connected", &input_name(&pad), 0.0, true, gid);
            }
        }
        let mut sampled = std::time::Instant::now();
        #[cfg(windows)]
        let mut outputs = crate::virtual_pads::windows::Outputs::default();
        #[cfg(windows)]
        let mut report_at = std::time::Instant::now();
        loop {
            if let Ok(req) = requests.try_recv() {
                #[cfg(windows)]
                let result = outputs.open(&req,&mut gilrs,&id_map);
                #[cfg(not(windows))]
                let result = Err("Les sorties Xbox virtuelles nécessitent Windows et ViGEmBus.".into());
                let _ = req.reply.send(result);
            }
            #[cfg(windows)]
            if report_at.elapsed() >= std::time::Duration::from_millis(4) {
                outputs.update(&mut gilrs,&id_map,next_id-1,|message| { let _ = app.emit("controller-output-error",message); });
                report_at = std::time::Instant::now();
            }
            if sampled.elapsed() >= std::time::Duration::from_secs(5) {
                if let Ok(mut devices) = connected_clone.lock() {
                    for (id, pad) in gilrs.gamepads() {
                        let gid = gid_of(id, &mut id_map, &mut next_id);
                        devices.insert(gid, info(gid, &pad));
                    }
                }
                sampled = std::time::Instant::now();
            }
            match gilrs.next_event() {
                Some(Event { id, event, .. }) => {
                    match event {
                        EventType::Connected => {
                            let gid = gid_of(id, &mut id_map, &mut next_id);
                            let info = info(gid, &gilrs.gamepad(id));
                            if let Ok(mut map) = connected_clone.lock() {
                                map.insert(gid, info);
                            }
                            emit(&app, "connected", &input_name(&gilrs.gamepad(id)), 0.0, true, gid);
                        }
                        EventType::Disconnected => {
                            let gid = id_map.remove(&id).unwrap_or(0);
                            #[cfg(windows)]
                            outputs.disconnected(gid,next_id-1,|message| {let _ = app.emit("controller-output-error",message);});
                            if let Ok(mut map) = connected_clone.lock() {
                                map.remove(&gid);
                            }
                            emit(&app, "disconnected", "", 0.0, false, gid);
                        }
                        EventType::ButtonChanged(btn @ (Button::LeftTrigger2 | Button::RightTrigger2), value, _) => {
                            let gid = gid_of(id, &mut id_map, &mut next_id);
                            emit(&app, "button", &button_name(btn), value as f64, value >= 0.5, gid);
                        }
                        EventType::ButtonPressed(btn, _) => {
                            let gid = gid_of(id, &mut id_map, &mut next_id);
                            emit(&app, "button", &button_name(btn), 1.0, true, gid);
                        }
                        EventType::ButtonReleased(btn, _) => {
                            let gid = gid_of(id, &mut id_map, &mut next_id);
                            emit(&app, "button", &button_name(btn), 0.0, false, gid);
                        }
                        EventType::AxisChanged(axis, val, _) => {
                            let gid = gid_of(id, &mut id_map, &mut next_id);
                            emit(&app, "axis", &axis_name(axis), val as f64, false, gid);
                        }
                        _ => {}
                    }
                }
                None => std::thread::sleep(std::time::Duration::from_millis(5)),
            }
        }
    });
}

fn input_name(pad: &gilrs::Gamepad<'_>) -> String {
    match (pad.vendor_id(), pad.product_id()) {
        (Some(vendor), Some(product)) => format!("{} (Vendor: {vendor:04x} Product: {product:04x})", pad.name()),
        _ => pad.name().to_owned(),
    }
}

fn info(id: u64, pad: &gilrs::Gamepad<'_>) -> GamepadInfo {
    let power = match pad.power_info() {
        gilrs::PowerInfo::Unknown => GamepadPower::Unknown,
        gilrs::PowerInfo::Wired => GamepadPower::Wired,
        gilrs::PowerInfo::Discharging(p) => GamepadPower::measured(false, p),
        gilrs::PowerInfo::Charging(p) => GamepadPower::measured(true, p),
        gilrs::PowerInfo::Charged => GamepadPower::Charged,
    };
    GamepadInfo { vendor: pad.vendor_id(), product: pad.product_id(), id, name: pad.name().to_string(), is_connected: pad.is_connected(), power }
}

fn emit(app: &AppHandle, event_type: &str, name: &str, value: f64, pressed: bool, gid: u64) {
    let _ = app.emit(
        "gamepad",
        GamepadEvent {
            event_type: event_type.to_string(),
            name: name.to_string(),
            value,
            pressed,
            gamepad_id: gid,
        },
    );
}

fn button_name(b: Button) -> String {
    format!("{:?}", b)
}

fn axis_name(a: Axis) -> String {
    format!("{:?}", a)
}
