// Bootstrap native controller bindings in the emulator's own configuration.
#[path="dolphin_profile.rs"]
pub mod title_profile;
#[path="melonds_profile.rs"]
pub mod ds_profile;
use std::{fs, io::Write, path::Path};

pub struct SonyPad {
    pub player: u8,
    pub model: &'static str,
    pub product: u16,
    pub release: u16,
}

// SDL 2.30.3, used by Cemu 2.6, builds the official DS4 HIDAPI GUID from
// the descriptor version, VID/PID and CRC-16/ARC of its canonical driver name.
pub fn sony_guid(pad: &SonyPad) -> String {
    sdl_guid(pad.model, 0x054c, pad.product, pad.release, 0x68)
}

fn sdl_guid(name: &str, vendor: u16, product: u16, release: u16, signature: u16) -> String {
    let mut crc = 0u16;
    for b in name.as_bytes() {
        crc ^= u16::from(*b);
        for _ in 0..8 {
            crc = if crc & 1 != 0 {
                (crc >> 1) ^ 0xa001
            } else {
                crc >> 1
            };
        }
    }
    [3, crc, vendor, 0, product, 0, release, signature]
        .into_iter()
        .flat_map(u16::to_le_bytes)
        .map(|b| format!("{b:02x}"))
        .collect()
}

fn create_profile(path: &Path, text: &str) -> Result<(), String> {
    let dir = path.parent().ok_or("Dossier du profil inaccessible.")?;
    fs::create_dir_all(dir).map_err(|e| e.to_string())?;
    let mut file = tempfile::NamedTempFile::new_in(dir).map_err(|e| e.to_string())?;
    file.write_all(text.as_bytes()).map_err(|e| e.to_string())?;
    match file.persist_noclobber(path) {
        Ok(_) => Ok(()),
        Err(e) if e.error.kind() == std::io::ErrorKind::AlreadyExists => Ok(()),
        Err(e) => Err(e.to_string()),
    }
}

pub fn cemu(
    root: &Path,
    slots: &[(u8, u32)],
    sony: &[SonyPad],
    keyboard: bool,
) -> Result<(), String> {
    let profiles = root.join("controllerProfiles");
    let path = profiles.join("controller0.xml");
    if profiles.join("controller0.txt").exists() && !path.exists() {
        return Err(
            "Profil Cemu ancien format. Choisissez le profil actuel de l’émulateur.".into(),
        );
    }
    let (api, uuid) = if keyboard {
        ("Keyboard", "keyboard".into())
    } else if let Some((_, slot)) = slots.iter().find(|(p, _)| *p == 1) {
        ("XInput", slot.to_string())
    } else if let Some(p) = sony.iter().find(|p| p.player == 1) {
        ("SDLController", format!("0_{}", sony_guid(p)))
    } else {
        return Ok(());
    };
    let archive = |api: &str, id: &str| {
        use sha2::{Digest, Sha256};
        let hash = Sha256::digest(format!("{api}:{id}").as_bytes());
        profiles.join("HomeConsole").join(format!("{hash:x}.xml"))
    };
    let previous = archive(api, &uuid);
    let xml = match fs::read_to_string(previous) {
        Ok(saved)
            if xml_field(&saved, "api") == Some(api)
                && xml_field(&saved, "uuid") == Some(&uuid) =>
        {
            saved
        }
        Ok(_) => return Err("Profil Cemu archivé incohérent.".into()),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => cemu_xml(api, &uuid).unwrap(),
        Err(e) => return Err(e.to_string()),
    };
    match fs::read_to_string(&path) {
        Ok(old) => {
            let current = xml_field(&old,"api").zip(xml_field(&old,"uuid"))
                .filter(|_|old.matches("<controller>").count()==1)
                .ok_or("Le profil composé ou personnalisé de Cemu a été conservé. Choisissez le profil actuel de l’émulateur.")?;
            if current == (api, uuid.as_str()) {
                return Ok(());
            }
            store_profile(&archive(current.0, current.1), &old)?;
            replace_config(&path, &old, &xml)
        }
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => create_profile(&path, &xml),
        Err(e) => Err(e.to_string()),
    }
}

fn xml_field<'a>(xml: &'a str, field: &str) -> Option<&'a str> {
    xml.split_once(&format!("<{field}>"))?
        .1
        .split_once(&format!("</{field}>"))
        .map(|(v, _)| v)
}

