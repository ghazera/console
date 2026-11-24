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

        if let Some(emulator) = detect_emulator(path, &lower, store) {
            items.push(ScannedItem {
                path: path.to_string_lossy().to_string(),
                name: vita_title_id(path).map(str::to_owned).unwrap_or_else(|| strip_ext(&name)),
                suggested_kind: GameKind::Emulated,
                suggested_emulator: Some(emulator),
            });
        }
    }

    items.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
    items
}

pub fn vita_title_id(path: &Path) -> Option<&str> {
    if !path.file_name()?.to_str()?.eq_ignore_ascii_case("eboot.bin") {return None;}
    let title = path.parent()?;
    let app = title.parent()?;
    if !app.file_name()?.to_str()?.eq_ignore_ascii_case("app") ||
        !app.parent()?.file_name()?.to_str()?.eq_ignore_ascii_case("ux0") {return None;}
    title.file_name()?.to_str().filter(|id| id.len()==9 && id.as_bytes()[..4].iter().all(u8::is_ascii_uppercase)
        && id.as_bytes()[4..].iter().all(u8::is_ascii_digit))
}

fn detect_emulator(path: &Path, filename_lower: &str, store: &Store) -> Option<String> {
    if filename_lower == "eboot.bin" {
        return vita_title_id(path).and_then(|_| store.data.emulators.iter().find(|e|e.id=="vita3k")).map(|e|e.id.clone());
    }
    store
        .data
        .emulators
        .iter()
        .filter(|e| {
            e.extensions
                .iter()
                .any(|ext| filename_lower.ends_with(&format!(".{}", ext.to_lowercase())))
        })
        .min_by_key(|e| e.id=="retroarch")
        .map(|e| e.id.clone())
}

fn strip_ext(name: &str) -> String {
    PathBuf::from(name)
        .file_stem()
        .map(|s| s.to_string_lossy().to_string())
        .unwrap_or_else(|| name.to_string())
}
