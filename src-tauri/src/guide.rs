// Sony's simple Bluetooth and enhanced USB/BT reports put PS at different offsets.
// Windows may pad a short Bluetooth report to the descriptor's maximum length.
pub(crate) fn sony_guide(product: u16, packet: &[u8]) -> Option<bool> {
    let offset = match (product, *packet.first()?, packet.len()) {
        (0x05c4 | 0x09cc, 0x01, 10 | 64..) => 7,
        (0x05c4 | 0x09cc, 0x11..=0x19, 78..) if packet[1] & 0x80 != 0 => 9,
        (0x0ce6 | 0x0df2, 0x01, 10 | 78) => 7,
        (0x0ce6 | 0x0df2, 0x01, 64) => 10,
        (0x0ce6 | 0x0df2, 0x31, 78) => 11,
        _ => return None,
    };
    Some(packet[offset] & 1 != 0)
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
