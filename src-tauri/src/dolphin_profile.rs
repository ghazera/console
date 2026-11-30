// Dolphin loads GameSettings/<disc-id>r<revision>.ini after its other INIs.
use super::{create_profile, edit_config, entry, section, set, value};
use serde::{Deserialize, Serialize};
use std::{
    collections::BTreeMap,
    fs,
    io::{Read, Seek, SeekFrom},
    path::{Path, PathBuf},
};

#[derive(Serialize)]
pub struct Disc {
    pub system: &'static str,
    id: String,
    revision: u8,
}
pub fn disc(path: &Path) -> Result<Disc, String> {
    let mut file = fs::File::open(path).map_err(|e| e.to_string())?;
    let mut head = [0; 32];
    file.read_exact(&mut head).map_err(|e| e.to_string())?;
    let offset = match &head[..4] {
        b"RVZ\x01" | b"WIA\x01" => Some(0x58),
        b"WBFS" if (9..=20).contains(&head[8]) && head[12] != 0 => Some(1 << head[8]),
        _ => None,
    };
    if let Some(offset) = offset {
        file.seek(SeekFrom::Start(offset))
            .and_then(|_| file.read_exact(&mut head))
            .map_err(|e| e.to_string())?;
    }
    let system = if head[24..28] == [0x5d, 0x1c, 0x9e, 0xa3] {
        "wii"
    } else if head[28..32] == [0xc2, 0x33, 0x9f, 0x3d] {
        "gc"
    } else {
        return Err(
            "L’éditeur prend en charge les disques ISO, GCM, RVZ, WIA et WBFS identifiables."
                .into(),
        );
    };
    if !head[..6].iter().all(u8::is_ascii_alphanumeric) {
        return Err("Identifiant de disque Dolphin invalide.".into());
    }
    Ok(Disc {
        system,
        id: String::from_utf8(head[..6].to_vec()).unwrap(),
        revision: head[7],
    })
}

#[derive(Deserialize)]
struct Binding {
    action: String,
    keyboard: String,
    pad: String,
}
#[derive(Deserialize, Serialize, Debug, Clone)]
pub struct Layout {
    pub system: String,
    pub buttons: BTreeMap<String, String>,
}

