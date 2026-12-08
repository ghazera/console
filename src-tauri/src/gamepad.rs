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

type PulseReply = std::sync::mpsc::Sender<Result<(), String>>;
pub struct IdentifyBus(std::sync::mpsc::Sender<(u64, MotorPulse, PulseReply)>);

#[derive(Clone, Copy)]
struct MotorPulse {
    strong: f32,
    weak: f32,
    duration: u32,
}

#[tauri::command]
pub async fn identify_native(
    bus: tauri::State<'_, IdentifyBus>,
    source: u64,
    gain: f32,
) -> Result<(), String> {
    rumble_native(bus, source, gain, 0.0, 420).await
}

#[tauri::command]
pub async fn rumble_native(
    bus: tauri::State<'_, IdentifyBus>,
    source: u64,
    strong: f32,
    weak: f32,
    duration: u32,
) -> Result<(), String> {
    if !(1..=1000).contains(&duration) || ![strong, weak].iter().all(|gain| (0.0..=1.0).contains(gain)) {
        return Err("Intensité invalide.".into());
    }
    let sender = bus.0.clone();
    tauri::async_runtime::spawn_blocking(move || {
        let (reply, answer) = std::sync::mpsc::channel();
        sender
            .send((source, MotorPulse { strong, weak, duration }, reply))
            .map_err(|_| "Lecture des manettes indisponible.")?;
        answer
            .recv_timeout(std::time::Duration::from_secs(2))
            .map_err(|_| "La manette ne répond pas.")?
    })
    .await
    .map_err(|e| e.to_string())?
}

fn motor_effect(
    input: &mut Gilrs,
    id: GamepadId,
    pulse: MotorPulse,
) -> Result<gilrs::ff::Effect, String> {
    use gilrs::ff::{BaseEffect, BaseEffectType, EffectBuilder, Repeat, Ticks};
    let pad = input.gamepad(id);
    if !pad.is_connected() || !pad.is_ff_supported() {
        return Err("Aucun moteur accessible sur cette entrée.".into());
    }
    let effect = EffectBuilder::new()
        .gamepads(&[id])
        .repeat(Repeat::For(Ticks::from_ms(pulse.duration)))
        .add_effect(BaseEffect {
            kind: BaseEffectType::Strong {
                magnitude: (pulse.strong * 65535.) as u16,
            },
            ..Default::default()
        })
        .add_effect(BaseEffect {
            kind: BaseEffectType::Weak { magnitude: (pulse.weak * 65535.) as u16 },
            ..Default::default()
        })
        .finish(input)
        .map_err(|e| e.to_string())?;
    effect.play().map_err(|e| e.to_string())?;
    Ok(effect)
}

pub fn start(app: AppHandle) {
    let connected: Arc<Mutex<HashMap<u64, GamepadInfo>>> = Arc::new(Mutex::new(HashMap::new()));
    let connected_clone = connected.clone();
    app.manage(connected);
    let seat_state=crate::virtual_pads::SeatState::default();
    app.manage(seat_state.clone());
    let (tx,identify)=std::sync::mpsc::channel();
    app.manage(IdentifyBus(tx));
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
        #[cfg(windows)]
        let mut seat_sample=std::time::Instant::now();
        #[cfg(windows)]
        let mut chord_sample = std::time::Instant::now();
        #[cfg(windows)]
        let mut media_pointer = crate::streaming::desktop::Pointer::default();
        let mut pulses = HashMap::new();
        loop {
            #[cfg(windows)]
            media_pointer.tick(&gilrs);
            pulses.retain(|_, (end, _, reply): &mut (_, gilrs::ff::Effect, PulseReply)| {
                let active = *end > std::time::Instant::now();
                if !active { let _ = reply.send(Ok(())); }
                active
            });
            if let Ok((source, pulse, reply)) = identify.try_recv() {
                let effect = id_map.iter().find(|(_, n)| **n == source)
                    .map(|(id, _)| *id).ok_or("La manette est déconnectée.".to_owned())
                    .and_then(|id| motor_effect(&mut gilrs, id, pulse));
                match effect {
                    Ok(effect) => {
                        let end = std::time::Instant::now() + std::time::Duration::from_millis(u64::from(pulse.duration) + 50);
                        if let Some((_, _, previous)) = pulses.insert(source, (end, effect, reply)) {
                            let _ = previous.send(Err("Vibration interrompue.".into()));
                        }
                    }
                    Err(message) => { let _ = reply.send(Err(message)); }
                }
            }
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
            #[cfg(windows)]
            if seat_sample.elapsed()>=std::time::Duration::from_millis(150){
                if let Some(game)=outputs.publish_seats(&seat_state){crate::recall::desktop::lost_controllers(&app,game);}
                seat_sample=std::time::Instant::now();
            }
            #[cfg(windows)]
            if chord_sample.elapsed() >= std::time::Duration::from_millis(40) {
                chord_sample = std::time::Instant::now();
                let held = gilrs.gamepads().any(|(_, p)| p.is_connected() &&
                    [Button::LeftTrigger, Button::RightTrigger, Button::Start].iter().all(|b| p.is_pressed(*b)));
                crate::recall::desktop::set_pad_chord(held);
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
                    #[cfg(windows)]
                    if matches!(event, EventType::ButtonPressed(Button::Mode, _)) {
                        crate::recall::desktop::guide_pressed();
                    }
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
                            if let Some((_, _, reply)) = pulses.remove(&gid) { let _ = reply.send(Err("Manette déconnectée.".into())); }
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
