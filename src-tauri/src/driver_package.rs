// Fixed vendor release. Never take a URL, executable, checksum or installer
// arguments from the webview. A vendor repack requires a reviewed update.
use sha2::{Digest, Sha256};
use std::io::{Read, Write};
use std::time::Duration;

pub const VERSION: &str = "1.22.0";
const URL: &str = "https://github.com/nefarius/ViGEmBus/releases/download/v1.22.0/ViGEmBus_1.22.0_x64_x86_arm64.exe";
const HASH: &str = "89220a7865076b342892f98865f3499fb7c4cfd673159e89d352c360fd014c6a";
pub const SIZE: u64 = 6_278_576;

fn trusted(url: &reqwest::Url) -> bool {
    url.scheme() == "https"
        && url.port().is_none()
        && matches!(
            url.host_str(),
            Some(
                "github.com"
                    | "release-assets.githubusercontent.com"
                    | "objects.githubusercontent.com"
            )
        )
}

pub fn download(output: impl Write, progress: impl FnMut(u64)) -> Result<(), String> {
    let client = reqwest::blocking::Client::builder()
        .https_only(true)
        .user_agent("Xeeron-Windows")
        .redirect(reqwest::redirect::Policy::custom(|attempt| {
            if attempt.previous().len() <= 4 && trusted(attempt.url()) {
                attempt.follow()
            } else {
                attempt.error("Redirection refusée")
            }
        }))
        .connect_timeout(Duration::from_secs(12))
        .timeout(Duration::from_secs(120))
        .build()
        .map_err(|_| "Connexion sécurisée indisponible.")?;
    let response = client
        .get(URL)
        .send()
        .and_then(|r| r.error_for_status())
        .map_err(
            |_| "Téléchargement impossible. Vérifiez votre connexion à GitHub puis réessayez.",
        )?;
    copy_bounded(response, output, progress)
}

fn copy_bounded(
    mut reader: impl Read,
    mut output: impl Write,
    mut progress: impl FnMut(u64),
) -> Result<(), String> {
    let mut bytes = 0;
    let mut buffer = [0; 65536];
    loop {
        let n = reader
            .read(&mut buffer)
            .map_err(|_| "Téléchargement interrompu.")?;
        if n == 0 {
            break;
        }
        bytes += n as u64;
        if bytes > SIZE {
            return Err("Taille de l’installateur inattendue. Installation bloquée.".into());
        }
        output
            .write_all(&buffer[..n])
            .map_err(|e| format!("Écriture impossible ({e})."))?;
        progress(bytes);
    }
    if bytes != SIZE {
        return Err("Téléchargement incomplet. Réessayez.".into());
    }
    output.flush().map_err(|e| e.to_string())
}

pub fn verify(mut input: impl Read) -> Result<(), String> {
    let mut digest = Sha256::new();
    let bytes = std::io::copy(&mut input.by_ref().take(SIZE + 1), &mut digest)
        .map_err(|e| e.to_string())?;
    if bytes != SIZE || format!("{:x}", digest.finalize()) != HASH {
        return Err(
            "Le fichier ne correspond pas à la version officielle. Installation bloquée.".into(),
        );
    }
    Ok(())
}

pub fn reboot_needed(code: u32) -> Result<bool, String> {
    match code {
        0 => Ok(false),
        3010 | 1641 => Ok(true),
        1223 | 1602 => Err("Installation annulée dans Windows.".into()),
        1618 => Err("Une autre installation Windows est en cours. Réessayez ensuite.".into()),
        1638 => Err(
            "Une autre version est présente. Vérifiez ViGEmBus dans les applications installées."
                .into(),
        ),
        _ => Err(format!(
            "Échec de l’installation de ViGEmBus (code Windows {code})."
        )),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn rejects_damaged_files_and_untrusted_redirects() {
        for n in [0, SIZE - 1, SIZE + 1] {
            assert!(copy_bounded(std::io::repeat(0).take(n), std::io::sink(), |_| {}).is_err());
        }
        assert!(verify(std::io::repeat(0).take(SIZE)).is_err());
        assert!(trusted(&URL.parse().unwrap()));
        for url in [
            "http://github.com/file",
            "https://github.com.example.com",
            "https://github.com:9090",
        ] {
            assert!(!trusted(&url.parse().unwrap()));
        }
    }
    #[test]
    fn separates_success_restart_cancel_and_failure() {
        assert_eq!(reboot_needed(0), Ok(false));
        for n in [1641, 3010] {
            assert_eq!(reboot_needed(n), Ok(true));
        }
        for n in [1223, 1602, 1618, 1638, 1] {
            assert!(reboot_needed(n).is_err());
        }
    }
    #[test]
    #[ignore = "Télécharge le paquet officiel sans l’exécuter"]
    fn verifies_official_driver_download() {
        let mut bytes = vec![];
        download(&mut bytes, |_| {}).unwrap();
        verify(bytes.as_slice()).unwrap();
        bytes[1234] ^= 1;
        assert!(verify(bytes.as_slice()).is_err());
    }
}