fn cemu_xml(api: &str, uuid: &str) -> Option<String> {
    // Cemu VPAD control IDs 1–24, from A through right stick right.
    let buttons = match api {
        "Keyboard" => [
            75, 74, 73, 85, 81, 69, 49, 51, 13, 32, 38, 40, 37, 39, 70, 72, 87, 83, 65, 68, 84, 71,
            86, 66,
        ],
        "XInput" => [
            13, 12, 15, 14, 8, 9, 42, 43, 4, 5, 0, 1, 2, 3, 6, 7, 39, 45, 44, 38, 41, 47, 46, 40,
        ],
        "SDLController" => [
            1, 0, 3, 2, 9, 10, 42, 43, 6, 4, 11, 12, 13, 14, 7, 8, 45, 39, 44, 38, 47, 41, 46, 40,
        ],
        _ => return None,
    };
    let mut xml = format!(
        "<emulated_controller><type>Wii U GamePad</type><controller><api>{api}</api><uuid>{uuid}</uuid><mappings>"
    );
    for (i, button) in buttons.iter().enumerate() {
        xml.push_str(&format!(
            "<entry><mapping>{}</mapping><button>{button}</button></entry>",
            i + 1
        ));
    }
    xml.push_str("</mappings></controller></emulated_controller>\n");
    Some(xml)
}

