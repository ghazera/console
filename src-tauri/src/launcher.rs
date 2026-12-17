#[cfg(any(windows, test))]
#[path = "handoff.rs"]
mod handoff;
use crate::models::{EmulatorProfile, Game};
use std::collections::HashMap;
use std::path::Path;
use std::process::{Child, Command, Stdio};
use std::sync::{Arc, Mutex, atomic::{AtomicBool, Ordering}};
use std::time::Instant;

// Windows unbiased interrupt time excludes suspend and hibernation.
struct PlayClock {
    fallback: Instant,
    #[cfg(windows)] awake: Option<u64>,
}
impl PlayClock {
    #[cfg(windows)]
    fn ticks() -> Option<u64> {
        let mut ticks=0;
        (unsafe { windows_sys::Win32::System::WindowsProgramming::QueryUnbiasedInterruptTime(&mut ticks) } != 0).then_some(ticks)
    }
    fn start() -> Self { Self {fallback:Instant::now(), #[cfg(windows)] awake:Self::ticks()} }
    fn seconds(&self)->u64{
        #[cfg(windows)]
        if let Some((start,now))=self.awake.zip(Self::ticks()) {return now.saturating_sub(start)/10_000_000;}
        self.fallback.elapsed().as_secs()
    }
}

enum Process { Local(Child), #[cfg(windows)] Steam(u32, Option<std::path::PathBuf>) }

struct Session {
    #[cfg(windows)] tracker: Option<handoff::Tracker>,
    #[cfg(windows)] fullscreen: bool,
    _outputs: Arc<dyn Send + Sync>,
    #[cfg(windows)] dolphin: bool,
    #[cfg(windows)] closing: Option<Instant>,
    child: Process,
    started: PlayClock,
    accounted: u64,
    stopped: bool,
}

impl Session {
    fn playing(&self) -> u64 {
        let elapsed = self.started.seconds();
        #[cfg(windows)]
        if let Some(tracker) = &self.tracker { return tracker.playing(elapsed); }
        elapsed
    }
}

pub struct CompletedSession {
    pub id: String,
    pub seconds_since_checkpoint: u64,
    pub total_seconds: u64,
    pub success: bool,
}

#[derive(Default)]
pub struct Launcher {
    launching: Arc<AtomicBool>,
    children: Mutex<HashMap<String, Session>>,
}

pub struct LaunchReservation(Arc<AtomicBool>);

impl Drop for LaunchReservation {
    fn drop(&mut self) { self.0.store(false, Ordering::Release); }
}

impl Launcher {
    pub fn reserve(&self) -> Result<LaunchReservation, String> {
        self.launching.compare_exchange(false, true, Ordering::AcqRel, Ordering::Acquire)
            .map_err(|_| "Un lancement est déjà en cours.")?;
        Ok(LaunchReservation(self.launching.clone()))
    }

    pub fn launch_game(&self, game: &Game, emulator: Option<&EmulatorProfile>) -> Result<(), String> {
        self.launch_session(self.reserve()?, game, emulator, Arc::new(()), ||{})
    }

    pub fn launch_session(&self, _reservation: LaunchReservation, game: &Game, emulator: Option<&EmulatorProfile>, outputs: Arc<dyn Send + Sync>, _steam_waiting:impl FnOnce()) -> Result<(),String> {
        if !self.running()?.is_empty() { return Err("Un jeu est déjà actif. Fermez-le avant d’en lancer un autre.".into()); }
        #[cfg(windows)]
        let tracker = match game.kind {
            crate::models::GameKind::Native if !game.path.starts_with("steam://") => handoff::Tracker::new(&game.path),
            _ => None,
        };
        let child = if let Some(raw) = game.path.strip_prefix("steam://rungameid/") {
            let id = raw.parse::<u32>().map_err(|_| "AppID Steam invalide.")?;
            #[cfg(not(windows))] { let _=id; return Err("Le lancement Steam nécessite Windows.".into()); }
            #[cfg(windows)] { crate::steam_library::start(id,_steam_waiting)?; Process::Steam(id, crate::steam_library::install_directory(id)) }
        } else {
            Process::Local(Self::spawn_local(game,emulator)?)
        };
        let mut children = self.children.lock().map_err(|e| e.to_string())?;
        children.insert(game.id.clone(), Session {
            #[cfg(windows)] tracker,
            #[cfg(windows)] fullscreen: game.emulation.as_ref().is_none_or(|options| options.fullscreen),
            _outputs: outputs,
            #[cfg(windows)] dolphin: emulator.is_some_and(|e| e.id == "dolphin"),
            #[cfg(windows)] closing: None,
            child,
            started: PlayClock::start(),
            accounted: 0,
            stopped: false,
        });
        Ok(())
    }

    pub fn local_command(game:&Game, emulator:Option<&EmulatorProfile>) -> Result<(std::path::PathBuf, Vec<String>),String> {
        if !Path::new(&game.path).is_file() { return Err(format!("Fichier du jeu introuvable : {}", game.path)); }
        let game_path = std::path::absolute(&game.path).map_err(|e| e.to_string())?.to_string_lossy().into_owned();
        let (program, args) = match game.kind {
            crate::models::GameKind::Native => (game_path.clone(), Vec::new()),
            crate::models::GameKind::Emulated => {
                let emu = emulator.ok_or("Choisissez un émulateur dans Options du jeu.")?;
                let exe = if Path::new(&emu.exe_path).is_file() {
                    emu.exe_path.clone()
                } else {
                    return Err(format!("Choisissez l’exécutable de {} dans Réglages → Émulateurs.", emu.name));
                };
                let args = emulator_args(game,emu)?.into_iter().map(|a| {
                    if a.contains("{title_id}") {
                        let parent = crate::scanner::vita_title_id(Path::new(&game_path))
                            .ok_or("Sélectionnez eboot.bin dans le dossier du titre Vita installé (ex. PCSE00001).")?;
                        Ok(a.replace("{title_id}",parent))
                    } else { Ok(a.replace("{rom}", &game_path)) }
                }).collect::<Result<Vec<_>,String>>()?;
                (exe, args)
            }
        };

        let program = std::fs::canonicalize(&program).map_err(|e| format!("Chemin inaccessible : {e}"))?;
        Ok((program,args))
    }

    fn spawn_local(game:&Game, emulator:Option<&EmulatorProfile>) -> Result<Child,String> {
        let (program,args)=Self::local_command(game,emulator)?;
        let mut command = Command::new(&program);
        if emulator.is_some_and(|e| e.xinput_only) {
            // Make SDL joystick indices and raw buttons deterministic for this child only.
            for (name,value) in [("SDL_JOYSTICK_HIDAPI","0"),("SDL_JOYSTICK_RAWINPUT","0"),("SDL_JOYSTICK_WGI","0"),
                ("SDL_DIRECTINPUT_ENABLED","0"),("SDL_XINPUT_ENABLED","1"),("SDL_XINPUT_USE_OLD_JOYSTICK_MAPPING","0")] {
                command.env(name,value);
            }
        }
        let child = command.current_dir(program.parent().ok_or("Dossier du programme introuvable")?)
            .args(&args)
            .stdin(Stdio::null())
            .stdout(Stdio::null())
            .stderr(Stdio::null())
            .spawn()
            .map_err(|e| format!("Failed to launch '{}': {}", program.display(), e))?;

        Ok(child)
    }

    pub fn running(&self) -> Result<Vec<String>, String> {
        Ok(self.children.lock().map_err(|e| e.to_string())?.keys().cloned().collect())
    }

    #[cfg(windows)]
    pub fn wants_fullscreen(&self, id: &str) -> bool {
        self.children.lock().ok().and_then(|s| s.get(id).map(|g|g.fullscreen)).unwrap_or(false)
    }

    #[cfg(windows)]
    pub fn window_target(&self, id: &str) -> Result<(Option<u32>, Option<std::path::PathBuf>), String> {
        let sessions = self.children.lock().map_err(|e| e.to_string())?;
        let session = sessions.get(id).ok_or("Le jeu est terminé.")?;
        match &session.child {
            Process::Local(child) => Ok((session.tracker.as_ref().map_or(Some(child.id()), |t| t.pid(child.id())), None)),
            Process::Steam(_, root) => Ok((None, root.clone())),
        }
    }

    #[cfg(windows)]
    pub fn begin_dolphin_close(&self,id:&str)->Result<Option<(u32,bool)>,String>{
        let mut sessions=self.children.lock().map_err(|e|e.to_string())?;
        let session=sessions.get_mut(id).ok_or("Le jeu est terminé.")?;
        let Process::Local(child)=&session.child else {return Ok(None)};
        if !session.dolphin{return Ok(None)}
        let first=session.closing.is_none();
        session.closing.get_or_insert_with(Instant::now);
        Ok(Some((child.id(),first)))
    }

    #[cfg(windows)]
    pub fn force_dolphin(&self,id:&str,pid:u32,terminate:bool)->Result<bool,String>{
        let mut sessions=self.children.lock().map_err(|e|e.to_string())?;
        let Some(session)=sessions.get_mut(id) else {return Ok(false)};
        let Process::Local(child)=&mut session.child else {return Err("Session non locale.".into())};
        if child.id()!=pid || !session.dolphin || !session.closing.is_some_and(|t|t.elapsed().as_secs()>=8) {
            return Err("La session ou la demande de fermeture a changé.".into());
        }
        if child.try_wait().map_err(|e|e.to_string())?.is_some(){return Ok(false);}
        if terminate {
            child.kill().map_err(|e|e.to_string())?;
            session.stopped=true;
        }
        Ok(true)
    }

    pub fn checkpoint(&self) -> Result<Vec<(String, u64)>, String> {
        let mut children = self.children.lock().map_err(|e| e.to_string())?;
        Ok(children.iter_mut().map(|(id, session)| {
            let elapsed = session.playing();
            let delta = elapsed.saturating_sub(session.accounted);
            session.accounted = elapsed;
            (id.clone(), delta)
        }).collect())
    }

    #[cfg(windows)]
    pub fn cancel_wait(&self, id: &str) -> Result<bool, String> {
        let mut sessions = self.children.lock().map_err(|e| e.to_string())?;
        if let Some(session) = sessions.get_mut(id)
            && let Process::Local(child) = &session.child
            && session.tracker.as_ref().is_some_and(|t| t.pid(child.id()).is_none()) {
            session.stopped = true;
            return Ok(true);
        }
        Ok(false)
    }

    pub fn stop_game(&self, game_id: &str) -> Result<bool, String> {
        let mut children = self.children.lock().map_err(|e| e.to_string())?;
        if let Some(session) = children.get_mut(game_id) {
            let child = match &mut session.child {
                Process::Local(child)=>child,
                #[cfg(windows)] Process::Steam(..)=>return Err("Fermez ce jeu depuis Steam ou depuis son menu Quitter.".into()),
            };
            if child.try_wait().map_err(|e| e.to_string())?.is_none() {
                child.kill().map_err(|e| format!("Arrêt refusé : {e}"))?;
                session.stopped = true;
                child.wait().map_err(|e| e.to_string())?;
            }
            return Ok(true);
        }
        Ok(false)
    }

    // Drain completed sessions once; persistence is handled by the caller holding the store lock.
    pub fn collect(&self) -> Result<(Vec<String>, Vec<CompletedSession>), String> {
        let mut children = self.children.lock().map_err(|e| e.to_string())?;
        let mut done = Vec::new();
        for (id, session) in children.iter_mut() {
            let finished = match &mut session.child {
                Process::Local(child)=>child.try_wait().map_err(|e|e.to_string())?.map(|s|s.success()),
                #[cfg(windows)] Process::Steam(id, _) =>(!crate::steam_library::running(*id)?).then_some(true),
            };
            #[cfg(windows)]
            let finished = match (&mut session.tracker, &session.child) {
                (Some(tracker), Process::Local(child)) if !session.stopped =>
                    tracker.poll(child.id(), finished, session.started.seconds()),
                _ => finished,
            };
            if let Some(success) = finished {
                let total_seconds = session.playing();
                done.push(CompletedSession {
                    id: id.clone(),
                    seconds_since_checkpoint: total_seconds.saturating_sub(session.accounted),
                    total_seconds,
                    success: success || session.stopped,
                });
            }
        }
        for session in &done { children.remove(&session.id); }
        Ok((children.keys().cloned().collect(), done))
    }
}

fn emulator_args(game:&Game, emu:&EmulatorProfile) -> Result<Vec<String>, String> {
    let mut args=parse_args(&emu.args)?;
    if emu.id == "dolphin" {
        // Closing the render window in batch mode exits after emulated shutdown.
        if !args.iter().any(|arg| arg == "-b" || arg == "--batch") { args.insert(0, "-b".into()); }
        args.extend(["-C".into(), "Dolphin.Interface.ConfirmStop=False".into(),
            "-C".into(),"Dolphin.Analytics.PermissionAsked=True".into()]);
    }
    let options = game.emulation.as_ref();
    if emu.id=="retroarch" {
        if let Some(core)=options.and_then(|o| o.core.as_ref()) {
            let path=Path::new(core);
            if !path.is_absolute() || !path.is_file() {
                return Err(format!("Cœur RetroArch introuvable : {core}. Choisissez son fichier dans Options du jeu."));
            }
            let mut kept=Vec::new();
            let mut it=args.into_iter();
            while let Some(arg)=it.next() {
                match arg.as_str() {
                    "-L" | "--libretro" => { it.next(); }
                    a if a.starts_with("--libretro=") || (a.starts_with("-L") && a.len()>2) => {}
                    _ => kept.push(arg),
                }
            }
            args=vec!["-L".into(),core.clone()];
            args.extend(kept);
        }
    }
    if options.is_none_or(|o| o.fullscreen) {
        let flags:std::collections::HashMap<String,Vec<String>>=serde_json::from_str(include_str!("../../src/emulatorFullscreen.json")).map_err(|e|e.to_string())?;
        if let Some(flag)=flags.get(&emu.id) {
            if emu.id=="pcsx2" { args.retain(|arg|arg!="-nofullscreen"); }
            if emu.id == "dolphin" {
                if !args.windows(2).any(|pair| pair == flag) { args.extend(flag.iter().cloned()); }
            } else {
                let missing:Vec<_> = flag.iter().filter(|arg| !args.contains(arg)).cloned().collect();
                args.splice(0..0, missing);
            }
        }
    }
    Ok(args)
}

fn parse_args(text: &str) -> Result<Vec<String>, String> {
    let mut result = Vec::new();
    let mut token = String::new();
    let mut quote = None;
    let mut started = false;
    for c in text.chars() {
        if Some(c) == quote { quote = None; }
        else if quote.is_none() && (c == '\'' || c == '"') { quote = Some(c); started = true; }
        else if c.is_whitespace() && quote.is_none() {
            if started { result.push(std::mem::take(&mut token)); started = false; }
        } else { token.push(c); started = true; }
    }
    if quote.is_some() { return Err("Guillemet non fermé dans les arguments de l’émulateur".into()); }
    if started { result.push(token); }
    Ok(result)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::GameKind;
    #[test]
    fn quoted_arguments_preserve_windows_paths() {
        assert_eq!(parse_args(r#"-L "C:\Program Files\core.dll" "{rom}""#).unwrap(), vec!["-L", r"C:\Program Files\core.dll", "{rom}"]);
        assert!(parse_args("\"unfinished").is_err());
    }
    #[test]
    fn missing_game_has_actionable_error() {
        let game = Game::new("Missing".into(), "/not/a/real/game".into(), GameKind::Native);
        assert!(Launcher::default().launch_game(&game, None).unwrap_err().contains("introuvable"));
    }
    #[cfg(unix)]
    #[test]
    fn stop_reaps_process_and_accounts_elapsed_time() {
        let game = Game::new("Sleep".into(), "/bin/true".into(), GameKind::Emulated);
        let emulator = EmulatorProfile::new("Sleep", "/bin/sleep", "30", &[]);
        let launcher = Launcher::default();
        launcher.launch_game(&game, Some(&emulator)).unwrap();
        std::thread::sleep(std::time::Duration::from_millis(1100));
        assert!(launcher.stop_game(&game.id).unwrap());
        let (running, done) = launcher.collect().unwrap();
        assert!(running.is_empty());
        assert_eq!(done.len(), 1);
        assert!(done[0].seconds_since_checkpoint >= 1);
        assert!(done[0].success, "An intentional stop is not a crash");
        assert!(!launcher.stop_game(&game.id).unwrap());
    }
    #[cfg(unix)]
    #[test]
    fn real_process_completion_is_collected_once() {
        let game = Game::new("True".into(), "/bin/true".into(), GameKind::Native);
        let launcher = Launcher::default();
        launcher.launch_game(&game, None).unwrap();
        assert!(launcher.launch_game(&game, None).is_err());
        let mut completed = false;
        for _ in 0..100 {
            let (_, done) = launcher.collect().unwrap();
            if !done.is_empty() { assert_eq!(done[0].id, game.id); assert!(done[0].success); completed = true; break; }
            std::thread::sleep(std::time::Duration::from_millis(10));
        }
        assert!(completed);
        assert!(launcher.collect().unwrap().1.is_empty());
    }
}
