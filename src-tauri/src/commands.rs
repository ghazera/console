use crate::launcher::Launcher;
use crate::models::{Game, ScannedItem};
use crate::scanner;
use crate::store::{LibraryData, Store};
use std::path::Path;
use std::sync::Mutex;
use tauri::State;

type StoreState<'r> = State<'r, Mutex<Store>>;
type LauncherState<'r> = State<'r, std::sync::Arc<Launcher>>;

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
    s.edit(|data| {
        if let Some(existing) = data.games.iter_mut().find(|g| g.id == game.id) {
            game.playtime_secs = existing.playtime_secs;
            game.last_played = existing.last_played;
            *existing = game;
        } else {
            data.games.push(game);
        }
    })
}

#[tauri::command]
pub fn remove_game(store: StoreState, launcher: LauncherState, id: String) -> Result<(), String> {
    let _reservation=launcher.reserve()?;
    if launcher.running()?.contains(&id) { return Err("Fermez ce jeu avant de le retirer.".into()); }
    let mut s = store.lock().map_err(|e| e.to_string())?;
    s.data.games.retain(|g| g.id != id);
    s.save()
}

#[tauri::command]
pub async fn steam_header(id: u32,logo:Option<bool>) -> Result<tauri::ipc::Response, String> {
    let data = tauri::async_runtime::spawn_blocking(move || crate::steam_library::header(id,logo.unwrap_or(false)))
        .await.map_err(|e| e.to_string())?;
    Ok(tauri::ipc::Response::new(data.unwrap_or_default()))
}

#[tauri::command]
pub async fn scan_steam(choose: Option<bool>) -> Result<Option<Vec<ScannedItem>>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        if choose == Some(true) {
            let Some(dir) = rfd::FileDialog::new().set_title("Choisir Steam, SteamLibrary ou steamapps").pick_folder() else { return Ok(None); };
            crate::steam_library::select_library(&dir).map(Some)
        } else {
            crate::steam_library::discover().map(Some)
        }
    }).await.map_err(|e|e.to_string())?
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
pub fn dolphin_disc(store: StoreState, id:String) -> Result<crate::emulator_input::title_profile::Disc,String>{
    let path={
        let s=store.lock().map_err(|e|e.to_string())?;
        s.data.games.iter().find(|g|g.id==id && g.emulator.as_deref()==Some("dolphin"))
            .ok_or("Jeu Dolphin introuvable.")?.path.clone()
    };
    crate::emulator_input::title_profile::disc(Path::new(&path))
}

