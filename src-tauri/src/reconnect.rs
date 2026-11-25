// Native connection ids are allocated anew on each connection, even for the same USB port.
pub type Hardware = Option<(u16, u16)>;

pub struct Candidate {
    pub id: u64,
    pub hardware: Hardware,
    pub claim: Option<u8>,
    pub occupied: bool,
}

pub fn replacement(
    devices: &[Candidate],
    last_id: u64,
    model: Hardware,
    auto: bool,
    player: u8,
) -> Option<(u64, bool)> {
    let mut claims = devices
        .iter()
        .filter(|d| !d.occupied && d.claim == Some(player));
    if let Some(first) = claims.next() {
        return claims.next().is_none().then_some((first.id, true));
    }
    // ViGEm exposes this common Xbox VID/PID itself. Never use it as an automatic source.
    let (vendor, product) = model?;
    if !auto || vendor == 0 || product == 0 || model == Some((0x045e, 0x028e)) {
        return None;
    }
    let mut matches = devices.iter().filter(|d| d.hardware == model);
    let only = matches.next()?;
    (matches.next().is_none() && !only.occupied && only.claim.is_none() && only.id > last_id)
        .then_some((only.id, false))
}

#[cfg(test)]
mod tests {
    use super::*;
    fn pad(id: u64, claim: Option<u8>) -> Candidate {
        Candidate {
            id,
            hardware: Some((0x054c, 0x0ce6)),
            claim,
            occupied: false,
        }
    }
    #[test]
    fn reconnect_respects_ambiguity_opt_out_and_explicit_seat() {
        let sony = Some((0x054c, 0x0ce6));
        assert_eq!(
            replacement(&[pad(3, None)], 1, sony, true, 2),
            Some((3, false))
        );
        assert_eq!(replacement(&[pad(3, None)], 1, sony, false, 2), None);
        assert_eq!(replacement(&[pad(3, None)], 4, sony, true, 2), None);
        assert_eq!(
            replacement(&[pad(3, None), pad(4, None)], 1, sony, true, 2),
            None
        );
        assert_eq!(
            replacement(&[pad(3, None), pad(4, Some(2))], 1, sony, false, 2),
            Some((4, true))
        );
        assert_eq!(
            replacement(&[pad(3, Some(2)), pad(4, Some(2))], 1, sony, true, 2),
            None
        );
        let mut active = pad(3, Some(2));
        active.occupied = true;
        assert_eq!(replacement(&[active], 1, sony, true, 2), None);
        assert_eq!(replacement(&[pad(3, None)], 1, None, true, 2), None);
    }
}
