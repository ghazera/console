use crate::models::{EmulatorProfile, Game};
use std::collections::HashMap;
use std::path::Path;
use std::process::{Child, Command, Stdio};
use std::sync::Mutex;

#[derive(Default)]
pub struct Launcher {
    children: Mutex<HashMap<String, Child>>,
}

impl Launcher {
    pub fn launch_game(&self, game: &Game, emulator: Option<&EmulatorProfile>) -> Result<(), String> {
        let (program, args) = match game.kind {
            crate::models::GameKind::Native => (game.path.clone(), Vec::new()),
            crate::models::GameKind::Emulated => {
                let emu = emulator.ok_or("No emulator configured for this game")?;
                let exe = if Path::new(&emu.exe_path).exists() {
                    emu.exe_path.clone()
                } else {
                    return Err(format!("Emulator '{}' not found at {}", emu.name, emu.exe_path));
                };
                let args = emu
                    .args
                    .split_whitespace()
                    .map(|a| a.replace("{rom}", &game.path))
                    .collect::<Vec<_>>();
                (exe, args)
            }
        };

        let child = Command::new(&program)
            .args(&args)
            .stdin(Stdio::null())
            .stdout(Stdio::null())
            .stderr(Stdio::null())
            .spawn()
            .map_err(|e| format!("Failed to launch '{}': {}", program, e))?;

        self.children
            .lock()
            .map_err(|e| e.to_string())?
            .insert(game.id.clone(), child);
        Ok(())
    }

    pub fn stop_game(&self, game_id: &str) -> Result<bool, String> {
        let mut map = self.children.lock().map_err(|e| e.to_string())?;
        if let Some(mut child) = map.remove(game_id) {
            let _ = child.kill();
            let _ = child.wait();
            Ok(true)
        } else {
            Ok(false)
        }
    }

    pub fn running_ids(&self) -> Vec<String> {
        let mut map = match self.children.lock() {
            Ok(m) => m,
            Err(_) => return Vec::new(),
        };
        let mut done = Vec::new();
        map.retain(|id, child| match child.try_wait() {
            Ok(None) => true,
            _ => {
                done.push(id.clone());
                false
            }
        });
        let _ = done;
        map.keys().cloned().collect()
    }
}
