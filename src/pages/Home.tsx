import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { AppCtx } from "../ctx";
import { GameCard } from "../components/GameCard";
import { CinematicArt } from "../components/Artwork";
import { preloadArtwork } from "../artworkCache";
import { formatPlaytime } from "../cover";
import { IconGrid, IconPlay, IconInfo, IconStop, IconArrow } from "../icons";
import { FocusScope } from "../navigation/FocusScope";
import { launchGame } from "../gameActions";

export function Home({ ctx }: { ctx: AppCtx }) {
  const {focusGame, clearFocusGame, games: gameList} = ctx;
  useEffect(() => {
    if (!focusGame) return;
    const card = document.querySelector<HTMLElement>(`[data-nav-id="recent-${CSS.escape(focusGame)}"]`);
    if (!card) return;
    // The outgoing session dialog restores its opener in a microtask.
    const frame = requestAnimationFrame(() => {
      card.focus();
      if (document.activeElement === card) clearFocusGame();
    });
    return () => cancelAnimationFrame(frame);
  }, [focusGame, clearFocusGame, gameList]);
  const recent = useMemo(
    () =>
      [...ctx.games]
        .filter((g) => g.last_played)
        .sort((a, b) => (b.last_played ?? 0) - (a.last_played ?? 0)),
    [ctx.games],
  );
  const [selected, setSelected] = useState(() =>
    sessionStorage.getItem("homeconsole.home.focus"),
  );
  const active =
    ctx.games.find((g) => g.id === selected) ?? recent[0] ?? ctx.games[0];
  useEffect(() => {
    const seed = Array.from(active?.title ?? "HomeConsole").reduce((n, c) => n + c.charCodeAt(0), 0);
    // Keep a coherent blue/teal palette; game selection changes its temperature gently.
    window.dispatchEvent(new CustomEvent("homeconsole:ambience", { detail: 165 + seed % 65 }));
  }, [active?.id, active?.title]);
  const shelves = [
    {
      id: "recent",
      title: "Récents",
      games: recent.length ? recent : ctx.games.slice(0, 6),
    },
    {
      id: "favorites",
      title: "Favoris",
      games: ctx.games.filter((g) => g.favorite),
    },
  ];
  useEffect(() => {
    if (!active) return;
    const ordered = recent.length ? recent : ctx.games;
    const index = ordered.findIndex((g) => g.id === active.id);
    // Only adjacent games; rapid selection cancels work not yet started.
    const timer = setTimeout(() => {
      for (const i of [index - 1, index + 1]) {
        const game = ordered[i];
        if (game?.hero) void preloadArtwork(game.hero).catch(() => {});
      }
    }, 120);
    return () => clearTimeout(timer);
  }, [active, recent, ctx.games]);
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
                  <span>
                    {active.players} joueur{active.players > 1 ? "s" : ""}
                  </span>
                </div>
                <p className="hero-description">{active.description || ""}</p>
              </div>
              <div className="home-actions">
                <button
                  className="btn-play"
                  data-nav-id="hero-play"
                  data-down={`recent-${shelves[0].games[0]?.id}`}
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
                  data-down={`recent-${shelves[0].games[0]?.id}`}
                  onClick={() => ctx.openGame(active.id)}
                >
                  <IconInfo size={20} /> Détails
                </button>
              </div>
              <p className="hero-playtime">
                {formatPlaytime(active.playtime_secs) || ""}
              </p>
            </div>
            <div className="hero-number">
              <span>VOTRE COLLECTION</span>
              <b key={active.id}>
                {String(
                  ctx.games.findIndex((g) => g.id === active.id) + 1,
                ).padStart(2, "0")}
              </b>
              <span>/ {String(ctx.games.length).padStart(2, "0")}</span>
            </div>
          </section>
          <div className="home-shelves" data-scroll>
            {shelves.map((shelf) => (
              <section className="shelf" key={shelf.id}>
                <div className="section-heading">
                  <div>
                    <h2>{shelf.title}</h2>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => ctx.setPage("library")}
                  >
                    Tout voir <IconArrow size={18} />
                  </button>
                </div>
                {shelf.games.length ? (
                  <div className="shelf-track">
                    {shelf.games.map((g, index) => (
                      <button
                        key={g.id}
                        className="card-slot"
                        data-selected={active.id === g.id}
                        data-up={
                          shelf.id === "recent"
                            ? "hero-play"
                            : `recent-${shelves[0].games[Math.min(index, shelves[0].games.length - 1)]?.id}`
                        }
                        data-down={
                          shelf.id === "recent" && shelves[1].games.length
                            ? `favorites-${shelves[1].games[Math.min(index, shelves[1].games.length - 1)].id}`
                            : undefined
                        }
                        data-nav-id={`${shelf.id}-${g.id}`}
                        data-nav-initial={
                          (shelf.id === "recent" &&
                            shelf.games[0]?.id === g.id) ||
                          undefined
                        }
                        onFocus={() => choose(g.id)}
                        onClick={() => ctx.openGame(g.id)}
                        aria-label={`Ouvrir ${g.title}`}
                      >
                        <GameCard game={g} running={ctx.running.has(g.id)} />
                      </button>
                    ))}
                    {shelf.id === "recent" && (
                      <button
                        className="library-tile"
                        onClick={() => ctx.setPage("library")}
                      >
                        <IconGrid size={34} />
                        <strong>Bibliothèque</strong>
                        <span>{ctx.games.length} jeux</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="empty-inline">Aucun favori.</div>
                )}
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
