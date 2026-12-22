use crate::game_output::Route;
use std::sync::{Arc, Weak, mpsc};
use std::time::Duration;

#[derive(Clone, PartialEq, serde::Serialize)]
pub struct SessionSeat {
    pub player: u8,
    pub connected: bool,
}
#[derive(Clone, Default, PartialEq)]
pub struct SessionSeats {
    game: String,
    seats: Vec<SessionSeat>,
}
pub type SeatState = Arc<std::sync::Mutex<SessionSeats>>;
#[tauri::command]
pub fn get_session_seats(
    state: tauri::State<SeatState>,
    id: String,
) -> Result<Vec<SessionSeat>, String> {
    let state = state.lock().map_err(|e| e.to_string())?;
    Ok(if state.game == id {
        state.seats.clone()
    } else {
        vec![]
    })
}

// Keep the virtual target alive outside the launcher for games started by
// another client. Starting a Xeeron session transfers control to its routes.
#[derive(Default)]
pub struct DesktopOutput(std::sync::Mutex<Option<Arc<()>>>);

impl DesktopOutput {
    pub fn release(&self) -> Result<(), String> {
        self.0.lock().map_err(|e| e.to_string())?.take();
        Ok(())
    }
}

#[tauri::command]
pub fn desktop_xbox_active(output: tauri::State<DesktopOutput>) -> Result<bool, String> {
    Ok(output.0.lock().map_err(|e| e.to_string())?.is_some())
}

#[tauri::command]
pub async fn set_desktop_xbox(
    output: tauri::State<'_, DesktopOutput>,
    launcher: tauri::State<'_, Arc<crate::launcher::Launcher>>,
    bus: tauri::State<'_, OutputBus>,
    route: Option<Route>,
) -> Result<(), String> {
    let _reservation = launcher.reserve()?;
    let Some(route) = route else {
        return output.release();
    };
    if !launcher.running()?.is_empty() {
        return Err("Quittez le jeu avant d’activer le mode bureau.".into());
    }
    let sender = bus.0.clone();
    let (guard, _) = tauri::async_runtime::spawn_blocking(move || {
        OutputBus(sender).prepare(String::new(), vec![route], true)
    })
    .await
    .map_err(|e| e.to_string())??;
    *output.0.lock().map_err(|e| e.to_string())? = Some(guard);
    Ok(())
}

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct XboxSupport {
    driver: bool,
    external: bool,
    sony_paths: Vec<String>,
}

#[tauri::command]
pub fn open_xbox_driver() -> Result<(), String> {
    crate::streaming::open_link("https://github.com/nefarius/ViGEmBus/releases/latest")
}

#[tauri::command]
pub async fn xbox_support() -> Result<XboxSupport, String> {
    #[cfg(windows)]
    {
        tauri::async_runtime::spawn_blocking(|| {
            Ok(XboxSupport {
                driver: vigem_client::Client::connect().is_ok(),
                external: crate::process_list::running("DS4Windows.exe")?,
                sony_paths: crate::sony_guide::active_paths(),
            })
        })
        .await
        .map_err(|e| e.to_string())?
    }
    #[cfg(not(windows))]
    {
        Err("La sortie Xbox nécessite Windows.".into())
    }
}

pub struct Request {
    pub game: String,
    pub mixed_inputs: bool,
    pub routes: Vec<Route>,
    pub lifetime: Weak<()>,
    pub reply: mpsc::Sender<Result<Vec<(u8, u32)>, String>>,
}
pub struct OutputBus(pub mpsc::Sender<Request>);

impl OutputBus {
    pub fn prepare(
        &self,
        game: String,
        routes: Vec<Route>,
        mixed_inputs: bool,
    ) -> Result<(Arc<()>, Vec<(u8, u32)>), String> {
        let lifetime = Arc::new(());
        if routes.is_empty() {
            return Ok((lifetime, Vec::new()));
        }
        if routes.len() > 4 {
            return Err("Quatre sorties Xbox maximum.".into());
        }
        let mut ids = std::collections::HashSet::new();
        let mut seats = std::collections::HashSet::new();
        for route in &routes {
            if !seats.insert(route.player) {
                return Err("Deux sorties utilisent le même joueur.".into());
            }
            route.validate()?;
            if !ids.insert((route.source, route.sony_path.as_deref())) {
                return Err("Deux joueurs utilisent la même entrée native.".into());
            }
        }
        let (reply, answer) = mpsc::channel();
        self.0
            .send(Request {
                game,
                mixed_inputs,
                routes,
                lifetime: Arc::downgrade(&lifetime),
                reply,
            })
            .map_err(|_| "Lecture des manettes natives indisponible.")?;
        let slots = answer
            .recv_timeout(Duration::from_secs(10))
            .map_err(|_| "La sortie Xbox ne répond pas.")??;
        Ok((lifetime, slots))
    }
}

