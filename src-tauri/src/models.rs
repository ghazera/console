use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum GameKind {
    Native,
    Emulated,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct GameInput {
    pub mode: InputMode,
    pub buttons: Option<[usize;17]>,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
#[serde(rename_all="lowercase")]
pub enum InputMode {Inherit,Direct,Virtual}

#[derive(Serialize, Deserialize, Clone, Debug, Default)]
pub struct EmulationOptions {
    pub core: Option<String>,
    #[serde(default)]
    pub fullscreen: bool,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct Game {
    #[serde(default,skip_serializing_if="std::collections::BTreeMap::is_empty")]
    pub emulator_layouts:std::collections::BTreeMap<String,crate::emulator_input::title_profile::Layout>,
    #[serde(default,skip_serializing_if="Option::is_none")]
    pub emulation: Option<EmulationOptions>,
    #[serde(default,skip_serializing_if="Option::is_none")]
    pub controller: Option<GameInput>,
    pub id: String,
    pub title: String,
    pub path: String,
    pub kind: GameKind,
    pub emulator: Option<String>,
    pub cover: Option<String>,
    #[serde(default)]
    pub hero: Option<String>,
    #[serde(default)]
    pub trailer: Option<String>,
    pub description: Option<String>,
    #[serde(default)]
    pub genres: Vec<String>,
    #[serde(default)]
    pub rating: Option<i64>,
    pub players: u32,
    pub favorite: bool,
    pub playtime_secs: u64,
    pub last_played: Option<i64>,
    pub added_at: i64,
}

impl Game {
    pub fn new(title: String, path: String, kind: GameKind) -> Self {
        Self {
            emulator_layouts:Default::default(),
            controller: None,
            emulation: None,
            id: gen_id(),
            title,
            path,
            kind,
            emulator: None,
            cover: None,
            hero: None,
            trailer: None,
            description: None,
            genres: Vec::new(),
            rating: None,
            players: 1,
            favorite: false,
            playtime_secs: 0,
            last_played: None,
            added_at: now_ts(),
        }
    }
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct EmulatorProfile {
    pub id: String,
    pub name: String,
    pub exe_path: String,
    #[serde(skip)]
    pub xinput_only: bool,
    pub args: String, // ex: "-b -e {rom}"
    pub extensions: Vec<String>,
}

impl EmulatorProfile {
    pub fn new(name: &str, exe_path: &str, args: &str, extensions: &[&str]) -> Self {
        Self {
            id: slugify(name),
            name: name.to_string(),
            exe_path: exe_path.to_string(),
            xinput_only: false,
            args: args.to_string(),
            extensions: extensions.iter().map(|s| s.to_string()).collect(),
        }
    }
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct ScannedItem {
    pub path: String,
    pub name: String,
    pub suggested_kind: GameKind,
    pub suggested_emulator: Option<String>,
}

#[derive(Serialize, Deserialize, Clone, Debug, Default)]
#[serde(rename_all = "camelCase")]
pub struct GameInfo {
    pub description: Option<String>,
    pub cover: Option<String>,
    pub hero: Option<String>,
    pub trailer: Option<String>,
    #[serde(default)]
    pub rating: Option<i64>,
    #[serde(default)]
    pub released: Option<String>,
    #[serde(default)]
    pub genres: Vec<String>,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct Profile {
    pub id: String,
    pub name: String,
    pub avatar: u32, // index dans la palette de couleurs du frontend
    pub created_at: i64,
}

impl Profile {
    pub fn new(name: String, avatar: u32) -> Self {
        Self {
            id: gen_id(),
            name,
            avatar,
            created_at: now_ts(),
        }
    }
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct GamepadEvent {
    pub event_type: String, // "button" | "axis" | "connected" | "disconnected"
    pub name: String,       // "South", "DPadUp", "LeftStickX"...
    pub value: f64,         // 0.0/1.0 for buttons, -1..1 for axes
    pub pressed: bool,
    pub gamepad_id: u64,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct GamepadInfo {
    #[serde(default)]
    pub vendor: Option<u16>,
    #[serde(default)]
    pub product: Option<u16>,
    pub id: u64,
    pub name: String,
    pub is_connected: bool,
    #[serde(default)]
    pub power: GamepadPower,
}

#[derive(Serialize, Deserialize, Clone, Debug, Default, PartialEq)]
#[serde(tag = "state", content = "percent", rename_all = "snake_case")]
pub enum GamepadPower {
    #[default]
    Unknown,
    Wired,
    Discharging(u8),
    Charging(u8),
    Charged,
}

impl GamepadPower {
    pub fn measured(charging: bool, percent: u8) -> Self {
        // Invalid device data must never become a plausible battery reading.
        if percent > 100 { return Self::Unknown; }
        if charging { Self::Charging(percent) } else { Self::Discharging(percent) }
    }
}

pub fn gen_id() -> String {
    use std::time::{SystemTime, UNIX_EPOCH};
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_nanos();
    format!("{:x}", nanos)
}

pub fn now_ts() -> i64 {
    use std::time::{SystemTime, UNIX_EPOCH};
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_secs() as i64
}

fn slugify(s: &str) -> String {
    s.to_lowercase()
        .chars()
        .map(|c| if c.is_alphanumeric() { c } else { '-' })
        .collect::<String>()
        .trim_matches('-')
        .to_string()
}
