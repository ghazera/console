#[cfg(test)]
#[path = "../../src-tauri/src/driver_package.rs"]
mod driver_package;
#[cfg(windows)]
#[path = "../../src-tauri/src/xinput.rs"]
pub mod xinput;
#[path = "../../src-tauri/src/emulator_input.rs"]
pub mod emulator_input;
#[path = "../../src-tauri/src/emulator_install.rs"]
pub mod emulator_install;
#[path = "../../src-tauri/src/reconnect.rs"]
pub mod reconnect;
#[path = "../../src-tauri/src/steam_library.rs"]
pub mod steam_library;
#[cfg(test)]
#[path = "../../src-tauri/src/guide.rs"]
mod guide;
#[path = "../../src-tauri/src/game_output.rs"]
pub mod game_output;
// Compile the production persistence and process code without the graphical shell.
#[path = "../../src-tauri/src/models.rs"]
pub mod models;
#[path = "../../src-tauri/src/launcher.rs"]
pub mod launcher;
#[path = "../../src-tauri/src/store.rs"]
pub mod store;
#[path = "../../src-tauri/src/scanner.rs"]
pub mod scanner;
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn controller_battery_preserves_unknown_and_validates_measurements() {
        use models::GamepadPower;
        let old: models::GamepadInfo = serde_json::from_str(r#"{"id":1,"name":"Pad","is_connected":true}"#).unwrap();
        assert_eq!(old.power, GamepadPower::Unknown);
        assert_eq!(GamepadPower::measured(false, 0), GamepadPower::Discharging(0));
        assert_eq!(GamepadPower::measured(true, 80), GamepadPower::Charging(80));
        assert_eq!(GamepadPower::measured(false, 255), GamepadPower::Unknown);
        assert_eq!(serde_json::to_value(GamepadPower::Charging(80)).unwrap(), serde_json::json!({"state":"charging","percent":80}));
        assert_eq!(serde_json::to_value(GamepadPower::Wired).unwrap(), serde_json::json!({"state":"wired"}));
        assert_eq!(serde_json::to_value(GamepadPower::Unknown).unwrap(), serde_json::json!({"state":"unknown"}));
    }
    #[test]
    fn scans_games_and_roms_but_excludes_installers() {
        let root = std::env::temp_dir().join(format!("scan-{}", models::gen_id()));
        std::fs::create_dir(&root).unwrap();
        for name in ["Game.exe", "setup.exe", "Racing.iso", "notes.txt"] { std::fs::write(root.join(name), "").unwrap(); }
        let store = store::Store::load(root.join("library.json"));
        let items = scanner::scan_folder(&root, &store);
        assert_eq!(items.len(), 2);
        assert_eq!(items[0].name, "Game");
        assert!(items[1].suggested_emulator.is_some());
        std::fs::remove_dir_all(root).unwrap();
    }
    #[test]
    fn corrupt_library_is_never_overwritten() {
        let path = std::env::temp_dir().join(format!("homeconsole-{}.json", models::gen_id()));
        std::fs::write(&path, "broken data").unwrap();
        let store = store::Store::load(path.clone());
        assert!(store.check().is_err());
        assert!(store.save().is_err());
        assert_eq!(std::fs::read_to_string(&path).unwrap(), "broken data");
        std::fs::remove_file(path).unwrap();
    }
    #[test]
    fn save_reload_and_backup_preserve_existing_data() {
        let path = std::env::temp_dir().join(format!("homeconsole-{}.json", models::gen_id()));
        let mut store = store::Store::load(path.clone());
        store.data.games.push(models::Game::new("Game".into(), "game.exe".into(), models::GameKind::Native));
        store.save().unwrap();
        store.data.games[0].playtime_secs = 42;
        store.save().unwrap();
        assert_eq!(store::Store::load(path.clone()).data.games[0].playtime_secs, 42);
        assert_eq!(store::Store::load(path.with_extension("backup.json")).data.games[0].playtime_secs, 0);
        std::fs::remove_file(path.with_extension("backup.json")).unwrap();
        std::fs::remove_file(path).unwrap();
    }
}

