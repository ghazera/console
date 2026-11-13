use crate::models::GameInfo;
use serde::Deserialize;

const SEARCH_URL: &str = "https://api.rawg.io/api/games";

#[derive(Deserialize)]
struct RawgSearch {
    results: Option<Vec<RawgResult>>,
}

#[derive(Deserialize)]
struct RawgResult {
    id: u64,
}

#[derive(Deserialize)]
struct RawgGame {
    description_raw: Option<String>,
    background_image: Option<String>,
    background_image_additional: Option<String>,
    clip: Option<RawgClip>,
    metacritic: Option<i64>,
    released: Option<String>,
    genres: Option<Vec<RawgGenre>>,
}

#[derive(Deserialize)]
struct RawgClip {
    clip: Option<String>,
}

#[derive(Deserialize)]
struct RawgGenre {
    name: String,
}

/// Cherche un jeu sur RAWG (API gratuite, clé sur rawg.io/api) et renvoie
/// description + visuels + note + genres. Couvre les jeux non présents sur Steam.
pub fn fetch_game_info(title: &str, api_key: &str) -> Result<GameInfo, String> {
    let client = reqwest::blocking::Client::builder()
        .user_agent("HomeConsole/0.1")
        .timeout(std::time::Duration::from_secs(10))
        .build()
        .map_err(|e| e.to_string())?;

    // 1. recherche
    let search: RawgSearch = client
        .get(SEARCH_URL)
        .query(&[("search", title), ("key", api_key), ("page_size", "1")])
        .send()
        .and_then(|r| r.json())
        .map_err(|e| format!("Recherche RAWG impossible : {e}"))?;

    let id = search
        .results
        .and_then(|mut r| r.drain(..).next())
        .map(|r| r.id)
        .ok_or("Jeu introuvable sur RAWG")?;

    // 2. détails
    let game: RawgGame = client
        .get(format!("{SEARCH_URL}/{id}"))
        .query(&[("key", api_key)])
        .send()
        .and_then(|r| r.json())
        .map_err(|e| format!("Détails RAWG impossible : {e}"))?;

    Ok(GameInfo {
        description: game.description_raw,
        // RAWG n'a pas de poster vertical : on réutilise le fond en cover de secours
        cover: None,
        hero: game.background_image_additional.or(game.background_image),
        trailer: game.clip.and_then(|c| c.clip),
        rating: game.metacritic,
        released: game.released,
        genres: game
            .genres
            .unwrap_or_default()
            .into_iter()
            .map(|g| g.name)
            .collect(),
    })
}
