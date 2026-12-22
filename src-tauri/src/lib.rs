mod bluetooth;
#[cfg(windows)]
mod driver_package;
mod drivers;
mod console_tools;
mod storage_files;
#[cfg(windows)]
mod xinput;
#[cfg(windows)]
mod process_list;
mod emulator_input;
mod check_game;
mod emulator_install;
mod install_command;
mod reconnect;
mod desktop;
mod media;
mod streaming;
#[cfg(windows)]
mod media_navigation;
#[cfg(windows)]
mod kodi_twitch;
mod steam_library;
mod steam_input;
mod game_output;
mod virtual_pads;
mod commands;
mod gamepad;
mod launcher;
mod sessions;
#[cfg(windows)]
mod guide;
#[cfg(windows)]
mod sony_guide;
mod recall;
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
            steam_library::configure(&dir);
            let store = Store::load(dir.join("library.json"));
            if store.data.settings.start_fullscreen {
                if let Some(window) = app.get_webview_window("main") {
                    if let Err(e) = window.set_fullscreen(true) { log::warn!("Plein écran : {e}"); }
                }
            }
            app.manage(Mutex::new(store));
            app.manage(std::sync::Arc::new(Launcher::default()));
            recall::start(app.handle().clone());
            app.manage(virtual_pads::DesktopOutput::default());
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
            bluetooth::bluetooth_radio,
            bluetooth::bluetooth_scan,
            bluetooth::bluetooth_stop,
            bluetooth::bluetooth_pair,
            drivers::driver_report,
            drivers::install_missing_drivers,
            drivers::open_driver_settings,
            install_command::install_emulator,
            install_command::open_emulator_setup,
            media::youtube_tv_path,
            media::select_youtube_tv,
            media::open_youtube_tv,
            streaming::open_streaming,
            streaming::install_streaming,
            streaming::select_kodi,
            desktop::desktop_options,
            desktop::set_windows_startup,
            desktop::set_start_fullscreen,
            desktop::set_fullscreen_now,
            desktop::quit_console,
            desktop::shutdown_pc,
            desktop::emulator_paths,
            gamepad::get_native_gamepads,
            gamepad::identify_native,
            gamepad::rumble_native,
            controller_led::controller_devices,
            controller_led::led_devices,
            controller_led::set_controller_led,
            controller_led::rumble_controller,
            commands::get_library,
            commands::save_game,
            commands::remove_game,
            commands::scan_steam,
            steam_input::steam_input,
            recall::session_home,
            console_tools::storage_report,
            console_tools::personal_app,
            console_tools::save_copies,
            console_tools::detect_titles,
            console_tools::system_metrics,
            console_tools::system_key,
            console_tools::update_center,
            commands::steam_header,
            commands::scan_folder,
            commands::launch_game,
            commands::dolphin_disc,
            check_game::check_game,
            commands::stop_game,
            recall::get_session_menu,
            recall::resume_session,
            recall::force_dolphin,
            recall::close_session_window,
            commands::get_running,
            virtual_pads::get_session_seats,
            virtual_pads::desktop_xbox_active,
            virtual_pads::xbox_support,
            virtual_pads::open_xbox_driver,
            virtual_pads::set_desktop_xbox,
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
