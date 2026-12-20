use crate::storage_files::{copy_tree, size};
use crate::store::Store;
use serde_json::{Value, json};
use std::{
    fs,
    path::{Path, PathBuf},
    sync::Mutex,
    time::{Duration, SystemTime, UNIX_EPOCH},
};
use tauri::{AppHandle, Manager};

fn err(e: impl std::fmt::Display) -> String {
    e.to_string()
}
fn now() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}

#[cfg(windows)]
fn volumes() -> Vec<Value> {
    use windows_sys::Win32::Storage::FileSystem::*;
    let mask = unsafe { GetLogicalDrives() };
    let mut list = vec![];
    for i in 0..26 {
        if mask & (1 << i) == 0 {
            continue;
        }
        let name = format!("{}:\\", (b'A' + i) as char);
        let path: Vec<_> = name.encode_utf16().chain([0]).collect();
        let (mut free, mut size) = (0, 0);
        if unsafe { GetDiskFreeSpaceExW(path.as_ptr(), &mut free, &mut size, std::ptr::null_mut()) }
            != 0
        {
            list.push(json!({"name":name,"free":free,"size":size}));
        }
    }
    list
}

#[tauri::command]
pub async fn storage_report(store: tauri::State<'_, Mutex<Store>>) -> Result<Value, String> {
    let games = store.lock().map_err(err)?.data.games.clone();
    tauri::async_runtime::spawn_blocking(move || {
        #[cfg(windows)]
        let disks = volumes();
        #[cfg(not(windows))]
        let disks: Vec<Value> = vec![];
        let mut sizes = std::collections::HashMap::new();
        let mut rows = vec![];
        for game in games {
            let mut path = PathBuf::from(&game.path);
            let mut scope = "Fichier";
            if game.path.starts_with("steam://") {
                #[cfg(windows)]
                if let Some(dir) = game
                    .path
                    .rsplit('/')
                    .next()
                    .and_then(|i| i.parse().ok())
                    .and_then(crate::steam_library::install_directory)
                {
                    path = dir;
                    scope = "Installation Steam";
                }
            } else if matches!(game.kind, crate::models::GameKind::Native) && path.is_file() {
                if let Some(dir) = path.parent().filter(|d| d.parent().is_some()) {
                    path = dir.to_owned();
                    scope = "Dossier du programme";
                }
            }
            let bytes = sizes.entry(path.clone()).or_insert_with(|| size(&path));
            rows.push(json!({"id":game.id,"path":path,"bytes":bytes,"scope":scope}));
        }
        json!({"disks":disks,"games":rows})
    })
    .await
    .map_err(err)
}

#[tauri::command]
pub async fn save_copies(
    app: AppHandle,
    action: String,
    copy: Option<String>,
) -> Result<Value, String> {
    let root = app.path().app_data_dir().map_err(err)?.join("Copies");
    tauri::async_runtime::spawn_blocking(move || -> Result<Value, String> {
        fs::create_dir_all(&root).map_err(err)?;
        if action == "create" {
            if let Some(folder) = rfd::FileDialog::new()
                .set_title("Dossier des sauvegardes du jeu")
                .pick_folder()
            {
                let name = format!(
                    "{}-{}",
                    now(),
                    folder.file_name().unwrap_or_default().to_string_lossy()
                );
                let temp = tempfile::tempdir_in(&root).map_err(err)?;
                copy_tree(&folder, &temp.path().join("data"))?;
                fs::write(
                    temp.path().join("source.txt"),
                    folder.to_string_lossy().as_bytes(),
                )
                .map_err(err)?;
                fs::rename(temp.path(), root.join(name)).map_err(err)?;
            }
        } else if action == "restore" {
            let name = copy.ok_or("Copie inconnue")?;
            if !matches!(
                Path::new(&name).components().next(),
                Some(std::path::Component::Normal(_))
            ) || Path::new(&name).components().count() != 1
            {
                return Err("Copie inconnue".into());
            }
            if let Some(folder) = rfd::FileDialog::new()
                .set_title("Exporter vers un nouveau sous-dossier")
                .pick_folder()
            {
                let target = folder.join(format!("Restauration-Xeeron-{}", now()));
                copy_tree(&root.join(name).join("data"), &target)?;
                return Ok(json!(target));
            }
            return Ok(Value::Null);
        }
        let mut list = vec![];
        for entry in fs::read_dir(root).map_err(err)?.flatten() {
            if let Ok(path) = fs::read_to_string(entry.path().join("source.txt")) {
                list.push(json!({"name":entry.file_name().to_string_lossy(),"path":path}));
            }
        }
        Ok(json!(list))
    })
    .await
    .map_err(err)?
}

