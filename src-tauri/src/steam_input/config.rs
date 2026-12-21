//! Steam rewrites localconfig.vdf on exit. Only operate on a closed client's
//! snapshot. Keep every unrelated byte, including comments and key ordering.
use keyvalues_parser::{Obj, Value};
use std::{fs, io::Write, path::Path};

const INVALID: &str = "Format de configuration Steam non reconnu. Utilisez les propriétés Steam.";
const FIELD: &str = "UseSteamControllerConfig";

pub fn account(login: &str) -> Result<u32, String> {
    let doc = keyvalues_parser::parse(login).map_err(|_| INVALID)?;
    if !doc.key.eq_ignore_ascii_case("users") {
        return Err(INVALID.into());
    }
    let mut ids = doc
        .value
        .get_obj()
        .ok_or(INVALID)?
        .iter()
        .filter_map(|(id, values)| {
            let user = values.first()?.get_obj()?;
            if user.get("MostRecent")?.first()?.get_str()? != "1" {
                return None;
            }
            let n = id.parse::<u64>().ok()?.checked_sub(76561197960265728)?;
            u32::try_from(n).ok().filter(|n| *n != 0)
        });
    let id = ids
        .next()
        .ok_or("Connectez-vous une fois à Steam pour identifier votre compte.")?;
    if ids.next().is_some() {
        return Err("Plusieurs comptes Steam actifs. Ouvrez les propriétés Steam.".into());
    }
    Ok(id)
}

// Unescaped quoted keys and numeric values are borrowed by keyvalues-parser.
// Locate only verified slices of the original document, never a global match.
fn quoted(text: &str, s: &str) -> Result<std::ops::Range<usize>, String> {
    let start = (s.as_ptr() as usize)
        .checked_sub(text.as_ptr() as usize + 1)
        .ok_or(INVALID)?;
    let end = start + s.len() + 2;
    if text.get(start..end) != Some(format!("\"{s}\"").as_str()) {
        return Err(INVALID.into());
    }
    Ok(start..end)
}

fn unique<'a>(obj: &'a Obj<'_>, key: &str) -> Result<Option<(&'a str, &'a Value<'a>)>, String> {
    let mut entries = obj.iter().filter(|(k, _)| k.eq_ignore_ascii_case(key));
    let Some((k, v)) = entries.next() else {
        return Ok(None);
    };
    if entries.next().is_some() || v.len() != 1 {
        return Err(INVALID.into());
    }
    Ok(Some((k, &v[0])))
}

fn locate(text: &str, app: u32, desired: Option<i8>) -> Result<(i8, String), String> {
    let doc = keyvalues_parser::parse(text).map_err(|_| INVALID)?;
    if !doc.key.eq_ignore_ascii_case("UserLocalConfigStore") || !doc.bases.is_empty() || app == 0 {
        return Err(INVALID.into());
    }
    let mut parent = doc.key.as_ref();
    let mut obj = doc.value.get_obj().ok_or(INVALID)?;
    let id = app.to_string();
    let path = ["apps", id.as_str(), FIELD];
    for (depth, key) in path.iter().enumerate() {
        let Some((name, value)) = unique(obj, key)? else {
            let Some(mode @ (0 | 1)) = desired else {
                return Ok((-1, String::new()));
            };
            let after = quoted(text, parent)?.end;
            let block = text[after..]
                .trim_start()
                .strip_prefix('{')
                .ok_or(INVALID)?;
            let pos = text.len() - block.len();
            let nl = if text.contains("\r\n") { "\r\n" } else { "\n" };
            let mut add = format!("\"{FIELD}\"\t\t\"{mode}\"");
            for i in (depth..2).rev() {
                let tab = "\t".repeat(i + 1);
                add = format!("\"{}\"{nl}{tab}{{{nl}{tab}\t{add}{nl}{tab}}}", path[i]);
            }
            let mut out = text.to_owned();
            out.insert_str(pos, &format!("{nl}{}{add}{nl}", "\t".repeat(depth + 1)));
            return Ok((-1, out));
        };
        if depth == 2 {
            let raw = value.get_str().ok_or(INVALID)?;
            let mode = match raw {
                "0" => 0,
                "1" => 1,
                "-1" => -1,
                _ => return Err(INVALID.into()),
            };
            let Some(next) = desired.filter(|n| *n != mode) else {
                return Ok((mode, String::new()));
            };
            let mut out = text.to_owned();
            let range = quoted(text, raw)?;
            if next == -1 {
                let key = quoted(text, name)?;
                if !text[key.end..range.start].trim().is_empty() {
                    return Err(INVALID.into());
                }
                out.replace_range(key.start..range.end, "");
            } else {
                out.replace_range(range, &format!("\"{next}\""));
            }
            return Ok((mode, out));
        }
        parent = name;
        obj = value.get_obj().ok_or(INVALID)?;
    }
    Err(INVALID.into())
}

