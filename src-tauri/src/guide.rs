// Offsets for left X, face buttons and analogue L2. The simple Bluetooth
// layout is shared, even when Windows pads it to a longer report size.
fn layout(product: u16, packet: &[u8]) -> Option<(usize, usize, usize)> {
    match (product, *packet.first()?, packet.len()) {
        (0x05c4 | 0x09cc, 1, 10 | 64..) | (0x0ce6 | 0x0df2, 1, 10 | 78) => Some((1, 5, 8)),
        (0x05c4 | 0x09cc, 0x11..=0x19, 78..) if packet[1] & 0x80 != 0 => Some((3, 7, 10)),
        (0x0ce6 | 0x0df2, 1, 64) => Some((1, 8, 5)),
        (0x0ce6 | 0x0df2, 0x31, 78) => Some((2, 9, 6)),
        _ => None,
    }
}

pub(crate) fn sony_guide(product: u16, packet: &[u8]) -> Option<bool> {
    let (_, buttons, _) = layout(product, packet)?;
    Some(packet[buttons + 2] & 1 != 0)
}

pub fn pairing_held(product: u16, packet: &[u8]) -> Option<bool> {
    let (_, buttons, _) = layout(product, packet)?;
    Some(packet[buttons + 1] & 0xc0 == 0xc0)
}

#[derive(Clone, Copy)]
pub struct SonyInput {
    pub axes: [f32; 4],
    pub buttons: [f32; 17],
}

// Use the same physical layout as the standard Gamepad API before applying
// the player's calibration and per-game remap. Reserve PS for the console.
pub fn sony_input(product: u16, packet: &[u8]) -> Option<SonyInput> {
    let (stick, face, trigger) = layout(product, packet)?;
    let axes = std::array::from_fn(|i| match packet[stick + i] {
        127 | 128 => 0.,
        v => (f32::from(v) - 127.5) / 127.5,
    });
    let [a, b] = [packet[face], packet[face + 1]];
    let hat = a & 15;
    let down = |v: bool| if v { 1.0 } else { 0.0 };
    let buttons = [
        down(a & 32 != 0),
        down(a & 64 != 0),
        down(a & 16 != 0),
        down(a & 128 != 0),
        down(b & 1 != 0),
        down(b & 2 != 0),
        f32::from(packet[trigger]) / 255.,
        f32::from(packet[trigger + 1]) / 255.,
        down(b & 16 != 0),
        down(b & 32 != 0),
        down(b & 64 != 0),
        down(b & 128 != 0),
        down(matches!(hat, 7 | 0 | 1)),
        down(matches!(hat, 3..=5)),
        down(matches!(hat, 5..=7)),
        down(matches!(hat, 1..=3)),
        0.,
    ];
    Some(SonyInput { axes, buttons })
}

#[test]
fn xbox_layout_preserves_sony_face_buttons_hat_sticks_and_trigger_pressure() {
    for (product, id, length, stick, face, trigger) in [
        (0x09cc, 1, 10, 1, 5, 8),
        (0x05c4, 1, 64, 1, 5, 8),
        (0x09cc, 0x11, 547, 3, 7, 10),
        (0x0ce6, 1, 64, 1, 8, 5),
        (0x0df2, 0x31, 78, 2, 9, 6),
    ] {
        let mut bytes = vec![0; length];
        bytes[0] = id;
        bytes[1] = 0x80;
        bytes[stick..stick + 4].copy_from_slice(&[0, 255, 255, 0]);
        bytes[face..face + 3].copy_from_slice(&[0x31, 0x61, 1]);
        bytes[trigger] = 127;
        bytes[trigger + 1] = 255;
        let sample = sony_input(product, &bytes).unwrap();
        assert_eq!(sample.axes, [-1., 1., 1., -1.]);
        assert_eq!(
            sample.buttons,
            [
                1.,
                0.,
                1.,
                0.,
                1.,
                0.,
                127. / 255.,
                1.,
                0.,
                1.,
                1.,
                0.,
                1.,
                0.,
                0.,
                1.,
                0.
            ]
        );
        assert!(sony_input(product, &bytes[..9]).is_none());
    }
}

pub fn sony_power(
    product: u16,
    packet: &[u8],
    bluetooth: bool,
) -> Option<crate::models::GamepadPower> {
    use crate::models::GamepadPower::*;
    match (product, *packet.first()?, packet.len(), bluetooth) {
        (0x05c4 | 0x09cc, 1, 64, false) => ds4_level(packet[30]),
        (0x05c4 | 0x09cc, _, _, true) => ds4_power(product, packet),
        (0x0ce6 | 0x0df2, 1, 64, false) | (0x0ce6 | 0x0df2, 0x31, 78.., true) => {
            let status = packet[53 + usize::from(bluetooth)];
            let percent = ((status & 15) * 10 + 5).min(100);
            match status >> 4 {
                0 => Some(Discharging(percent)),
                1 => Some(Charging(percent)),
                2 => Some(Charged),
                _ => None,
            }
        }
        _ => None,
    }
}

