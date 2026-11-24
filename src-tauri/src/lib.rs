mod steam_library;
mod game_output;
mod virtual_pads;
mod commands;
mod gamepad;
mod launcher;
mod sessions;
mod controller_led;
mod led_report;
mod models;
mod rawg;
mod scanner;
mod steam;
mod store;

use launcher::Launcher;
use std::sync::Mutex;
use store::Store;
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let dir = app.path().app_data_dir()?;
            std::fs::create_dir_all(&dir)?;
            let store = Store::load(dir.join("library.json"));
            app.manage(Mutex::new(store));
            app.manage(std::sync::Arc::new(Launcher::default()));
            gamepad::start(app.handle().clone());
            sessions::start(app.handle().clone());

            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            gamepad::get_native_gamepads,
            controller_led::controller_devices,
            controller_led::led_devices,
            controller_led::set_controller_led,
            controller_led::rumble_controller,
            commands::get_library,
            commands::save_game,
            commands::remove_game,
            commands::scan_steam,
            commands::scan_folder,
            commands::launch_game,
            commands::stop_game,
            commands::get_running,
            commands::save_emulator,
            commands::pick_folder,
            commands::pick_file,
            commands::fetch_game_info,
            commands::save_settings,
            commands::save_profile,
            commands::remove_profile,
            commands::select_profile,
        ])
        .run(tauri::generate_context!())
        .expect("error while building tauri application");
}
