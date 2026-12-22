use crate::models::{GameKind, ScannedItem};
use keyvalues_parser::{Obj, Value};
use std::{
    collections::BTreeMap,
    fs,
    path::{Path, PathBuf},
};

fn field<'a>(obj: &'a Obj, key: &str) -> Option<&'a str> {
    obj.iter()
        .find(|(k, _)| k.eq_ignore_ascii_case(key))?
        .1
        .first()?
        .get_str()
}

/// Only Steam AppIDs are compatible with the launcher and tracked sessions.
pub fn app_id(path: &str) -> Option<u32> {
    let raw = path
        .strip_prefix("steam://rungameid/")
        .or_else(|| path.strip_prefix("steam://run/"))?;
    if !raw.bytes().all(|c| c.is_ascii_digit()) {
        return None;
    }
    raw.parse::<u32>().ok().filter(|n| *n != 0)
}

#[test]
fn steam_launch_targets() {
    assert_eq!(app_id("steam://rungameid/42"), Some(42));
    assert_eq!(app_id("steam://run/42"), Some(42));
    for raw in [
        "steam://run/0",
        "steam://run/42/x",
        "steam://run/+7",
        "steam://run/4294967296",
        "steam://open/42",
        "C:/Steam/test.exe",
    ] {
        assert_eq!(app_id(raw), None);
    }
}

fn parse(text: &str) -> Option<keyvalues_parser::PartialVdf<'_>> {
    let text = text.trim_start_matches('\u{feff}');
    keyvalues_parser::parse(text)
        .or_else(|_| {
            keyvalues_parser::Parser::new()
                .literal_special_chars(true)
                .parse(text)
        })
        .ok()
}

fn libraries(roots: &[PathBuf]) -> Vec<PathBuf> {
    let mut libraries = roots.to_vec();
    for root in roots {
        for file in ["steamapps/libraryfolders.vdf", "config/libraryfolders.vdf"] {
            let Ok(text) = fs::read_to_string(root.join(file)) else {
                continue;
            };
            let Some(vdf) = parse(&text) else { continue };
            let Some(entries) = vdf.value.get_obj() else {
                continue;
            };
            for (key, values) in entries.iter() {
                if key.parse::<u32>().is_err() {
                    continue;
                }
                for value in values {
                    let path = match value {
                        Value::Obj(o) => field(o, "path"),
                        _ => value.get_str(),
                    };
                    if let Some(path) = path.map(PathBuf::from).filter(|p| p.is_absolute()) {
                        libraries.push(path);
                    }
                }
            }
        }
    }
    libraries.sort();
    libraries.dedup();
    libraries
}

fn folder_name<'a>(obj: &'a Obj, id: u32) -> Option<&'a str> {
    if id == 0 || field(obj, "appid")?.parse::<u32>().ok()? != id {
        return None;
    }
    let folder = field(obj, "installdir")?;
    let mut parts = Path::new(folder).components();
    (matches!(parts.next(), Some(std::path::Component::Normal(_))) && parts.next().is_none())
        .then_some(folder)
}

#[cfg(windows)]
pub fn install_directory(id: u32) -> Option<PathBuf> {
    for library in libraries(&roots()) {
        let apps = library.join("steamapps");
        let Ok(text) = fs::read_to_string(apps.join(format!("appmanifest_{id}.acf"))) else {
            continue;
        };
        let Some(manifest) = parse(&text) else {
            continue;
        };
        let Some(name) = manifest
            .value
            .get_obj()
            .and_then(|obj| folder_name(obj, id))
        else {
            continue;
        };
        if let Ok(folder) = apps.join("common").join(name).canonicalize() {
            if folder.is_dir() {
                return Some(folder);
            }
        }
    }
    None
}

#[cfg(test)]
pub fn installed(root: &Path) -> Result<Vec<ScannedItem>, String> {
    scan(&[root.to_path_buf()])
}

