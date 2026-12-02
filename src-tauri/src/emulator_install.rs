use reqwest::blocking::Client;
use serde::Deserialize;
use sha2::{Digest, Sha256};
use std::fs::{self, File};
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::Duration;

#[derive(Deserialize)]
pub struct Package {
    pub id: String,
    label: String,
    url: String,
    exe: String,
    sha256: String,
}

pub fn package(id: &str) -> Result<Package, String> {
    let catalog: Vec<Package> =
        serde_json::from_str(include_str!("../../src/emulatorDownloads.json"))
            .map_err(|e| e.to_string())?;
    catalog
        .into_iter()
        .find(|p| p.id == id)
        .ok_or("Installation automatique indisponible pour cet émulateur.".into())
}

fn checksum(p: &Package, client: &Client) -> Result<String, String> {
    if p.id != "vita3k" {
        return Ok(p.sha256.clone());
    }
    // The upstream continuous release replaces the asset. Get its current digest
    // from the publisher and compare the downloaded bytes before extraction.
    let release = client
        .get("https://api.github.com/repos/Vita3K/Vita3K/releases/tags/continuous")
        .send()
        .and_then(|r| r.error_for_status())
        .and_then(|r| r.json::<serde_json::Value>());
    let Ok(release) = release else {
        return Ok(p.sha256.clone());
    };
    release["assets"]
        .as_array()
        .into_iter()
        .flatten()
        .find(|a| a["browser_download_url"].as_str() == Some(&p.url))
        .and_then(|a| a["digest"].as_str())
        .and_then(|s| s.strip_prefix("sha256:"))
        .map(str::to_string)
        .ok_or("Vita3K ne fournit pas de somme SHA-256 pour cette archive.".into())
}

fn executable(dir: &Path, name: &str) -> Result<PathBuf, String> {
    let mut found = walkdir::WalkDir::new(dir)
        .max_depth(5)
        .into_iter()
        .filter_map(Result::ok)
        .filter(|e| {
            e.file_type().is_file() && e.file_name().to_string_lossy().eq_ignore_ascii_case(name)
        });
    let path = found
        .next()
        .ok_or_else(|| format!("{name} introuvable dans l’installation."))?
        .into_path();
    if found.next().is_some() {
        return Err(format!(
            "Plusieurs fichiers {name} trouvés. Choisissez le chemin manuellement."
        ));
    }
    Ok(path)
}

const MAX_BYTES: u64 = 1024 * 1024 * 1024;
fn download(
    mut input: impl Read,
    file: &mut File,
    expected: &str,
    mut report: impl FnMut(u64),
) -> Result<(), String> {
    let mut hash = Sha256::new();
    let mut buffer = [0u8; 65536];
    let mut total = 0;
    loop {
        let n = input.read(&mut buffer).map_err(|e| e.to_string())?;
        if n == 0 {
            break;
        }
        total += n as u64;
        if total > MAX_BYTES {
            return Err("Archive trop volumineuse.".into());
        }
        file.write_all(&buffer[..n]).map_err(|e| e.to_string())?;
        hash.update(&buffer[..n]);
        report(total);
    }
    if format!("{:x}", hash.finalize()) != expected {
        return Err("L’archive reçue ne correspond pas à la somme SHA-256 publiée. Réessayez après vérification de la version.".into());
    }
    Ok(())
}

fn extract_7z(archive: &Path, content: &Path) -> Result<(), String> {
    let mut reader = sevenz_rust2::ArchiveReader::open(archive, sevenz_rust2::Password::empty())
        .map_err(|e| e.to_string())?;
    reader
        .for_each_entries(|entry, input| {
            let mut path = content.to_path_buf();
            for part in entry.name.trim_end_matches(['/', '\\']).split(['/', '\\']) {
                if part == "." {
                    continue;
                }
                if part.is_empty() || part.ends_with(['.', ' ']) || part.contains(':') {
                    return Err(std::io::Error::other("Chemin invalide dans l’archive.").into());
                }
                path.push(part);
            }
            if entry.is_directory {
                fs::create_dir_all(path)?;
            } else {
                fs::create_dir_all(
                    path.parent()
                        .ok_or_else(|| std::io::Error::other("Dossier manquant."))?,
                )?;
                let mut out = File::create_new(path)?;
                if std::io::copy(input, &mut out)? != entry.size {
                    return Err(std::io::Error::other("Fichier incomplet.").into());
                }
            }
            Ok(true)
        })
        .map_err(|e| e.to_string())
}
fn extract_zip(tar: &Path, archive: &Path, content: &Path) -> Result<(), String> {
    let mut command = Command::new(tar);
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        command.creation_flags(0x08000000);
    }
    let result = command
        .args(["-xf"])
        .arg(archive)
        .arg("-C")
        .arg(content)
        .output()
        .map_err(|e| format!("Impossible d’ouvrir l’extracteur d’archives du système : {e}"))?;
    if !result.status.success() {
        return Err(String::from_utf8_lossy(&result.stderr).trim().to_string());
    }
    Ok(())
}