fn switch_keyboard_groups() -> [(&'static str, serde_json::Value); 4] {
    [
        (
            "left_joycon",
            serde_json::json!({"dpad_up":"Up","dpad_down":"Down","dpad_left":"Left","dpad_right":"Right","button_minus":"Minus","button_l":"E","button_zl":"Q","button_sl":"Unbound","button_sr":"Unbound","button_capture":"G"}),
        ),
        (
            "right_joycon",
            serde_json::json!({"button_a":"Z","button_b":"X","button_x":"C","button_y":"V","button_plus":"Plus","button_r":"U","button_zr":"O","button_sl":"Unbound","button_sr":"Unbound","button_home":"B"}),
        ),
        (
            "left_joycon_stick",
            serde_json::json!({"stick_up":"W","stick_down":"S","stick_left":"A","stick_right":"D","stick_button":"F"}),
        ),
        (
            "right_joycon_stick",
            serde_json::json!({"stick_up":"I","stick_down":"K","stick_left":"J","stick_right":"L","stick_button":"H"}),
        ),
    ]
}

pub fn ryujinx_keyboard(config: &Path) -> Result<(), String> {
    let mut keyboard = serde_json::json!({"version":2,"backend":"WindowKeyboard","id":"0","controller_type":"JoyconPair","player_index":"Player1"});
    for (key, bindings) in switch_keyboard_groups() {
        keyboard[key] = bindings;
    }
    switch_profile(config, keyboard)
}

fn switch_pad_path(config: &Path, id: &serde_json::Value) -> std::path::PathBuf {
    use sha2::{Digest, Sha256};
    let hash = Sha256::digest(id.to_string().as_bytes());
    config.with_extension(format!("homeconsole-{hash:x}.json"))
}

fn store_profile(path: &Path, text: &str) -> Result<(), String> {
    match fs::read_to_string(path) {
        Ok(old) if old == text => Ok(()),
        Ok(old) => replace_config(path, &old, text),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => create_profile(path, text),
        Err(e) => Err(e.to_string()),
    }
}

pub fn ryujinx(config: &Path, guid: &str) -> Result<(), String> {
    if guid.len() != 32 || !guid.bytes().all(|v| v.is_ascii_hexdigit()) {
        return Err("Identifiant SDL invalide.".into());
    }
    // SDL2-CS marshals the 16 native bytes as a .NET Guid (little-endian first three fields).

    let id = format!(
        "0-{}{}{}{}-{}{}-{}{}-{}-{}",
        &guid[6..8],
        &guid[4..6],
        &guid[2..4],
        &guid[..2],
        &guid[10..12],
        &guid[8..10],
        &guid[14..16],
        &guid[12..14],
        &guid[16..20],
        &guid[20..]
    );
    let profile = serde_json::json!({
        "version":2,"backend":"GamepadSDL2","id":id,"controller_type":"ProController","player_index":"Player1",
        "deadzone_left":0.1,"deadzone_right":0.1,"range_left":1.0,"range_right":1.0,"trigger_threshold":0.5,
        "left_joycon":{"dpad_up":"DpadUp","dpad_down":"DpadDown","dpad_left":"DpadLeft","dpad_right":"DpadRight","button_minus":"Minus","button_l":"LeftShoulder","button_zl":"LeftTrigger","button_sr":"Unbound","button_sl":"Unbound","button_capture":"Capture"},
        "right_joycon":{"button_a":"B","button_b":"A","button_x":"Y","button_y":"X","button_plus":"Plus","button_r":"RightShoulder","button_zr":"RightTrigger","button_sr":"Unbound","button_sl":"Unbound","button_home":"Home"},
        "left_joycon_stick":{"joystick":"Left","stick_button":"LeftStick"},"right_joycon_stick":{"joystick":"Right","stick_button":"RightStick"},
        "motion":{"motion_backend":"GamepadDriver","enable_motion":true,"sensitivity":100,"gyro_deadzone":1},
        "rumble":{"enable_rumble":true,"strong_rumble":1.0,"weak_rumble":1.0}
    });
    switch_profile(config, profile)
}

fn switch_profile(config: &Path, profile: serde_json::Value) -> Result<(), String> {
    let original = match fs::read_to_string(config) {
        Ok(text) => text,
        Err(e)
            if e.kind() == std::io::ErrorKind::NotFound
                && profile["backend"] == "WindowKeyboard" =>
        {
            return Ok(());
        }
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => {
            return Err("Ouvrez Ryujinx une première fois pour créer sa configuration.".into());
        }
        Err(e) => return Err(e.to_string()),
    };
    let mut settings: serde_json::Value =
        serde_json::from_str(original.trim_start_matches('\u{feff}')).map_err(|e| e.to_string())?;
    let inputs = settings["input_config"]
        .as_array_mut()
        .ok_or("Profils Ryujinx illisibles.")?;
    let entry = inputs.iter().position(|v| v["player_index"] == "Player1");
    if let Some(i) = entry {
        let current = &inputs[i];
        if current["id"] == profile["id"] && current["backend"] == profile["backend"] {
            return Ok(());
        }
        if current["id"].as_str().is_none() {
            return Err(
                "Profil Ryujinx existant sans identifiant. Sa configuration est conservée.".into(),
            );
        }
        let archive = switch_pad_path(config, &current["id"]);
        store_profile(
            &archive,
            &serde_json::to_string_pretty(current).map_err(|e| e.to_string())?,
        )?;
    }
    let stored = switch_pad_path(config, &profile["id"]);
    let profile = if stored.exists() {
        let saved: serde_json::Value =
            serde_json::from_slice(&fs::read(stored).map_err(|e| e.to_string())?)
                .map_err(|e| e.to_string())?;
        if saved["id"] != profile["id"] || saved["player_index"] != "Player1" {
            return Err("Profil Ryujinx incohérent.".into());
        }
        saved
    } else {
        profile
    };
    if let Some(i) = entry {
        inputs[i] = profile;
    } else {
        inputs.push(profile);
    }
    replace_config(
        config,
        &original,
        &serde_json::to_string_pretty(&settings).map_err(|e| e.to_string())?,
    )
}

fn rpc_bindings(xinput: bool) -> String {
    let mut bindings = String::from("  Config:\n");
    for (key, sony, xbox) in [
        ("Cross", "Cross", "A"),
        ("Circle", "Circle", "B"),
        ("Square", "Square", "X"),
        ("Triangle", "Triangle", "Y"),
        ("L1", "L1", "LB"),
        ("R1", "R1", "RB"),
        ("L2", "L2", "LT"),
        ("R2", "R2", "RT"),
        ("L3", "L3", "LS"),
        ("R3", "R3", "RS"),
        ("Start", "Options", "Start"),
        ("Select", "Share", "Back"),
        ("PS Button", "PS Button", "Guide"),
    ] {
        bindings.push_str(&format!(
            "    {key}: {}\n",
            if xinput { xbox } else { sony }
        ));
    }
    for key in ["Up", "Down", "Left", "Right"] {
        bindings.push_str(&format!("    {key}: {key}\n"));
    }
    for (stick, id) in [("Left", "LS"), ("Right", "RS")] {
        for (dir, axis) in [
            ("Left", "X-"),
            ("Right", "X+"),
            ("Up", "Y+"),
            ("Down", "Y-"),
        ] {
            bindings.push_str(&format!("    {stick} Stick {dir}: {id} {axis}\n"));
        }
    }
    bindings
}

const GC: &[(&str, &str)] = &[
    ("Buttons/A", "Button A"),
    ("Buttons/B", "Button B"),
    ("Buttons/X", "Button X"),
    ("Buttons/Y", "Button Y"),
    ("Buttons/Z", "Shoulder R"),
    ("Buttons/Start", "Start"),
    ("Main Stick/Up", "Left Y+"),
    ("Main Stick/Down", "Left Y-"),
    ("Main Stick/Left", "Left X-"),
    ("Main Stick/Right", "Left X+"),
    ("C-Stick/Up", "Right Y+"),
    ("C-Stick/Down", "Right Y-"),
    ("C-Stick/Left", "Right X-"),
    ("C-Stick/Right", "Right X+"),
    ("Triggers/L", "Trigger L"),
    ("Triggers/R", "Trigger R"),
    ("Triggers/L-Analog", "Trigger L"),
    ("Triggers/R-Analog", "Trigger R"),
    ("D-Pad/Up", "Pad N"),
    ("D-Pad/Down", "Pad S"),
    ("D-Pad/Left", "Pad W"),
    ("D-Pad/Right", "Pad E"),
    ("Rumble/Motor", "Motor L"),
];
const WII: &[(&str, &str)] = &[
    ("Buttons/A", "Button A"),
    ("Buttons/B", "Trigger R"),
    ("Buttons/1", "Button X"),
    ("Buttons/2", "Button Y"),
    ("Buttons/-", "Back"),
    ("Buttons/+", "Start"),
    ("Buttons/Home", "Thumb R"),
    ("D-Pad/Up", "Pad N"),
    ("D-Pad/Down", "Pad S"),
    ("D-Pad/Left", "Pad W"),
    ("D-Pad/Right", "Pad E"),
    ("IR/Up", "Right Y+"),
    ("IR/Down", "Right Y-"),
    ("IR/Left", "Right X-"),
    ("IR/Right", "Right X+"),
    ("Shake/X", "Shoulder R"),
    ("Shake/Y", "Shoulder R"),
    ("Shake/Z", "Shoulder R"),
    ("Nunchuk/Buttons/C", "Shoulder L"),
    ("Nunchuk/Buttons/Z", "Trigger L"),
    ("Nunchuk/Stick/Up", "Left Y+"),
    ("Nunchuk/Stick/Down", "Left Y-"),
    ("Nunchuk/Stick/Left", "Left X-"),
    ("Nunchuk/Stick/Right", "Left X+"),
    ("Rumble/Motor", "Motor L"),
];

fn section(lines: &[String], name: &str) -> Option<std::ops::Range<usize>> {
    let header = format!("[{name}]");
    let start = lines
        .iter()
        .position(|l| l.trim().trim_start_matches('\u{feff}') == header)?
        + 1;
    let end = lines[start..]
        .iter()
        .position(|l| l.trim_start().starts_with('['))
        .map_or(lines.len(), |i| start + i);
    Some(start..end)
}

fn entry<'a>(line: &'a str, key: &str) -> Option<&'a str> {
    let (k, v) = line.split_once('=')?;
    (k.trim() == key).then_some(v.trim())
}

