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
