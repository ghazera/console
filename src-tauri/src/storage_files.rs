use std::{fs, path::Path};
fn err(e: impl std::fmt::Display) -> String {
    e.to_string()
}
pub fn size(path: &Path) -> Option<u64> {
    if path.is_file() {
        return fs::metadata(path).ok().map(|m| m.len());
    }
    if !path.is_dir() || path.parent().is_none() {
        return None;
    }
    let mut total = 0u64;
    for item in walkdir::WalkDir::new(path).follow_links(false) {
        let item = item.ok()?;
        if item.file_type().is_file() {
            total = total.checked_add(item.metadata().ok()?.len())?
        }
    }
    Some(total)
}

// Never merge a backup into a live save. Both export and restore create a fresh subfolder.
pub fn copy_tree(source: &Path, destination: &Path) -> Result<(), String> {
    let source = source.canonicalize().map_err(err)?;
    if !source.is_dir()
        || source.parent().is_none()
        || destination
            .parent()
            .ok_or("Destination absente")?
            .canonicalize()
            .map_err(err)?
            .starts_with(&source)
    {
        return Err(
            "Choisissez deux dossiers distincts, sans inclure la destination dans la source."
                .into(),
        );
    }
    fs::create_dir(destination).map_err(err)?;
    for item in walkdir::WalkDir::new(&source)
        .min_depth(1)
        .follow_links(false)
    {
        let item = item.map_err(err)?;
        if item.path_is_symlink() {
            continue;
        }
        let target = destination.join(item.path().strip_prefix(&source).map_err(err)?);
        if item.file_type().is_dir() {
            fs::create_dir(&target).map_err(err)?;
        }
        if item.file_type().is_file() {
            let mut out = fs::File::create_new(target).map_err(err)?;
            std::io::copy(&mut fs::File::open(item.path()).map_err(err)?, &mut out).map_err(err)?;
        }
    }
    Ok(())
}