fn value<'a>(lines: &'a [String], name: &str, key: &str) -> Option<&'a str> {
    lines[section(lines, name)?]
        .iter()
        .find_map(|line| entry(line, key))
}

fn set(lines: &mut Vec<String>, name: &str, key: &str, val: &str) {
    if section(lines, name).is_none() {
        lines.push(format!("[{name}]"));
    }
    let range = section(lines, name).unwrap();
    let line = format!("{key} = {val}");
    if let Some(i) = range.clone().find(|&i| entry(&lines[i], key).is_some()) {
        lines[i] = line;
    } else {
        lines.insert(range.end, line);
    }
}

fn edit_config(path: &Path, edit: impl FnOnce(&mut Vec<String>)) -> Result<(), String> {
    let original = match fs::read_to_string(path) {
        Ok(s) => s,
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => String::new(),
        Err(e) => return Err(e.to_string()),
    };
    let mut lines: Vec<_> = original.lines().map(str::to_owned).collect();
    let before = lines.clone();
    edit(&mut lines);
    if before == lines {
        return Ok(());
    }
    let eol = if original.contains("\r\n") {
        "\r\n"
    } else {
        "\n"
    };
    replace_config(path, &original, &(lines.join(eol) + eol))
}

fn replace_config(path: &Path, original: &str, new: &str) -> Result<(), String> {
    let dir = path
        .parent()
        .ok_or("Dossier de configuration introuvable")?;
    fs::create_dir_all(dir).map_err(|e| e.to_string())?;
    let mut temp = tempfile::NamedTempFile::new_in(dir).map_err(|e| e.to_string())?;
    temp.write_all(new.as_bytes()).map_err(|e| e.to_string())?;
    if !original.is_empty() {
        let backup = path.with_extension(format!(
            "{}.homeconsole.bak",
            path.extension().unwrap_or_default().to_string_lossy()
        ));
        create_profile(&backup, original)?;
        if fs::read_to_string(path).map_err(|e| e.to_string())? != original {
            return Err("Le profil a changé pendant la préparation. Relancez le jeu.".into());
        }
    } else if !path.exists() {
        return match temp.persist_noclobber(path) {
            Ok(_) => Ok(()),
            Err(e) => Err(e.error.to_string()),
        };
    }
    temp.persist(path).map_err(|e| e.to_string())?;
    Ok(())
}

