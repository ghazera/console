import { useSceneTint } from "../useSceneTint";
import { Modal } from "../components/Modal";
import { CinematicArt } from "../components/Artwork";
import { platform, stage, statuses, panorama } from "../catalog";
import { book, record, useSystem, elapsed, manualOrder } from "../journal";
import { streamingServices } from "../streamingServices";
import { StreamingTile } from "../components/StreamingTile";
import { YouTubeTV } from "../components/YouTubeTV";
import { api, isTauri } from "../api";
import {
  IconPlus,
  IconSort,
  IconGrid,
  IconStar,
  IconClock,
  IconMonitor,
  IconCartridge,
  IconApps,
  IconUsers,
  IconSettings,
  IconArrow,
} from "../icons";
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
  { label: "Multijoueur", icon: IconUsers },
];
const APPS_FILTER = { label: "Applications", icon: IconApps };

const views = { grid: "Grille", shelf: "Étagère", list: "Liste" };
function letter(title: string) {
  const key = title.trim().normalize("NFD").toUpperCase()[0];
  return /[A-Z]/.test(key ?? "") ? key : "#";
}
export function Library({
  ctx,
  restricted,
  mediaBusy,
}: {
  ctx: AppCtx;
  restricted: boolean;
  mediaBusy: boolean;
}) {
  const [optionsFor, setOptionsFor] = useState<string | null>(null);
  const [supported, setMediaSupported] = useState(false);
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
  const mediaSupported = supported && !restricted;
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
  useSystem();
  const profile = ctx.currentProfile?.id ?? "guest",
    b = book(profile),
    view = b.view ?? "grid";
  const store = "library." + profile;
  const [dialog, open] = useState<"filters" | "letters" | null>(null);
  const [selection, select] = useState("");
  const [source, setSource] = useState(
    () => sessionStorage.getItem(store + ".source") ?? "",
  );
  const [progress, setProgress] = useState(
    () => sessionStorage.getItem(store + ".progress") ?? "",
  );
  const platforms = Array.from(new Set(ctx.games.map(platform))).sort();
  const [hidden, showHidden] = useState(
    () => sessionStorage.getItem(store + ".hidden") === "true",
  );
  const filtered = !!(source || progress || hidden);
  const [target, jumpTo] = useState("");
  useEffect(() => {
    if (!target || dialog) return;
    const frame = requestAnimationFrame(() => {
      document
        .querySelector<HTMLElement>(
          '[data-nav-id="library-' + CSS.escape(target) + '"]',
        )
        ?.focus();
      jumpTo("");
    });
    return () => cancelAnimationFrame(frame);
  }, [dialog, target]);
  const [filter, setFilter] = useState(() =>
      Number(sessionStorage.getItem(store + ".filter") || 0),
    ),
    [search, setSearch] = useState(
      () => sessionStorage.getItem(store + ".search") || "",
    ),
    [sort, setSort] = useState(
      () =>
        (sessionStorage.getItem(store + ".sort") as
          typeof prefs.sort | "manual") || prefs.sort,
    );
  useEffect(() => {
    sessionStorage.setItem(store + ".filter", String(filter));
    sessionStorage.setItem(store + ".search", search);
    sessionStorage.setItem(store + ".sort", sort);
    sessionStorage.setItem(store + ".source", source);
    sessionStorage.setItem(store + ".progress", progress);
    sessionStorage.setItem(store + ".hidden", String(hidden));
  }, [filter, search, sort, store, source, progress, hidden]);
  function reset() {
    showHidden(false);
    setFilter(0);
    setSearch("");
    setSource("");
    setProgress("");
  }
  useEffect(() => {
    function jump(e: Event) {
      const grid = document.querySelector<HTMLElement>(".library-grid");
      if (
        !grid ||
        grid.closest("[inert]") ||
        document.querySelector('[role="dialog"]')
      )
        return;
      const items = Array.from(
        grid.querySelectorAll<HTMLElement>(".card-slot"),
      );
      const step = grid.closest(".view-shelf")
        ? 5
        : Math.max(
            1,
            getComputedStyle(grid).gridTemplateColumns.split(" ").length,
          ) * 2;
      const i = items.indexOf(document.activeElement as HTMLElement);
      items[
        Math.min(
          items.length - 1,
          Math.max(0, i < 0 ? 0 : i + (e as CustomEvent<number>).detail * step),
        )
      ]?.focus();
    }
    window.addEventListener("xeeron:jump", jump);
    return () => window.removeEventListener("xeeron:jump", jump);
  }, []);
  const matching = useMemo(
    () =>
      ctx.games
        .filter(
          (g) =>
            !!b.notes?.[g.id]?.hidden === hidden &&
            (!source || platform(g) === source) &&
            (!progress ||
              (progress === "Jamais joués"
                ? !g.last_played && !g.playtime_secs
                : stage(g, b.notes?.[g.id]) === progress)) &&
            (filter === 0 ||
              (filter === 1 && g.favorite) ||
              (filter === 2 && !!g.last_played) ||
              (filter === 3 && g.kind === "native") ||
              (filter === 4 && g.kind === "emulated") ||
              (filter === 5 &&
                g.players >= Math.max(ctx.gamepads.length, 2))) &&
            g.title
              .toLocaleLowerCase("fr")
              .includes(search.toLocaleLowerCase("fr")),
        )
        .sort(
          sort === "alpha"
            ? (a, b) => a.title.localeCompare(b.title, "fr")
            : (a, b) => (b.last_played ?? 0) - (a.last_played ?? 0),
        ),
    [
      ctx.games,
      ctx.gamepads.length,
      filter,
      search,
      sort,
      source,
      progress,
      b,
      hidden,
    ],
  );
  const games = useMemo(
    () => (sort === "manual" ? manualOrder(matching, b.order) : matching),
    [matching, b.order, sort],
  );
  const appsFilter = FILTERS.length;
  const includeApps =
    mediaSupported && !filtered && (filter === 0 || filter === appsFilter);
  const query = search.trim().toLocaleLowerCase("fr");
  const showTube = includeApps && "youtube sur tv".includes(query);
  const services = includeApps
    ? streamingServices.filter((app) =>
        app.title.toLocaleLowerCase("fr").includes(query),
      )
    : [];
  const focus = games.find((g) => g.id === selection) ?? games[0];
  useSceneTint(focus);
  const letters = Array.from(new Set(games.map((g) => letter(g.title)))).sort();
  const count = games.length + Number(showTube) + services.length;
  return (
    <FocusScope
      id="library"
      className={"library console-screen view-" + view}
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
      {focus && <CinematicArt src={panorama(focus)} title={focus.title} />}
      <div className="page-heading library-heading">
        <div>
          <h1>
            Bibliothèque
            <span className="heading-count">
              {ctx.games.length} {ctx.games.length > 1 ? "jeux" : "jeu"}
            </span>
          </h1>
        </div>
        <button
          className="cinema-action"
          data-nav-id="library-view"
          onClick={() =>
            record(profile, {
              view:
                view === "grid" ? "shelf" : view === "shelf" ? "list" : "grid",
            })
          }
        >
          <IconGrid /> Vue · {views[view]}
        </button>
        <button
          className="cinema-action"
          disabled={restricted}
          onClick={() => ctx.setPage("add")}
        >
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
                onClick={() => {
                  setFilter(i);
                  if (i === FILTERS.length) {
                    showHidden(false);
                    setSource("");
                    setProgress("");
                  }
                }}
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
          onClick={() =>
            setSort(
              sort === "alpha"
                ? "manual"
                : sort === "manual"
                  ? "recent"
                  : "alpha",
            )
          }
        >
          <IconSort size={18} />{" "}
          {sort === "alpha"
            ? "A → Z"
            : sort === "manual"
              ? "Ordre de l’accueil"
              : "Dernière session"}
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
        <button
          className="cinema-action"
          data-nav-id="library-refine"
          aria-pressed={filtered}
          onClick={() => open("filters")}
        >
          <IconSettings />{" "}
          {filtered
            ? [source, progress, hidden ? "Masqués" : ""]
                .filter(Boolean)
                .join(" · ")
            : "Filtres"}
        </button>
        <button
          className="cinema-action"
          data-nav-id="library-alphabet"
          disabled={!letters.length}
          onClick={() => open("letters")}
        >
          A–Z <IconArrow />
        </button>
        <span className="muted">
          {filter === 5 &&
            "Pour " + Math.max(2, ctx.gamepads.length) + " joueurs · "}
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
                onFocus={() => select(g.id)}
                onClick={() => ctx.openGame(g.id)}
                aria-label={`Ouvrir ${g.title}`}
              >
                <GameCard game={g} running={ctx.running.has(g.id)} />
                {view === "list" ? (
                  <span className="list-info">
                    <span>{stage(g, b.notes?.[g.id])}</span>
                    <b>{elapsed(g.playtime_secs)}</b>
                    <IconArrow />
                  </span>
                ) : (
                  b.notes?.[g.id]?.status && (
                    <span className="catalog-badge">
                      {b.notes[g.id].status}
                    </span>
                  )
                )}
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
            <button className="btn" onClick={reset}>
              Voir tous les jeux
            </button>
          </div>
        )}
      </div>
      {dialog === "filters" && (
        <Modal
          title="Filtres"
          className="cinema-modal"
          onClose={() => open(null)}
        >
          <div className="library-picks">
            <button aria-pressed={!hidden} onClick={() => showHidden(false)}>
              Jeux visibles
            </button>
            <button
              aria-pressed={hidden}
              onClick={() => {
                reset();
                showHidden(true);
              }}
            >
              Jeux masqués
            </button>
          </div>
          <h3>Plateforme</h3>
          <div className="library-picks">
            {["", ...platforms].map((item) => (
              <button
                key={item}
                aria-pressed={source === item}
                onClick={() => {
                  setSource(item);
                  if (filter === appsFilter) setFilter(0);
                }}
              >
                {item || "Toutes"}
              </button>
            ))}
          </div>
          <h3>Progression</h3>
          <div className="library-picks">
            {["", "Jamais joués", ...statuses].map((item) => (
              <button
                key={item}
                aria-pressed={progress === item}
                onClick={() => {
                  setProgress(item);
                  if (filter === appsFilter) setFilter(0);
                }}
              >
                {item || "Tous"}
              </button>
            ))}
          </div>
          <div className="panel-actions">
            <button className="btn" onClick={reset}>
              Réinitialiser
            </button>
            <button className="btn accent" onClick={() => open(null)}>
              Voir les résultats ({count})
            </button>
          </div>
        </Modal>
      )}
      {dialog === "letters" && (
        <Modal
          title="Aller à la lettre"
          className="cinema-modal"
          onClose={() => open(null)}
          restoreFocus={!target}
        >
          <div className="library-picks">
            {letters.map((key) => (
              <button
                key={key}
                onClick={() => {
                  const item = games
                    .filter((g) => letter(g.title) === key)
                    .sort((a, b) => a.title.localeCompare(b.title, "fr"))[0];
                  setSort("alpha");
                  jumpTo(item.id);
                  open(null);
                }}
              >
                {key}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </FocusScope>
  );
}