#[tauri::command]
pub fn personal_app(
    app: AppHandle,
    action: String,
    index: Option<usize>,
) -> Result<Vec<PathBuf>, String> {
    let file = app
        .path()
        .app_data_dir()
        .map_err(err)?
        .join("applications.json");
    let mut apps: Vec<PathBuf> = if file.exists() {
        serde_json::from_slice(&fs::read(&file).map_err(err)?).map_err(err)?
    } else {
        vec![]
    };
    match action.as_str() {
        "list" => return Ok(apps),
        "add" => {
            if let Some(p) = rfd::FileDialog::new()
                .add_filter("Application", &["exe"])
                .pick_file()
            {
                if !apps.contains(&p) {
                    apps.push(p)
                }
            }
        }
        "spotify" => {
            #[cfg(windows)]
            std::process::Command::new("explorer.exe")
                .arg("spotify:")
                .spawn()
                .map_err(err)?;
            return Ok(apps);
        }
        "kodi" => {
            let store = app.state::<Mutex<Store>>();
            let custom = store
                .lock()
                .map_err(err)?
                .data
                .settings
                .kodi_path
                .clone()
                .map(PathBuf::from);
            let p = custom
                .into_iter()
                .chain(
                    ["ProgramFiles", "ProgramFiles(x86)"]
                        .iter()
                        .filter_map(std::env::var_os)
                        .map(|p| PathBuf::from(p).join("Kodi/kodi.exe")),
                )
                .find(|p| p.is_file())
                .ok_or("Ajoutez kodi.exe avec Ajouter une application.")?;
            std::process::Command::new(p).spawn().map_err(err)?;
            return Ok(apps);
        }
        "open" | "forget" => {
            let i = index.ok_or("Application inconnue")?;
            let p = apps.get(i).ok_or("Application inconnue")?;
            if action == "open" {
                if !p.is_absolute()
                    || !p.is_file()
                    || !p.extension().is_some_and(|s| s.eq_ignore_ascii_case("exe"))
                {
                    return Err("Programme introuvable".into());
                }
                std::process::Command::new(p)
                    .current_dir(p.parent().ok_or("Dossier introuvable")?)
                    .spawn()
                    .map_err(err)?;
                return Ok(apps);
            }
            apps.remove(i);
        }
        _ => return Err("Commande inconnue".into()),
    }
    fs::write(file, serde_json::to_vec(&apps).map_err(err)?).map_err(err)?;
    Ok(apps)
}

#[tauri::command]
pub async fn detect_titles() -> Result<Vec<Value>, String> {
    tauri::async_runtime::spawn_blocking(|| {
        let mut found = vec![];
        if let Ok(items) = crate::steam_library::discover() {
            for g in items {
                found.push(json!({"name":g.name,"path":g.path,"source":"Steam"}))
            }
        }
        #[cfg(windows)]
        {
            if let Some(dir) = std::env::var_os("ProgramData") {
                let path = PathBuf::from(dir).join("Epic/EpicGamesLauncher/Data/Manifests");
                for entry in fs::read_dir(path).into_iter().flatten().flatten() {
                    let p = entry.path();
                    if !p.extension().is_some_and(|ext| ext == "item") {
                        continue;
                    }
                    let Some(v) = fs::read(p)
                        .ok()
                        .and_then(|buf| serde_json::from_slice::<Value>(&buf).ok())
                    else {
                        continue;
                    };
                    if let (Some(name), Some(folder), Some(exe)) = (
                        v["DisplayName"].as_str(),
                        v["InstallLocation"].as_str(),
                        v["LaunchExecutable"].as_str(),
                    ) {
                        let exe = PathBuf::from(folder).join(exe);
                        if exe.is_file()
                            && exe
                                .extension()
                                .is_some_and(|s| s.eq_ignore_ascii_case("exe"))
                        {
                            found.push(json!({"name":name,"path":exe,"source":"Epic"}));
                        }
                    }
                }
            }
            use winreg::{RegKey, enums::*};
            let machine = RegKey::predef(HKEY_LOCAL_MACHINE);
            for (base, source) in [
                (r"SOFTWARE\Ubisoft\Launcher\Installs", "Ubisoft"),
                (r"SOFTWARE\EA Games", "EA"),
                (r"SOFTWARE\Electronic Arts\EA Games", "EA"),
            ] {
                for arch in [KEY_WOW64_32KEY, KEY_WOW64_64KEY] {
                    let Ok(k) = machine.open_subkey_with_flags(base, KEY_READ | arch) else {
                        continue;
                    };
                    for name in k.enum_keys().flatten() {
                        let Ok(sub) = k.open_subkey(&name) else {
                            continue;
                        };
                        let Ok(dir) = sub
                            .get_value::<String, _>("InstallDir")
                            .or_else(|_| sub.get_value("Install Dir"))
                        else {
                            continue;
                        };
                        let path = PathBuf::from(dir);
                        if path.is_dir() {
                            let title = path.file_name().unwrap_or_default().to_string_lossy();
                            found.push(
                                json!({"name":title,"path":path,"source":source,"folder":true}),
                            );
                        }
                    }
                }
            }
        }
        found
    })
    .await
    .map_err(err)
}