pub fn dolphin(config: &Path, pads: &[(u8, String)], selected: bool) -> Result<(), String> {
    for (file, prefix, bindings) in [
        ("GCPadNew.ini", "GCPad", GC),
        ("WiimoteNew.ini", "Wiimote", WII),
    ] {
        edit_config(&config.join(file), |lines| {
            for (player, device) in pads {
                let group = format!("{prefix}{player}");
                let existing = value(lines, &group, "Device").unwrap_or("").to_owned();
                let managed = value(lines, &group, "HomeConsoleDevice")
                    .unwrap_or("")
                    .to_owned();
                // Dolphin already has a hand-selected controller. Keep its bindings.
                if !selected
                    && !existing.is_empty()
                    && existing != managed
                    && !existing.to_ascii_lowercase().contains("keyboard")
                {
                    continue;
                }
                if prefix == "Wiimote" {
                    if value(lines, &group, "Source").is_some_and(|s| s != "1" && s != "0") {
                        continue;
                    }
                    if value(lines, &group, "Extension").is_none() {
                        set(lines, &group, "Extension", "Nunchuk");
                    }
                    set(lines, &group, "Source", "1");
                }
                if existing.is_empty() || existing == managed {
                    set(lines, &group, "Device", device);
                }
                for &(key, button) in bindings {
                    let old = value(lines, &group, key).unwrap_or("");
                    let bind = format!("`{device}:{button}`");
                    let result = if old.is_empty() {
                        bind
                    } else if !managed.is_empty() && old.contains(&format!("`{managed}:{button}`"))
                    {
                        old.replace(&format!("`{managed}:{button}`"), &bind)
                    } else if managed.is_empty() && !old.contains(&bind) {
                        format!("({old}) | {bind}")
                    } else {
                        continue;
                    };
                    set(lines, &group, key, &result);
                }
                set(lines, &group, "HomeConsoleDevice", device);
            }
        })?;
    }
    Ok(())
}

// SDL2 HIDAPI exposes the official DS4's raw buttons using SDL_CONTROLLER_BUTTON order.
pub fn dolphin_keyboard(config: &Path) -> Result<(), String> {
    const KB: &str = "DInput/0/Keyboard Mouse";
    for (file, group, bindings) in [
        ("GCPadNew.ini", "GCPad1", GC),
        ("WiimoteNew.ini", "Wiimote1", WII),
    ] {
        edit_config(&config.join(file), |lines| {
            if value(lines, group, "Device").is_none() {
                set(lines, group, "Device", KB);
            }
            if group == "Wiimote1" {
                set(lines, group, "Source", "1");
                if value(lines, group, "Extension").is_none() {
                    set(lines, group, "Extension", "Nunchuk");
                }
            }
            for &(key, _) in bindings {
                let button = match key {
                    "Buttons/A" if group == "Wiimote1" => "Click 0",
                    "Buttons/B" if group == "Wiimote1" => "Click 1",
                    "Buttons/A" => "K",
                    "Buttons/B" => "J",
                    "Buttons/X" | "Buttons/1" => "U",
                    "Buttons/Y" | "Buttons/2" => "I",
                    "Buttons/Z" => "SPACE",
                    "Buttons/Start" | "Buttons/+" => "RETURN",
                    "Buttons/-" => "BACK",
                    "Buttons/Home" => "HOME",
                    "Main Stick/Up" | "Nunchuk/Stick/Up" => "W",
                    "Main Stick/Down" | "Nunchuk/Stick/Down" => "S",
                    "Main Stick/Left" | "Nunchuk/Stick/Left" => "A",
                    "Main Stick/Right" | "Nunchuk/Stick/Right" => "D",
                    "C-Stick/Up" => "T",
                    "C-Stick/Down" => "G",
                    "C-Stick/Left" => "F",
                    "C-Stick/Right" => "H",
                    "D-Pad/Up" => "UP",
                    "D-Pad/Down" => "DOWN",
                    "D-Pad/Left" => "LEFT",
                    "D-Pad/Right" => "RIGHT",
                    "IR/Up" => "Cursor Y-",
                    "IR/Down" => "Cursor Y+",
                    "IR/Left" => "Cursor X-",
                    "IR/Right" => "Cursor X+",
                    "Triggers/L" | "Triggers/L-Analog" | "Nunchuk/Buttons/C" => "Q",
                    "Triggers/R" | "Triggers/R-Analog" | "Nunchuk/Buttons/Z" => "E",
                    "Shake/X" | "Shake/Y" | "Shake/Z" => "SPACE",
                    _ => continue,
                };
                let bind = format!("`{KB}:{button}`");
                let old = value(lines, group, key).unwrap_or("");
                if old.contains(&bind) {
                    continue;
                }
                let result = if old.is_empty() {
                    bind
                } else {
                    format!("({old}) | {bind}")
                };
                set(lines, group, key, &result);
            }
        })?;
    }
    Ok(())
}