#[path = "../../src-tauri/src/led_report.rs"]
pub mod led_report;
#[test]
fn led_reports_touch_only_lightbar_controls() {
    for pid in [0x05c4,0x09cc,0x0ce6,0x0df2] {
        let b=led_report::color_report(pid,[12,34,56]).unwrap();
        let ds4=pid==0x05c4 || pid==0x09cc;
        let offset=if ds4 {6} else {45};
        assert_eq!(&b[offset..offset+3], &[12,34,56]);
        assert_eq!(b.len(), if ds4 {32} else {48});
        for (i,v) in b.iter().enumerate() {
            if i!=0 && i!=if ds4 {1} else {2} && !(offset..offset+3).contains(&i) {assert_eq!(*v,0);}
        }
    }
    assert!(led_report::color_report(0xffff,[0;3]).is_err());
}
#[cfg(unix)]
#[test]
fn checkpoints_do_not_double_count_and_child_has_own_working_directory() {
    use std::os::unix::fs::PermissionsExt;
    let root=std::env::temp_dir().join(format!("game-{}",models::gen_id()));
    std::fs::create_dir(&root).unwrap();
    let exe=root.join("game.sh");
    std::fs::write(&exe,"#!/bin/sh\npwd > actual-cwd\nsleep 2\n").unwrap();
    std::fs::set_permissions(&exe,std::fs::Permissions::from_mode(0o755)).unwrap();
    let game=models::Game::new("Test".into(),exe.to_string_lossy().into(),models::GameKind::Native);
    let launcher=launcher::Launcher::default();launcher.launch_game(&game,None).unwrap();
    std::thread::sleep(std::time::Duration::from_millis(1100));
    let first=launcher.checkpoint().unwrap();assert_eq!(first[0].1,1);
    assert_eq!(launcher.checkpoint().unwrap()[0].1,0);
    std::thread::sleep(std::time::Duration::from_millis(1100));
    let (_, done) = launcher.collect().unwrap();
    assert_eq!(first[0].1 + done[0].seconds_since_checkpoint, done[0].total_seconds);
    assert!(done[0].total_seconds >= 2);
    assert_eq!(std::fs::read_to_string(root.join("actual-cwd")).unwrap().trim(),root.to_str().unwrap());
    std::fs::remove_dir_all(root).unwrap();
}

