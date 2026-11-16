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
