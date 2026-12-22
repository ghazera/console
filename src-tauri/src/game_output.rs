// A route is scoped to one native connection and one launched session.
use serde::Deserialize;

#[derive(Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Route {
    pub source: u64,
    #[serde(default)]
    pub sony_path: Option<String>,
    pub player: u8,
    pub auto_reconnect: bool,
    #[serde(default)]
    pub rumble_path: Option<String>,
    pub rumble_gain: f32,
    pub buttons: [usize; 17],
    pub axis_x: usize,
    pub axis_y: usize,
    pub center_x: f32,
    pub center_y: f32,
    pub sensitivity: f32,
    pub deadzone: f32,
    pub invert_x: bool,
    pub invert_y: bool,
}

impl Route {
    pub fn validate(&self) -> Result<(), String> {
        if let Some(path) = self.sony_path.as_ref() {
            if path.is_empty() || self.source != 0 || self.rumble_path.as_ref().is_some_and(|p| p!=path) {
                return Err("Association PlayStation incohérente.".into());
            }
        }
        let mut used = [false; 17];
        for &source in &self.buttons {
            if source >= used.len() || used[source] {
                return Err(
                    "La sortie Xbox nécessite un mapping standard de 17 boutons distincts.".into(),
                );
            }
            used[source] = true;
        }
        if !(1..=4).contains(&self.player) || !(0.0..=1.0).contains(&self.rumble_gain)
            || self.axis_x >= 4
            || self.axis_y >= 4
            || self.axis_x == self.axis_y
            || !(-0.3..=0.3).contains(&self.center_x)
            || !(-0.3..=0.3).contains(&self.center_y)
            || !(0.5..=2.).contains(&self.sensitivity)
            || !(0.1..=0.8).contains(&self.deadzone)
        {
            return Err("Axes ou calibration incompatibles avec la sortie Xbox.".into());
        }
        Ok(())
    }

    pub fn digital_and_triggers(&self, values: [f32; 17]) -> (u16, u8, u8) {
        let mapped = self.buttons.map(|i| values[i]);
        let masks = [
            0x1000, 0x2000, 0x4000, 0x8000, 0x0100, 0x0200, 0, 0, 0x0020, 0x0010, 0x0040, 0x0080,
            1, 2, 4, 8, 0x0400,
        ];
        let bits =
            masks.into_iter().zip(mapped).fold(
                0,
                |bits, (mask, value)| {
                    if value >= 0.5 { bits | mask } else { bits }
                },
            );
        (
            bits,
            (mapped[6] * 255.).round() as u8,
            (mapped[7] * 255.).round() as u8,
        )
    }

    pub fn sticks(&self, axes: [f32; 4]) -> [i16; 4] {
        let adjust = |raw: f32, center: f32, invert: bool| {
            let value = ((raw - center) * self.sensitivity).clamp(-1., 1.);
            let scaled = ((value.abs() - self.deadzone) / (1. - self.deadzone)).max(0.);
            value.signum() * scaled * if invert { -1. } else { 1. }
        };
        let x = adjust(axes[self.axis_x], self.center_x, self.invert_x);
        let y = adjust(axes[self.axis_y], self.center_y, self.invert_y);
        // When the chosen axes come from the other stick, send the remaining
        // physical axes to the right stick so each axis has one destination.
        let mut order = [0, 1, 2, 3];
        order.swap(0, self.axis_x);
        let y_position = order.iter().position(|axis| *axis == self.axis_y).unwrap();
        order.swap(1, y_position);
        [x, -y, axes[order[2]], -axes[order[3]]]
            .map(|v| (v.clamp(-1., 1.) * i16::MAX as f32).round() as i16)
    }
}

#[derive(Default)]
pub struct RecallChord {
    since: Option<std::time::Instant>,
    fired: bool,
}

impl RecallChord {
    pub fn update(&mut self, held: bool, now: std::time::Instant) -> bool {
        if !held {
            self.since = None;
            self.fired = false;
            return false;
        }
        let start = *self.since.get_or_insert(now);
        if self.fired || now.duration_since(start) < std::time::Duration::from_millis(800) {
            return false;
        }
        self.fired = true;
        true
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn recall_requires_a_hold_and_release_before_the_next_toggle() {
        use std::time::{Duration,Instant};
        let mut chord=RecallChord::default();
        let start=Instant::now();
        let mut sample=|held,ms|chord.update(held,start+Duration::from_millis(ms));
        assert!(!sample(true,0));
        assert!(!sample(false,650));
        assert!(!sample(true,700));
        assert!(!sample(true,1499));
        assert!(sample(true,1500));
        assert!(!sample(true,2600));
        assert!(!sample(false,2650));
        assert!(!sample(true,2700));
        assert!(sample(true,3500));
    }

    #[test]
    fn game_axes_preserve_neutral_calibrate_swap_and_invert() {
        let mut route = Route {
            source: 1, sony_path: None, player: 1, auto_reconnect: true,
            rumble_path: None,
            rumble_gain: 0.5,
            buttons: std::array::from_fn(|i| i),
            axis_x: 1,
            axis_y: 0,
            center_x: 0.1,
            center_y: 0.,
            sensitivity: 2.,
            deadzone: 0.2,
            invert_x: true,
            invert_y: false,
        };
        assert!(route.validate().is_ok());
        assert_eq!(route.sticks([0.02, 0.12, 0., 0.]), [0; 4]);
        assert_eq!(
            route.sticks([-1., 1., 1., 1.]),
            [-32767, 32767, 32767, -32767]
        );
        route.axis_x = 2;
        route.axis_y = 3;
        assert_eq!(route.sticks([1., -1., 0.1, 0.]), [0, 0, 32767, 32767]);
        route.buttons.swap(0, 1);
        let mut values = [0.; 17];
        values[0] = 1.;
        values[6] = 0.5;
        values[7] = 1.;
        values[12] = 1.;
        assert_eq!(route.digital_and_triggers(values), (0x2001, 128, 255));
        route.buttons[0] = 0;
        assert!(route.validate().is_err());
    }
}