pub fn install(
    p: &Package,
    root: &Path,
    tar: &Path,
    mut progress: impl FnMut(&str, u64, Option<u64>),
) -> Result<PathBuf, String> {
    let client = Client::builder()
        .https_only(true)
        .user_agent("HomeConsole emulator installer")
        .connect_timeout(Duration::from_secs(15))
        .timeout(Duration::from_secs(600))
        .build()
        .map_err(|e| e.to_string())?;
    let digest = checksum(p, &client)?;
    if digest.len() != 64 || !digest.bytes().all(|c| c.is_ascii_hexdigit()) {
        return Err("Somme SHA-256 invalide.".into());
    }
    let parent = root.join(&p.id);
    let destination = parent.join(&digest);
    if destination.exists() {
        return executable(&destination, &p.exe);
    }
    fs::create_dir_all(&parent).map_err(|e| e.to_string())?;
    let staging = tempfile::tempdir_in(&parent).map_err(|e| e.to_string())?;
    let archive = staging.path().join("archive");
    let content = staging.path().join("content");
    let response = client
        .get(&p.url)
        .send()
        .and_then(|r| r.error_for_status())
        .map_err(|e| format!("Téléchargement de {} : {e}", p.label))?;
    let size = response.content_length();
    let mut last = std::time::Instant::now();
    progress("download", 0, size);
    download(
        response,
        &mut File::create(&archive).map_err(|e| e.to_string())?,
        &digest,
        |n| {
            if last.elapsed() >= Duration::from_millis(250) {
                progress("download", n, size);
                last = std::time::Instant::now();
            }
        },
    )?;
    progress("extract", 0, None);
    fs::create_dir(&content).map_err(|e| e.to_string())?;
    if p.url.ends_with(".7z") {
        extract_7z(&archive, &content)
    } else {
        extract_zip(tar, &archive, &content)
    }
    .map_err(|e| format!("Extraction de {} impossible : {e}", p.label))?;
    let exe = executable(&content, &p.exe)?;
    let relative = exe.strip_prefix(&content).map_err(|e| e.to_string())?;
    match fs::rename(&content, &destination) {
        Ok(()) => Ok(destination.join(relative)),
        Err(_) if destination.is_dir() => executable(&destination, &p.exe),
        Err(e) => Err(e.to_string()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn extracts_lzma_without_system_tar() {
        let temp = tempfile::tempdir().unwrap();
        let archive = temp.path().join("archive");
        fs::write(
            &archive,
            include_bytes!("../../native-tests/fixtures/dolphin-layout-lzma.7z"),
        )
        .unwrap();
        extract_7z(&archive, temp.path()).unwrap();
        assert_eq!(
            fs::read(temp.path().join("Dolphin-x64/readme.txt")).unwrap(),
            b"HomeConsole LZMA regression\n"
        );
    }
    #[test]
    fn catalog_hash_and_executable_are_checked() {
        let dir = tempfile::tempdir().unwrap();
        assert!(package("../unknown").is_err());
        assert_eq!(package("melonds").unwrap().exe, "melonDS.exe");
        assert!(
            download(
                &b"corrupt"[..],
                &mut File::create(dir.path().join("archive")).unwrap(),
                &"0".repeat(64),
                |_| {}
            )
            .is_err()
        );
        let exe = dir.path().join("MelonDS.EXE");
        fs::write(&exe, b"fixture").unwrap();
        assert_eq!(executable(dir.path(), "melonDS.exe").unwrap(), exe);
        fs::create_dir(dir.path().join("extra")).unwrap();
        fs::write(dir.path().join("extra/melonDS.exe"), b"fixture").unwrap();
        assert!(executable(dir.path(), "melonDS.exe").is_err());
    }
    #[test]
    #[ignore = "downloads an official Windows package; requires libarchive tar"]
    fn install_official_package_twice() {
        let p = package(&std::env::var("HC_TEST_EMULATOR").unwrap()).unwrap();
        let tar = PathBuf::from(std::env::var_os("HC_TEST_TAR").unwrap());
        let dir = tempfile::tempdir().unwrap();
        let path = install(&p, dir.path(), &tar, |_, _, _| {}).unwrap();
        let mut magic = [0; 2];
        File::open(&path).unwrap().read_exact(&mut magic).unwrap();
        assert_eq!(magic, *b"MZ");
        assert_eq!(install(&p, dir.path(), &tar, |_, _, _| {}).unwrap(), path);
    }
}