const MARKER: &str = "HomeConsoleSession";
pub struct ActiveProfile {
    file: PathBuf,
}
impl ActiveProfile {
    fn restore(file: &Path) -> Result<(), String> {
        edit_config(file, |lines| {
            if section(lines, MARKER).is_none() {
                return;
            }
            for key in [
                "PadProfile1",
                "WiimoteProfile1",
                "PadType0",
                "WiimoteSource0",
            ] {
                let Some(old) = value(lines, MARKER, key).map(str::to_owned) else {
                    continue;
                };
                if value(lines, "Controls", key) != value(lines, MARKER, &format!("Set{key}")) {
                    continue;
                }
                if old == "-" {
                    if let Some(i) = section(lines, "Controls")
                        .and_then(|mut r| r.find(|&i| entry(&lines[i], key).is_some()))
                    {
                        lines.remove(i);
                    }
                } else if let Some(original) = old.strip_prefix('+') {
                    set(lines, "Controls", key, original);
                }
            }
            // Earlier edits can shift the section.
            if let Some(r) = section(lines, MARKER) {
                lines.drain(r.start - 1..r.end);
            }
        })
    }
}
impl Drop for ActiveProfile {
    fn drop(&mut self) {
        if let Err(e) = Self::restore(&self.file) {
            eprintln!("Restauration du profil Dolphin : {e}");
        }
    }
}
fn game_ini(user: &Path, disc: &Disc) -> PathBuf {
    user.join("GameSettings")
        .join(format!("{}r{}.ini", disc.id, disc.revision))
}
pub fn recover(user: &Path, disc: &Disc) -> Result<(), String> {
    ActiveProfile::restore(&game_ini(user, disc))
}
pub(super) fn resolved(layout: &Layout, keyboard: bool) -> Result<Vec<(String, String)>, String> {
    let catalogue: BTreeMap<String, Vec<Binding>> =
        serde_json::from_str(include_str!("../../src/emulatorBindings.json"))
            .map_err(|e| e.to_string())?;
    let bindings = catalogue
        .get(&layout.system)
        .ok_or("Système de commandes inconnu.")?;
    let default = |b: &Binding| {
        if keyboard {
            b.keyboard.clone()
        } else {
            b.pad.clone()
        }
    };
    let valid = |s: &str| {
        bindings.iter().any(|b| default(b) == s)
            || if keyboard {
                (s.len() == 1 && s.as_bytes()[0].is_ascii_uppercase())
                    || ["LSHIFT", "LCONTROL", "TAB", "Click 2"].contains(&s)
            } else {
                [
                    "Thumb L",
                    "Thumb R",
                    "Shoulder L",
                    "Shoulder R",
                    "Button A",
                    "Button B",
                    "Button X",
                    "Button Y",
                    "Back",
                    "Start",
                ]
                .contains(&s)
            }
    };
    if layout
        .buttons
        .iter()
        .any(|(k, v)| !bindings.iter().any(|b| &b.action == k) || !valid(v))
    {
        return Err("Affectation de commande inconnue.".into());
    }
    Ok(bindings
        .iter()
        .map(|b| {
            (
                b.action.clone(),
                layout
                    .buttons
                    .get(&b.action)
                    .cloned()
                    .unwrap_or_else(|| default(b)),
            )
        })
        .collect())
}
pub fn activate(
    user: &Path,
    disc: &Disc,
    device: &str,
    keyboard: bool,
    layout: &Layout,
) -> Result<ActiveProfile, String> {
    use sha2::{Digest, Sha256};
    if layout.system != disc.system {
        return Err("Le disque a changé depuis la sélection des commandes.".into());
    }
    let bindings = resolved(layout, keyboard)?;
    let wii = disc.system == "wii";
    let (folder, ini, section_name, profile_key, type_key, kind) = if wii {
        (
            "Wiimote",
            "WiimoteNew.ini",
            "Wiimote1",
            "WiimoteProfile1",
            "WiimoteSource0",
            "1",
        )
    } else {
        (
            "GCPad",
            "GCPadNew.ini",
            "GCPad1",
            "PadProfile1",
            "PadType0",
            "6",
        )
    };
    let mut content = format!("[Profile]\nDevice = {device}\n");
    if wii {
        content.push_str("Extension = Nunchuk\n");
    }
    for (action, input) in bindings {
        content.push_str(&format!("{action} = `{input}`\n"));
    }
    if !keyboard {
        content.push_str("Rumble/Motor = `Motor L`\n");
    }
    let config = user.join("Config");
    let digest = format!("{:x}", Sha256::digest(content.as_bytes()));
    let profile = format!("HomeConsole-{}-{}", disc.id, &digest[..16]);
    let path = config
        .join("Profiles")
        .join(folder)
        .join(format!("{profile}.ini"));
    create_profile(&path, &content)?;
    if fs::read_to_string(&path).map_err(|e| e.to_string())? != content {
        return Err("Le profil géré par HomeConsole a été modifié dans Dolphin.".into());
    }
    // InputConfig::LoadConfig requires a non-empty global INI before it loads title profiles.
    edit_config(&config.join(ini), |lines| {
        if section(lines, section_name).is_none() {
            lines.push(format!("[{section_name}]"));
            set(lines, section_name, "Device", device);
        }
    })?;
    recover(user, disc)?;
    let guard = ActiveProfile {
        file: game_ini(user, disc),
    };
    edit_config(&guard.file, |lines| {
        for (key, new) in [(profile_key, profile.as_str()), (type_key, kind)] {
            let old = value(lines, "Controls", key).map_or("-".into(), |s| format!("+{s}"));
            set(lines, MARKER, key, &old);
            set(lines, MARKER, &format!("Set{key}"), new);
            set(lines, "Controls", key, new);
        }
    })?;
    Ok(guard)
}
