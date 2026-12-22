use crate::launcher::Launcher;
use serde::Serialize;
use std::sync::Arc;

#[derive(Clone, Copy, PartialEq, Serialize)]
#[serde(rename_all = "lowercase")]
enum Bus {
    Ready,
    Missing,
    Inactive,
    Restart,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Report {
    bus: Bus,
    version: &'static str,
    bytes: u64,
    bluetooth: bool,
    usb: Option<usize>,
    xinput: usize,
    external: bool,
}

#[derive(serde::Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Settings {
    Bluetooth,
    Updates,
    Apps,
}

#[tauri::command]
pub fn open_driver_settings(page: Settings) -> Result<(), String> {
    crate::streaming::open_link(match page {
        Settings::Bluetooth => "ms-settings:bluetooth",
        Settings::Updates => "ms-settings:windowsupdate-optionalupdates",
        Settings::Apps => "ms-settings:appsfeatures",
    })
}

#[tauri::command]
pub async fn driver_report() -> Result<Report, String> {
    #[cfg(windows)]
    {
        tauri::async_runtime::spawn_blocking(win::report)
            .await
            .map_err(|e| e.to_string())
    }
    #[cfg(not(windows))]
    {
        Err("Le diagnostic des pilotes nécessite Windows.".into())
    }
}

#[tauri::command]
pub async fn install_missing_drivers(
    app: tauri::AppHandle,
    launcher: tauri::State<'_, Arc<Launcher>>,
) -> Result<Report, String> {
    #[cfg(all(windows, target_arch = "x86_64"))]
    {
        // Keep the entire preparation and the elevated setup mutually exclusive
        // with game launches, desktop targets and other driver installations.
        let reservation = launcher
            .reserve()
            .map_err(|_| "Une opération est déjà en cours.")?;
        if !launcher.running()?.is_empty() {
            return Err("Fermez le jeu en cours avant l’installation.".into());
        }
        tauri::async_runtime::spawn_blocking(move || {
            let _reservation = reservation;
            win::install(app)
        })
        .await
        .map_err(|e| e.to_string())?
    }
    #[cfg(not(all(windows, target_arch = "x86_64")))]
    {
        let _ = (app, launcher);
        Err("Installation disponible sous Windows x64.".into())
    }
}

#[cfg(windows)]
mod win {
    use super::*;
    use crate::driver_package as package;
    use std::{
        fs::{self, File, OpenOptions},
        os::windows::{ffi::OsStrExt, fs::OpenOptionsExt, io::AsRawHandle},
        path::Path,
        sync::atomic::{AtomicBool, Ordering},
        time::Duration,
    };
    use tauri::{Emitter, Manager};
    use windows_sys::Win32::{
        Devices::Bluetooth::{
            BLUETOOTH_FIND_RADIO_PARAMS, BluetoothFindFirstRadio, BluetoothFindRadioClose,
        },
        Foundation::{CloseHandle, ERROR_CANCELLED, GetLastError, WAIT_OBJECT_0},
        Security::WinTrust::*,
        Storage::FileSystem::{FILE_FLAG_BACKUP_SEMANTICS, FILE_SHARE_READ},
        System::{
            Com::{
                COINIT_APARTMENTTHREADED, COINIT_DISABLE_OLE1DDE, CoInitializeEx, CoUninitialize,
            },
            Threading::{GetExitCodeProcess, INFINITE, WaitForSingleObject},
        },
        UI::{
            Shell::{
                SEE_MASK_FLAG_NO_UI, SEE_MASK_NOASYNC, SEE_MASK_NOCLOSEPROCESS, SHELLEXECUTEINFOW,
                ShellExecuteExW,
            },
            WindowsAndMessaging::SW_SHOWNORMAL,
        },
    };

    static RESTART: AtomicBool = AtomicBool::new(false);