#[tauri::command]
pub async fn launch_game(
    app:tauri::AppHandle,
    outputs: Option<Vec<crate::game_output::Route>>,
    keyboard: Option<bool>,
    emulator_layout: Option<crate::emulator_input::title_profile::Layout>,
    configure_pad: Option<bool>,
    xbox_source: Option<u64>,
    direct_pads: Option<Vec<(u8,String)>>,
    mixed_inputs: Option<bool>,
    desktop: State<'_, crate::virtual_pads::DesktopOutput>,
    bus: State<'_, crate::virtual_pads::OutputBus>,
    store: StoreState<'_>,
    launcher: LauncherState<'_>,
    id: String,
) -> Result<(), String> {
    let reservation=launcher.reserve()?;
    if !launcher.running()?.is_empty() { return Err("Un jeu est déjà actif.".into()); }
    let (game, mut emulator) = {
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
    let sender = bus.0.clone();
    desktop.release()?;
    let route_game=id.clone();
    let (lifetime, slots) = tauri::async_runtime::spawn_blocking(move || crate::virtual_pads::OutputBus(sender).prepare(route_game,outputs.unwrap_or_default(),mixed_inputs.unwrap_or(false)))
        .await.map_err(|e| e.to_string())??;
    let launcher = launcher.inner().clone();
    let event_id=id.clone();
    tauri::async_runtime::spawn_blocking(move || {
        #[cfg(windows)]
        let mut config_lock=None;
        #[cfg(not(windows))]
        let config_lock=None::<std::fs::File>;
        let mut ds_guard:Option<crate::emulator_input::ds_profile::Active>=None;
        let mut profile_guard: Option<crate::emulator_input::title_profile::ActiveProfile> = None;
        #[cfg(windows)]
        if let Some(emu) = emulator.as_mut().filter(|e| {
            game.kind == crate::models::GameKind::Emulated
                && ["dolphin", "melonds", "rpcs3", "pcsx2", "cemu", "ryujinx"].contains(&e.id.as_str())
        }) {
            use tauri::{Emitter, Manager};
            // A second Xeeron process must not recover another live session’s profile.
            let lock_path=app.path().app_data_dir().map_err(|e|e.to_string())?.join(format!("input-{}.lock",emu.id));
            let lock=std::fs::OpenOptions::new().create(true).truncate(false).read(true).write(true).open(lock_path).map_err(|e|e.to_string())?;
            lock.try_lock().map_err(|e|format!("Le profil de {} est utilisé par une autre session : {e}",emu.name))?;
            config_lock=Some(lock);
            let (exe, args) = Launcher::local_command(&game, Some(emu))?;
            let direct = direct_pads.unwrap_or_default();
            let sources = if direct.is_empty() { Ok((vec![], vec![], false)) }
                else { crate::controller_led::emulator_inputs(&direct) };
            let prepared = sources.and_then(|(sony, physical, single)| {
                let mut slots = slots;
                slots.extend(physical);
                if let Some(source) = xbox_source {
                    let devices=app.state::<crate::gamepad::Devices>();
                    let inventory=devices.lock().map_err(|e|e.to_string())?;
                    let pad=inventory.get(&source).filter(|p|p.is_connected).ok_or("Manette Xbox déconnectée.")?;
                    let slot=pad.vendor.zip(pad.product).filter(|(vendor,product)| *vendor==0x045e && inventory.values().filter(|p|p.is_connected && p.vendor==Some(*vendor) && p.product==Some(*product)).count()==1)
                        .and_then(|(v,p)|crate::xinput::unique_slot(v,p)).ok_or("Port Xbox ambigu. Choisissez une sortie virtuelle ou le profil actuel de l’émulateur.")?;
                    slots.push((1,slot));
                }
                if configure_pad==Some(true) && slots.is_empty() && sony.is_empty() {
                    return Err("Associez la connexion matérielle dans les réglages manette, ou choisissez le profil actuel de l’émulateur.".into());
                }
                if emu.id=="melonds" {
                    use crate::emulator_input::ds_profile;
                    let config=ds_profile::config(exe.parent().ok_or("Dossier de melonDS introuvable.")?);
                    if let Some(layout)=&emulator_layout {
                        let kb=keyboard==Some(true);
                        let index=if kb {None} else if let Some((_,slot))=slots.iter().find(|(p,_)|*p==1) {
                            Some(crate::xinput::slots().iter().position(|s|s==slot).ok_or("Port Xbox déconnecté.")?)
                        } else if single && sony.len()==1 && sony[0].player==1 {None}
                        else {return Err("Le port SDL de cette manette est ambigu. Choisissez une sortie Xbox virtuelle ou le profil actuel de melonDS.".into())};
                        ds_guard=Some(ds_profile::activate(&config,layout,kb,index)?);
                        emu.xinput_only=index.is_some();
                        return Ok(());
                    }
                    ds_profile::recover(&config)?;
                }
                if emu.id == "dolphin" {
                    use crate::emulator_input::{dolphin_user,title_profile};
                    let disc=title_profile::disc(Path::new(&game.path));
                    if disc.is_ok() || emulator_layout.is_some() {
                        let disc=disc?;
                        let user=dolphin_user(exe.parent().ok_or("Dossier Dolphin introuvable.")?,&args,app.path().document_dir().ok().as_deref())?;
                        if let Some(layout)=&emulator_layout {
                            let kb=keyboard==Some(true);
                            let device=if kb {"DInput/0/Keyboard Mouse".into()}
                                else if let Some((_,slot))=slots.iter().find(|(p,_)|*p==1){format!("XInput/{slot}/Gamepad")}
                                else if let Some(p)=sony.iter().find(|p|p.player==1){format!("SDL/0/{}",p.model)}
                                else {return Err("Le périphérique choisi est déconnecté.".into())};
                            profile_guard=Some(title_profile::activate(&user,&disc,&device,kb,layout)?);
                            return Ok(());
                        }
                        title_profile::recover(&user,&disc)?;
                    }
                }
                crate::emulator_input::prepare(
                    emu, &exe, &args, &slots, &sony, single, app.path().document_dir().ok().as_deref(), keyboard.unwrap_or(false), configure_pad.unwrap_or(false),
                )
            });
            if let Err(error) = prepared {
                if configure_pad == Some(true) || keyboard == Some(true) || (direct.is_empty() && matches!(emu.id.as_str(),"dolphin"|"melonds")) { return Err(error); }
                let message = format!("{} démarre avec les commandes disponibles. Configuration automatique interrompue : {error}", emu.name);
                log::warn!("{message}");
                let _ = app.emit("controller-output-error", message);
            }
        }
        #[cfg(not(windows))]
        let _ = (direct_pads,slots,keyboard,xbox_source,configure_pad,emulator_layout);
        launcher.launch_session(reservation,&game,emulator.as_ref(),std::sync::Arc::new((lifetime,profile_guard,ds_guard,config_lock)),||{
        use tauri::Emitter;
        let _=app.emit("steam-launch-pending",&event_id);
    })})
        .await.map_err(|e|e.to_string())??;
    // mark as played
    {
        let mut s = store.lock().map_err(|e| e.to_string())?;
        if let Some(g) = s.data.games.iter_mut().find(|g| g.id == id) {
            g.last_played = Some(crate::models::now_ts());
        }
        if let Err(e) = s.save() { log::error!("Historique non enregistré : {e}"); }
    }
    Ok(())
}

#[tauri::command]
pub async fn stop_game(app:tauri::AppHandle, launcher: LauncherState<'_>, id: String) -> Result<bool, String> {
    #[cfg(windows)] {
        if !launcher.running()?.contains(&id) {return Ok(false);}
        if launcher.cancel_wait(&id)? { return Ok(true); }
        crate::recall::close_session_window(app,id).await?;
        Ok(true)
    }
    #[cfg(not(windows))] { let _=app; launcher.stop_game(&id) }
}