pub fn pcsx2_keyboard(path: &Path) -> Result<(), String> {
    if !path.is_file() {
        return Ok(());
    }
    edit_config(path, |lines| {
        let group = "Pad1";
        set(lines, group, "Type", "DualShock2");
        for (key, button) in [
            ("Cross", "K"),
            ("Circle", "L"),
            ("Square", "J"),
            ("Triangle", "I"),
            ("Start", "Return"),
            ("Select", "Backspace"),
            ("L1", "Q"),
            ("L2", "1"),
            ("R1", "E"),
            ("R2", "3"),
            ("L3", "2"),
            ("R3", "4"),
            ("Up", "Up"),
            ("Down", "Down"),
            ("Left", "Left"),
            ("Right", "Right"),
            ("LUp", "W"),
            ("LDown", "S"),
            ("LLeft", "A"),
            ("LRight", "D"),
            ("RUp", "T"),
            ("RDown", "G"),
            ("RLeft", "F"),
            ("RRight", "H"),
        ] {
            let range = section(lines, group).unwrap();
            if !lines[range.clone()]
                .iter()
                .filter_map(|l| entry(l, key))
                .any(|v| v.starts_with("Keyboard/"))
            {
                lines.insert(range.end, format!("{key} = Keyboard/{button}"));
            }
        }
    })
}

pub fn melonds_keyboard(config: &Path) -> Result<(), String> {
    // The Qt frontend stores Qt::Key values, including extended navigation keys.
    edit_config(config, |lines| {
        for (key, val) in [
            ("A", 75),
            ("B", 74),
            ("X", 73),
            ("Y", 85),
            ("L", 81),
            ("R", 69),
            ("Start", 0x01000004),
            ("Select", 32),
            ("Left", 0x01000012),
            ("Up", 0x01000013),
            ("Right", 0x01000014),
            ("Down", 0x01000015),
        ] {
            if value(lines, "Instance0.Keyboard", key).is_none_or(|v| v == "-1") {
                set(lines, "Instance0.Keyboard", key, &val.to_string());
            }
        }
    })
}

pub fn melonds(config: &Path, xinput_index: Option<usize>) -> Result<(), String> {
    edit_config(config, |lines| {
        let group = "Instance0.Joystick";
        let keys = [
            "A", "B", "X", "Y", "Select", "Start", "L", "R", "Up", "Down", "Left", "Right",
        ];
        let sony = [1, 0, 3, 2, 4, 6, 9, 10, 11, 12, 13, 14];
        let xbox = [1, 0, 3, 2, 6, 7, 4, 5, 0x101, 0x104, 0x108, 0x102];
        let matches = |map: [i32; 12]| {
            keys.iter()
                .zip(map)
                .all(|(k, v)| value(lines, group, k).and_then(|s| s.parse::<i32>().ok()) == Some(v))
        };
        let managed = matches(sony) || matches(xbox);
        let index = xinput_index.unwrap_or(0).to_string();
        if !managed
            && value(lines, "Instance0", "JoystickID").is_some_and(|v| v != index && v != "0")
        {
            return;
        }
        set(lines, "Instance0", "JoystickID", &index);
        for (key, button) in keys
            .iter()
            .zip(if xinput_index.is_some() { xbox } else { sony })
        {
            if managed || value(lines, group, key).is_none_or(|v| v == "-1") {
                set(lines, group, key, &button.to_string());
            }
        }
    })
}

pub fn pcsx2(config: &Path, pads: &[(u8, String)]) -> Result<(), String> {
    // The first-time wizard writes the settings version and BIOS selection.
    if !config.is_file() {
        return Ok(());
    }
    edit_config(config, |lines| {
        for (player, device) in pads {
            if *player > 2 {
                continue;
            } // Ports three and four need a multitap.
            let group = format!("Pad{player}");
            if value(lines, &group, "Type").is_some_and(|ty| ty != "DualShock2" && ty != "None") {
                continue;
            }
            let is_xinput = device.starts_with("XInput-");
            let backend = if is_xinput { "XInput" } else { "SDL" };
            let range = section(lines, &group).unwrap_or(0..0);
            let has_gamepad = lines[range]
                .iter()
                .filter_map(|line| line.split_once('='))
                .any(|(_, v)| {
                    let v = v.trim();
                    v.split_once('/')
                        .is_some_and(|(source, _)| source == device)
                });
            if has_gamepad {
                continue;
            }
            set(lines, "InputSources", backend, "true");
            set(lines, &group, "Type", "DualShock2");
            let faces = if is_xinput {
                ["A", "B", "X", "Y"]
            } else {
                ["FaceSouth", "FaceEast", "FaceWest", "FaceNorth"]
            };
            for (key, button) in [
                ("Cross", faces[0]),
                ("Circle", faces[1]),
                ("Square", faces[2]),
                ("Triangle", faces[3]),
                ("Select", "Back"),
                ("Start", "Start"),
                ("L1", "LeftShoulder"),
                ("R1", "RightShoulder"),
                ("L2", "+LeftTrigger"),
                ("R2", "+RightTrigger"),
                ("L3", "LeftStick"),
                ("R3", "RightStick"),
                ("Up", "DPadUp"),
                ("Down", "DPadDown"),
                ("Left", "DPadLeft"),
                ("Right", "DPadRight"),
                ("LUp", "-LeftY"),
                ("LDown", "+LeftY"),
                ("LLeft", "-LeftX"),
                ("LRight", "+LeftX"),
                ("RUp", "-RightY"),
                ("RDown", "+RightY"),
                ("RLeft", "-RightX"),
                ("RRight", "+RightX"),
                ("LargeMotor", "LargeMotor"),
                ("SmallMotor", "SmallMotor"),
            ] {
                // PCSX2 accepts repeated keys as alternative bindings (e.g. keyboard).
                let end = section(lines, &group).unwrap().end;
                lines.insert(end, format!("{key} = {device}/{button}"));
            }
        }
    })
}