    fn bus() -> Bus {
        if RESTART.load(Ordering::Acquire) {
            return Bus::Restart;
        }
        match vigem_client::Client::connect() {
            Ok(_) => Bus::Ready,
            Err(vigem_client::Error::BusNotFound) => {
                // A disabled or pending service should never trigger a second setup.
                let key = winreg::RegKey::predef(winreg::enums::HKEY_LOCAL_MACHINE);
                match key.open_subkey(r"SYSTEM\CurrentControlSet\Services\ViGEmBus") {
                    Err(e) if e.kind() == std::io::ErrorKind::NotFound => Bus::Missing,
                    _ => Bus::Inactive,
                }
            }
            Err(_) => Bus::Inactive,
        }
    }

    fn bluetooth() -> bool {
        let params = BLUETOOTH_FIND_RADIO_PARAMS {
            dwSize: size_of::<BLUETOOTH_FIND_RADIO_PARAMS>() as u32,
        };
        let mut radio = std::ptr::null_mut();
        unsafe {
            let search = BluetoothFindFirstRadio(&params, &mut radio);
            if search.is_null() {
                return false;
            }
            CloseHandle(radio);
            BluetoothFindRadioClose(search);
        }
        true
    }

    pub fn report() -> Report {
        let usb = hidapi::HidApi::new().ok().map(|api| {
            api.device_list()
                .filter(|d| {
                    d.usage_page() == 1
                        && matches!(d.usage(), 4 | 5)
                        && matches!(d.bus_type(), hidapi::BusType::Usb)
                })
                .count()
        });
        Report {
            bus: bus(),
            version: package::VERSION,
            bytes: package::SIZE,
            bluetooth: bluetooth(),
            usb,
            xinput: crate::xinput::slots().len(),
            external: crate::process_list::running("DS4Windows.exe").unwrap_or(false),
        }
    }

    fn wide(path: &Path) -> Vec<u16> {
        path.as_os_str().encode_wide().chain(Some(0)).collect()
    }

    fn authenticate(path: &[u16], file: &File) -> Result<(), String> {
        let mut info = WINTRUST_FILE_INFO {
            cbStruct: size_of::<WINTRUST_FILE_INFO>() as u32,
            pcwszFilePath: path.as_ptr(),
            hFile: file.as_raw_handle(),
            ..Default::default()
        };
        let mut trust = WINTRUST_DATA {
            cbStruct: size_of::<WINTRUST_DATA>() as u32,
            dwUIChoice: WTD_UI_NONE,
            dwUnionChoice: WTD_CHOICE_FILE,
            Anonymous: WINTRUST_DATA_0 { pFile: &mut info },
            dwStateAction: WTD_STATEACTION_IGNORE,
            ..Default::default()
        };
        let mut policy = WINTRUST_ACTION_GENERIC_VERIFY_V2;
        // The UTF-16 paths, file handle and referenced structs live through this synchronous call.
        let status =
            unsafe { WinVerifyTrust(std::ptr::null_mut(), &mut policy, (&raw mut trust).cast()) };
        if status == 0 {
            Ok(())
        } else {
            Err(format!(
                "Signature refusée par Windows (0x{status:08X}). Installation bloquée."
            ))
        }
    }