#[test]
fn sound_defaults_on_without_overriding_explicit_mute() {
    assert!(store::Settings::default().sound_enabled);
    assert!(serde_json::from_str::<store::Settings>("{}").unwrap().sound_enabled);
    assert!(!serde_json::from_str::<store::Settings>(r#"{"sound_enabled":false}"#).unwrap().sound_enabled);
    let path=std::env::temp_dir().join(format!("sound-{}.json",models::gen_id()));
    let mut s=store::Store::load(path.clone()); assert!(s.data.settings.sound_enabled);
    s.data.settings.sound_enabled=false;s.save().unwrap();
    assert!(!store::Store::load(path.clone()).data.settings.sound_enabled);
    std::fs::remove_file(path).unwrap();
    let missing:store::LibraryData=serde_json::from_str(r#"{"games":[],"emulators":[]}"#).unwrap();
    assert!(missing.settings.sound_enabled);
}
#[test]
fn ds4_uses_long_bluetooth_rumble_only_for_the_declared_output() {
    // ID 0x15 has 333 payload bytes. Input, feature and short output declarations do not qualify.
    let mut descriptor = [0x85, 0x15, 0x75, 8, 0x96, 0x4d, 1, 0x91, 2];
    assert!(led_report::ds4_has_long_output(&descriptor));
    for tag in [0x81, 0xb1] {
        descriptor[7] = tag;
        assert!(!led_report::ds4_has_long_output(&descriptor));
    }
    descriptor[7] = 0x91;
    descriptor[1] = 0x11;
    assert!(!led_report::ds4_has_long_output(&descriptor));
    assert!(!led_report::ds4_has_long_output(&descriptor[..5]));
    let stream = led_report::ds4_long_stream_request();
    assert_eq!(stream.len(), 334);
    assert_eq!(&stream[..3], &[0x15, 0xc0, 0xa0]);
    assert!(stream[3..330].iter().all(|v| *v == 0));
    assert_eq!(u32::from_le_bytes(stream[330..].try_into().unwrap()), 0xeea21a5);
    let motor = led_report::ds4_long_rumble(128, 64);
    assert_eq!(motor.len(), 334);
    assert_eq!(&motor[..8], &[0x15, 0xc0, 0xa0, 1, 0, 0, 64, 128]);
    assert!(motor[8..330].iter().all(|b| *b == 0));
    assert_eq!(u32::from_le_bytes(motor[330..].try_into().unwrap()), 0x499fa59a);
    let stop = led_report::ds4_long_rumble(0, 0);
    assert_eq!(&stop[6..8], &[0, 0]);
    assert_ne!(&stop[330..], &motor[330..]);
}

#[test]
fn dualshock_bluetooth_has_transport_header_crc_and_isolated_motor_flags() {
    let request = led_report::ds4_stream_request();
    assert_eq!(request.len(), 78);
    assert_eq!(&request[..2], &[0x11, 0xc4]);
    assert!(request[2..74].iter().all(|v| *v == 0));
    assert_eq!(u32::from_le_bytes(request[74..].try_into().unwrap()), 0x53c757df);
    for pid in [0x05c4,0x09cc] {
        let b=led_report::light_report(pid,true,[12,34,56]).unwrap();
        assert_eq!(b.len(),78);assert_eq!(&b[..4],&[0x11,0xc4,0,2]);
        assert_eq!(&b[8..11],&[12,34,56]);assert_eq!(&b[6..8],&[0,0]);
        // Golden CRC independently generated with Python zlib (HIDP 0xa2 prefix).
        assert_eq!(u32::from_le_bytes(b[74..78].try_into().unwrap()),0x2417fad7);
        let motor=led_report::rumble_report(pid,true,128,64,0).unwrap();
        assert_eq!(motor[3],1);assert_eq!(&motor[6..8],&[64,128]);
        assert_eq!(&motor[8..11],&[0,0,0]);
        let stop=led_report::rumble_report(pid,true,0,0,0).unwrap();
        assert_eq!(stop[3],1);assert_eq!(&stop[6..8],&[0,0]);assert_ne!(&motor[74..],&stop[74..]);
        let usb=led_report::rumble_report(pid,false,128,64,0).unwrap();
        assert_eq!(usb.len(),32);assert_eq!(usb[1],1);assert_eq!(&usb[4..6],&[64,128]);
    }
    assert!(led_report::supports(0x0ce6,true));assert!(led_report::supports(0x0ce6,false));

    for pid in [0x0ce6, 0x0df2] {
        let bt = led_report::rumble_report(pid, true, 128, 64, 7).unwrap();
        assert_eq!(&bt[..7], &[0x31, 0x70, 0x10, 3, 0, 64, 128]);
        assert_eq!(u32::from_le_bytes(bt[74..].try_into().unwrap()), 0x8bbebad6);
        let usb = led_report::rumble_report(pid, false, 128, 64, 0).unwrap();
        assert_eq!(usb.len(), 48);
        assert_eq!(&usb[..5], &[2, 3, 0, 64, 128]);
        let stop = led_report::rumble_report(pid, true, 0, 0, 8).unwrap();
        assert_eq!(&stop[3..7], &[3, 0, 0, 0]);
    }
}

#[test]
fn scan_steam_uses_installed_manifests_in_every_library() {
    use std::fs;
    let root=std::env::temp_dir().join(format!("steam-{}",models::gen_id()));
    let second=root.join("autre disque");
    let steamapps=root.join("steamapps");
    fs::create_dir_all(&steamapps).unwrap();
    fs::create_dir_all(second.join("steamapps/common/Test Game")).unwrap();
    let escaped=second.display().to_string().replace('\\',"\\\\");
    fs::write(steamapps.join("libraryfolders.vdf"),format!(r#""libraryfolders" {{ "1" {{ "path" "{escaped}" }} }}"#)).unwrap();
    for (id,folder) in [(15,"Test Game"),(16,"Missing")] {
        let acf=format!(r#""AppState" {{ "appid" "{id}" "name" "Test" "installdir" "{folder}" }}"#);
        fs::write(second.join(format!("steamapps/appmanifest_{id}.acf")),acf).unwrap();
    }
    let found=steam_library::installed(&root).unwrap();
    assert_eq!(found.len(),1);
    assert_eq!(found[0].path,"steam://rungameid/15");
    fs::remove_dir_all(root).unwrap();
}

#[test]
fn rom_scan_selects_dedicated_emulators_and_keeps_existing_configuration() {
    use std::fs;
    let root=std::env::temp_dir().join(format!("roms-{}",models::gen_id()));
    fs::create_dir_all(root.join("ux0/app/PCSE00001")).unwrap();
    for path in ["Cube.dol","DS jeu.nds","Switch.xci","ux0/app/PCSE00001/eboot.bin","eboot.bin"] {
        fs::write(root.join(path),"").unwrap();
    }
    let path=root.join("library.json");
    let mut store=store::Store::load(path.clone());
    let ds=store.data.emulators.iter_mut().find(|e|e.id=="melonds").unwrap();
    ds.exe_path="mon émulateur".into(); store.save().unwrap();
    let store=store::Store::load(path);
    assert_eq!(store.data.emulators.iter().filter(|e|e.id=="melonds").count(),1);
    assert!(store.data.emulators.iter().any(|e|e.exe_path=="mon émulateur"));
    let found=scanner::scan_folder(&root,&store);
    let matched:Vec<_>=found.iter().map(|i|(i.name.as_str(),i.suggested_emulator.as_deref())).collect();
    assert_eq!(matched,[("Cube",Some("dolphin")),("DS jeu",Some("melonds")),("PCSE00001",Some("vita3k")),("Switch",Some("ryujinx"))]);
    fs::remove_dir_all(root).unwrap();
}

#[test]
fn incomplete_emulator_catalog_preserves_users_entries_on_each_load() {
    let path=std::env::temp_dir().join(format!("presets-{}.json",models::gen_id()));
    std::fs::write(&path, r#"{"games":[],"emulators":[{"id":"dolphin","name":"Mon Dolphin","args":"custom","exe_path":"local","extensions":["dol"]},{"id":"custom","name":"Autre","args":"","exe_path":"local","extensions":[]}]}"#).unwrap();
    let store=store::Store::load(path.clone());
    assert_eq!(store.data.emulators.len(),10);
    store.save().unwrap();
    let store=store::Store::load(path.clone());
    assert_eq!(store.data.emulators.len(),10);
    assert_eq!(store.data.emulators[0].name,"Mon Dolphin");
    assert_eq!(store.data.emulators[0].extensions,["dol"]);
    assert_eq!(store.data.emulators[1].id,"custom");
    for id in ["pcsx2","ppsspp","melonds","vita3k","ryujinx","rpcs3","cemu","retroarch"] {
        assert!(store.data.emulators.iter().any(|e|e.id==id && e.exe_path.is_empty()));
    }
    std::fs::remove_file(path.with_extension("backup.json")).unwrap();
    std::fs::remove_file(path).unwrap();
}


#[test]
fn dualsense_bluetooth_releases_startup_and_addresses_only_the_lightbar() {
    assert!(led_report::supports(0x0df2,true));
    let setup = led_report::dualsense_bt_light(14, None);
    assert_eq!(&setup[..3], &[0x31, 0xe0, 0x10]);
    assert_eq!((setup[41], setup[44]), (2, 2));
    let rgb = led_report::dualsense_bt_light(15, Some([1,2,3]));
    assert_eq!(rgb.len(), 78);
    assert_eq!(rgb[4], 4);
    assert_eq!(&rgb[47..50], &[1,2,3]);
    assert_eq!(u32::from_le_bytes(rgb[74..].try_into().unwrap()), 0x2b1560f1);
    assert_eq!(led_report::dualsense_bt_light(16,None)[1],0);
}

#[test]
#[cfg(unix)]
fn per_game_core_and_fullscreen_reach_the_process_and_check_never_launches_it() {
    use models::{EmulationOptions,EmulatorProfile,Game,GameKind};
    use std::os::unix::fs::PermissionsExt;
    let root=tempfile::tempdir().unwrap();
    let program=root.path().join("retroarch");
    let rom=root.path().join("jeu test.sfc");
    let core=root.path().join("cœur dédié.dll");
    let output=root.path().join("argv.txt");
    std::fs::write(&program,"#!/bin/sh\nprintf '%s\\n' \"$@\" > argv.txt\n").unwrap();
    std::fs::set_permissions(&program,std::fs::Permissions::from_mode(0o755)).unwrap();
    for path in [&rom,&core]{std::fs::write(path,b"fixture").unwrap();}
    let mut game=Game::new("Jeu".into(),rom.to_str().unwrap().into(),GameKind::Emulated);
    game.emulation=Some(EmulationOptions{core:Some(core.to_str().unwrap().into()),fullscreen:true});
    let emu=EmulatorProfile::new("RetroArch",program.to_str().unwrap(),"-L default.dll --verbose {rom}",&[]);
    let (_,args)=launcher::Launcher::local_command(&game,Some(&emu)).unwrap();
    assert_eq!(args,["--fullscreen","-L",core.to_str().unwrap(),"--verbose",rom.to_str().unwrap()]);
    assert!(!output.exists());
    let launcher=launcher::Launcher::default();
    launcher.launch_game(&game,Some(&emu)).unwrap();
    for _ in 0..100 {
        if !launcher.collect().unwrap().1.is_empty(){break;}
        std::thread::sleep(std::time::Duration::from_millis(10));
    }
    assert_eq!(std::fs::read_to_string(output).unwrap().lines().collect::<Vec<_>>(),args);
    std::fs::remove_file(core).unwrap();
    assert!(launcher::Launcher::local_command(&game,Some(&emu)).unwrap_err().contains("Cœur RetroArch introuvable"));
    game.emulation=None;
    assert_eq!(launcher::Launcher::local_command(&game,Some(&emu)).unwrap().1[..3],["--fullscreen","-L","default.dll"]);
}

#[test]
fn windows_hid_accepts_padding_and_reports_short_writes() {
    for (expected, written) in [(32,32), (78,78), (78,547)] {
        assert!(led_report::check_write_count(expected,written).is_ok());
    }
    for count in [0, 77] {
        assert!(led_report::check_write_count(78,count).unwrap_err().contains(&format!("{count}/78")));
    }
}

#[test]
fn lightbar_color_converts_screen_channels_before_building_reports() {
    assert_eq!(led_report::lightbar_rgb([0, 255, 0]), [0, 255, 0]);
    assert_eq!(led_report::lightbar_rgb([255; 3]), [255; 3]);
    assert_eq!(led_report::lightbar_rgb([32, 128, 255]), [4, 55, 255]);
    for bt in [false, true] {
        let rgb = led_report::lightbar_rgb([121, 191, 255]);
        let bytes = led_report::light_report(0x09cc, bt, rgb).unwrap();
        let offset = if bt { 8 } else { 6 };
        assert_eq!(&bytes[offset..offset+3], &[49, 133, 255]);
    }
}

#[test]
fn emulator_input_initialization_keeps_other_players_and_custom_bindings() {
    let d=tempfile::tempdir().unwrap();
    let root=d.path();
    let gc=root.join("GCPadNew.ini");
    let saved="[GCPad1]\nDevice = DInput/0/Keyboard Mouse\nButtons/A = X\n[GCPad2]\nDevice = Custom/0/Pad\nButtons/A = my-button\n";
    std::fs::write(&gc,saved).unwrap();
    let pads=vec![(1,"SDL/0/PS4 Controller".to_owned()),(2,"XInput/3/Gamepad".to_owned())];
    emulator_input::dolphin(root,&pads,false).unwrap();
    let read=|p:&std::path::Path|std::fs::read_to_string(p).unwrap();
    let first=read(&gc);
    assert!(first.contains("Buttons/A = (X) | `SDL/0/PS4 Controller:Button A`"));
    assert!(first.contains("[GCPad2]\nDevice = Custom/0/Pad\nButtons/A = my-button"));
    let wii=read(&root.join("WiimoteNew.ini"));
    assert!(wii.contains("IR/Up = `SDL/0/PS4 Controller:Right Y+`"));
    assert!(wii.contains("Nunchuk/Buttons/Z = `XInput/3/Gamepad:Trigger L`"));
    emulator_input::dolphin(root,&pads,false).unwrap();
    assert_eq!(first,read(&gc));
    assert_eq!(read(&root.join("GCPadNew.ini.homeconsole.bak")),saved);
    let ds=root.join("melonDS.toml");
    std::fs::write(&ds,"[Instance0.Joystick]\nHK_Pause = 6\nA = 22\nB = -1\n").unwrap();
    emulator_input::melonds(&ds,None).unwrap();
    assert!(read(&ds).contains("HK_Pause = 6\nA = 22\nB = 0"));
    let ps2=root.join("PCSX2.ini");
    std::fs::write(&ps2,"[Pad1]\nCross = Keyboard/K\n").unwrap();
    emulator_input::pcsx2(&ps2,&[(1,"SDL-0".into())]).unwrap();
    let ps=read(&ps2);
    assert!(ps.contains("Cross = Keyboard/K"));
    assert!(ps.contains("Cross = SDL-0/FaceSouth"));
    emulator_input::pcsx2(&ps2,&[(1,"SDL-0".into())]).unwrap();
    assert_eq!(ps,read(&ps2));
}

#[test]
fn default_fullscreen_uses_each_emulators_own_arguments() {
    use models::*;
    let dir=tempfile::tempdir().unwrap();
    let path=dir.path().join("executable");
    std::fs::write(&path,"fixture").unwrap();
    let mut game=Game::new("jeu".into(),path.to_string_lossy().into(),GameKind::Emulated);
    for (id,flags) in [("dolphin",vec!["-C","Dolphin.Display.Fullscreen=True"]),("rpcs3",vec!["--no-gui","--fullscreen"]),
        ("pcsx2",vec!["-fullscreen"]),("cemu",vec!["-f"]),("melonds",vec!["--fullscreen"]),("ppsspp",vec!["--fullscreen"]),
        ("vita3k",vec!["--fullscreen"]),("retroarch",vec!["--fullscreen"]),("ryujinx",vec!["--fullscreen"])] {
        let profile=EmulatorProfile::new(id,path.to_str().unwrap(),"{rom}",&[]);
        game.emulation=None;
        let (_,args)=launcher::Launcher::local_command(&game,Some(&profile)).unwrap();
        assert!(args.windows(flags.len()).any(|window|window==flags));
        game.emulation=Some(EmulationOptions{core:None,fullscreen:false});
        let args=launcher::Launcher::local_command(&game,Some(&profile)).unwrap().1;
        assert!(!args.windows(flags.len()).any(|window|window==flags));
        if id=="dolphin"{assert!(args.contains(&"-b".into()));assert!(args.contains(&"Dolphin.Interface.ConfirmStop=False".into()));}
    }
}

#[test]
fn cemu_and_switch_profiles_leave_existing_configuration_intact() {
    use emulator_input::{SonyPad,cemu,ryujinx};
    let temp=tempfile::tempdir().unwrap();
    let p=SonyPad{player:1,model:"PS4 Controller",product:0x09cc,release:0x0100};
    cemu(temp.path(),&[],std::slice::from_ref(&p),false).unwrap();
    let path=temp.path().join("controllerProfiles/controller0.xml");
    let profile=std::fs::read_to_string(&path).unwrap();
    assert!(profile.contains("<api>SDLController</api>"));
    assert!(profile.contains("4c050000cc09000000016800</uuid>"));
    assert_eq!(profile.matches("<entry>").count(),24);
    cemu(temp.path(),&[(1,2)],&[],false).unwrap();
    assert!(std::fs::read_to_string(&path).unwrap().contains("<api>XInput</api><uuid>2</uuid>"));
    cemu(temp.path(),&[],&[],true).unwrap();
    assert!(std::fs::read_to_string(&path).unwrap().contains("<api>Keyboard</api><uuid>keyboard</uuid>"));
    std::fs::write(&path,"<custom/>").unwrap();
    assert!(cemu(temp.path(),&[(1,2)],&[],false).is_err());
    assert_eq!(std::fs::read_to_string(path).unwrap(),"<custom/>");
    let config=temp.path().join("Config.json");
    let initial=r#"{"input_config":[],"other":{"keep":1}}"#;
    std::fs::write(&config,initial).unwrap();
    ryujinx(&config,&emulator_input::sony_guid(&p)).unwrap();
    let data:serde_json::Value=serde_json::from_slice(&std::fs::read(&config).unwrap()).unwrap();
    assert_eq!(data["other"]["keep"],1);
    assert_eq!(data["input_config"][0]["backend"],"GamepadSDL2");
    assert!(data["input_config"][0]["id"].as_str().unwrap().ends_with("-054c-0000-cc09-000000016800"));
    assert_eq!(std::fs::read_to_string(config.with_extension("json.homeconsole.bak")).unwrap(),initial);
    let custom=r#"{"input_config":[{"player_index":"Player1","backend":"WindowKeyboard","version":2,"right_joycon":{"button_a":"P"}}]}"#;
    std::fs::write(&config,custom).unwrap();
    assert!(ryujinx(&config,&emulator_input::sony_guid(&p)).is_err());
    assert_eq!(std::fs::read_to_string(config).unwrap(),custom);
}

#[test]
fn keyboard_and_pad_profiles_can_alternate_without_losing_bindings() {
    use emulator_input::*;
    let temp=tempfile::tempdir().unwrap();
    let root=temp.path();
    let gc=root.join("GCPadNew.ini");
    dolphin(root,&[(1,"SDL/0/PS4 Controller".into())],true).unwrap();
    dolphin_keyboard(root).unwrap();
    let first=std::fs::read_to_string(&gc).unwrap();
    assert!(first.contains("Buttons/A = (`SDL/0/PS4 Controller:Button A`) | `DInput/0/Keyboard Mouse:K`"));
    dolphin_keyboard(root).unwrap();
    assert_eq!(first,std::fs::read_to_string(&gc).unwrap());
    dolphin(root,&[(1,"XInput/2/Gamepad".into())],true).unwrap();
    let switched=std::fs::read_to_string(gc).unwrap();
    assert!(switched.contains("Buttons/A = (`XInput/2/Gamepad:Button A`) | `DInput/0/Keyboard Mouse:K`"));
    assert!(std::fs::read_to_string(root.join("WiimoteNew.ini")).unwrap().contains("DInput/0/Keyboard Mouse:Cursor Y-"));
    let ds=root.join("melonDS.toml");
    melonds_keyboard(&ds).unwrap();
    melonds(&ds,None).unwrap();
    melonds(&ds,Some(1)).unwrap();
    let ds=std::fs::read_to_string(ds).unwrap();
    assert!(ds.contains("JoystickID = 1") && ds.contains("Up = 257") && ds.contains("A = 75"));
    let ryu=root.join("Config.json");
    let custom=serde_json::json!({"version":2,"backend":"WindowKeyboard","id":"0","player_index":"Player1","right_joycon":{"button_a":"P"}});
    std::fs::write(&ryu,serde_json::json!({"input_config":[custom,{"player_index":"Player2"}],"screen":42}).to_string()).unwrap();
    ryujinx(&ryu,"030000004c050000cc09000000016800").unwrap();
    ryujinx_keyboard(&ryu).unwrap();
    let restored:serde_json::Value=serde_json::from_slice(&std::fs::read(ryu).unwrap()).unwrap();
    assert_eq!(restored["input_config"][0],custom);
    assert_eq!(restored["input_config"][1]["player_index"],"Player2");
    assert_eq!(restored["screen"],42);
}

#[test]
fn dolphin_title_layout_uses_the_disc_header_and_restores_custom_settings() {
    use emulator_input::title_profile::*;
    use std::fs;
    let tmp=tempfile::tempdir().unwrap();
    for (prefix, offset, system) in [(b"RVZ\x01",0x58,"wii"),(b"WBFS",512,"wii"),(b"WIA\x01",0x58,"gc"),(b"GCMC",0,"gc")] {
        let mut image=vec![0u8;offset+32];
        image[..4].copy_from_slice(prefix);
        if prefix==b"WBFS" {image[8]=9;image[12]=1;}
        let header=&mut image[offset..];
        header[..6].copy_from_slice(b"TEST01");header[7]=2;
        if system=="wii"{header[24..28].copy_from_slice(&0x5d1c9ea3u32.to_be_bytes());}
        else{header[28..32].copy_from_slice(&0xc2339f3du32.to_be_bytes());}
        let path=tmp.path().join("disc");fs::write(&path,image).unwrap();
        let disk=disc(&path).unwrap();
        assert_eq!(disk.system,system);
        let ini=tmp.path().join("GameSettings/TEST01r2.ini");
        fs::create_dir_all(ini.parent().unwrap()).unwrap();
        let key=if system=="wii"{"WiimoteProfile1"}else{"PadProfile1"};
        fs::write(&ini,format!("[Controls]\n{key} = Personnel\n[Video_Settings]\nSafeTextureCacheColorSamples = 0\n")).unwrap();
        let mut layout=Layout{system:system.into(),buttons:[("Buttons/A".to_owned(),"Z".to_owned())].into()};
        let active=activate(tmp.path(),&disk,"DInput/0/Keyboard Mouse",true,&layout).unwrap();
        let during=fs::read_to_string(&ini).unwrap();
        let name=during.lines().find_map(|l|l.strip_prefix(&format!("{key} = "))).unwrap();
        let folder=if system=="wii"{"Wiimote"}else{"GCPad"};
        let text=fs::read_to_string(tmp.path().join(format!("Config/Profiles/{folder}/{name}.ini"))).unwrap();
        assert!(text.contains("Buttons/A = `Z`"));assert!(text.contains("Device = DInput/0/Keyboard Mouse"));
        drop(active);
        let after=fs::read_to_string(&ini).unwrap();
        assert!(after.contains(&format!("{key} = Personnel")));assert!(after.contains("SafeTextureCacheColorSamples = 0"));assert!(!after.contains("HomeConsoleSession"));
        layout.buttons.insert("Buttons/A".into(),"X\n[Other]".into());
        assert!(activate(tmp.path(),&disk,"SDL/0/PS4 Controller",false,&layout).is_err());
        assert_eq!(after,fs::read_to_string(ini).unwrap());
    }
}

#[test]
fn melon_ds_title_preserves_other_games_hotkeys_and_edits_on_exit() {
    use emulator_input::{ds_profile,title_profile::Layout};
    let temp=tempfile::tempdir().unwrap();
    let file=temp.path().join("melonDS.toml");
    std::fs::write(&file,"[Instance0.Keyboard]\nA = 75\nHK_Pause = 13\n[Instance0.Joystick]\nB = 12\n").unwrap();
    let layout=Layout{system:"ds".into(),buttons:[("Buttons/A".into(),"Z".into())].into()};
    let active=ds_profile::activate(&file,&layout,true,None).unwrap();
    let configured=std::fs::read_to_string(&file).unwrap();
    assert!(configured.contains("A = 90"));assert!(configured.contains("B = -1"));
    std::fs::write(&file,configured.replace("HK_Pause = 13","HK_Pause = 9")).unwrap();
    drop(active);
    let restored=std::fs::read_to_string(&file).unwrap();
    assert!(restored.contains("A = 75"));assert!(restored.contains("B = 12"));assert!(restored.contains("HK_Pause = 9"));assert!(!restored.contains("A = 90"));
    let pad=Layout{system:"ds".into(),buttons:[("Buttons/A".into(),"Thumb R".into())].into()};
    for (slot,raw) in [(Some(2),9),(None,8)]{
        let active=ds_profile::activate(&file,&pad,false,slot).unwrap();
        let live=std::fs::read_to_string(&file).unwrap();
        assert!(live.contains(&format!("JoystickID = {}",slot.unwrap_or(0))));
        assert!(live.contains(&format!("A = {raw}\n")));
        drop(active);
    }
}

#[cfg(test)]
#[path = "../../src-tauri/src/kodi_twitch.rs"]
mod kodi_twitch;

#[cfg(test)]
#[path = "../../src-tauri/src/media_navigation.rs"]
mod media_navigation;

#[path = "../../src-tauri/src/storage_files.rs"]
pub mod storage_files;

#[test]
fn game_storage_snapshot_roundtrip_is_non_destructive() {
    use storage_files::{copy_tree, size};
    let temp = tempfile::tempdir().unwrap();
    let source = temp.path().join("Jeu");
    let backup = temp.path().join("Copie");
    let restore = temp.path().join("Restauration");
    std::fs::create_dir_all(source.join("slot")).unwrap();
    std::fs::write(source.join("slot/été.sav"), b"start").unwrap();
    std::fs::write(source.join("settings"), b"1").unwrap();
    assert_eq!(size(&source), Some(6));
    assert!(copy_tree(&source, &source.join("child")).is_err());
    copy_tree(&source, &backup).unwrap();
    std::fs::write(source.join("slot/été.sav"), b"later").unwrap();
    assert!(copy_tree(&source, &backup).is_err());
    assert!(copy_tree(&backup, &source).is_err());
    copy_tree(&backup, &restore).unwrap();
    assert_eq!(std::fs::read(restore.join("slot/été.sav")).unwrap(), b"start");
    assert_eq!(std::fs::read(source.join("slot/été.sav")).unwrap(), b"later");
    assert_eq!(size(&restore), Some(6));
}

#[test]
fn ds4_long_bluetooth_light_preserves_motors() {
    let color = led_report::ds4_long_light([21, 97, 255]);
    assert_eq!(color.len(), 334);
    assert_eq!(&color[..11], &[0x15, 0xc0, 0xa0, 2, 0, 0, 0, 0, 21, 97, 255]);
    assert!(color[11..330].iter().all(|b| *b == 0));
    assert_ne!(&color[330..], &led_report::ds4_long_light([0; 3])[330..]);
}

#[test]
fn paired_sony_inputs_reach_separate_xbox_reports() {
    // Same product ID, independent transports and per-player controls.
    let route = |seat: u8, path: &str| {
        let json = serde_json::json!({
            "source":0, "sonyPath":path, "rumblePath":path, "player":seat,
            "autoReconnect":true, "rumbleGain":0.3, "buttons":(0..17).collect::<Vec<_>>(),
            "axisX":0, "axisY":1, "centerX":0., "centerY":0., "sensitivity":1.,
            "deadzone":0.2, "invertX":false, "invertY":false
        });
        serde_json::from_value::<game_output::Route>(json).unwrap()
    };
    let usb = route(1, "usb");
    let mut bt = route(2, "bt");
    assert!(usb.validate().is_ok() && bt.validate().is_ok());
    let mut wired = [0; 64];
    wired[..6].copy_from_slice(&[1, 128, 127, 128, 127, 0x28]); // Cross
    wired[8] = 192;
    let mut wireless = [0; 78];
    wireless[..8].copy_from_slice(&[0x11, 0x80, 0, 255, 0, 128, 127, 0x42]); // Circle + right
    wireless[11] = 95;
    let first = guide::sony_input(0x09cc, &wired).unwrap();
    let second = guide::sony_input(0x09cc, &wireless).unwrap();
    assert_eq!(usb.digital_and_triggers(first.buttons), (0x1000,192,0));
    assert_eq!(usb.sticks(first.axes), [0; 4]);
    assert_eq!(bt.digital_and_triggers(second.buttons), (0x2008,0,95));
    assert_eq!(bt.sticks(second.axes), [32767,32767,0,0]);
    bt.rumble_path = usb.sony_path;
    assert!(bt.validate().is_err());
}
