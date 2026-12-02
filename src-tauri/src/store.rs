use crate::models::{EmulatorProfile, Game, Profile};
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;

#[derive(Serialize, Deserialize, Default, Clone)]
pub struct LibraryData {
    pub games: Vec<Game>,
    #[serde(default)]
    pub emulators: Vec<EmulatorProfile>,
    #[serde(default)]
    pub profiles: Vec<Profile>,
    #[serde(default)]
    pub last_profile_id: Option<String>,
    #[serde(default)]
    pub settings: Settings,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct Settings {
    #[serde(default,skip_serializing_if="Option::is_none")]
    pub kodi_path: Option<String>,
    #[serde(default,skip_serializing_if="Option::is_none")]
    pub youtube_tv_path: Option<String>,
    #[serde(default)]
    pub start_fullscreen: bool,
    #[serde(default)]
    pub rawg_api_key: Option<String>,
    #[serde(default = "default_sound")]
    pub sound_enabled: bool,
}

impl Default for Settings {
    fn default() -> Self { Self { kodi_path: None, youtube_tv_path: None, start_fullscreen: false, rawg_api_key: None, sound_enabled: true } }
}

fn default_sound() -> bool {
    true
}

pub struct Store {
    path: PathBuf,
    pub data: LibraryData,
    load_error: Option<String>,
}

impl Store {
    pub fn load(path: PathBuf) -> Self {
        let (mut data, load_error) = match fs::read_to_string(&path) {
            Ok(text) => match serde_json::from_str(&text) {
                Ok(data) => (data, None),
                Err(e) => (LibraryData::default(), Some(format!("Bibliothèque illisible, fichier préservé : {e}"))),
            },
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => (LibraryData::default(), None),
            Err(e) => (LibraryData::default(), Some(format!("Bibliothèque inaccessible : {e}"))),
        };
        if load_error.is_none() {
            for preset in default_emulators() {
                if !data.emulators.iter().any(|emu| emu.id==preset.id) {data.emulators.push(preset);}
            }
        }
        Self { path, data, load_error }
    }
    pub fn check(&self) -> Result<(), String> {
        self.load_error.clone().map_or(Ok(()), Err)
    }

    pub fn edit(&mut self, change: impl FnOnce(&mut LibraryData)) -> Result<(), String> {
        self.check()?;
        let previous = self.data.clone();
        change(&mut self.data);
        if let Err(error) = self.save() {
            self.data = previous;
            return Err(error);
        }
        Ok(())
    }

    pub fn save(&self) -> Result<(), String> {
        self.check()?;
        let json = serde_json::to_string_pretty(&self.data).map_err(|e| e.to_string())?;
        let pending = self.path.with_extension("pending.json");
        fs::write(&pending, json).map_err(|e| e.to_string())?;
        if self.path.exists() {
            fs::copy(&self.path, self.path.with_extension("backup.json")).map_err(|e| e.to_string())?;
        }
        fs::rename(&pending, &self.path).map_err(|e| e.to_string())
    }
}

pub fn default_emulators() -> Vec<EmulatorProfile> {
    serde_json::from_str(include_str!("../../src/emulatorPresets.json"))
        .expect("Le catalogue intégré des émulateurs doit être valide")
}
