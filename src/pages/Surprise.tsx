import { useEffect, useState } from "react";
import type { AppCtx } from "../ctx";
import type { Game } from "../types";
import { Artwork } from "../components/Artwork";
import { PortalArt } from "../components/PortalArt";
import {
  IconRefresh,
  IconStar,
  IconGamepad,
  IconArrow,
  IconSparkle,
} from "../icons";
import { usePreferences } from "../preferences";
import { reducedMotion } from "../useDeparture";
import { elapsed } from "../journal";

const pools = {
  "Tous les jeux": () => true,
  Favoris: (g: Game) => g.favorite,
  "Jamais lancés": (g: Game) => !g.playtime_secs && !g.last_played,
  Multijoueur: (g: Game) => g.players > 1,
};
type Pool = keyof typeof pools;
type Draw = { pool: Pool; ids: string[]; running: boolean };

function draw(
  games: Game[],
  pool: Pool,
  previous: string[],
  motion: boolean,
): Draw {
  const ids = games.filter(pools[pool]).map((g) => g.id);
  const available = new Set(ids);
  const seen = previous.filter((id) => available.has(id));
  const used = new Set(seen);
  let options = ids.filter((id) => !used.has(id));
  const reset = !options.length;
  if (reset)
    options = ids.length > 1 ? ids.filter((id) => id !== seen.at(-1)) : ids;
  const result = options[Math.floor(Math.random() * options.length)];
  return {
    pool,
    ids: result ? [...(reset ? [] : seen), result] : [],
    running: motion && ids.length > 1,
  };
}
export function Surprise({ ctx }: { ctx: AppCtx }) {
  const p = usePreferences();
  const memory = "xeeron.draw." + ctx.currentProfile!.id;
  const animate = () =>
    !p.reducedMotion &&
    !reducedMotion() &&
    document.documentElement.dataset.effects !== "off";
  const [selection, set] = useState<Draw>(() => {
    const saved = sessionStorage.getItem(memory);
    if (saved) {
      const last: Draw = JSON.parse(saved);
      if (
        ctx.games.some((g) => g.id === last.ids.at(-1) && pools[last.pool](g))
      )
        return { ...last, running: false };
    }
    return draw(ctx.games, "Tous les jeux", [], animate());
  });
  const { pool, ids, running } = selection;
  const games = ctx.games.filter(pools[pool]);
  const game = games.find((g) => g.id === ids.at(-1));
  useEffect(() => {
    if (!running) {
      sessionStorage.setItem(memory, JSON.stringify(selection));
      sessionStorage.setItem(memory + "." + pool, JSON.stringify(ids));
      return;
    }
    const timer = setTimeout(
      () => set((s) => ({ ...s, running: false })),
      1250,
    );
    return () => clearTimeout(timer);
  }, [memory, running, selection, pool, ids]);
  function next(key: Pool) {
    set(
      draw(
        ctx.games,
        key,
        key === pool
          ? ids
          : JSON.parse(sessionStorage.getItem(memory + "." + key) ?? "[]"),
        animate(),
      ),
    );
  }
  const center = games.findIndex((g) => g === game);
  const previous = games[(center + games.length - 1) % games.length],
    after = games[(center + 1) % games.length];
  return (
    <div className="draw-page">
      <div className="hub-filter">
        {(Object.keys(pools) as Pool[]).map((k) => (
          <button
            key={k}
            data-nav-id={"pool-" + k}
            className="hub-pill"
            aria-pressed={k === pool}
            onClick={() => {
              if (k !== pool) next(k);
            }}
          >
            {k} <small>{ctx.games.filter(pools[k]).length}</small>
          </button>
        ))}
      </div>
      {!game ? (
        <div className="hub-empty">
          <PortalArt destination="random" />
          <strong>
            {ctx.games.length
              ? "Aucun jeu dans cette sélection"
              : "La bibliothèque est vide"}
          </strong>
          <button
            className="btn"
            onClick={() =>
              ctx.games.length ? next("Tous les jeux") : ctx.setPage("library")
            }
          >
            {ctx.games.length ? "Tous les jeux" : "Bibliothèque"}
          </button>
        </div>
      ) : (
        <div className="draw-stage" data-rolling={running}>
          <PortalArt destination="random" />
          <div className="draw-covers" key={game.id} aria-hidden="true">
            {games.length > 1 && (
              <div className="left-cover">
                <Artwork src={previous.cover} title={previous.title} />
              </div>
            )}
            {games.length > 2 && (
              <div className="right-cover">
                <Artwork src={after.cover} title={after.title} />
              </div>
            )}
            <div className="main-cover">
              <Artwork src={game.cover} title={game.title} />
            </div>
          </div>
          <div className="draw-copy">
            <span className="draw-tag">
              <IconSparkle />
              Tirage {ids.length} / {games.length}
            </span>
            <div aria-live="polite" aria-atomic="true">
              {running ? (
                <h2>Suspense…</h2>
              ) : (
                <>
                  <h2>{game.title}</h2>
                  <div className="game-facts">
                    {game.favorite && <IconStar />}
                    <IconGamepad />
                    {game.players > 1
                      ? game.players + " joueurs"
                      : "Solo"} · {game.kind === "native" ? "PC" : "Émulation"}{" "}
                    ·{" "}
                    {game.playtime_secs
                      ? elapsed(game.playtime_secs)
                      : game.last_played
                        ? "Déjà lancé"
                        : "Jamais lancé"}
                  </div>
                  {game.genres.length > 0 && (
                    <p>{game.genres.slice(0, 3).join(" · ")}</p>
                  )}
                </>
              )}
            </div>
            <div className="draw-actions">
              <button
                data-nav-initial
                className="btn accent"
                aria-disabled={running}
                onClick={() => {
                  if (!running) ctx.openGame(game.id);
                }}
              >
                Voir le jeu <IconArrow />
              </button>
              {games.length > 1 && (
                <button
                  className="btn"
                  aria-disabled={running}
                  onClick={() => {
                    if (!running) next(pool);
                  }}
                >
                  <IconRefresh />
                  Relancer le tirage
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