#[cfg(windows)]
pub fn dolphin_user(
    dir: &Path,
    args: &[String],
    documents: Option<&Path>,
) -> Result<std::path::PathBuf, String> {
    use winreg::{RegKey, enums::HKEY_CURRENT_USER};
    for (i, arg) in args.iter().enumerate() {
        if arg == "-u" || arg == "--user" {
            return args
                .get(i + 1)
                .map(|p| dir.join(p))
                .ok_or("Dossier Dolphin manquant.".into());
        }
        if let Some(p) = arg.strip_prefix("--user=") {
            return Ok(dir.join(p));
        }
    }
    let registry = RegKey::predef(HKEY_CURRENT_USER)
        .open_subkey(r"Software\Dolphin Emulator")
        .ok();
    let portable = registry
        .as_ref()
        .and_then(|r| r.get_value::<u32, _>("LocalUserConfig").ok())
        .unwrap_or(0);
    if portable != 0 || dir.join("portable.txt").exists() {
        return Ok(dir.join("User"));
    }
    if let Some(path) = registry
        .and_then(|r| r.get_value::<String, _>("UserConfigPath").ok())
        .filter(|s| !s.is_empty())
    {
        return Ok(path.into());
    }
    if let Some(old) = documents
        .map(|d| d.join("Dolphin Emulator"))
        .filter(|p| p.is_dir())
    {
        return Ok(old);
    }
    Ok(std::env::var_os("APPDATA")
        .map(std::path::PathBuf::from)
        .map(|p| p.join("Dolphin Emulator"))
        .unwrap_or_else(|| dir.join("User")))
}

