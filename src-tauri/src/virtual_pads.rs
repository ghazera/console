use crate::game_output::Route;
use std::sync::{Arc, Weak, mpsc};
use std::time::Duration;

pub struct Request {
    pub routes: Vec<Route>,
    pub lifetime: Weak<()>,
    pub reply: mpsc::Sender<Result<(), String>>,
}
pub struct OutputBus(pub mpsc::Sender<Request>);

impl OutputBus {
    pub fn prepare(&self, routes: Vec<Route>) -> Result<Arc<()>, String> {
        let lifetime = Arc::new(());
        if routes.is_empty() {
            return Ok(lifetime);
        }
        if routes.len() > 4 {
            return Err("Quatre sorties Xbox maximum.".into());
        }
        let mut ids = std::collections::HashSet::new();
        for route in &routes {
            route.validate()?;
            if !ids.insert(route.source) {
                return Err("Deux joueurs utilisent la même entrée native.".into());
            }
        }
        let (reply, answer) = mpsc::channel();
        self.0
            .send(Request {
                routes,
                lifetime: Arc::downgrade(&lifetime),
                reply,
            })
            .map_err(|_| "Lecture des manettes natives indisponible.")?;
        answer
            .recv_timeout(Duration::from_secs(10))
            .map_err(|_| "La sortie Xbox ne répond pas.")??;
        Ok(lifetime)
    }
}

#[cfg(windows)]
pub mod windows {
    use super::*;
    use gilrs::{
        Axis, Button, GamepadId, Gilrs,
        ff::{BaseEffect, BaseEffectType, Effect, EffectBuilder},
    };
    use std::collections::HashMap;
    use vigem_client::{Client, TargetId, XGamepad, Xbox360Wired};

    struct Output {
        route: Route,
        source: GamepadId,
        target: Xbox360Wired<Client>,
        last: Option<XGamepad>,
        feedback: Option<Feedback>,
    }

    struct Feedback {
        notifications: std::pin::Pin<Box<vigem_client::XRequestNotification>>,
        motors: [Effect; 2],
        gain: f32,
    }

    impl Feedback {
        fn new(
            input: &mut Gilrs,
            source: GamepadId,
            target: &mut Xbox360Wired<Client>,
            gain: f32,
        ) -> Result<Self, String> {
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
            let motors = [
                motor(BaseEffectType::Strong {
                    magnitude: u16::MAX,
                })?,
                motor(BaseEffectType::Weak {
                    magnitude: u16::MAX,
                })?,
            ];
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
            if let Some(message) = self
                .notifications
                .as_mut()
                .poll(false)
                .map_err(|e| e.to_string())?
            {
                for (effect, intensity) in self
                    .motors
                    .iter()
                    .zip([message.large_motor, message.small_motor])
                {
                    effect
                        .set_gain(self.gain * f32::from(intensity) / 255.)
                        .map_err(|e| e.to_string())?;
                }
                self.notifications.as_mut().request();
            }
            Ok(())
        }
    }

    #[derive(Default)]
    pub struct Outputs {
        pads: Vec<Output>,
        lifetime: Weak<()>,
    }

    impl Outputs {
        pub fn open(
            &mut self,
            req: &Request,
            input: &mut Gilrs,
            ids: &HashMap<GamepadId, u64>,
        ) -> Result<(), String> {
            if self.lifetime.upgrade().is_some() {
                return Err("Une session utilise déjà les manettes virtuelles.".into());
            }
            self.pads.clear();
            let mut pads = Vec::new();
            for route in &req.routes {
                let source = ids
                    .iter()
                    .find(|(_, v)| **v == route.source)
                    .map(|(k, _)| *k)
                    .filter(|id| input.gamepad(*id).is_connected())
                    .ok_or(
                        "Entrée déconnectée. Sélectionnez à nouveau la manette dans Matériel.",
                    )?;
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
                let feedback = if route.rumble_gain > 0. && input.gamepad(source).is_ff_supported()
                {
                    Some(Feedback::new(
                        input,
                        source,
                        &mut target,
                        route.rumble_gain,
                    )?)
                } else {
                    None
                };
                pads.push(Output {
                    route: route.clone(),
                    source,
                    target,
                    last: None,
                    feedback,
                });
            }
            self.lifetime = req.lifetime.clone();
            self.pads = pads;
            Ok(())
        }

        pub fn update(
            &mut self,
            input: &Gilrs,
            ids: &HashMap<GamepadId, u64>,
            mut error: impl FnMut(String),
        ) {
            if self.lifetime.upgrade().is_none() {
                self.pads.clear();
                return;
            }
            self.pads.retain_mut(|out| {
                let pad = input.gamepad(out.source);
                if !pad.is_connected() || ids.get(&out.source) != Some(&out.route.source) {
                    error("Manette déconnectée. Sa sortie Xbox a été retirée.".into());
                    return false;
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
                if let Some(feedback) = &mut out.feedback {
                    if let Err(e) = feedback.update() {
                        error(format!("Retour de vibration interrompu : {e}"));
                        out.feedback = None;
                    }
                }
                let (bits, left_trigger, right_trigger) = out.route.digital_and_triggers(values);
                let [lx, ly, rx, ry] = out.route.sticks([
                    pad.value(Axis::LeftStickX),
                    -pad.value(Axis::LeftStickY),
                    pad.value(Axis::RightStickX),
                    -pad.value(Axis::RightStickY),
                ]);
                let report = XGamepad {
                    buttons: vigem_client::XButtons(bits),
                    left_trigger,
                    right_trigger,
                    thumb_lx: lx,
                    thumb_ly: ly,
                    thumb_rx: rx,
                    thumb_ry: ry,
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
