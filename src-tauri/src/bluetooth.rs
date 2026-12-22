use serde::Serialize;
use tauri::ipc::Channel;

#[derive(Clone, PartialEq, Serialize)]
pub struct Nearby {
    key: u32,
    name: String,
    ble: bool,
    paired: bool,
}

#[tauri::command]
pub async fn bluetooth_radio(app: tauri::AppHandle, enable: bool) -> Result<&'static str, String> {
    #[cfg(windows)]
    return win::worker(move || win::radio(&app, enable)).await;
    #[cfg(not(windows))]
    {
        let _ = (app, enable);
        Err("Le Bluetooth intégré nécessite Windows.".into())
    }
}

#[tauri::command]
pub async fn bluetooth_scan(session: String, updates: Channel<Vec<Nearby>>) -> Result<(), String> {
    #[cfg(windows)]
    {
        let scan = win::begin(session)?;
        win::worker(move || win::search(scan, updates)).await
    }
    #[cfg(not(windows))]
    {
        let _ = (session, updates);
        Err("La recherche Bluetooth nécessite Windows.".into())
    }
}

#[tauri::command]
pub fn bluetooth_stop(session: String) {
    #[cfg(windows)]
    win::stop(&session);
    #[cfg(not(windows))]
    let _ = session;
}

#[tauri::command]
pub async fn bluetooth_pair(
    app: tauri::AppHandle,
    session: String,
    key: u32,
) -> Result<(), String> {
    #[cfg(windows)]
    return win::worker(move || win::pair(&app, &session, key)).await;
    #[cfg(not(windows))]
    {
        let _ = (app, session, key);
        Err("L’association Bluetooth nécessite Windows.".into())
    }
}

#[cfg(windows)]
mod win {
    use super::*;
    use std::{
        collections::HashMap,
        sync::{
            Arc, Mutex,
            atomic::{AtomicBool, Ordering},
            mpsc,
        },
        time::{Duration, Instant},
    };
    use windows::{
        Devices::{
            Enumeration::{
                DeviceInformation, DeviceInformationKind, DeviceInformationUpdate,
                DevicePairingResultStatus as ResultStatus, DeviceWatcher, DeviceWatcherStatus,
            },
            Radios::{Radio, RadioAccessStatus as Access, RadioKind, RadioState},
        },
        Foundation::TypedEventHandler,
        Win32::System::WinRT::{RO_INIT_MULTITHREADED, RoInitialize, RoUninitialize},
        core::{Error, HSTRING},
    };