#[cfg(windows)]
pub mod windows {
    use super::*;
    use crate::reconnect::{Candidate, Hardware, replacement};
    use gilrs::{
        Axis, Button, GamepadId, Gilrs,
        ff::{BaseEffect, BaseEffectType, Effect, EffectBuilder},
    };
    use std::collections::{HashMap, HashSet};
    use std::time::Instant;
    fn hardware(pad: &gilrs::Gamepad) -> Hardware {
        pad.vendor_id().zip(pad.product_id())
    }
    fn claim(pad: &gilrs::Gamepad) -> Option<u8> {
        if !pad.is_pressed(Button::Select) {
            return None;
        }
        let directions = [
            Button::DPadUp,
            Button::DPadRight,
            Button::DPadDown,
            Button::DPadLeft,
        ];
        let mut pressed = directions
            .iter()
            .enumerate()
            .filter(|(_, button)| pad.is_pressed(**button));
        let seat = pressed.next()?.0 as u8 + 1;
        pressed.next().is_none().then_some(seat)
    }
    use vigem_client::{Client, TargetId, XGamepad, Xbox360Wired};

    struct Output {
        route: Route,
        source: Option<GamepadId>,
        sony_live: bool,
        hardware: Hardware,
        choice: Option<(u64, bool, Instant)>,
        wait_release: bool,
        menu_release: bool,
        target: Xbox360Wired<Client>,
        last: Option<XGamepad>,
        feedback: Option<Feedback>,
        feedback_error: Option<String>,
    }

    impl Output {
        fn disconnect(&mut self, last_connection: u64, error: &mut impl FnMut(String)) -> bool {
            self.source = None;
            // An already connected controller must never silently take this seat.
            if self.route.sony_path.is_none() { self.route.source = last_connection; }
            self.feedback = None;
            self.choice = None;
            let neutral = XGamepad::default();
            if let Err(e) = self.target.update(&neutral) {
                error(format!("Sortie Xbox interrompue : {e}"));
                return false;
            }
            self.last = Some(neutral);
            error(format!(
                "Joueur {} déconnecté. Sa place est réservée.",
                self.route.player
            ));
            true
        }
    }

    enum Motors {
        Gilrs([Effect; 2]),
        Sony(crate::controller_led::GameRumble),
    }

    struct Feedback {
        notifications: std::pin::Pin<Box<vigem_client::XRequestNotification>>,
        motors: Motors,
        gain: f32,
    }

    impl Feedback {
        fn new(
            input: &mut Gilrs,
            source: GamepadId,
            target: &mut Xbox360Wired<Client>,
            gain: f32,
            path: Option<&str>,
        ) -> Result<Self, String> {
            let hardware = hardware(&input.gamepad(source));
            let ff = input.gamepad(source).is_ff_supported();
            let mut motor = |kind| -> Result<Effect, String> {
                let effect = EffectBuilder::new()
                    .gamepads(&[source])
                    .add_effect(BaseEffect {
                        kind,
                        ..Default::default()
                    })
                    .finish(input)
                    .map_err(|e| e.to_string())?;
                effect
                    .set_gain(0.)
                    .and_then(|_| effect.play())
                    .map_err(|e| e.to_string())?;
                Ok(effect)
            };
            let hid = path.map(|p| crate::controller_led::GameRumble::open(p, hardware));
            let motors = match hid {
                Some(Ok(writer)) => Motors::Sony(writer),
                Some(Err(e)) if !ff => return Err(e),
                _ => Motors::Gilrs([
                    motor(BaseEffectType::Strong {
                        magnitude: u16::MAX,
                    })?,
                    motor(BaseEffectType::Weak {
                        magnitude: u16::MAX,
                    })?,
                ]),
            };
            Self::subscribe(target, gain, motors)
        }

        fn sony(target: &mut Xbox360Wired<Client>, gain: f32, path: &str) -> Result<Self, String> {
            let writer = crate::controller_led::GameRumble::open(path, None)?;
            Self::subscribe(target, gain, Motors::Sony(writer))
        }