#[cfg(windows)]
pub fn prepare(
    profile: &mut crate::models::EmulatorProfile,
    exe: &Path,
    args: &[String],
    slots: &[(u8, u32)],
    sony: &[SonyPad],
    single: bool,
    documents: Option<&Path>,
    keyboard: bool,
    explicit: bool,
) -> Result<(), String> {
    let id = profile.id.as_str();
    let xslot = slots.iter().find(|(p, _)| *p == 1).map(|(_, i)| *i);
    if !keyboard && slots.is_empty() && sony.is_empty() {
        return Ok(());
    }
    let dir = exe.parent().ok_or("Dossier de l’émulateur inaccessible.")?;
    if id == "dolphin" {
        let pads: Vec<_> = slots
            .iter()
            .map(|(p, i)| (*p, format!("XInput/{i}/Gamepad")))
            .chain(
                sony.iter()
                    .map(|p| (p.player, format!("SDL/0/{}", p.model))),
            )
            .collect();
        let config = dolphin_user(dir, args, documents)?.join("Config");
        if keyboard {
            dolphin_keyboard(&config)?;
        } else {
            dolphin(&config, &pads, explicit)?;
        }
        let ports = if keyboard {
            vec![1]
        } else {
            pads.iter().map(|(n, _)| *n).collect()
        };
        edit_config(&config.join("Dolphin.ini"), |lines| {
            for player in ports {
                let key = format!("SIDevice{}", player - 1);
                if value(lines, "Core", &key).is_none_or(|s| s == "0") {
                    set(lines, "Core", &key, "6");
                }
            }
        })?;
    } else if id == "melonds"
        && (keyboard
            || xslot.is_some()
            || (single && slots.is_empty() && sony.len() == 1 && sony[0].player == 1))
    {
        let folder = if dir.join("portable").is_dir() {
            dir.join("portable")
        } else {
            dir.to_owned()
        };
        // A legacy configuration is migrated by melonDS itself on first start.
        if folder.join("melonDS.toml").exists() || !folder.join("melonDS.ini").exists() {
            let config = folder.join("melonDS.toml");
            if keyboard {
                melonds_keyboard(&config)?;
            } else {
                let index = if let Some(slot) = xslot {
                    let n = crate::xinput::slots()
                        .iter()
                        .position(|i| *i == slot)
                        .ok_or("Port Xbox déconnecté.")?;
                    Some(n)
                } else {
                    None
                };
                melonds(&config, index)?;
                profile.xinput_only = index.is_some();
            }
        }
    } else if id == "pcsx2" {
        let mut pads: Vec<_> = slots
            .iter()
            .map(|(p, i)| (*p, format!("XInput-{i}")))
            .collect();
        if slots.is_empty() && single && sony.len() == 1 {
            pads.push((sony[0].player, "SDL-0".to_string()));
        }
        let portable = dir.join("portable.txt");
        let root = if portable.is_file()
            || dir.join("portable.ini").is_file()
            || args.iter().any(|a| a == "-portable")
        {
            dir.join(fs::read_to_string(portable).unwrap_or_default().trim())
        } else if let Some(pair) = args.windows(2).find(|p| p[0] == "-datapath") {
            dir.join(&pair[1]).join("PCSX2")
        } else if let Some(doc) = documents {
            doc.join("PCSX2")
        } else {
            return Ok(());
        };
        let config = root.join("inis/PCSX2.ini");
        if keyboard {
            pcsx2_keyboard(&config)?;
        } else {
            pcsx2(&config, &pads)?;
        }
    } else if id == "ryujinx"
        && (keyboard
            || ((xslot.is_some() || sony.iter().any(|p| p.player == 1))
                && (dir.join("SDL2.dll").is_file()
                    || dir.join("runtimes/win-x64/native/SDL2.dll").is_file())))
    {
        let root = if let Some(pair) = args
            .windows(2)
            .find(|p| p[0] == "-r" || p[0] == "--root-data-dir")
        {
            dir.join(&pair[1])
        } else if dir.join("portable").is_dir() {
            dir.join("portable")
        } else {
            std::path::PathBuf::from(
                std::env::var_os("APPDATA").ok_or("Dossier Ryujinx introuvable.")?,
            )
            .join("Ryujinx")
        };
        let local = dir.join("Config.json");
        let config = if local.is_file() {
            local
        } else {
            root.join("Config.json")
        };
        if keyboard {
            ryujinx_keyboard(&config)?;
        } else {
            let guid = if let Some(slot) = xslot {
                let (v, p, r) =
                    crate::xinput::hardware(slot).ok_or("Identité XInput indisponible.")?;
                sdl_guid(&format!("XInput Controller #{}", slot + 1), v, p, r, 0x0178)
            } else {
                sony_guid(
                    sony.iter()
                        .find(|p| p.player == 1)
                        .ok_or("Joueur 1 absent.")?,
                )
            };
            ryujinx(&config, &guid)?;
            profile.xinput_only = xslot.is_some();
        }
    } else if id == "cemu" {
        let root = if dir.join("portable").is_dir() {
            dir.join("portable")
        } else if dir.join("settings.xml").is_file() {
            dir.to_owned()
        } else {
            std::path::PathBuf::from(
                std::env::var_os("APPDATA").ok_or("Dossier Cemu inaccessible.")?,
            )
            .join("Cemu")
        };
        cemu(&root, slots, sony, keyboard)?;
    } else if id == "rpcs3" {
        let root = if dir.join("portable").is_dir() {
            dir.join("portable")
        } else {
            std::env::var_os("RPCS3_CONFIG_DIR")
                .map(std::path::PathBuf::from)
                .unwrap_or_else(|| dir.to_owned())
        };
        if !args
            .iter()
            .any(|s| s == "--input-config" || s.starts_with("--input-config="))
        {
            let mut contents = if keyboard {
                String::from("Player 1 Input:\n  Handler: Keyboard\n  Device: Keyboard\n")
            } else {
                String::new()
            };
            for (player, i) in slots {
                contents.push_str(&format!(
                    "Player {player} Input:\n  Handler: XInput\n  Device: \"XInput Pad #{}\"\n",
                    i + 1
                ));
                contents.push_str(&rpc_bindings(true));
            }
            for pad in sony {
                let player = pad.player;
                let (handler, pad) = if pad.model == "PS4 Controller" {
                    ("DualShock 4", "DS4")
                } else {
                    ("DualSense", "DualSense")
                };
                contents.push_str(&format!(
                    "Player {player} Input:\n  Handler: {handler}\n  Device: \"{pad} Pad #1\"\n"
                ));
                contents.push_str(&rpc_bindings(false));
            }
            use sha2::{Digest, Sha256};
            let hash = Sha256::digest(contents.as_bytes());
            let name = format!("HomeConsole-{hash:x}");
            let dest = root
                .join("config/input_configs/global")
                .join(format!("{name}.yml"));
            create_profile(&dest, &contents)?;
            profile
                .args
                .insert_str(0, &format!("--no-gui --input-config {name} "));
        }
    } else {
        return Err("Cette installation ne fournit pas de profil automatique pour ce périphérique. Choisissez le profil actuel de l’émulateur.".into());
    }
    Ok(())
}
