use crate::models::{GamepadEvent, GamepadInfo};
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
                devices.insert(gid, GamepadInfo { id: gid, name: pad.name().to_string(), is_connected: true });
                emit(&app, "connected", pad.name(), 0.0, true, gid);
            }
        }
        loop {
            match gilrs.next_event() {
                Some(Event { id, event, .. }) => {
                    match event {
                        EventType::Connected => {
                            let gid = gid_of(id, &mut id_map, &mut next_id);
                            let pad_name = gilrs.gamepad(id).name().to_string();
                            let info = GamepadInfo {
                                id: gid,
                                name: pad_name,
                                is_connected: true,
                            };
                            if let Ok(mut map) = connected_clone.lock() {
                                map.insert(gid, info);
                            }
                            emit(&app, "connected", gilrs.gamepad(id).name(), 0.0, true, gid);
                        }
                        EventType::Disconnected => {
                            let gid = id_map.get(&id).copied().unwrap_or(0);
                            if let Ok(mut map) = connected_clone.lock() {
                                map.remove(&gid);
                            }
                            emit(&app, "disconnected", "", 0.0, false, gid);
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
