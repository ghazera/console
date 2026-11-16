use crate::models::{EmulatorProfile, Game};
use std::collections::HashMap;
use std::path::Path;
use std::process::{Child, Command, Stdio};
use std::sync::Mutex;
use std::time::Instant;

struct Session { child: Child, started: Instant, accounted: u64, stopped: bool }

#[derive(Default)]
pub struct Launcher {
    children: Mutex<HashMap<String, Session>>,
}

impl Launcher {
    pub fn launch_game(&self, game: &Game, emulator: Option<&EmulatorProfile>) -> Result<(), String> {
        let mut children = self.children.lock().map_err(|e| e.to_string())?;
        if !children.is_empty() { return Err("Un jeu est déjà actif. Fermez-le avant d’en lancer un autre.".into()); }
        if !Path::new(&game.path).is_file() { return Err(format!("Fichier du jeu introuvable : {}", game.path)); }
        let game_path = std::path::absolute(&game.path).map_err(|e| e.to_string())?.to_string_lossy().into_owned();
        let (program, args) = match game.kind {
            crate::models::GameKind::Native => (game_path.clone(), Vec::new()),
            crate::models::GameKind::Emulated => {
                let emu = emulator.ok_or("Choisissez un émulateur dans Options du jeu.")?;
                let exe = if Path::new(&emu.exe_path).is_file() {
                    emu.exe_path.clone()
                } else {
                    return Err(format!("Emulator '{}' not found at {}", emu.name, emu.exe_path));
                };
                let args = parse_args(&emu.args)?.into_iter().map(|a| a.replace("{rom}", &game_path)).collect::<Vec<_>>();
                (exe, args)
            }
        };

        let program = std::fs::canonicalize(&program).map_err(|e| format!("Chemin inaccessible : {e}"))?;
        let child = Command::new(&program)
            .current_dir(program.parent().ok_or("Dossier du programme introuvable")?)
            .args(&args)
            .stdin(Stdio::null())
            .stdout(Stdio::null())
            .stderr(Stdio::null())
            .spawn()
            .map_err(|e| format!("Failed to launch '{}': {}", program.display(), e))?;

        children.insert(game.id.clone(), Session { child, started: Instant::now(), accounted: 0, stopped: false });
        Ok(())
    }

    pub fn running(&self) -> Result<Vec<String>, String> {
        Ok(self.children.lock().map_err(|e| e.to_string())?.keys().cloned().collect())
    }

    pub fn checkpoint(&self) -> Result<Vec<(String, u64)>, String> {
        let mut children = self.children.lock().map_err(|e| e.to_string())?;
        Ok(children.iter_mut().map(|(id, session)| {
            let elapsed = session.started.elapsed().as_secs();
            let delta = elapsed.saturating_sub(session.accounted);
            session.accounted = elapsed;
            (id.clone(), delta)
        }).collect())
    }

    pub fn stop_game(&self, game_id: &str) -> Result<bool, String> {
        let mut children = self.children.lock().map_err(|e| e.to_string())?;
        if let Some(session) = children.get_mut(game_id) {
            if session.child.try_wait().map_err(|e| e.to_string())?.is_none() {
                session.child.kill().map_err(|e| format!("Arrêt refusé : {e}"))?;
                session.stopped = true;
                session.child.wait().map_err(|e| e.to_string())?;
            }
            return Ok(true);
        }
        Ok(false)
    }

    // Drain completed sessions once; persistence is handled by the caller holding the store lock.
    pub fn collect(&self) -> Result<(Vec<String>, Vec<(String, u64, bool)>), String> {
        let mut children = self.children.lock().map_err(|e| e.to_string())?;
        let mut done = Vec::new();
        for (id, session) in children.iter_mut() {
            if let Some(status) = session.child.try_wait().map_err(|e| e.to_string())? {
                done.push((id.clone(), session.started.elapsed().as_secs().saturating_sub(session.accounted), status.success() || session.stopped));
            }
        }
        for (id, _, _) in &done { children.remove(id); }
        Ok((children.keys().cloned().collect(), done))
    }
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
        assert!(done[0].1 >= 1);
        assert!(done[0].2, "An intentional stop is not a crash");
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
            if !done.is_empty() { assert_eq!(done[0].0, game.id); assert!(done[0].2); completed = true; break; }
            std::thread::sleep(std::time::Duration::from_millis(10));
        }
        assert!(completed);
        assert!(launcher.collect().unwrap().1.is_empty());
    }
}
