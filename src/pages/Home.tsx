import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { AppCtx } from "../ctx";
import { GameCard } from "../components/GameCard";
import { CinematicArt } from "../components/Artwork";
import { preloadArtwork } from "../artworkCache";
import { formatPlaytime } from "../cover";
import { IconGrid, IconPlay, IconInfo, IconStop, IconArrow, IconStar, IconDown, IconClock, IconUsers } from "../icons";
import { FocusScope } from "../navigation/FocusScope";
import { launchGame } from "../gameActions";

const RECENT_WINDOW = 14 * 86400;
const RECENT_LIMIT = 8;

export function Home({ ctx }: { ctx: AppCtx }) {
  const {focusGame, clearFocusGame, games: gameList} = ctx;
  useEffect(() => {
    if (!focusGame) return;
    const target = CSS.escape(focusGame);
    const card = document.querySelector<HTMLElement>(
      `[data-nav-id="recent-${target}"], [data-nav-id="favorites-${target}"], [data-nav-id="collection-${target}"]`,
    );
    if (!card) return;
    // The outgoing session dialog restores its opener in a microtask.
    const frame = requestAnimationFrame(() => {
      card.focus();
      if (document.activeElement === card) clearFocusGame();
    });
    return () => cancelAnimationFrame(frame);
  }, [focusGame, clearFocusGame, gameList]);
  const ordered = useMemo(
    () =>
      [...ctx.games]
        .sort((a, b) => (b.last_played ?? 0) - (a.last_played ?? 0)),
    [ctx.games],
  );
  const [now, setNow] = useState(() => Date.now());
  const recent = useMemo(() => ordered.filter(g =>
    g.last_played != null && g.last_played > 0 && (g.last_played + RECENT_WINDOW) * 1000 > now
  ).slice(0, RECENT_LIMIT), [ordered, now]);
  useEffect(() => {
    // Update an idle console at the next expiry and after resuming from sleep.
    const refresh = () => setNow(Date.now());
    const oldest = recent.at(-1)?.last_played;
    const timer = oldest ? window.setTimeout(refresh,
      Math.min(RECENT_WINDOW * 1000, Math.max(1, (oldest + RECENT_WINDOW) * 1000 - Date.now()))
    ) : undefined;
    window.addEventListener("focus", refresh);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [recent]);
  const favorites = useMemo(() => ordered.filter(g => g.favorite), [ordered]);
  const [selected, setSelected] = useState(() =>
    sessionStorage.getItem("homeconsole.home.focus"),
  );
  const active =
    ctx.games.find((g) => g.id === selected) ?? recent[0] ?? favorites[0] ?? ordered[0];
  useEffect(() => {
    const seed = Array.from(active?.title ?? "Xeeron").reduce((n, c) => n + c.charCodeAt(0), 0);
    // Keep a coherent blue/teal palette; game selection changes its temperature gently.
    window.dispatchEvent(new CustomEvent("homeconsole:ambience", { detail: 165 + seed % 65 }));
  }, [active?.id, active?.title]);
  const shelves = [
    { id: "recent", title: "Lancés récemment", games: recent, icon: IconClock },
    { id: "favorites", title: "Favoris", games: favorites, icon: IconStar },
    { id: "collection", title: "Mes jeux", games: ordered, icon: IconGrid },
  ].filter(s => s.games.length);
  const cardId = (row: number, column: number) => {
    const shelf = shelves[row];
    if (!shelf) return undefined;
    const game = shelf.games[Math.min(column, shelf.games.length - 1)];
    return `${shelf.id}-${game.id}`;
  };
  useEffect(() => {
    if (!active) return;
    const index = ordered.findIndex((g) => g.id === active.id);
    // Only adjacent games; rapid selection cancels work not yet started.
    const timer = setTimeout(() => {
      for (const i of [index - 1, index + 1]) {
        const game = ordered[i];
        if (game?.hero) void preloadArtwork(game.hero).catch(() => {});
      }
    }, 120);
    return () => clearTimeout(timer);
  }, [active, ordered]);
  const choose = (id: string) => {
    setSelected(id);
    sessionStorage.setItem("homeconsole.home.focus", id);
  };
  return (
    <FocusScope
      id="home"
      className="home console-screen"
      scroll
      onAction={(a) => {
        if (a === "menu" && active) {
          ctx.openGame(active.id);
          return true;
        }
      }}
    >
      {active ? (
        <>
          <section
            className="hero-stage"
            onPointerMove={(e) => {
              if (
                matchMedia("(prefers-reduced-motion: reduce)").matches ||
                document.documentElement.dataset.motion === "reduced" ||
                document.documentElement.dataset.effects === "off"
              )
                return;
              const box = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty(
                "--look-x",
                `${((e.clientX - box.left) / box.width - 0.5) * 12}px`,
              );
              e.currentTarget.style.setProperty(
                "--look-y",
                `${((e.clientY - box.top) / box.height - 0.5) * 8}px`,
              );
            }}
            onPointerLeave={(e) => {
              e.currentTarget.style.setProperty("--look-x", "0px");
              e.currentTarget.style.setProperty("--look-y", "0px");
            }}
            style={
              {
                "--game-hue":
                  Array.from(active.title).reduce(
                    (n, c) => n + c.charCodeAt(0) * 7,
                    0,
                  ) % 360,
              } as CSSProperties
            }
          >
            <CinematicArt
              src={active.hero}
              fallback={{ src: active.cover, title: active.title }}
            />
            <div className="hero-copy">
              <div className="hero-info" key={active.id}>
                <div className="hero-title-slot">
                  <h1 className="home-title">{active.title}</h1>
                </div>
                <div className="meta-line">
                  <span className="platform-tag">
                    {active.kind === "native" ? "PC" : "RÉTRO"}
                  </span>
                  <span>{active.genres.slice(0, 2).join(" · ")}</span>
                  <span className="hero-players">
                    <IconUsers size={17} /> {active.players} joueur{active.players > 1 ? "s" : ""}
                  </span>
                </div>
                <p className="hero-description">{active.description || ""}</p>
              </div>
              <div className="home-actions">
                <button
                  className="btn-play"
                  data-nav-id="hero-play"
                  data-down={cardId(0, 0)}
                  onClick={() => launchGame(active, ctx)}
                >
                  {ctx.running.has(active.id) ? (
                    <IconStop size={22} />
                  ) : (
                    <IconPlay size={22} />
                  )}
                  {ctx.running.has(active.id)
                    ? "Arrêter"
                    : active.last_played
                      ? "Reprendre"
                      : "Jouer"}
                </button>
                <button
                  className="btn secondary"
                  data-nav-id="hero-detail"
                  data-down={cardId(0, 0)}
                  onClick={() => ctx.openGame(active.id)}
                >
                  <IconInfo size={20} /> Détails
                </button>
              </div>
              <p className="hero-playtime">
                {active.playtime_secs > 0 && <IconClock size={16} />}
                {formatPlaytime(active.playtime_secs) || ""}
              </p>
            </div>
            <div className="hero-number">
              <span>VOTRE COLLECTION</span>
              <b key={active.id}>
                {String(
                  ordered.findIndex((g) => g.id === active.id) + 1,
                ).padStart(2, "0")}
              </b>
              <span>/ {String(ctx.games.length).padStart(2, "0")}</span>
            </div>
          </section>
          <div className="home-shelves" data-scroll>
            {shelves.map((shelf, row) => (
              <section className="shelf" key={shelf.id} aria-label={shelf.title}>
                <div className="section-heading">
                  <div className="shelf-label">
                    <shelf.icon size={22} />
                    <h2>{shelf.title}</h2>
                    <span className="shelf-count">{shelf.games.length}</span>
                  </div>
                  {shelves[row + 1] ? (
                    <button className="text-button" data-nav-id={`jump-${shelf.id}`}
                      data-up={row ? `jump-${shelves[row - 1].id}` : "hero-detail"}
                      data-down={cardId(row + 1, 0)}
                      data-left={cardId(row, shelf.games.length - 1)}
                      onClick={(event) => {
                        const next = event.currentTarget.closest(".shelf")?.nextElementSibling;
                        next?.querySelector<HTMLElement>(".card-slot")?.focus({preventScroll: true});
                      }}>
                      {shelves[row + 1].title} <IconDown size={18} />
                    </button>
                  ) : (
                    <button className="text-button" data-nav-id="open-library"
                      data-down={cardId(row, 0)} onClick={() => ctx.setPage("library")}>
                      Tout voir <IconArrow size={18} />
                    </button>
                  )}
                </div>
                <div className="shelf-track">
                  {shelf.games.map((g, index) => (
                    <button
                      key={g.id}
                      className="card-slot"
                      data-selected={active.id === g.id}
                      data-up={row === 0 ? "hero-play" : cardId(row - 1, index)}
                      data-down={cardId(row + 1, index)}
                      data-right={shelves[row + 1] && index === shelf.games.length - 1 ? `jump-${shelf.id}` : undefined}
                      data-nav-id={cardId(row, index)}
                      data-nav-initial={(row === 0 && index === 0) || undefined}
                      onFocus={() => choose(g.id)}
                      onClick={() => ctx.openGame(g.id)}
                      aria-label={`Ouvrir ${g.title}`}
                    >
                      <GameCard game={g} running={ctx.running.has(g.id)} />
                    </button>
                  ))}
                  {shelf.id === "collection" && (
                    <button
                      className="library-tile"
                      data-up="open-library"
                      onClick={() => ctx.setPage("library")}
                    >
                      <IconGrid size={34} />
                      <strong>Bibliothèque</strong>
                      <span>{ctx.games.length} jeux</span>
                    </button>
                  )}
                </div>
              </section>
            ))}
          </div>
        </>
      ) : (
        <div className="empty">
          <IconGrid size={52} />
          <h1>Bibliothèque vide</h1>
          <p>Ajoutez un jeu pour commencer.</p>
          <button className="btn accent" onClick={() => ctx.setPage("add")}>
            Ajouter un jeu
          </button>
        </div>
      )}
    </FocusScope>
  );
}
