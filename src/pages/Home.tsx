import { useMemo, useState, type CSSProperties } from "react";
import type { AppCtx } from "../ctx";
import { GameCard } from "../components/GameCard";
import { CinematicArt } from "../components/Artwork";
import { formatPlaytime } from "../cover";
import { IconGrid, IconPlay, IconInfo, IconStop, IconArrow } from "../icons";
import { FocusScope } from "../navigation/FocusScope";
import { launchGame } from "../gameActions";

export function Home({ ctx }: { ctx: AppCtx }) {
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
  const shelves = [
    {
      id: "recent",
      title: "On reprend la partie ?",
      sub: "Vos dernières aventures",
      games: recent.length ? recent : ctx.games.slice(0, 6),
    },
    {
      id: "favorites",
      title: "Vos valeurs sûres",
      sub: "Les jeux que vous aimez retrouver",
      games: ctx.games.filter((g) => g.favorite),
    },
  ];
  const choose = (id: string) => {
    setSelected(id);
    sessionStorage.setItem("homeconsole.home.focus", id);
  };
  return (
    <FocusScope
      id="home"
      className="home console-screen"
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
            <div className="hero-copy" key={active.id}>
              <div className="eyebrow">
                <span className="status-dot" /> VOTRE ESPACE. VOS JEUX.
              </div>
              <div className="hero-context">
                {ctx.running.has(active.id)
                  ? "Votre partie est en cours"
                  : active.last_played
                    ? "Une aventure à continuer"
                    : "Votre prochaine aventure"}
              </div>
              <h1 className="home-title">{active.title}</h1>
              <div className="meta-line">
                <span className="platform-tag">
                  {active.kind === "native" ? "PC" : "RÉTRO"}
                </span>
                <span>
                  {active.genres.slice(0, 2).join(" · ") ||
                    "Dans votre bibliothèque"}
                </span>
                <span>
                  {active.players} joueur{active.players > 1 ? "s" : ""}
                </span>
              </div>
              <p className="hero-description">
                {active.description ||
                  "Retrouvez le plaisir de jouer. Votre bibliothèque, réunie au même endroit."}
              </p>
              <div className="home-actions">
                <button
                  className="btn-play"
                  data-nav-id="hero-play"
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
                  onClick={() => ctx.openGame(active.id)}
                >
                  <IconInfo size={20} /> Explorer le jeu
                </button>
              </div>
              <p className="hero-playtime">
                {formatPlaytime(active.playtime_secs) ||
                  "Une nouvelle histoire vous attend"}
              </p>
            </div>
            <div className="hero-number">
              <span>VOTRE COLLECTION</span>
              <b>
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
                    <span className="section-overline">{shelf.sub}</span>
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
                    {shelf.games.map((g) => (
                      <button
                        key={g.id}
                        className="card-slot"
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
                        <strong>Votre bibliothèque</strong>
                        <span>{ctx.games.length} jeux à explorer →</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="empty-inline">
                    Vos favoris vous attendront ici. Ajoutez-en depuis la fiche
                    d’un jeu.
                  </div>
                )}
              </section>
            ))}
          </div>
        </>
      ) : (
        <div className="empty">
          <IconGrid size={52} />
          <h1>Le début de votre collection.</h1>
          <p>Ajoutez votre premier jeu et faites comme chez vous.</p>
          <button className="btn accent" onClick={() => ctx.setPage("add")}>
            Ajouter un jeu
          </button>
        </div>
      )}
    </FocusScope>
  );
}
