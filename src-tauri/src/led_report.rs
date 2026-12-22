/// Windows pads interrupt writes to the longest output report in the descriptor.
pub fn check_write_count(expected: usize, written: usize) -> Result<(), String> {
    if written < expected {
        return Err(format!("Écriture HID incomplète ({written}/{expected} octets)."));
    }
    Ok(())
}

/// The swatches use sRGB. The LED channels receive linear intensities.
pub fn lightbar_rgb(srgb: [u8; 3]) -> [u8; 3] {
    srgb.map(|channel| {
        let value = f64::from(channel) / 255.0;
        let linear = if value <= 0.04045 {
            value / 12.92
        } else {
            ((value + 0.055) / 1.055).powf(2.4)
        };
        (linear * 255.0).round() as u8
    })
}

pub fn color_report(product: u16, rgb: [u8; 3]) -> Result<Vec<u8>, String> {
    match product {
        0x05c4 | 0x09cc => {
            let mut b = vec![0; 32]; b[0] = 0x05; b[1] = 0x02;
            b[6..9].copy_from_slice(&rgb); Ok(b)
        }
        0x0ce6 | 0x0df2 => {
            let mut b = vec![0; 48]; b[0] = 0x02; b[2] = 0x04;
            b[45..48].copy_from_slice(&rgb); Ok(b)
        }
        _ => Err("Barre lumineuse non prise en charge.".into()),
    }
}

pub fn supports(product: u16, _bluetooth: bool) -> bool {
    matches!(product, 0x05c4 | 0x09cc | 0x0ce6 | 0x0df2)
}

// HIDP output prefix 0xa2 is included in the Bluetooth CRC but not sent in the report.
fn seal_bluetooth(report: &mut [u8]) {
    let mut crc = 0xffff_ffffu32;
    let payload_len = report.len() - 4;
    for byte in std::iter::once(&0xa2).chain(report[..payload_len].iter()) {
        crc ^= *byte as u32;
        for _ in 0..8 { crc = (crc >> 1) ^ (0xedb8_8320 & (0u32.wrapping_sub(crc & 1))); }
    }
    report[payload_len..].copy_from_slice(&(!crc).to_le_bytes());
}

// Output report 0x31 shares the 47-byte common payload with USB, at byte 3.
pub fn dualsense_bt_light(sequence: u8, color: Option<[u8; 3]>) -> Vec<u8> {
    let mut report = vec![0; 78];
    report[..3].copy_from_slice(&[0x31, (sequence & 15) << 4, 0x10]);
    if let Some(rgb) = color {
        report[4] = 0x04;
        report[47..50].copy_from_slice(&rgb);
    } else {
        // Release the controller's Bluetooth startup light animation.
        report[41] = 0x02;
        report[44] = 0x02;
    }
    seal_bluetooth(&mut report);
    report
}

pub fn light_report(product:u16, bluetooth:bool, rgb:[u8;3]) -> Result<Vec<u8>,String> {
    if !bluetooth {return color_report(product,rgb);}
    let mut b=ds4_report(product,true)?;
    b[3]=0x02; b[8..11].copy_from_slice(&rgb); seal_bluetooth(&mut b); Ok(b)
}
fn ds4_report(product:u16, bluetooth:bool) -> Result<Vec<u8>,String> {
    if !matches!(product,0x05c4|0x09cc) {return Err("Sortie DualShock 4 non disponible sur ce modèle.".into());}
    let mut b=vec![0; if bluetooth {78} else {32}];
    b[0]=if bluetooth {0x11} else {0x05};
    // HID + CRC + 4 ms report interval, matching SDL HIDAPI.
    if bluetooth {b[1]=0xc4;}
    Ok(b)
}
// Ask for the full input stream without changing either motors or lightbar.
pub fn ds4_stream_request() -> Vec<u8> {
    let mut packet = vec![0; 78];
    packet[..2].copy_from_slice(&[0x11, 0xc4]);
    seal_bluetooth(&mut packet);
    packet
}
pub fn rumble_report(product:u16, bluetooth:bool, strong:u8, weak:u8, sequence:u8) -> Result<Vec<u8>,String> {
    if matches!(product, 0x0ce6 | 0x0df2) {
        let mut report = vec![0; if bluetooth { 78 } else { 48 }];
        let offset = if bluetooth {
            report[..3].copy_from_slice(&[0x31, (sequence & 15) << 4, 0x10]);
            3
        } else {
            report[0] = 0x02;
            1
        };
        // Compatible vibration + select the rumble motors instead of audio.
        report[offset] = 0x03;
        report[offset + 2] = weak;
        report[offset + 3] = strong;
        if bluetooth { seal_bluetooth(&mut report); }
        return Ok(report);
    }
    let mut b=ds4_report(product,bluetooth)?;
    let offset=if bluetooth {3} else {1};
    b[offset]=0x01; b[offset+3]=weak; b[offset+4]=strong;
    if bluetooth {seal_bluetooth(&mut b);}
    Ok(b)
}

// First-party DS4 revisions can expose both Bluetooth outputs. Use the long report
// only if the descriptor declares its 333-byte payload (excluding the report ID).
pub fn ds4_has_long_output(descriptor: &[u8]) -> bool {
    let (mut id, mut size, mut count) = (0, 0u32, 0u32);
    let mut saved = Vec::new();
    let mut bits = 0u32;
    let mut data = descriptor;
    while let Some((&prefix, rest)) = data.split_first() {
        if prefix == 0xfe {
            let Some(tail) = rest.first().and_then(|len| rest.get(2 + *len as usize..)) else { return false };
            data = tail;
            continue;
        }
        let length = [0, 1, 2, 4][usize::from(prefix & 3)];
        let Some((bytes, tail)) = rest.split_at_checked(length) else { return false };
        data = tail;
        let mut value = [0; 4];
        value[..length].copy_from_slice(bytes);
        let value = u32::from_le_bytes(value);
        match prefix & 0xfc {
            0x74 => size = value,
            0x84 => id = value,
            0x94 => count = value,
            0xa4 => saved.push((id, size, count)),
            0xb4 => {
                let Some(state) = saved.pop() else { return false };
                (id, size, count) = state;
            }
            0x90 if id == 0x15 => bits = bits.saturating_add(size.saturating_mul(count)),
            _ => {}
        }
    }
    bits == 333 * 8
}

pub fn ds4_long_stream_request() -> Vec<u8> {
    let mut packet = vec![0; 334];
    packet[..3].copy_from_slice(&[0x15, 0xc0, 0xa0]);
    seal_bluetooth(&mut packet);
    packet
}

pub fn ds4_long_rumble(strong: u8, weak: u8) -> Vec<u8> {
    let mut report = vec![0; 334];
    report[..5].copy_from_slice(&[0x15, 0xc0, 0xa0, 0x01, 0]);
    report[6] = weak;
    report[7] = strong;
    seal_bluetooth(&mut report);
    report
}

pub fn ds4_long_light(rgb: [u8; 3]) -> Vec<u8> {
    let mut report = vec![0; 334];
    report[..5].copy_from_slice(&[0x15, 0xc0, 0xa0, 0x02, 0]);
    report[8..11].copy_from_slice(&rgb);
    seal_bluetooth(&mut report);
    report
}