    type Result<T> = std::result::Result<T, String>;
    fn failure(e: Error) -> String {
        format!("Bluetooth indisponible dans Windows ({e}).")
    }
    struct Apartment;
    impl Drop for Apartment {
        fn drop(&mut self) {
            unsafe { RoUninitialize() }
        }
    }
    pub(super) async fn worker<T: Send + 'static>(
        task: impl FnOnce() -> Result<T> + Send + 'static,
    ) -> Result<T> {
        tauri::async_runtime::spawn_blocking(move || {
            // Balance each successful WinRT initialization on this worker thread.
            unsafe { RoInitialize(RO_INIT_MULTITHREADED) }.map_err(failure)?;
            let _apartment = Apartment;
            task()
        })
        .await
        .map_err(|e| e.to_string())?
    }

    // Only initiate operations that can display Windows consent UI on the main
    // thread. Waiting for completion there would block both the prompt and Xeeron.
    fn on_ui<T: Send + 'static>(
        app: &tauri::AppHandle,
        start: impl FnOnce() -> windows::core::Result<T> + Send + 'static,
    ) -> Result<T> {
        let (tx, rx) = mpsc::channel();
        app.run_on_main_thread(move || {
            let _ = tx.send(start());
        })
        .map_err(|e| e.to_string())?;
        rx.recv()
            .map_err(|_| "La fenêtre de Xeeron a été fermée.")?
            .map_err(failure)
    }

    fn allowed(status: Access) -> Result<()> {
        match status {
            Access::Allowed => Ok(()),
            Access::DeniedByUser => Err("Accès refusé. Autorisez le contrôle du Bluetooth dans Windows ou activez-le dans les paramètres.".into()),
            _ => Err("Windows bloque le contrôle du Bluetooth. Vérifiez le mode avion et les autorisations du PC.".into()),
        }
    }

    pub(super) fn radio(app: &tauri::AppHandle, enable: bool) -> Result<&'static str> {
        let radios = Radio::GetRadiosAsync()
            .and_then(|op| op.join())
            .map_err(failure)?;
        let mut off = None;
        let mut state = "absent";
        for r in radios {
            if r.Kind().map_err(failure)? != RadioKind::Bluetooth {
                continue;
            }
            match r.State().map_err(failure)? {
                RadioState::On => return Ok("on"),
                RadioState::Off => off = Some(r),
                _ => state = "blocked",
            }
        }
        let Some(r) = off else { return Ok(state) };
        if !enable {
            return Ok("off");
        }
        allowed(
            on_ui(app, Radio::RequestAccessAsync)?
                .join()
                .map_err(failure)?,
        )?;
        allowed(
            r.SetStateAsync(RadioState::On)
                .and_then(|op| op.join())
                .map_err(failure)?,
        )?;
        for _ in 0..25 {
            if r.State().map_err(failure)? == RadioState::On {
                return Ok("on");
            }
            std::thread::sleep(Duration::from_millis(200));
        }
        Err("Windows n’a pas confirmé l’activation. Vérifiez le Bluetooth puis actualisez.".into())
    }

    // Keep Windows device IDs local. Pairing accepts only a numbered result
    // from the current search, never an arbitrary endpoint from the webview.
    pub(super) struct Scan {
        id: String,
        closed: AtomicBool,
        targets: Mutex<HashMap<u32, DeviceInformation>>,
    }
    static ACTIVE: Mutex<Option<Arc<Scan>>> = Mutex::new(None);
    const EXPIRED: &str = "Cet appareil n’est plus disponible. Relancez la recherche.";

    pub(super) fn begin(id: String) -> Result<Arc<Scan>> {
        let scan = Arc::new(Scan {
            id,
            closed: AtomicBool::new(false),
            targets: Mutex::default(),
        });
        if let Some(old) = ACTIVE.lock().map_err(|_| EXPIRED)?.replace(scan.clone()) {
            old.closed.store(true, Ordering::Release);
        }
        Ok(scan)
    }
    pub(super) fn stop(id: &str) {
        if let Ok(mut active) = ACTIVE.lock() {
            if let Some(old) = active.take_if(|s| s.id == id) {
                old.closed.store(true, Ordering::Release);
            }
        }
    }
    enum Change {
        Add(DeviceInformation, bool),
        Update(DeviceInformationUpdate),
        Remove(DeviceInformationUpdate),
    }
    struct Watch(DeviceWatcher);
    impl Drop for Watch {
        fn drop(&mut self) {
            let _ = self.0.Stop();
        }
    }

    fn watch(ble: bool, tx: mpsc::Sender<Change>) -> windows::core::Result<Watch> {
        // Association endpoints include devices without an installed interface.
        let protocol = if ble {
            "bb7bb05e-5972-42b5-94fc-76eaa7084d49"
        } else {
            "e0cbf06c-cd8b-4647-bb8a-263b43f0f974"
        };
        let filter = HSTRING::from(format!(
            r#"System.Devices.Aep.ProtocolId:="{{{protocol}}}""#
        ));
        let watcher = DeviceInformation::CreateWatcherWithKindAqsFilterAndAdditionalProperties(
            &filter,
            None,
            DeviceInformationKind::AssociationEndpoint,
        )?;
        let add = tx.clone();
        watcher.Added(&TypedEventHandler::<DeviceWatcher, DeviceInformation>::new(
            move |_, d| {
                let _ = add.send(Change::Add(d.ok()?.clone(), ble));
                Ok(())
            },
        ))?;
        let update = tx.clone();
        watcher.Updated(
            &TypedEventHandler::<DeviceWatcher, DeviceInformationUpdate>::new(move |_, d| {
                let _ = update.send(Change::Update(d.ok()?.clone()));
                Ok(())
            }),
        )?;
        watcher.Removed(
            &TypedEventHandler::<DeviceWatcher, DeviceInformationUpdate>::new(move |_, d| {
                let _ = tx.send(Change::Remove(d.ok()?.clone()));
                Ok(())
            }),
        )?;
        watcher.Start()?;
        Ok(Watch(watcher))
    }

    struct Entry {
        key: u32,
        device: DeviceInformation,
        ble: bool,
    }
    impl Entry {
        fn display(&self) -> Option<Nearby> {
            let pairing = self.device.Pairing().ok()?;
            let paired = pairing.IsPaired().ok()?;
            if !paired && !pairing.CanPair().ok()? {
                return None;
            }
            let name = self.device.Name().ok()?.to_string();
            let name = name.trim();
            if name.is_empty() {
                return None;
            }
            Some(Nearby {
                key: self.key,
                name: name.to_owned(),
                ble: self.ble,
                paired,
            })
        }
    }

    pub(super) fn search(scan: Arc<Scan>, updates: Channel<Vec<Nearby>>) -> Result<()> {
        let (tx, rx) = mpsc::channel();
        let watchers = [
            watch(false, tx.clone()).map_err(failure)?,
            watch(true, tx).map_err(failure)?,
        ];
        let mut devices: HashMap<HSTRING, Entry> = HashMap::new();
        let mut next = 0;
        let mut last = vec![];
        let deadline = Instant::now() + Duration::from_secs(40);
        while Instant::now() < deadline && !scan.closed.load(Ordering::Acquire) {
            if watchers.iter().any(|w| {
                matches!(
                    w.0.Status(),
                    Err(_) | Ok(DeviceWatcherStatus::Aborted | DeviceWatcherStatus::Stopped)
                )
            }) {
                return Err(
                    "Recherche interrompue par Windows. Vérifiez le Bluetooth puis réessayez."
                        .into(),
                );
            }
            std::thread::sleep(Duration::from_millis(350));
            for change in rx.try_iter() {
                match change {
                    Change::Add(device, ble) => {
                        next += 1;
                        devices.insert(
                            device.Id().map_err(failure)?,
                            Entry {
                                key: next,
                                device,
                                ble,
                            },
                        );
                    }
                    Change::Update(update) => {
                        if let Some(entry) = devices.get(&update.Id().map_err(failure)?) {
                            let _ = entry.device.Update(&update);
                        }
                    }
                    Change::Remove(update) => {
                        devices.remove(&update.Id().map_err(failure)?);
                    }
                }
            }
            let mut list = Vec::new();
            let mut targets = HashMap::new();
            for entry in devices.values() {
                if let Some(shown) = entry.display() {
                    targets.insert(entry.key, entry.device.clone());
                    list.push(shown);
                }
            }
            list.sort_by_key(|d| d.key);
            if list != last {
                *scan.targets.lock().map_err(|_| EXPIRED)? = targets;
                updates.send(list.clone()).map_err(|_| EXPIRED)?;
                last = list;
            }
        }
        Ok(())
    }

    pub(super) fn pair(app: &tauri::AppHandle, id: &str, key: u32) -> Result<()> {
        let device = ACTIVE
            .lock()
            .map_err(|_| EXPIRED)?
            .as_ref()
            .filter(|s| s.id == id)
            .and_then(|s| s.targets.lock().ok()?.get(&key).cloned())
            .ok_or(EXPIRED)?;
        let pairing = device.Pairing().map_err(failure)?;
        if pairing.IsPaired().map_err(failure)? {
            return Ok(());
        }
        if !pairing.CanPair().map_err(failure)? {
            return Err(EXPIRED.into());
        }
        let result = on_ui(app, move || pairing.PairAsync())?
            .join()
            .map_err(failure)?;
        match result.Status().map_err(failure)? {
            ResultStatus::Paired | ResultStatus::AlreadyPaired => Ok(()),
            ResultStatus::PairingCanceled => Err("Association annulée dans Windows.".into()),
            ResultStatus::AccessDenied | ResultStatus::AuthenticationNotAllowed => {
                Err("Windows a refusé l’association. Vérifiez les autorisations Bluetooth.".into())
            }
            ResultStatus::AuthenticationTimeout => {
                Err("Délai dépassé. Remettez l’appareil en mode appairage puis réessayez.".into())
            }
            ResultStatus::AuthenticationFailure | ResultStatus::ConnectionRejected => Err(
                "Connexion refusée. Vérifiez le code et le mode appairage de l’appareil.".into(),
            ),
            ResultStatus::RemoteDeviceHasAssociation => {
                Err("L’appareil est déjà associé ailleurs. Déconnectez-le puis réessayez.".into())
            }
            ResultStatus::OperationAlreadyInProgress => {
                Err("Une association est déjà en cours dans Windows.".into())
            }
            ResultStatus::NoSupportedProfiles => {
                Err("Aucun profil Bluetooth compatible sur ce PC.".into())
            }
            other => Err(format!(
                "Échec de l’association (code Windows {}). Remettez l’appareil en mode appairage.",
                other.0
            )),
        }
    }
}
