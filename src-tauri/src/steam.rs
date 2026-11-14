use crate::models::GameInfo;
use serde::Deserialize;

const SEARCH_URL: &str = "https://store.steampowered.com/api/storesearch/";
const DETAILS_URL: &str = "https://store.steampowered.com/api/appdetails/";
const CDN: &str = "https://cdn.cloudflare.steamstatic.com/steam/apps";

#[derive(Deserialize)]
struct SearchResponse {
    items: Option<Vec<SearchItem>>,
}

#[derive(Deserialize)]
struct SearchItem {
    id: Option<u64>,
}

#[derive(Deserialize)]
struct DetailsResponse {
    #[serde(flatten)]
    apps: std::collections::HashMap<String, AppEntry>,
}

#[derive(Deserialize)]
struct AppEntry {
    success: Option<bool>,
    data: Option<AppData>,
}

#[derive(Deserialize)]
struct AppData {
    short_description: Option<String>,
    header_image: Option<String>,
    background: Option<String>,
    background_raw: Option<String>,
    movies: Option<Vec<Movie>>,
}

#[derive(Deserialize)]
struct Movie {
    mp4: Option<Mp4Variants>,
}

#[derive(Deserialize)]
struct Mp4Variants {
    max: Option<String>,
}

/// Cherche un jeu sur le Steam Store (API publique, sans clé) et renvoie
/// description + poster vertical + artwork héro + bande-annonce.
pub fn fetch_game_info(title: &str) -> Result<GameInfo, String> {
    let client = reqwest::blocking::Client::builder()
        .user_agent("HomeConsole/0.1")
        .timeout(std::time::Duration::from_secs(10))
        .build()
        .map_err(|e| e.to_string())?;

    // 1. recherche du jeu
    let search: SearchResponse = client
        .get(SEARCH_URL)
        .query(&[("term", title), ("cc", "fr"), ("l", "french")])
        .send()
        .and_then(|r| r.json())
        .map_err(|e| format!("Recherche Steam impossible : {e}"))?;

    let appid = search
        .items
        .and_then(|mut items| items.drain(..).next())
        .and_then(|it| it.id)
        .ok_or("Jeu introuvable sur le Steam Store")?;

    // 2. détails
    let details: DetailsResponse = client
        .get(DETAILS_URL)
        .query(&[
            ("appids", appid.to_string().as_str()),
            ("cc", "fr"),
            ("l", "french"),
        ])
        .send()
        .and_then(|r| r.json())
        .map_err(|e| format!("Détails Steam impossible : {e}"))?;

    let data = details
        .apps
        .into_values()
        .next()
        .and_then(|entry| if entry.success == Some(false) { None } else { entry.data })
        .ok_or("Fiche Steam introuvable")?;

    // 3. assets : poster vertical « library » si disponible, sinon header
    let cover = {
        let candidate = format!("{CDN}/{appid}/library_600x900_2x.jpg");
        match client.head(&candidate).send() {
            Ok(resp) if resp.status().is_success() => Some(candidate),
            _ => data.header_image,
        }
    };

    let trailer = data
        .movies
        .and_then(|mut m| m.drain(..).next())
        .and_then(|mv| mv.mp4)
        .and_then(|mp4| mp4.max);

    Ok(GameInfo {
        description: data.short_description,
        cover,
        hero: data.background_raw.or(data.background),
        trailer,
        rating: None,
        released: None,
        genres: Vec::new(),
    })
}
