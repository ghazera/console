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

use crate::models::GamepadPower;
use std::sync::{LazyLock, Mutex};

static POWER: LazyLock<Mutex<HashMap<String, (Instant, GamepadPower)>>> =
    LazyLock::new(Default::default);

pub fn power(path: &str) -> Option<GamepadPower> {
    let cache = POWER.lock().ok()?;
    let (at, level) = cache.get(path)?;
    (at.elapsed() < Duration::from_secs(8)).then(|| level.clone())
}

// One reader across the console and game sessions. Only cache fresh samples.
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
                            if matches!(info.product_id(), 0x05c4 | 0x09cc)
                                && crate::controller_led::bluetooth(info)
                            {
                                crate::controller_led::enhance_ds4(&device);
                            }
                            pads.insert(
                                info.path().to_owned(),
                                (info.product_id(), device, ButtonEdge::default()),
                            );
                        }
                    }
                }
                scan = Instant::now() + Duration::from_secs(3);
            }
            pads.retain(|path, (product, device, edge)| {
                let mut sample = None;
                for _ in 0..64 {
                    match device.read_timeout(&mut packet, 0) {
                        Ok(0) => break,
                        Ok(n) => {
                            if let Some(level) = crate::guide::ds4_power(*product, &packet[..n]) {
                                sample = Some(level);
                            }
                            if sony_guide(*product, &packet[..n])
                                .is_some_and(|down| edge.pressed(down))
                                && let Some(latch) = session.upgrade()
                            {
                                latch.store(true, Ordering::Release);
                            }
                        }
                        Err(_) => {
                            if let Ok(mut cache) = POWER.lock() {
                                cache.remove(path.to_string_lossy().as_ref());
                            }
                            return false;
                        }
                    }
                }
                if let Some(level) = sample
                    && let Ok(mut cache) = POWER.lock()
                {
                    cache.insert(path.to_string_lossy().into_owned(), (Instant::now(), level));
                }
                true
            });
            std::thread::sleep(Duration::from_millis(16));
        }
    });
    signal
}