        fn subscribe(
            target: &mut Xbox360Wired<Client>,
            gain: f32,
            motors: Motors,
        ) -> Result<Self, String> {
            let mut notifications =
                Box::pin(target.request_notification().map_err(|e| e.to_string())?);
            notifications.as_mut().request();
            Ok(Self {
                notifications,
                motors,
                gain,
            })
        }

        fn update(&mut self) -> Result<(), String> {
            if let Motors::Sony(writer) = &self.motors {
                writer.check()?;
            }
            if let Some(message) = self
                .notifications
                .as_mut()
                .poll(false)
                .map_err(|e| e.to_string())?
            {
                let levels = [message.large_motor, message.small_motor];
                match &self.motors {
                    Motors::Sony(writer) => {
                        writer.set(levels.map(|v| (self.gain * f32::from(v)).round() as u8))?
                    }
                    Motors::Gilrs(effects) => {
                        for (effect, intensity) in effects.iter().zip(levels) {
                            effect
                                .set_gain(self.gain * f32::from(intensity) / 255.)
                                .map_err(|e| e.to_string())?;
                        }
                    }
                }
                self.notifications.as_mut().request();
            }
            Ok(())
        }
    }

    #[derive(Default)]
    pub struct Outputs {
        game: String,
        mixed_inputs: bool,
        pads: Vec<Output>,
        scanned: Option<Instant>,
        observed_connection: u64,
        lifetime: Weak<()>,
    }

    impl Outputs {
        pub fn publish_seats(&self, state: &SeatState) -> Option<String> {
            let next = if self.lifetime.upgrade().is_none() {
                SessionSeats::default()
            } else {
                SessionSeats {
                    game: self.game.clone(),
                    seats: self
                        .pads
                        .iter()
                        .map(|p| SessionSeat {
                            player: p.route.player,
                            connected: p.source.is_some() || p.sony_live,
                        })
                        .collect(),
                }
            };
            let mut last = state.lock().ok()?;
            if *last == next {
                return None;
            }
            let lost = crate::reconnect::needs_session_menu(
                last.game == next.game,
                self.mixed_inputs,
                last.seats.iter().filter(|s| s.connected).count(),
                next.seats.iter().filter(|s| s.connected).count(),
                next.seats.len(),
            );
            *last = next;
            lost.then(|| self.game.clone())
        }

        pub fn open(
            &mut self,
            req: &Request,
            input: &mut Gilrs,
            ids: &HashMap<GamepadId, u64>,
        ) -> Result<Vec<(u8, u32)>, String> {
            if self.lifetime.upgrade().is_some() {
                return Err("Une session utilise déjà les manettes virtuelles.".into());
            }
            self.pads.clear();
            let mut pads = Vec::new();
            let mut slots = Vec::new();
            for route in &req.routes {
                let source = if let Some(path) = route.sony_path.as_deref() {
                    if crate::sony_guide::controls(path).is_none() {
                        return Err(format!(
                            "J{} · Signal PlayStation perdu. Reconnectez la manette avant de jouer.",
                            route.player
                        ));
                    }
                    None
                } else {
                    Some(ids.iter().find(|(_, v)| **v == route.source)
                        .map(|(k, _)| *k)
                        .filter(|id| input.gamepad(*id).is_connected())
                        .ok_or("Entrée déconnectée. Sélectionnez à nouveau la manette dans Matériel.")?)
                };
                let client = Client::connect().map_err(|e| {
                    format!(
                        "ViGEmBus indisponible. Vérifiez le pilote Xbox virtuel sous Windows : {e}"
                    )
                })?;
                let mut target = Xbox360Wired::new(client, TargetId::XBOX360_WIRED);
                target
                    .plugin()
                    .and_then(|_| target.wait_ready())
                    .map_err(|e| format!("Connexion Xbox refusée : {e}"))?;
                if let Ok(slot @ 0..=3) = target.get_user_index() {
                    slots.push((route.player, slot));
                }
                let feedback = if route.rumble_gain <= 0. {
                    None
                } else if let Some(id) = source {
                    (route.rumble_path.is_some() || input.gamepad(id).is_ff_supported()).then(
                        || {
                            Feedback::new(
                                input,
                                id,
                                &mut target,
                                route.rumble_gain,
                                route.rumble_path.as_deref(),
                            )
                        },
                    )
                } else {
                    route
                        .rumble_path
                        .as_deref()
                        .map(|path| Feedback::sony(&mut target, route.rumble_gain, path))
                };
                let (feedback, feedback_error) = match feedback.transpose() {
                    Ok(active) => (active, None),
                    Err(e) => (
                        None,
                        Some(format!("Vibration de J{} indisponible : {e}", route.player)),
                    ),
                };
                pads.push(Output {
                    route: {
                        let mut saved = route.clone();
                        let model = source.and_then(|id| hardware(&input.gamepad(id)));
                        if input
                            .gamepads()
                            .filter(|(_, pad)| hardware(pad) == model)
                            .count()
                            != 1
                        {
                            saved.auto_reconnect = false;
                        }
                        saved
                    },
                    source,
                    sony_live: route.sony_path.is_some(),
                    hardware: source.and_then(|id| hardware(&input.gamepad(id))),
                    choice: None,
                    wait_release: false,
                    menu_release: false,
                    target,
                    last: None,
                    feedback,
                    feedback_error,
                });
            }
            self.game = req.game.clone();
            self.mixed_inputs = req.mixed_inputs;
            self.lifetime = req.lifetime.clone();
            self.pads = pads;
            Ok(slots)
        }