fn scan(roots: &[PathBuf]) -> Result<Vec<ScannedItem>, String> {
    let mut games = BTreeMap::new();
    let mut readable = false;
    let mut problem = None;
    for library in libraries(roots) {
        let dir = library.join("steamapps");
        let files = match fs::read_dir(&dir) {
            Ok(f) => {
                readable = true;
                f
            }
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => continue,
            Err(e) => {
                problem = Some(format!("Accès impossible à {} ({e}).", dir.display()));
                continue;
            }
        };
        for entry in files.flatten() {
            let path = entry.path();
            let Some(id) = path
                .file_name()
                .and_then(|n| n.to_str())
                .and_then(|n| n.strip_prefix("appmanifest_"))
                .and_then(|n| n.strip_suffix(".acf"))
                .and_then(|n| n.parse::<u32>().ok())
            else {
                continue;
            };
            let Ok(text) = fs::read_to_string(&path) else {
                continue;
            };
            let Some(vdf) = parse(&text) else {
                continue;
            };
            let Some(obj) = vdf.value.get_obj() else {
                continue;
            };
            let (Some(title), Some(folder)) = (field(obj, "name"), folder_name(obj, id)) else {
                continue;
            };
            if title.trim().is_empty() || !dir.join("common").join(folder).is_dir() {
                continue;
            }
            games.insert(
                id,
                ScannedItem {
                    path: format!("steam://rungameid/{id}"),
                    name: title.into(),
                    suggested_kind: GameKind::Native,
                    suggested_emulator: None,
                },
            );
        }
    }
    if games.is_empty() {
        if let Some(error) = problem {
            return Err(error);
        }
        if !readable {
            return Err(
                "Aucun dossier steamapps accessible. Choisissez Steam, SteamLibrary ou steamapps."
                    .into(),
            );
        }
    }
    let mut result: Vec<_> = games.into_values().collect();
    result.sort_by_key(|g| g.name.to_lowercase());
    Ok(result)
}

#[cfg(windows)]
pub(crate) fn steam_key() -> Result<winreg::RegKey, String> {
    winreg::RegKey::predef(winreg::enums::HKEY_CURRENT_USER)
        .open_subkey(r"Software\Valve\Steam")
        .map_err(|e| format!("Client Steam introuvable : {e}"))
}
static EXTRA: std::sync::OnceLock<PathBuf> = std::sync::OnceLock::new();
pub fn configure(dir: &Path) {
    let _ = EXTRA.set(dir.join("steam-library.txt"));
}

fn selected_root(path: &Path) -> Result<PathBuf, String> {
    let mut root = path;
    for segment in ["common", "steamapps"] {
        if root
            .file_name()
            .is_some_and(|s| s.eq_ignore_ascii_case(segment))
        {
            root = root.parent().ok_or("Chemin Steam invalide.")?;
        }
    }
    if !root.is_absolute() || !root.join("steamapps").is_dir() {
        return Err(
            "Dossier steamapps introuvable. Choisissez Steam, SteamLibrary ou steamapps.".into(),
        );
    }
    Ok(root.to_owned())
}

pub fn select_library(path: &Path) -> Result<Vec<ScannedItem>, String> {
    let root = selected_root(path)?;
    scan(std::slice::from_ref(&root))?;
    fs::write(
        EXTRA.get().ok_or("Dossier Xeeron indisponible.")?,
        root.to_string_lossy().as_bytes(),
    )
    .map_err(|e| format!("Enregistrement du dossier impossible ({e})."))?;
    discover()
}

