use crate::models::{EmulatorProfile, Game, Profile};
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;

#[derive(Serialize, Deserialize, Default, Clone)]
pub struct LibraryData {
    pub games: Vec<Game>,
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
    #[serde(default)]
    pub rawg_api_key: Option<String>,
    #[serde(default = "default_sound")]
    pub sound_enabled: bool,
}

impl Default for Settings {
    fn default() -> Self { Self { rawg_api_key: None, sound_enabled: true } }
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
        let (data, load_error) = match fs::read_to_string(&path) {
            Ok(text) => match serde_json::from_str(&text) {
                Ok(data) => (data, None),
                Err(e) => (LibraryData::default(), Some(format!("Bibliothèque illisible, fichier préservé : {e}"))),
            },
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => (LibraryData { emulators: default_emulators(), ..Default::default() }, None),
            Err(e) => (LibraryData::default(), Some(format!("Bibliothèque inaccessible : {e}"))),
        };
        Self { path, data, load_error }
    }
    pub fn check(&self) -> Result<(), String> {
        self.load_error.clone().map_or(Ok(()), Err)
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
    vec![
        EmulatorProfile::new(
            "Dolphin",
            "C:\\Program Files\\Dolphin\\Dolphin.exe",
            "-b -e {rom}",
            &["iso", "gcm", "gcz", "wbfs", "rvz", "wia", "ciso", "chd"],
        ),
        EmulatorProfile::new(
            "PCSX2",
            "C:\\Program Files\\PCSX2\\pcsx2-qt.exe",
            "{rom}",
            &["iso", "chd", "bin", "cue"],
        ),
        EmulatorProfile::new(
            "PPSSPP",
            "C:\\Program Files\\PPSSPP\\PPSSPPWindows64.exe",
            "{rom}",
            &["pbp", "iso", "cso", "chd"],
        ),
        EmulatorProfile::new(
            "RPCS3",
            "C:\\Program Files\\RPCS3\\rpcs3.exe",
            "{rom}",
            &["iso", "edat", "pkg"],
        ),
        EmulatorProfile::new(
            "Cemu",
            "C:\\Cemu\\Cemu.exe",
            "{rom}",
            &["iso", "wbfs", "rvz", "wux"],
        ),
        EmulatorProfile::new(
            "RetroArch",
            "C:\\RetroArch-Win64\\retroarch.exe",
            "{rom}",
            &["smc", "sfc", "nes", "gb", "gbc", "gba", "md", "gen", "32x", "n64", "nds", "3ds"],
        ),
    ]
}
