use super::{
    edit_config, entry, section, set,
    title_profile::{Layout, resolved},
    value,
};
use serde::{Deserialize, Serialize};
use std::{
    fs,
    path::{Path, PathBuf},
};

#[derive(Deserialize, Serialize)]
struct Change {
    section: String,
    key: String,
    previous: Option<String>,
    applied: String,
}
pub struct Active {
    config: PathBuf,
}
fn journal(config: &Path) -> PathBuf {
    config.with_file_name("melonDS.homeconsole-session.json")
}

pub fn recover(config: &Path) -> Result<(), String> {
    let marker = journal(config);
    let text = match fs::read_to_string(&marker) {
        Ok(s) => s,
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(()),
        Err(e) => return Err(e.to_string()),
    };
    let changes: Vec<Change> =
        serde_json::from_str(&text).map_err(|e| format!("Restauration des commandes DS : {e}"))?;
    edit_config(config, |lines| {
        for change in changes {
            if value(lines, &change.section, &change.key) != Some(change.applied.as_str()) {
                continue;
            }
            if let Some(previous) = change.previous {
                set(lines, &change.section, &change.key, &previous);
            } else if let Some(index) = section(lines, &change.section)
                .and_then(|mut r| r.find(|&i| entry(&lines[i], &change.key).is_some()))
            {
                lines.remove(index);
            }
        }
    })?;
    fs::remove_file(marker).map_err(|e| e.to_string())
}
impl Drop for Active {
    fn drop(&mut self) {
        if let Err(e) = recover(&self.config) {
            eprintln!("Restauration des commandes DS : {e}");
        }
    }
}

pub fn config(dir: &Path) -> PathBuf {
    let portable = dir.join("portable");
    if portable.is_dir() {
        portable.join("melonDS.toml")
    } else {
        dir.join("melonDS.toml")
    }
}

fn code(input: &str, keyboard: bool, xbox: bool) -> Option<i32> {
    if keyboard {
        return match input {
            "RETURN" => Some(0x01000004),
            "SPACE" => Some(32),
            "LEFT" => Some(0x01000012),
            "UP" => Some(0x01000013),
            "RIGHT" => Some(0x01000014),
            "DOWN" => Some(0x01000015),
            s if s.len() == 1 && s.as_bytes()[0].is_ascii_uppercase() => {
                Some(s.as_bytes()[0] as i32)
            }
            _ => None,
        };
    }
    let labels = [
        "Button A",
        "Button B",
        "Button X",
        "Button Y",
        "Back",
        "Start",
        "Shoulder L",
        "Shoulder R",
        "Pad N",
        "Pad S",
        "Pad W",
        "Pad E",
        "Thumb L",
        "Thumb R",
    ];
    let codes = if xbox {
        [0, 1, 2, 3, 6, 7, 4, 5, 0x101, 0x104, 0x108, 0x102, 8, 9]
    } else {
        [0, 1, 2, 3, 4, 6, 9, 10, 11, 12, 13, 14, 7, 8]
    };
    labels.iter().position(|&s| s == input).map(|i| codes[i])
}

pub fn activate(
    config: &Path,
    layout: &Layout,
    keyboard: bool,
    xinput_index: Option<usize>,
) -> Result<Active, String> {
    if layout.system != "ds" {
        return Err("Le profil ne correspond pas à melonDS.".into());
    }
    if !config.is_file() && config.with_extension("ini").is_file() {
        return Err("Ouvrez melonDS une fois pour migrer son ancienne configuration.".into());
    }
    recover(config)?;
    let mut fields = Vec::new();
    for (action, input) in resolved(layout, keyboard)? {
        let key = action.rsplit('/').next().unwrap().to_owned();
        let n = code(&input, keyboard, xinput_index.is_some())
            .ok_or("Entrée incompatible avec melonDS.")?;
        for (kb, section) in [(true, "Instance0.Keyboard"), (false, "Instance0.Joystick")] {
            fields.push((section, key.clone(), if kb == keyboard { n } else { -1 }));
        }
    }
    if !keyboard {
        fields.push((
            "Instance0",
            "JoystickID".into(),
            xinput_index.unwrap_or(0) as i32,
        ));
    }
    let original = match fs::read_to_string(config) {
        Ok(s) => s,
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => String::new(),
        Err(e) => return Err(e.to_string()),
    };
    let mut lines: Vec<String> = original.lines().map(str::to_owned).collect();
    let mut changes = Vec::new();
    for (section, key, number) in fields {
        let applied = number.to_string();
        let previous = value(&lines, section, &key).map(str::to_owned);
        if previous.as_deref() == Some(&applied) {
            continue;
        }
        set(&mut lines, section, &key, &applied);
        changes.push(Change {
            section: section.into(),
            key,
            previous,
            applied,
        });
    }
    let marker = journal(config);
    let data = serde_json::to_string(&changes).map_err(|e| e.to_string())?;
    super::create_profile(&marker, &data)?;
    if fs::read_to_string(&marker).map_err(|e| e.to_string())? != data {
        return Err("Une autre configuration DS est en cours.".into());
    }
    let guard = Active {
        config: config.into(),
    };
    if !changes.is_empty() {
        let eol = if original.contains("\r\n") {
            "\r\n"
        } else {
            "\n"
        };
        super::replace_config(config, &original, &(lines.join(eol) + eol))?;
    }
    Ok(guard)
}
