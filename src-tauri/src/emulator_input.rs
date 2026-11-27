// Bootstrap native controller bindings in the emulator's own configuration.
use std::{fs, io::Write, path::Path};

pub struct SonyPad {
    pub player: u8,
    pub model: &'static str,
    pub product: u16,
    pub release: u16,
}

// SDL 2.30.3, used by Cemu 2.6, builds the official DS4 HIDAPI GUID from
// the descriptor version, VID/PID and CRC-16/ARC of its canonical driver name.
fn ds4_guid(pad: &SonyPad) -> String {
    let mut crc = 0u16;
    for b in b"PS4 Controller" {
        crc ^= u16::from(*b);
        for _ in 0..8 {
            crc = if crc & 1 != 0 {
                (crc >> 1) ^ 0xa001
            } else {
                crc >> 1
            };
        }
    }
    [3, crc, 0x054c, 0, pad.product, 0, pad.release, 0x68]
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

pub fn cemu(root: &Path, slots: &[(u8, u32)], sony: &[SonyPad]) -> Result<(), String> {
    let profiles = root.join("controllerProfiles");
    let path = profiles.join("controller0.xml");
    if path.exists() || profiles.join("controller0.txt").exists() {
        return Ok(());
    }
    // Native Cemu VPAD control IDs 1–24, from A through right stick right.
    let (api, uuid, buttons) = if let Some((_, slot)) = slots.iter().find(|(p, _)| *p == 1) {
        (
            "XInput",
            slot.to_string(),
            [
                13, 12, 15, 14, 8, 9, 42, 43, 4, 5, 0, 1, 2, 3, 6, 7, 39, 45, 44, 38, 41, 47, 46,
                40,
            ],
        )
    } else if let Some(p) = sony
        .iter()
        .find(|p| p.player == 1 && p.model == "PS4 Controller")
    {
        (
            "SDLController",
            format!("0_{}", ds4_guid(p)),
            [
                1, 0, 3, 2, 9, 10, 42, 43, 6, 4, 11, 12, 13, 14, 7, 8, 45, 39, 44, 38, 47, 41, 46,
                40,
            ],
        )
    } else {
        return Ok(());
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
    create_profile(&path, &xml)
}

pub fn ryujinx(config: &Path, pad: &SonyPad) -> Result<(), String> {
    let original = match fs::read_to_string(config) {
        Ok(s) => s,
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(()),
        Err(e) => return Err(e.to_string()),
    };
    let mut settings: serde_json::Value =
        serde_json::from_str(original.trim_start_matches('\u{feff}')).map_err(|e| e.to_string())?;
    let Some(inputs) = settings
        .get_mut("input_config")
        .and_then(|v| v.as_array_mut())
    else {
        return Ok(());
    };
    if pad.player != 1 || pad.model != "PS4 Controller" {
        return Ok(());
    }
    let entry = inputs.iter().position(|p| p["player_index"] == "Player1");
    if let Some(i) = entry {
        let current = &inputs[i];
        if current["backend"] != "WindowKeyboard" || current["version"] != 2 {
            return Ok(());
        }
        // Keep custom keyboard mappings. The factory bindings are documented by Ryujinx.
        for (group, default) in [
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
        ] {
            if current[group] != default {
                return Ok(());
            }
        }
    }
    // SDL2-CS marshals the 16 native bytes as a .NET Guid (little-endian first three fields).
    let guid = ds4_guid(pad);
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

pub fn dolphin(config: &Path, pads: &[(u8, String)]) -> Result<(), String> {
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
                if !existing.is_empty()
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
pub fn melonds(config: &Path) -> Result<(), String> {
    edit_config(config, |lines| {
        let group = "Instance0.Joystick";
        if value(lines, "Instance0", "JoystickID").is_some_and(|v| v != "0") {
            return;
        }
        for (key, button) in [
            ("A", 1),
            ("B", 0),
            ("X", 3),
            ("Y", 2),
            ("Select", 4),
            ("Start", 6),
            ("L", 9),
            ("R", 10),
            ("Up", 11),
            ("Down", 12),
            ("Left", 13),
            ("Right", 14),
        ] {
            if value(lines, group, key).is_none_or(|v| v == "-1") {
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
                    ["SDL-", "XInput-", "DInput-"]
                        .iter()
                        .any(|prefix| v.starts_with(prefix))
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
fn dolphin_user(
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
    id: &str,
    exe: &Path,
    args: &[String],
    slots: &[(u8, u32)],
    sony: &[SonyPad],
    single: bool,
    documents: Option<&Path>,
) -> Result<(), String> {
    if slots.is_empty() && sony.is_empty() {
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
        dolphin(&config, &pads)?;
        edit_config(&config.join("Dolphin.ini"), |lines| {
            for (player, _) in &pads {
                let key = format!("SIDevice{}", player - 1);
                if value(lines, "Core", &key).is_none_or(|s| s == "0") {
                    set(lines, "Core", &key, "6");
                }
            }
        })?;
    } else if id == "melonds"
        && single
        && slots.is_empty()
        && sony.len() == 1
        && sony[0].player == 1
        && sony[0].model == "PS4 Controller"
    {
        let folder = if dir.join("portable").is_dir() {
            dir.join("portable")
        } else {
            dir.to_owned()
        };
        // A legacy configuration is migrated by melonDS itself on first start.
        if folder.join("melonDS.toml").exists() || !folder.join("melonDS.ini").exists() {
            melonds(&folder.join("melonDS.toml"))?;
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
        pcsx2(&root.join("inis/PCSX2.ini"), &pads)?;
    } else if id == "ryujinx"
        && slots.is_empty()
        && sony.len() == 1
        && (dir.join("SDL2.dll").is_file()
            || dir.join("runtimes/win-x64/native/SDL2.dll").is_file())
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
        ryujinx(&config, &sony[0])?;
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
        cemu(&root, slots, sony)?;
    } else if id == "rpcs3" {
        let root = if dir.join("portable").is_dir() {
            dir.join("portable")
        } else {
            std::env::var_os("RPCS3_CONFIG_DIR")
                .map(std::path::PathBuf::from)
                .unwrap_or_else(|| dir.to_owned())
        };
        let dest = root.join("config/input_configs/global/Default.yml");
        if !dest.exists() {
            let mut contents = String::new();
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
            create_profile(&dest, &contents)?;
        }
    }
    Ok(())
}