pub fn read(text: &str, app: u32) -> Result<i8, String> {
    Ok(locate(text, app, None)?.0)
}

pub fn apply(
    file: &Path,
    app: u32,
    expected: i8,
    next: i8,
    check: impl Fn() -> Result<(), String>,
) -> Result<(), String> {
    if !(-1..=1).contains(&next) {
        return Err(INVALID.into());
    }
    let original = fs::read_to_string(file).map_err(|_| INVALID)?;
    let (old, out) = locate(&original, app, Some(next))?;
    let changed = "Le réglage Steam a changé. Actualisez avant de réessayer.";
    if old != expected {
        return Err(changed.into());
    }
    if old == next {
        return Ok(());
    }
    if read(&out, app)? != next {
        return Err(INVALID.into());
    }
    let temp = |data: &str| -> Result<tempfile::NamedTempFile, String> {
        let mut f = tempfile::NamedTempFile::new_in(file.parent().ok_or(INVALID)?)
            .map_err(|e| e.to_string())?;
        f.write_all(data.as_bytes())
            .and_then(|_| f.as_file().sync_all())
            .map_err(|e| e.to_string())?;
        Ok(f)
    };
    let update = temp(&out)?;
    temp(&original)?
        .persist(file.with_extension("vdf.xeeron.bak"))
        .map_err(|e| e.to_string())?;
    check()?;
    if fs::read(file).map_err(|_| INVALID)? != original.as_bytes() {
        return Err(changed.into());
    }
    update.persist(file).map_err(|e| e.to_string())?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn selects_last_account() {
        assert_eq!(account(r#""users" { "76561197960265729" { "MostRecent" "0" } "76561197960265730" { "MostRecent" "1" } }"#).unwrap(),2);
        assert!(account(r#""users" {}"#).is_err());
    }
    #[test]
    fn inserts_updates_restores() {
        let d = tempfile::tempdir().unwrap();
        let f = d.path().join("localconfig.vdf");
        for inside in [
            "",
            r#""Apps" {}"#,
            r#""apps" { "42" { "SteamControllerRumble" "1" } }"#,
        ] {
            let text = format!("\"UserLocalConfigStore\"\r\n{{\r\n{inside}\r\n// Conservé\r\n}}");
            fs::write(&f, &text).unwrap();
            assert_eq!(read(&text, 42).unwrap(), -1);
            for (prev, next) in [(-1, 1), (1, 0), (0, -1)] {
                let before = fs::read(&f).unwrap();
                apply(&f, 42, prev, next, || Ok(())).unwrap();
                assert_eq!(
                    before,
                    fs::read(f.with_extension("vdf.xeeron.bak")).unwrap()
                );
                let content = fs::read_to_string(&f).unwrap();
                assert!(content.contains("// Conservé\r\n"));
                assert_eq!(read(&content, 42).unwrap(), next);
            }
        }
    }
    #[test]
    fn preserves_other_settings_and_refuses_races() {
        let d = tempfile::tempdir().unwrap();
        let f = d.path().join("localconfig.vdf");
        let text = r#""UserLocalConfigStore" { "apps" { "5" { "UseSteamControllerConfig" "1" } "7" { "UseSteamControllerConfig" "1" } } "Software" { "apps" { "5" { "UseSteamControllerConfig" "1" } } } }"#;
        fs::write(&f, text).unwrap();
        assert!(apply(&f, 5, 0, 1, || Ok(())).is_err());
        assert!(apply(&f, 5, 1, 0, || Err("Steam actif".into())).is_err());
        assert_eq!(fs::read_to_string(&f).unwrap(), text);
        apply(&f, 5, 1, 0, || Ok(())).unwrap();
        assert_eq!(
            fs::read_to_string(&f).unwrap(),
            text.replacen("\"1\"", "\"0\"", 1)
        );
        assert!(
            apply(&f, 5, 0, 1, || {
                fs::write(&f, text).unwrap();
                Ok(())
            })
            .is_err()
        );
        assert_eq!(fs::read_to_string(&f).unwrap(), text);
    }
    #[test]
    fn rejects_unknown_or_duplicate_fields() {
        for raw in [
            r#""UserLocalConfigStore" { "apps" {} "Apps" {} }"#,
            r#""UserLocalConfigStore" { "apps" { "42" { "UseSteamControllerConfig" "2" } } }"#,
            "incomplete",
        ] {
            assert!(read(raw, 42).is_err());
        }
    }
}