#[tauri::command]
pub fn get_running(launcher: LauncherState) -> Result<Vec<String>, String> {
    launcher.running()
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
    s.edit(|data| {
        if let Some(existing) = data.profiles.iter_mut().find(|p| p.id == profile.id) {
            *existing = profile;
        } else {
            data.profiles.push(profile);
        }
    })
}

#[tauri::command]
pub fn remove_profile(store: StoreState, id: String) -> Result<(), String> {
    let mut s = store.lock().map_err(|e| e.to_string())?;
    s.edit(|data| {
        data.profiles.retain(|p| p.id != id);
        if data.last_profile_id.as_deref() == Some(&id) {data.last_profile_id = None;}
    })
}

#[tauri::command]
pub fn select_profile(store: StoreState, id: String) -> Result<(), String> {
    let mut s = store.lock().map_err(|e| e.to_string())?;
    if !s.data.profiles.iter().any(|p| p.id == id) { return Err("Profil introuvable".into()); }
    s.edit(|data| data.last_profile_id = Some(id))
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
        "core" => dlg.add_filter("Cœur RetroArch", &["dll"]),
        "exe" => dlg.add_filter("Executables", &["exe"]),
        _ => dlg,
    };
    dlg.pick_file().map(|p| p.to_string_lossy().to_string())
}
