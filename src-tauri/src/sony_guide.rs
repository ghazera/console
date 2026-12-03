use crate::guide::{ButtonEdge, sony_guide};
use std::{
    collections::HashMap,
    ffi::CString,
    sync::{
        Arc,
        atomic::{AtomicBool, Ordering},
    },
    time::{Duration, Instant},
};

// The session owns this latch. Dropping it closes the handles and stops the reader.
pub fn listen() -> Arc<AtomicBool> {
    let signal = Arc::new(AtomicBool::new(false));
    let session = Arc::downgrade(&signal);
    std::thread::spawn(move || {
        let mut pads: HashMap<CString, (u16, hidapi::HidDevice, ButtonEdge)> = HashMap::new();
        let mut scan = Instant::now();
        let mut packet = [0; 128];
        while session.strong_count() > 0 {
            if Instant::now() >= scan {
                if let Ok(api) = hidapi::HidApi::new() {
                    for info in api
                        .device_list()
                        .filter(|d| crate::controller_led::supported(d))
                    {
                        if !pads.contains_key(info.path())
                            && let Ok(device) = info.open_device(&api)
                        {
                            pads.insert(
                                info.path().to_owned(),
                                (info.product_id(), device, ButtonEdge::default()),
                            );
                        }
                    }
                }
                scan = Instant::now() + Duration::from_secs(3);
            }
            pads.retain(|_, (product, device, edge)| {
                for _ in 0..64 {
                    match device.read_timeout(&mut packet, 0) {
                        Ok(0) => break,
                        Ok(n) => {
                            if sony_guide(*product, &packet[..n])
                                .is_some_and(|down| edge.pressed(down))
                                && let Some(latch) = session.upgrade()
                            {
                                latch.store(true, Ordering::Release);
                            }
                        }
                        Err(_) => return false,
                    }
                }
                true
            });
            std::thread::sleep(Duration::from_millis(16));
        }
    });
    signal
}
