use crate::{launcher::Launcher, store::Store};
use std::{sync::Mutex, time::{Duration, Instant}};
use tauri::{Emitter, Manager};

// Independent of WebView timers: accounting continues while the game owns the screen.
pub fn start(app: tauri::AppHandle) {
    std::thread::spawn(move || {
        let mut checkpoint = Instant::now();
        let mut dirty = false;
        let mut reported = false;
        loop {
            std::thread::sleep(Duration::from_secs(1));
            let launcher = app.state::<std::sync::Arc<Launcher>>();
            let state = app.state::<Mutex<Store>>();
            let Ok(mut store) = state.lock() else { continue };
            let Ok((_, done)) = launcher.collect() else { continue };
            for session in &done {
                if let Some(g) = store.data.games.iter_mut().find(|g| g.id == session.id) {
                    g.playtime_secs = g.playtime_secs.saturating_add(session.seconds_since_checkpoint);
                    dirty = true;
                }
            }
            if checkpoint.elapsed() >= Duration::from_secs(30) {
                if let Ok(deltas) = launcher.checkpoint() {
                    for (id, seconds) in deltas {
                        if let Some(g) = store.data.games.iter_mut().find(|g| g.id == id) {
                            g.playtime_secs = g.playtime_secs.saturating_add(seconds);
                            dirty |= seconds > 0;
                        }
                    }
                }
                checkpoint = Instant::now();
            }
            if dirty {
                match store.save() {
                    Ok(()) => { dirty = false; reported = false; }
                    Err(e) => {
                        if !reported { let _ = app.emit("session-save-error", &e); log::error!("Temps de jeu : {e}"); }
                        reported = true; // Retry next tick, without adding the elapsed time twice.
                    }
                }
            }
            drop(store);
            if !done.is_empty() {
                if let Some(window) = app.get_webview_window("main") {
                    if let Err(e) = crate::recall::show_console(&window) {
                        let _ = app.emit("controller-output-error", e);
                    }
                }
                for session in done {
                    let _ = app.emit("game-exited", serde_json::json!({
                        "id": session.id, "success": session.success, "seconds": session.total_seconds
                    }));
                }
            }
        }
    });
}