#[tauri::command]
pub fn system_metrics() -> Value {
    #[cfg(windows)]
    unsafe {
        use windows_sys::Win32::{
            Foundation::FILETIME,
            System::{SystemInformation::*, Threading::GetSystemTimes},
        };
        let mut ram: MEMORYSTATUSEX = std::mem::zeroed();
        ram.dwLength = std::mem::size_of_val(&ram) as u32;
        let mut times: [FILETIME; 3] = std::mem::zeroed();
        if GlobalMemoryStatusEx(&mut ram) != 0
            && GetSystemTimes(&mut times[0], &mut times[1], &mut times[2]) != 0
        {
            let [idle, k, u] =
                times.map(|f| ((f.dwHighDateTime as u64) << 32) + f.dwLowDateTime as u64);
            return json!({"memory":ram.dwMemoryLoad,"idle":idle,"total":k+u});
        }
    }
    Value::Null
}

#[tauri::command]
pub async fn system_key(app: AppHandle, key: String, id: String) -> Result<(), String> {
    #[cfg(windows)]
    {
        use windows_sys::Win32::UI::Input::KeyboardAndMouse::*;
        let keys = match key.as_str() {
            "up" => vec![VK_VOLUME_UP],
            "down" => vec![VK_VOLUME_DOWN],
            "mute" => vec![VK_VOLUME_MUTE],
            "capture" => {
                crate::recall::resume_session(app.clone(), id.clone()).await?;
                std::thread::sleep(Duration::from_millis(450));
                if !crate::recall::game_foreground(&app, &id) {
                    return Err("Le jeu n’est plus au premier plan.".into());
                }
                vec![VK_LWIN, VK_SNAPSHOT]
            }
            _ => return Err("Commande inconnue".into()),
        };
        unsafe {
            for k in &keys {
                keybd_event(*k as u8, 0, 0, 0)
            }
            for k in keys.iter().rev() {
                keybd_event(*k as u8, 0, KEYEVENTF_KEYUP, 0)
            }
        }
        Ok(())
    }
    #[cfg(not(windows))]
    Err("Windows requis".into())
}

#[tauri::command]
pub async fn update_center(download: bool) -> Result<Value, String> {
    tauri::async_runtime::spawn_blocking(move || release(download))
        .await
        .map_err(err)?
}
fn release(download: bool) -> Result<Value, String> {
    use sha2::{Digest, Sha256};
    use std::io::Read;
    let client = reqwest::blocking::Client::builder()
        .timeout(Duration::from_secs(90))
        .build()
        .map_err(err)?;
    let get = |name: &str| {
        client.get(format!("https://raw.githubusercontent.com/ghazera/console/homeconsole-refonte/downloads/{name}")).send().and_then(|r|r.error_for_status()).map_err(err)
    };
    let version = get("version.txt")?
        .text()
        .map_err(err)?
        .trim()
        .parse::<u32>()
        .map_err(err)?;
    let current = include_str!("../../downloads/version.txt")
        .trim()
        .parse::<u32>()
        .map_err(err)?;
    let mut result = json!({"version":version,"current":current});
    if download && version > current {
        let hash = get("SHA256SUMS")?.text().map_err(err)?;
        let mut data = vec![];
        get("Xeeron-Windows-x64.zip")?
            .take(128 * 1024 * 1024)
            .read_to_end(&mut data)
            .map_err(err)?;
        if hash.split_whitespace().next() != Some(format!("{:x}", Sha256::digest(&data)).as_str()) {
            return Err("Empreinte invalide".into());
        }
        if let Some(path) = rfd::FileDialog::new()
            .set_file_name("Xeeron-Windows-x64.zip")
            .save_file()
        {
            let mut file = fs::File::create_new(&path).map_err(err)?;
            std::io::Write::write_all(&mut file, &data).map_err(err)?;
            result["saved"] = json!(path);
        }
    }
    Ok(result)
}
