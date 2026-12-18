use crate::models::{GameKind, ScannedItem};
use keyvalues_parser::{Obj, Value};
use std::{
    collections::BTreeMap,
    fs,
    path::{Path, PathBuf},
};

fn field<'a>(obj: &'a Obj, key: &str) -> Option<&'a str> {
    obj.get(key)?.first()?.get_str()
}

fn libraries(root: &Path) -> Result<Vec<PathBuf>, String> {
    let mut libraries = vec![root.to_path_buf()];
    let folders = root.join("steamapps/libraryfolders.vdf");
    if folders.is_file() {
        let text = fs::read_to_string(folders).map_err(|e| e.to_string())?;
        let vdf = keyvalues_parser::parse(&text).map_err(|e| e.to_string())?;
        let entries = vdf
            .value
            .get_obj()
            .ok_or("Liste de bibliothèques Steam illisible.")?;
        for (key, values) in entries.iter() {
            if key.parse::<u32>().is_err() {
                continue;
            }
            for value in values {
                let path = match value {
                    Value::Obj(o) => field(o, "path"),
                    _ => value.get_str(),
                };
                if let Some(path) = path {
                    libraries.push(PathBuf::from(path));
                }
            }
        }
    }
    libraries.sort();
    libraries.dedup();
    Ok(libraries)
}

#[cfg(windows)]
pub fn install_directory(id: u32) -> Option<PathBuf> {
    let root: String = steam_key().ok()?.get_value("SteamPath").ok()?;
    for library in libraries(Path::new(&root)).ok()? {
        let apps = library.join("steamapps");
        let Ok(text) = fs::read_to_string(apps.join(format!("appmanifest_{id}.acf"))) else { continue };
        let manifest = keyvalues_parser::parse(&text).ok()?;
        let data = manifest.value.get_obj()?;
        if field(data, "appid")?.parse::<u32>().ok()? != id { continue; }
        let name = Path::new(field(data, "installdir")?);
        if name.components().count() != 1 || !matches!(name.components().next(), Some(std::path::Component::Normal(_))) { continue; }
        return apps.join("common").join(name).canonicalize().ok();
    }
    None
}

pub fn installed(root: &Path) -> Result<Vec<ScannedItem>, String> {
    let mut games = BTreeMap::new();
    for library in libraries(root)? {
        let dir = library.join("steamapps");
        let files = match fs::read_dir(&dir) {
            Ok(f) => f,
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => continue,
            Err(e) => return Err(e.to_string()),
        };
        for entry in files {
            let path = entry.map_err(|e| e.to_string())?.path();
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
            let Ok(vdf) = keyvalues_parser::parse(&text) else {
                continue;
            };
            let Some(obj) = vdf.value.get_obj() else {
                continue;
            };
            let (Some(title), Some(folder)) = (field(obj, "name"), field(obj, "installdir")) else {
                continue;
            };
            if field(obj, "appid").and_then(|v| v.parse().ok()) != Some(id)
                || title.trim().is_empty()
                || !dir.join("common").join(folder).is_dir()
            {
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
    let mut result: Vec<_> = games.into_values().collect();
    result.sort_by_key(|g| g.name.to_lowercase());
    Ok(result)
}

#[cfg(windows)]
fn steam_key() -> Result<winreg::RegKey, String> {
    winreg::RegKey::predef(winreg::enums::HKEY_CURRENT_USER)
        .open_subkey(r"Software\Valve\Steam")
        .map_err(|e| format!("Client Steam introuvable : {e}"))
}
pub fn discover() -> Result<Vec<ScannedItem>, String> {
    #[cfg(windows)]
    {
        let root: String = steam_key()?
            .get_value("SteamPath")
            .map_err(|e| e.to_string())?;
        installed(Path::new(&root))
    }
    #[cfg(not(windows))]
    {
        Err("L’intégration au client Steam nécessite Windows.".into())
    }
}
#[cfg(windows)]
pub fn running(id: u32) -> Result<bool, String> {
    let result = steam_key()?
        .open_subkey(format!(r"Apps\{id}"))
        .and_then(|app| app.get_value::<u32, _>("Running"));
    match result {
        Ok(v) => Ok(v != 0),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(false),
        Err(e) => Err(e.to_string()),
    }
}
#[cfg(windows)]
pub fn executable()->Result<std::path::PathBuf,String>{
    let path:String=steam_key()?.get_value("SteamExe").map_err(|e|e.to_string())?;
    let exe=std::path::PathBuf::from(path);
    if exe.is_file(){Ok(exe)}else{Err(format!("Client Steam introuvable : {}",exe.display()))}
}
#[cfg(windows)]
pub fn start(id: u32, waiting:impl FnOnce()) -> Result<(), String> {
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

/// Only read the horizontal artwork in Steam's own cache. Never accept a path
/// from the webview or contact a remote service to identify installed titles.
#[cfg(any(windows, test))]
fn cached_header(root: &Path, id: u32) -> Option<Vec<u8>> {
    use std::io::Read;
    const LIMIT: u64 = 2 * 1024 * 1024;
    let cache = root.join("appcache/librarycache").canonicalize().ok()?;
    [format!("{id}/header.jpg"), format!("{id}_header.jpg")]
        .into_iter()
        .find_map(|name| {
            let path = cache.join(name).canonicalize().ok()?;
            if !path.starts_with(&cache) || !path.is_file() {
                return None;
            }
            let mut data = Vec::new();
            fs::File::open(path).ok()?.take(LIMIT + 1).read_to_end(&mut data).ok()?;
            (data.len() <= LIMIT as usize && data.starts_with(&[0xff, 0xd8, 0xff])).then_some(data)
        })
}

#[cfg(windows)]
pub fn header(id: u32) -> Option<Vec<u8>> {
    let path: String = steam_key().ok()?.get_value("SteamPath").ok()?;
    cached_header(Path::new(&path), id)
}

#[cfg(not(windows))]
pub fn header(_id: u32) -> Option<Vec<u8>> {
    None
}

#[test]
fn steam_artwork_is_optional_and_bounded() {
    let root = tempfile::tempdir().unwrap();
    let cache = root.path().join("appcache/librarycache");
    fs::create_dir_all(cache.join("42")).unwrap();
    let art = [0xff, 0xd8, 0xff, 0xdb];
    fs::write(cache.join("42_header.jpg"), art).unwrap();
    assert_eq!(cached_header(root.path(), 42), Some(art.to_vec()));
    fs::rename(cache.join("42_header.jpg"), cache.join("42/header.jpg")).unwrap();
    assert_eq!(cached_header(root.path(), 42), Some(art.to_vec()));
    assert_eq!(cached_header(root.path(), 43), None);
    fs::write(cache.join("42/header.jpg"), b"invalid").unwrap();
    assert_eq!(cached_header(root.path(), 42), None);
    fs::write(cache.join("42/header.jpg"), art.repeat(600_000)).unwrap();
    assert_eq!(cached_header(root.path(), 42), None);
}