#[cfg(windows)]
fn client_roots() -> Vec<PathBuf> {
    use winreg::{RegKey, enums::*};
    let mut roots = vec![];
    if let Ok(key) = steam_key() {
        if let Ok(path) = key.get_value::<String, _>("SteamPath") {
            roots.push(PathBuf::from(path));
        }
        if let Ok(path) = key.get_value::<String, _>("SteamExe") {
            if let Some(dir) = Path::new(&path).parent() {
                roots.push(dir.to_owned());
            }
        }
    }
    for view in [KEY_WOW64_32KEY, KEY_WOW64_64KEY] {
        if let Ok(path) = RegKey::predef(HKEY_LOCAL_MACHINE)
            .open_subkey_with_flags(r"SOFTWARE\Valve\Steam", KEY_READ | view)
            .and_then(|k| k.get_value::<String, _>("InstallPath"))
        {
            roots.push(PathBuf::from(path));
        }
    }
    for var in ["ProgramFiles(x86)", "ProgramFiles"] {
        if let Some(path) = std::env::var_os(var) {
            roots.push(PathBuf::from(path).join("Steam"));
        }
    }
    roots.retain(|p| p.is_absolute());
    roots.dedup();
    roots
}

#[cfg(windows)]
fn roots() -> Vec<PathBuf> {
    let mut roots = client_roots();
    if let Some(path) = EXTRA
        .get()
        .and_then(|p| fs::read_to_string(p).ok())
        .map(PathBuf::from)
        .filter(|p| p.is_absolute())
    {
        roots.push(path);
    }
    roots
}

pub fn discover() -> Result<Vec<ScannedItem>, String> {
    #[cfg(windows)]
    {
        scan(&roots())
    }
    #[cfg(not(windows))]
    {
        Err("L’intégration au client Steam nécessite Windows.".into())
    }
}
#[cfg(windows)]
pub fn running(id: u32) -> Result<bool, String> {
    let result = winreg::RegKey::predef(winreg::enums::HKEY_CURRENT_USER)
        .open_subkey(format!(r"Software\Valve\Steam\Apps\{id}"))
        .and_then(|app| app.get_value::<u32, _>("Running"));
    match result {
        Ok(v) => Ok(v != 0),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(false),
        Err(e) => Err(e.to_string()),
    }
}
#[cfg(windows)]
pub fn executable() -> Result<std::path::PathBuf, String> {
    client_roots()
        .into_iter()
        .map(|dir| dir.join("steam.exe"))
        .find(|exe| exe.is_file())
        .ok_or_else(|| {
            "Steam.exe introuvable. Ouvrez Steam une fois avec votre compte Windows.".into()
        })
}
#[cfg(windows)]
pub fn start(id: u32, waiting: impl FnOnce()) -> Result<(), String> {
    if running(id)? {
        return Err("Ce jeu est déjà ouvert dans Steam.".into());
    }
    std::process::Command::new(executable()?)
        .arg("-applaunch")
        .arg(id.to_string())
        .spawn()
        .map_err(|e| e.to_string())?;
    waiting();
    let deadline = std::time::Instant::now() + std::time::Duration::from_secs(90);
    while std::time::Instant::now() < deadline {
        if running(id)? {
            return Ok(());
        }
        std::thread::sleep(std::time::Duration::from_millis(300));
    }
    Err("Steam n’a pas confirmé le démarrage. Vérifiez son dialogue de lancement.".into())
}

/// Only read the game header or logo in Steam's own cache. Never accept a path
/// from the webview or contact a remote service to identify installed titles.
#[cfg(any(windows, test))]
fn cached_header(root: &Path, id: u32, logo: bool) -> Option<Vec<u8>> {
    use std::io::Read;
    const LIMIT: u64 = 2 * 1024 * 1024;
    let cache = root.join("appcache/librarycache").canonicalize().ok()?;
    let (name, signature): (&str, &[u8]) = if logo {
        ("logo.png", b"\x89PNG\r\n\x1a\n")
    } else {
        ("header.jpg", &[0xff, 0xd8, 0xff])
    };
    [format!("{id}/{name}"), format!("{id}_{name}")]
        .into_iter()
        .find_map(|name| {
            let path = cache.join(name).canonicalize().ok()?;
            if !path.starts_with(&cache) || !path.is_file() {
                return None;
            }
            let mut data = Vec::new();
            fs::File::open(path)
                .ok()?
                .take(LIMIT + 1)
                .read_to_end(&mut data)
                .ok()?;
            (data.len() <= LIMIT as usize && data.starts_with(signature)).then_some(data)
        })
}

