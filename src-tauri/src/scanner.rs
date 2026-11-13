use crate::models::{GameKind, ScannedItem};
use crate::store::Store;
use std::path::{Path, PathBuf};
use walkdir::WalkDir;

const SKIP_DIRS: &[&str] = &["node_modules", ".git", "$recycle.bin", "system volume information"];
const SKIP_EXE: &[&str] = &["uninstall", "setup", "installer", "crash", "redist", "vcredist", "dotnet"];

pub fn scan_folder(root: &Path, store: &Store) -> Vec<ScannedItem> {
    let mut items = Vec::new();

    for entry in WalkDir::new(root).follow_links(false).into_iter().filter_map(|e| e.ok()) {
        let path = entry.path();
        if entry.file_type().is_dir() {
            continue;
        }
        let Some(name) = path.file_name().map(|n| n.to_string_lossy().to_string()) else {
            continue;
        };
        let lower = name.to_lowercase();
        if lower.starts_with('.') {
            continue;
        }
        // skip if any parent dir is skipped
        if path
            .ancestors()
            .skip(1)
            .filter_map(|a| a.file_name())
            .any(|n| SKIP_DIRS.contains(&n.to_string_lossy().to_lowercase().as_str()))
        {
            continue;
        }

        if lower.ends_with(".exe") {
            if SKIP_EXE.iter().any(|s| lower.contains(s)) {
                continue;
            }
            items.push(ScannedItem {
                path: path.to_string_lossy().to_string(),
                name: strip_ext(&name),
                suggested_kind: GameKind::Native,
                suggested_emulator: None,
            });
            continue;
        }

        if let Some(emulator) = detect_emulator(&lower, store) {
            items.push(ScannedItem {
                path: path.to_string_lossy().to_string(),
                name: strip_ext(&name),
                suggested_kind: GameKind::Emulated,
                suggested_emulator: Some(emulator),
            });
        }
    }

    items.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
    items
}

fn detect_emulator(filename_lower: &str, store: &Store) -> Option<String> {
    store
        .data
        .emulators
        .iter()
        .find(|e| {
            e.extensions
                .iter()
                .any(|ext| filename_lower.ends_with(&format!(".{}", ext.to_lowercase())))
        })
        .map(|e| e.id.clone())
}

fn strip_ext(name: &str) -> String {
    PathBuf::from(name)
        .file_stem()
        .map(|s| s.to_string_lossy().to_string())
        .unwrap_or_else(|| name.to_string())
}
