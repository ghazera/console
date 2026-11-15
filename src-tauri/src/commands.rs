use crate::launcher::Launcher;
use crate::models::{Game, ScannedItem};
use crate::scanner;
use crate::store::{LibraryData, Store};
use std::path::Path;
use std::sync::Mutex;
use tauri::State;

type StoreState<'r> = State<'r, Mutex<Store>>;
type LauncherState<'r> = State<'r, Launcher>;

#[tauri::command]
pub fn get_library(store: StoreState) -> Result<LibraryData, String> {
    let s = store.lock().map_err(|e| e.to_string())?;
    s.check()?;
    Ok(s.data.clone())
}

#[tauri::command]
pub fn save_game(store: StoreState, mut game: Game) -> Result<(), String> {
    if game.id.is_empty() {
        game.id = crate::models::gen_id();
    }
    let mut s = store.lock().map_err(|e| e.to_string())?;
    if let Some(existing) = s.data.games.iter_mut().find(|g| g.id == game.id) {
        game.playtime_secs = existing.playtime_secs;
        game.last_played = existing.last_played;
        *existing = game;
    } else {
        s.data.games.push(game);
    }
    s.save()
}

#[tauri::command]
pub fn remove_game(store: StoreState, id: String) -> Result<(), String> {
    let mut s = store.lock().map_err(|e| e.to_string())?;
    s.data.games.retain(|g| g.id != id);
    s.save()
}

#[tauri::command]
pub fn scan_folder(store: StoreState, path: String) -> Result<Vec<ScannedItem>, String> {
    let s = store.lock().map_err(|e| e.to_string())?;
    let p = Path::new(&path);
    if !p.is_dir() {
        return Err(format!("Not a directory: {}", path));
    }
    Ok(scanner::scan_folder(p, &s))
}

#[tauri::command]
pub fn launch_game(
    store: StoreState,
    launcher: LauncherState,
    id: String,
) -> Result<(), String> {
    let (game, emulator) = {
        let s = store.lock().map_err(|e| e.to_string())?;
        let game = s
            .data
            .games
            .iter()
            .find(|g| g.id == id)
            .cloned()
            .ok_or("Game not found")?;
        let emu = game
            .emulator
            .as_ref()
            .and_then(|eid| s.data.emulators.iter().find(|e| &e.id == eid));
        (game, emu.cloned())
    };
    launcher.launch_game(&game, emulator.as_ref())?;
    // mark as played
    {
        let mut s = store.lock().map_err(|e| e.to_string())?;
        if let Some(g) = s.data.games.iter_mut().find(|g| g.id == id) {
            g.last_played = Some(crate::models::now_ts());
        }
        let _ = s.save();
    }
    Ok(())
}

#[tauri::command]
pub fn stop_game(launcher: LauncherState, id: String) -> Result<bool, String> {
    launcher.stop_game(&id)
}

#[tauri::command]
pub fn get_running(launcher: LauncherState, store: StoreState, app: tauri::AppHandle) -> Result<Vec<String>, String> {
    use tauri::Emitter;
    let mut s = store.lock().map_err(|e| e.to_string())?;
    let (running, done) = launcher.collect()?;
    for (id, seconds, success) in &done {
        if let Some(game) = s.data.games.iter_mut().find(|g| &g.id == id) {
            game.playtime_secs = game.playtime_secs.saturating_add(*seconds);
        }
        let _ = app.emit("game-exited", serde_json::json!({"id": id, "success": success}));
    }
    if !done.is_empty() { s.save()?; }
    Ok(running)
}

#[tauri::command]
pub fn save_emulator(store: StoreState, emulator: crate::models::EmulatorProfile) -> Result<(), String> {
    let mut s = store.lock().map_err(|e| e.to_string())?;
    if let Some(e) = s.data.emulators.iter_mut().find(|e| e.id == emulator.id) {
        *e = emulator;
    } else {
        s.data.emulators.push(emulator);
    }
    s.save()
}

#[tauri::command]
pub fn fetch_game_info(title: String, rawg_key: Option<String>) -> Result<crate::models::GameInfo, String> {
    // Priorité à RAWG (couvre les jeux non-Steam) ; repli sur le Steam Store.
    if let Some(key) = rawg_key.filter(|k| !k.trim().is_empty()) {
        match crate::rawg::fetch_game_info(&title, &key) {
            Ok(info) => return Ok(info),
            Err(e) => log::warn!("RAWG indisponible pour '{title}': {e} — repli sur Steam"),
        }
    }
    crate::steam::fetch_game_info(&title)
}

#[tauri::command]
pub fn save_settings(
    store: StoreState,
    rawg_key: Option<String>,
    sound_enabled: Option<bool>,
) -> Result<(), String> {
    let mut s = store.lock().map_err(|e| e.to_string())?;
    s.data.settings.rawg_api_key = rawg_key.filter(|k| !k.trim().is_empty());
    if let Some(se) = sound_enabled {
        s.data.settings.sound_enabled = se;
    }
    s.save()
}

#[tauri::command]
pub fn save_profile(store: StoreState, profile: crate::models::Profile) -> Result<(), String> {
    let mut s = store.lock().map_err(|e| e.to_string())?;
    if let Some(existing) = s.data.profiles.iter_mut().find(|p| p.id == profile.id) {
        *existing = profile;
    } else {
        s.data.profiles.push(profile);
    }
    s.save()
}

#[tauri::command]
pub fn remove_profile(store: StoreState, id: String) -> Result<(), String> {
    let mut s = store.lock().map_err(|e| e.to_string())?;
    s.data.profiles.retain(|p| p.id != id);
    if s.data.last_profile_id.as_deref() == Some(&id) {
        s.data.last_profile_id = None;
    }
    s.save()
}

#[tauri::command]
pub fn select_profile(store: StoreState, id: String) -> Result<(), String> {
    let mut s = store.lock().map_err(|e| e.to_string())?;
    if !s.data.profiles.iter().any(|p| p.id == id) { return Err("Profil introuvable".into()); }
    s.data.last_profile_id = Some(id);
    s.save()
}

#[tauri::command]
pub fn pick_folder() -> Option<String> {
    rfd::FileDialog::new().pick_folder().map(|p| p.to_string_lossy().to_string())
}

#[tauri::command]
pub fn pick_file(kind: String) -> Option<String> {
    let mut dlg = rfd::FileDialog::new();
    dlg = match kind.as_str() {
        "image" => dlg.add_filter("Images", &["png", "jpg", "jpeg", "webp", "bmp"]),
        "exe" => dlg.add_filter("Executables", &["exe", "lnk", "bat", "cmd"]),
        _ => dlg,
    };
    dlg.pick_file().map(|p| p.to_string_lossy().to_string())
}
