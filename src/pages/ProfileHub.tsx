import type { AppCtx } from "../ctx";
import type { Game } from "../types";
import { GameCard } from "../components/GameCard";
import { PlayerDashboard } from "../components/PlayerDashboard";
import { Awards } from "./Awards";
import { book, elapsed } from "../journal";
import { Artwork } from "../components/Artwork";

export function Cards({ ctx, games }: { ctx: AppCtx; games: Game[] }) {
  return (
    <div className="deck">
      {games.map((g) => (
        <button
          className="card-slot"
          key={g.id}
          data-nav-id={"deck-" + g.id}
          onClick={() => ctx.openGame(g.id)}
        >
          <GameCard game={g} />
        </button>
      ))}
    </div>
  );
}
export function ProfileHub({ ctx, all }: { ctx: AppCtx; all: Game[] }) {
  const p = ctx.currentProfile!,
    id = p.id,
    b = book(id);
  const fav = ctx.games.filter((g) => g.favorite);
  if (ctx.page === "awards") return <Awards ctx={ctx} />;
  return (
    <>
      <PlayerDashboard key={id} ctx={ctx} all={all} />
      {b.history.length > 0 && (
        <>
          <h2>Activité récente</h2>
          <div className="recent-sessions">
            {b.history.slice(0, 3).map((e) => {
              const game = ctx.games.find((g) => g.id === e.id);
              return (
                <button
                  key={e.end}
                  data-nav-id={"session-" + e.end}
                  onClick={() =>
                    game ? ctx.openGame(game.id) : ctx.setPage("activity")
                  }
                >
                  <span className="session-art" aria-hidden="true">
                    <Artwork
                      title={e.title}
                      src={game?.hero ?? game?.cover ?? null}
                    />
                  </span>
                  <span>
                    <strong>{e.title}</strong>
                    <time dateTime={new Date(e.end).toISOString()}>
                      {new Date(e.end).toLocaleString("fr", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </time>
                  </span>
                  <b>{elapsed(e.seconds)}</b>
                </button>
              );
            })}
          </div>
        </>
      )}
      {!!fav.length && (
        <>
          <h2>Jeux préférés</h2>
          <Cards games={fav} ctx={ctx} />
        </>
      )}
    </>
  );
}