        fn reconnect(
            &mut self,
            input: &mut Gilrs,
            ids: &HashMap<GamepadId, u64>,
            error: &mut impl FnMut(String),
        ) {
            let occupied: HashSet<_> = self
                .pads
                .iter()
                .filter_map(|p| p.source.map(|_| p.route.source))
                .collect();
            let mut devices: Vec<_> = input
                .gamepads()
                .filter_map(|(id, pad)| {
                    let native = *ids.get(&id)?;
                    let seat = claim(&pad).filter(|seat| {
                        // A virtual output can echo another player's remapped buttons.
                        let mask = 0x20 | [1, 8, 2, 4][(*seat - 1) as usize];
                        !self
                            .pads
                            .iter()
                            .filter_map(|p| p.last)
                            .any(|r| r.buttons.raw & mask == mask)
                    });
                    Some(Candidate {
                        id: native,
                        hardware: hardware(&pad),
                        claim: seat,
                        occupied: occupied.contains(&native),
                    })
                })
                .collect();
            let now = Instant::now();
            for out in &mut self.pads {
                // A paired HID seat may only resume on its own physical path.
                if out.route.sony_path.is_some() {
                    continue;
                }
                if devices
                    .iter()
                    .filter(|d| d.hardware == out.hardware)
                    .count()
                    > 1
                {
                    out.route.auto_reconnect = false;
                }
                if out.source.is_some() {
                    continue;
                }
                let Some((candidate, manual)) = replacement(
                    &devices,
                    out.route.source,
                    out.hardware,
                    out.route.auto_reconnect,
                    out.route.player,
                ) else {
                    out.choice = None;
                    continue;
                };
                if out
                    .choice
                    .is_none_or(|(id, was_manual, _)| id != candidate || was_manual != manual)
                {
                    out.choice = Some((candidate, manual, now));
                    continue;
                }
                if out
                    .choice
                    .is_none_or(|(_, _, start)| start.elapsed() < Duration::from_secs(1))
                {
                    continue;
                }
                let Some((&id, _)) = ids.iter().find(|(_, n)| **n == candidate) else {
                    continue;
                };
                out.route.source = candidate;
                out.source = Some(id);
                out.hardware = hardware(&input.gamepad(id));
                out.wait_release = true;
                if manual {
                    out.route.rumble_path = None;
                    // The claim identifies the new source for this connection only.
                    out.route.auto_reconnect = false;
                }
                out.choice = None;
                if let Some(d) = devices.iter_mut().find(|d| d.id == candidate) {
                    d.occupied = true;
                }
                let path = out.route.rumble_path.as_deref().filter(|path| {
                    !manual
                        && out.route.auto_reconnect
                        && out.hardware.is_some()
                        && crate::controller_led::emulator_inputs(&[(
                            out.route.player,
                            (*path).to_owned(),
                        )])
                        .is_ok_and(|(pads, _, _)| {
                            pads.iter()
                                .any(|p| out.hardware == Some((0x054c, p.product)))
                        })
                });
                if out.route.rumble_gain > 0.
                    && (path.is_some() || input.gamepad(id).is_ff_supported())
                {
                    match Feedback::new(input, id, &mut out.target, out.route.rumble_gain, path) {
                        Ok(feedback) => out.feedback = Some(feedback),
                        Err(e) => error(format!("Vibration indisponible après reconnexion : {e}")),
                    }
                }
            }
        }