#[test]
fn sticks_and_power_follow_the_transport_and_model() {
    use crate::models::GamepadPower::*;
    for (pid, id, n, buttons, level, bt) in [
        (0x05c4, 1, 64, 6, 30, false),
        (0x09cc, 0x11, 547, 8, 32, true),
        (0x0ce6, 1, 64, 9, 53, false),
        (0x0df2, 0x31, 78, 10, 54, true),
    ] {
        let mut data = vec![0; n];
        data[0] = id;
        data[1] = 0x80;
        data[buttons] = 0x40;
        assert_eq!(pairing_held(pid, &data), Some(false));
        data[buttons] |= 0x80;
        assert_eq!(pairing_held(pid, &data), Some(true));
        data[level] = 0x16;
        assert_eq!(sony_power(pid, &data, bt), Some(Charging(65)));
        assert_eq!(sony_power(pid, &data[..9], bt), None);
        assert_eq!(sony_power(pid, &data, !bt), None);
    }
    let mut simple = [0; 78];
    simple[0] = 1;
    simple[6] = 0xc0;
    assert_eq!(pairing_held(0x09cc, &simple), Some(true));
    assert_eq!(sony_power(0x09cc, &simple, true), None);
}

/// DualShock 4 enhanced Bluetooth report: two transport bytes, then
/// the common state block. The short/padded 0x01 report has no charge data.
pub fn ds4_power(product: u16, packet: &[u8]) -> Option<crate::models::GamepadPower> {
    if !matches!(product, 0x05c4 | 0x09cc)
        || packet.len() < 78
        || !matches!(packet[0], 0x11..=0x19)
        || packet[1] & 0x80 == 0
    {
        return None;
    }
    ds4_level(packet[32])
}

fn ds4_level(status: u8) -> Option<crate::models::GamepadPower> {
    use crate::models::GamepadPower::*;
    let level = status & 15;
    match (status & 16 != 0, level) {
        (true, 11) => Some(Charged),
        (true, 0..=10) => Some(Charging((level * 10 + 5).min(100))),
        (false, 0..=10) => Some(Discharging((level * 10 + 5).min(100))),
        _ => None,
    }
}

#[test]
fn ds4_power_requires_a_full_wireless_packet() {
    use crate::models::GamepadPower::*;
    let mut packet = [0; 78];
    packet[0] = 0x11;
    packet[1] = 0x80;
    for (status, expected) in [
        (0, Some(Discharging(5))),
        (8, Some(Discharging(85))),
        (10, Some(Discharging(100))),
        (0x15, Some(Charging(55))),
        (0x1b, Some(Charged)),
        (0x1f, None),
    ] {
        packet[32] = status;
        assert_eq!(ds4_power(0x09cc, &packet), expected);
    }
    assert!(ds4_power(0x05c4, &packet[..33]).is_none());
    packet[32] = 7;
    assert!(ds4_power(0x0ce6, &packet).is_none());
    packet[0] = 1;
    assert!(ds4_power(0x05c4, &packet).is_none());
}

/// A newly opened device may already have the button held.
#[derive(Default)]
pub struct ButtonEdge(Option<bool>);
impl ButtonEdge {
    pub fn pressed(&mut self, down: bool) -> bool {
        self.0.replace(down) == Some(false) && down
    }
}

/// A physical press can arrive through HID, gilrs and XInput on different ticks.
#[derive(Default)]
pub struct ShortcutGate(Option<std::time::Instant>);
impl ShortcutGate {
    pub fn accept(&mut self, pressed: bool, now: std::time::Instant) -> bool {
        if !pressed
            || self.0.is_some_and(|last| {
                now.duration_since(last) < std::time::Duration::from_millis(300)
            })
        {
            return false;
        }
        self.0 = Some(now);
        true
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn ps_is_independent_of_touchpad_mute_and_packet_counter() {
        for (pid, id, len, offset) in [
            (0x05c4, 1, 64, 7),
            (0x09cc, 1, 10, 7),
            (0x09cc, 1, 78, 7),
            (0x09cc, 0x11, 78, 9),
            (0x09cc, 1, 128, 7),
            (0x05c4, 0x19, 128, 9),
            (0x0ce6, 1, 64, 10),
            (0x0ce6, 1, 10, 7),
            (0x0ce6, 1, 78, 7),
            (0x0df2, 0x31, 78, 11),
        ] {
            let mut packet = vec![0xff; len];
            packet[0] = id;
            packet[offset] = 0xfe;
            assert_eq!(sony_guide(pid, &packet), Some(false));
            packet[offset] |= 1;
            assert_eq!(sony_guide(pid, &packet), Some(true));
        }
        assert_eq!(sony_guide(0x09cc, &[]), None);
        assert_eq!(sony_guide(0x09cc, &[0x11; 10]), None);
        assert_eq!(sony_guide(0x09cc, &[0x11; 78]), None);
        assert_eq!(sony_guide(0x09cc, &[0x31; 78]), None);
        assert_eq!(sony_guide(0x1234, &[1; 64]), None);
    }
    #[test]
    fn native_sources_reporting_one_tap_only_toggle_once() {
        let start = std::time::Instant::now();
        let mut gate = ShortcutGate::default();
        for (ms, pulse, accepted) in [
            (0, false, false),
            (10, true, true),
            (35, true, false),
            (90, true, false),
            (200, false, false),
            (400, true, true),
        ] {
            assert_eq!(
                gate.accept(pulse, start + std::time::Duration::from_millis(ms)),
                accepted
            );
        }
    }

    #[test]
    fn held_at_connect_or_resume_waits_for_release() {
        let mut edge = ButtonEdge::default();
        for (down, pressed) in [
            (true, false),
            (true, false),
            (false, false),
            (true, true),
            (true, false),
            (false, false),
            (true, true),
        ] {
            assert_eq!(edge.pressed(down), pressed);
        }
    }
}
