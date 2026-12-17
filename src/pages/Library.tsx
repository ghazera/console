import { streamingServices } from "../streamingServices";
import { StreamingTile } from "../components/StreamingTile";
import { YouTubeTV } from "../components/YouTubeTV";
import { api, isTauri } from "../api";
import { IconPlus, IconSort, IconGrid, IconStar, IconClock, IconMonitor, IconCartridge, IconApps } from "../icons";
import { useEffect, useMemo, useState } from "react";
import type { AppCtx } from "../ctx";
import { GameCard } from "../components/GameCard";
import { FocusScope } from "../navigation/FocusScope";
import { OskField } from "../OskField";
import { usePreferences } from "../preferences";

const FILTERS = [
  { label: "Tous les jeux", icon: IconGrid },
  { label: "Favoris", icon: IconStar },
  { label: "Récents", icon: IconClock },
  { label: "PC", icon: IconMonitor },
  { label: "Émulés", icon: IconCartridge },
];
const APPS_FILTER = { label: "Applications", icon: IconApps };

export function Library({
  ctx,
  mediaBusy,
}: {
  ctx: AppCtx;
  mediaBusy: boolean;
}) {
  const [optionsFor, setOptionsFor] = useState<string | null>(null);
  const [mediaSupported, setMediaSupported] = useState(false);
  useEffect(() => {
    if (!isTauri) return;
    let live = true;
    void api
      .desktopOptions()
      .then((o) => {
        if (live) setMediaSupported(!!o?.windows);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  const { focusGame, clearFocusGame, games: gameList } = ctx;
  useEffect(() => {
    if (!focusGame) return;
    const card = document.querySelector<HTMLElement>(
      `[data-nav-id="library-${CSS.escape(focusGame)}"]`,
    );
    if (!card) return;
    // The outgoing session dialog restores its opener in a microtask.
    const frame = requestAnimationFrame(() => {
      card.focus();
      if (document.activeElement === card) clearFocusGame();
    });
    return () => cancelAnimationFrame(frame);
  }, [focusGame, clearFocusGame, gameList]);
  const prefs = usePreferences();
  const [filter, setFilter] = useState(0),
    [search, setSearch] = useState(""),
    [sort, setSort] = useState(prefs.sort);
  const games = useMemo(
    () =>
      ctx.games
        .filter(
          (g) =>
            (filter === 0 ||
              (filter === 1 && g.favorite) ||
              (filter === 2 && !!g.last_played) ||
              (filter === 3 && g.kind === "native") ||
              (filter === 4 && g.kind === "emulated")) &&
            g.title
              .toLocaleLowerCase("fr")
              .includes(search.toLocaleLowerCase("fr")),
        )
        .sort(
          sort === "alpha"
            ? (a, b) => a.title.localeCompare(b.title, "fr")
            : (a, b) => (b.last_played ?? 0) - (a.last_played ?? 0),
        ),
    [ctx.games, filter, search, sort],
  );
  const appsFilter = FILTERS.length;
  const includeApps = mediaSupported && (filter === 0 || filter === appsFilter);
  const query = search.trim().toLocaleLowerCase("fr");
  const showTube = includeApps && "youtube sur tv".includes(query);
  const services = includeApps
    ? streamingServices.filter((app) =>
        app.title.toLocaleLowerCase("fr").includes(query),
      )
    : [];
  const count = games.length + Number(showTube) + services.length;
  return (
    <FocusScope
      id="library"
      className="library console-screen"
      onAction={(a) => {
        if (
          a === "menu" &&
          document.activeElement instanceof HTMLButtonElement &&
          document.activeElement.dataset.service &&
          !document.activeElement.disabled
        ) {
          setOptionsFor(document.activeElement.dataset.service);
          return true;
        }
        if (a === "back") {
          ctx.goHome();
          return true;
        }
      }}
    >
      <div className="page-heading library-heading">
        <div>
          <h1>
            Bibliothèque
            <span className="heading-count">
              {ctx.games.length +
                (mediaSupported ? 1 + streamingServices.length : 0)}
            </span>
          </h1>
        </div>
        <button className="btn secondary" onClick={() => ctx.setPage("add")}>
          <IconPlus size={20} /> Ajouter un jeu
        </button>
      </div>
      <div className="library-toolbar">
        <div className="filters">
          {(mediaSupported ? [...FILTERS, APPS_FILTER] : FILTERS).map(
            ({ label, icon: FilterIcon }, i) => (
              <button
                key={label}
                data-nav-initial={i === 0 || undefined}
                data-nav-id={`filter-${i}`}
                data-down="library-search"
                className={`filter-chip ${i === filter ? "active" : ""}`}
                aria-pressed={i === filter}
                onClick={() => setFilter(i)}
              >
                <FilterIcon />
                {mediaSupported && i === 0 ? "Tout" : label}
              </button>
            ),
          )}
        </div>
        <button
          className="btn sort-button"
          data-down="library-search"
          onClick={() => setSort(sort === "alpha" ? "recent" : "alpha")}
        >
          <IconSort size={18} />{" "}
          {sort === "alpha" ? "A → Z" : "Dernière session"}
        </button>
      </div>
      <div className="library-search">
        <OskField
          label="Rechercher un jeu"
          navId="library-search"
          navUp={`filter-${filter}`}
          navDown={
            games[0]
              ? `library-${games[0].id}`
              : showTube
                ? "library-youtube"
                : services[0]
                  ? `library-${services[0].id}`
                  : undefined
          }
          value={search}
          placeholder={mediaSupported ? "Jeu ou application…" : "Titre du jeu…"}
          onSubmit={setSearch}
          maxLength={80}
        />
        {search && (
          <button className="text-button" onClick={() => setSearch("")}>
            Effacer la recherche
          </button>
        )}
        <span className="muted">
          {count} résultat{count > 1 ? "s" : ""}
        </span>
      </div>
      <div className="library-scroll" data-scroll>
        {count ? (
          <div className="library-grid">
            {games.map((g) => (
              <button
                className="card-slot"
                key={g.id}
                data-nav-id={`library-${g.id}`}
                onClick={() => ctx.openGame(g.id)}
                aria-label={`Ouvrir ${g.title}`}
              >
                <GameCard game={g} running={ctx.running.has(g.id)} />
              </button>
            ))}
            {showTube && <YouTubeTV disabled={mediaBusy} />}
            {services.map((service) => (
              <StreamingTile
                key={service.id}
                service={service}
                options={optionsFor === service.id}
                setOptions={(open) => setOptionsFor(open ? service.id : null)}
                disabled={mediaBusy}
              />
            ))}
          </div>
        ) : (
          <div className="empty">
            <h2>
              {search
                ? "Aucun jeu ne correspond."
                : filter === 1
                  ? "Aucun favori"
                  : "Aucun jeu"}
            </h2>
            <p>
              {filter === 1
                ? "Ajoutez des favoris depuis les fiches de vos jeux."
                : "Changez de filtre ou ajoutez un jeu à votre collection."}
            </p>
            <button
              className="btn"
              onClick={() => {
                setFilter(0);
                setSearch("");
              }}
            >
              Voir tous les jeux
            </button>
          </div>
        )}
      </div>
    </FocusScope>
  );
}