        pub fn disconnected(
            &mut self,
            gid: u64,
            last_connection: u64,
            mut error: impl FnMut(String),
        ) {
            self.pads.retain_mut(|out| {
                out.source.is_none()
                    || out.route.source != gid
                    || out.disconnect(last_connection, &mut error)
            });
        }

        pub fn update(
            &mut self,
            input: &mut Gilrs,
            ids: &HashMap<GamepadId, u64>,
            last_connection: u64,
            mut error: impl FnMut(String),
        ) {
            if self.lifetime.upgrade().is_none() {
                self.pads.clear();
                return;
            }
            if self.pads.is_empty() {
                return;
            }
            let check_waiting = self
                .pads
                .iter()
                .any(|o| o.source.is_none() && o.route.sony_path.is_none())
                && self
                    .scanned
                    .is_none_or(|t| t.elapsed() >= Duration::from_millis(100));
            if self.observed_connection != last_connection || check_waiting {
                self.reconnect(input, ids, &mut error);
                self.observed_connection = last_connection;
                self.scanned = Some(Instant::now());
            }
            self.pads.retain_mut(|out| {
                if let Some(message) = out.feedback_error.take() {
                    error(message);
                }
                let (values, axes) = if let Some(path) = out.route.sony_path.as_deref() {
                    let Some(state) = crate::sony_guide::controls(path) else {
                        if !out.sony_live {
                            return true;
                        }
                        out.sony_live = false;
                        return out.disconnect(last_connection, &mut error);
                    };
                    if !out.sony_live {
                        out.sony_live = true;
                        out.wait_release = true;
                        if let Some(path) = out
                            .route
                            .rumble_path
                            .as_deref()
                            .filter(|_| out.route.rumble_gain > 0.)
                        {
                            match Feedback::sony(&mut out.target, out.route.rumble_gain, path) {
                                Ok(feedback) => out.feedback = Some(feedback),
                                Err(e) => {
                                    error(format!("Vibration indisponible après reconnexion : {e}"))
                                }
                            }
                        }
                    }
                    (state.buttons, state.axes)
                } else {
                    let Some(source) = out.source else {
                        return true;
                    };
                    let pad = input.gamepad(source);
                    if !pad.is_connected() || ids.get(&source) != Some(&out.route.source) {
                        return out.disconnect(last_connection, &mut error);
                    }
                    use Button::*;
                    let values = [
                        South,
                        East,
                        West,
                        North,
                        LeftTrigger,
                        RightTrigger,
                        LeftTrigger2,
                        RightTrigger2,
                        Select,
                        Start,
                        LeftThumb,
                        RightThumb,
                        DPadUp,
                        DPadDown,
                        DPadLeft,
                        DPadRight,
                        Mode,
                    ]
                    .map(|b| pad.button_data(b).map_or(0., |v| v.value()));
                    (
                        values,
                        [
                            pad.value(Axis::LeftStickX),
                            -pad.value(Axis::LeftStickY),
                            pad.value(Axis::RightStickX),
                            -pad.value(Axis::RightStickY),
                        ],
                    )
                };
                if let Some(feedback) = &mut out.feedback {
                    if let Err(e) = feedback.update() {
                        error(format!("Retour de vibration interrompu : {e}"));
                        out.feedback = None;
                    }
                }
                let (bits, left_trigger, right_trigger) = out.route.digital_and_triggers(values);
                let [lx, ly, rx, ry] = out.route.sticks(axes);
                if out.wait_release {
                    if values.iter().any(|v| *v > 0.2)
                        || [lx, ly, rx, ry].iter().any(|v| v.unsigned_abs() > 7000)
                    {
                        return true;
                    }
                    out.wait_release = false;
                }
                let report = XGamepad {
                    buttons: vigem_client::XButtons(bits),
                    left_trigger,
                    right_trigger,
                    thumb_lx: lx,
                    thumb_ly: ly,
                    thumb_rx: rx,
                    thumb_ry: ry,
                };
                let menu = crate::recall::desktop::menu_open();
                if menu {
                    out.menu_release = true;
                } else if !values.iter().any(|&v| v > 0.2)
                    && [lx, ly, rx, ry].iter().all(|v| v.unsigned_abs() < 7000)
                {
                    out.menu_release = false;
                }
                let report = if out.menu_release {
                    XGamepad::default()
                } else {
                    report
                };
                if out.last != Some(report) {
                    if let Err(e) = out.target.update(&report) {
                        error(format!("Sortie Xbox interrompue : {e}"));
                        return false;
                    }
                    out.last = Some(report);
                }
                true
            });
        }
    }
}