#[cfg(windows)]
pub fn header(id: u32, logo: bool) -> Option<Vec<u8>> {
    client_roots()
        .into_iter()
        .find_map(|dir| cached_header(&dir, id, logo))
}

#[cfg(not(windows))]
pub fn header(_id: u32, _logo: bool) -> Option<Vec<u8>> {
    None
}

#[test]
fn steam_artwork_is_optional_and_bounded() {
    let root = tempfile::tempdir().unwrap();
    let cache = root.path().join("appcache/librarycache");
    fs::create_dir_all(cache.join("42")).unwrap();
    let png = b"\x89PNG\r\n\x1a\n";
    fs::write(cache.join("42/logo.png"), png).unwrap();
    assert_eq!(cached_header(root.path(), 42, true), Some(png.to_vec()));
    assert_eq!(cached_header(root.path(), 42, false), None);
    let art = [0xff, 0xd8, 0xff, 0xdb];
    fs::write(cache.join("42_header.jpg"), art).unwrap();
    assert_eq!(cached_header(root.path(), 42, false), Some(art.to_vec()));
    fs::rename(cache.join("42_header.jpg"), cache.join("42/header.jpg")).unwrap();
    assert_eq!(cached_header(root.path(), 42, false), Some(art.to_vec()));
    assert_eq!(cached_header(root.path(), 43, false), None);
    fs::write(cache.join("42/header.jpg"), b"invalid").unwrap();
    assert_eq!(cached_header(root.path(), 42, false), None);
    fs::write(cache.join("42/header.jpg"), art.repeat(600_000)).unwrap();
    assert_eq!(cached_header(root.path(), 42, false), None);
}

#[test]
fn broken_index_offline_drive_and_mixed_manifest_formats() {
    let dir = tempfile::tempdir().unwrap();
    let root = dir.path();
    let other = root.join("SteamLibrary");
    for lib in [root, &other] {
        let apps = lib.join("steamapps");
        fs::create_dir_all(apps.join("common/Jeu")).unwrap();
        fs::write(
            apps.join("appmanifest_42.acf"),
            "\u{feff}\"AppState\" { \"AppID\" \"42\" \"Name\" \"Jeu\" \"InstallDir\" \"Jeu\" }",
        )
        .unwrap();
    }
    fs::write(root.join("steamapps/libraryfolders.vdf"), "bad {").unwrap();
    assert_eq!(installed(root).unwrap().len(), 1);
    fs::create_dir_all(root.join("config")).unwrap();
    let path = other.display().to_string().replace('\\', "\\\\");
    fs::write(
        root.join("config/libraryfolders.vdf"),
        format!("\u{feff}\"LibraryFolders\" {{ \"1\" \"{path}\" }}"),
    )
    .unwrap();
    fs::write(
        other.join("steamapps/appmanifest_73.acf"),
        r#""AppState" { "appid" "73" "name" "Autre" "installdir" "Jeu" }"#,
    )
    .unwrap();
    fs::write(
        other.join("steamapps/appmanifest_74.acf"),
        r#""AppState" { "appid" "74" "name" "Faux" "installdir" ".." }"#,
    )
    .unwrap();
    fs::write(root.join("invalid"), "").unwrap();
    assert_eq!(
        scan(&[root.join("invalid"), root.join("offline"), root.to_owned()])
            .unwrap()
            .len(),
        2
    );
    assert_eq!(
        selected_root(&other.join("steamapps/common")).unwrap(),
        other
    );
    assert!(selected_root(&root.join("config")).is_err());
    assert!(scan(&[root.join("absent")]).is_err());
}