    fn setup(exe: &[u16], dir: &[u16]) -> Result<u32, String> {
        let mut shell = SHELLEXECUTEINFOW {
            cbSize: size_of::<SHELLEXECUTEINFOW>() as u32,
            fMask: SEE_MASK_NOCLOSEPROCESS | SEE_MASK_NOASYNC | SEE_MASK_FLAG_NO_UI,
            lpVerb: windows_sys::w!("runas"),
            lpFile: exe.as_ptr(),
            lpParameters: windows_sys::w!("/passive /norestart"),
            lpDirectory: dir.as_ptr(),
            nShow: SW_SHOWNORMAL,
            ..Default::default()
        };
        // Elevate only the pinned setup. Wait for its own handle, not a process name.
        unsafe {
            let hr = CoInitializeEx(
                std::ptr::null(),
                (COINIT_APARTMENTTHREADED | COINIT_DISABLE_OLE1DDE) as u32,
            );
            if hr < 0 {
                return Err(format!("Initialisation Windows impossible (0x{hr:08X})."));
            }
            let started = ShellExecuteExW(&mut shell);
            let error = GetLastError();
            CoUninitialize();
            if started == 0 {
                return Err(if error == ERROR_CANCELLED {
                    "Installation annulée dans Windows.".into()
                } else {
                    format!("Impossible d’ouvrir l’installateur (code Windows {error}).")
                });
            }
            if shell.hProcess.is_null() {
                return Err("Windows ne peut pas suivre l’installation. Vérifiez les pilotes après sa fermeture.".into());
            }
            let mut code = 0;
            let ended = WaitForSingleObject(shell.hProcess, INFINITE) == WAIT_OBJECT_0
                && GetExitCodeProcess(shell.hProcess, &mut code) != 0;
            CloseHandle(shell.hProcess);
            if !ended {
                return Err(
                    "Résultat de l’installation indisponible. Relancez le diagnostic.".into(),
                );
            }
            Ok(code)
        }
    }

    pub fn install(app: tauri::AppHandle) -> Result<Report, String> {
        let current = report();
        if current.bus != Bus::Missing {
            return Ok(current);
        }
        if current.external {
            return Err("Fermez DS4Windows avant de lancer l’installation.".into());
        }
        let stage = |step: &str, percent: u64| {
            let _ = app.emit(
                "driver-progress",
                serde_json::json!({"step":step,"percent":percent}),
            );
        };
        let io = |e: std::io::Error| format!("Préparation de l’installation impossible ({e}).");
        let root = app.path().app_local_data_dir().map_err(|e| e.to_string())?;
        fs::create_dir_all(&root).map_err(io)?;
        let temp = tempfile::Builder::new()
            .prefix("driver-")
            .tempdir_in(root)
            .map_err(io)?;
        let _dir = OpenOptions::new()
            .read(true)
            .share_mode(FILE_SHARE_READ | windows_sys::Win32::Storage::FileSystem::FILE_SHARE_WRITE)
            .custom_flags(FILE_FLAG_BACKUP_SEMANTICS)
            .open(temp.path())
            .map_err(io)?;
        let path = temp.path().join("ViGEmBus_1.22.0_x64_x86_arm64.exe");
        let output = File::create_new(&path).map_err(io)?;
        let mut last = 0;
        stage("download", 0);
        package::download(output, |bytes| {
            let percent = bytes * 100 / package::SIZE;
            if percent > last {
                last = percent;
                stage("download", percent);
            }
        })?;
        stage("verify", 100);
        // Keep read-only sharing through UAC and process exit. Verify the file
        // on disk, not just the network bytes.
        let mut file = OpenOptions::new()
            .read(true)
            .share_mode(FILE_SHARE_READ)
            .open(&path)
            .map_err(io)?;
        package::verify(&mut file)?;
        std::io::Seek::rewind(&mut file).map_err(io)?;
        let exe = wide(&path);
        authenticate(&exe, &file)?;
        if bus() != Bus::Missing {
            return Ok(report());
        }
        stage("setup", 100);
        let restart = package::reboot_needed(setup(&exe, &wide(temp.path()))?)?;
        stage("check", 100);
        if restart {
            RESTART.store(true, Ordering::Release);
        } else {
            for _ in 0..20 {
                if bus() == Bus::Ready {
                    break;
                }
                std::thread::sleep(Duration::from_millis(250));
            }
        }
        let result = report();
        if result.bus == Bus::Missing {
            return Err(
                "Windows n’a pas confirmé le pilote. Redémarrez le PC puis relancez le diagnostic."
                    .into(),
            );
        }
        Ok(result)
    }
}
