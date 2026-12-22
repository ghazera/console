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

#[derive(Default)]
struct Sample {
    controls: Option<(Instant, crate::guide::SonyInput)>,
    power: Option<(Instant, GamepadPower)>,
    sticks: Option<(Instant, bool)>,
}
static READINGS: LazyLock<Mutex<HashMap<String, Sample>>> = LazyLock::new(Default::default);

pub fn controls(path: &str) -> Option<crate::guide::SonyInput> {
    let cache = READINGS.lock().ok()?;
    let (at, input) = cache.get(path)?.controls?;
    (at.elapsed() < Duration::from_millis(300)).then_some(input)
}

pub fn active_paths() -> Vec<String> {
    let Ok(cache) = READINGS.lock() else {
        return vec![];
    };
    cache
        .iter()
        .filter(|(_, s)| {
            s.controls
                .is_some_and(|(t, _)| t.elapsed() < Duration::from_millis(300))
        })
        .map(|(key, _)| key.clone())
        .collect()
}

pub fn power(path: &str) -> Option<GamepadPower> {
    let cache = READINGS.lock().ok()?;
    let (at, level) = cache.get(path)?.power.as_ref()?;
    (at.elapsed() < Duration::from_secs(8)).then(|| level.clone())
}

pub fn sticks(path: &str) -> Option<bool> {
    let cache = READINGS.lock().ok()?;
    let (at, pressed) = cache.get(path)?.sticks?;
    (at.elapsed() < Duration::from_millis(300)).then_some(pressed)
}

// One reader across the console and game sessions. Only cache fresh samples.
pub fn listen() -> Arc<AtomicBool> {
    let signal = Arc::new(AtomicBool::new(false));
    let session = Arc::downgrade(&signal);
    std::thread::spawn(move || {
        let mut pads: HashMap<CString, (u16, bool, hidapi::HidDevice, ButtonEdge)> = HashMap::new();
        let mut scan = Instant::now();
        let mut packet = [0; 547];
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
                                (
                                    info.product_id(),
                                    crate::controller_led::bluetooth(info),
                                    device,
                                    ButtonEdge::default(),
                                ),
                            );
                        }
                    }
                }
                scan = Instant::now() + Duration::from_secs(3);
            }
            pads.retain(|path, (product, bt, device, edge)| {
                let mut sample = None;
                let mut sticks = None;
                let mut controls = None;
                for _ in 0..64 {
                    match device.read_timeout(&mut packet, 0) {
                        Ok(0) => break,
                        Ok(n) => {
                            if let Some(held) = crate::guide::pairing_held(*product, &packet[..n]) {
                                sticks = Some(held);
                                controls = crate::guide::sony_input(*product, &packet[..n]);
                            }
                            if let Some(level) =
                                crate::guide::sony_power(*product, &packet[..n], *bt)
                            {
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
                            if let Ok(mut cache) = READINGS.lock() {
                                cache.remove(path.to_string_lossy().as_ref());
                            }
                            return false;
                        }
                    }
                }
                if (sticks.is_some() || sample.is_some())
                    && let Ok(mut cache) = READINGS.lock()
                {
                    let state = cache
                        .entry(path.to_string_lossy().into_owned())
                        .or_default();
                    let now = Instant::now();
                    if let Some(value) = sample {
                        state.power = Some((now, value));
                    }
                    if let Some(value) = sticks {
                        state.sticks = Some((now, value));
                        state.controls = controls.map(|input| (now, input));
                    }
                }
                true
            });
            std::thread::sleep(Duration::from_millis(16));
        }
    });
    signal
}
