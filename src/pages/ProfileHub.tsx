import type { AppCtx } from "../ctx";
import type { Game } from "../types";
import { GameCard } from "../components/GameCard";
import { PlayerDashboard } from "../components/PlayerDashboard";
import { SettingRange } from "../components/SettingControls";
import { IconStar } from "../icons";
import { book, record, trophies, elapsed } from "../journal";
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
  const awards = trophies(b);
  if (ctx.page === "awards")
    return (
      <>
        <div className="award-grid">
          {awards.map(([name, desc, value, max], i) => (
            <article key={name} className={b.unlocked[name] ? "earned" : ""}>
              <div className="medal">
                <IconStar size={36} />
              </div>
              <small>
                {b.unlocked[name]
                  ? "Obtenu le " +
                    new Date(b.unlocked[name]).toLocaleDateString("fr")
                  : "Trophée 0" + (i + 1)}
              </small>
              <h2>{name}</h2>
              {desc}
              <progress value={value} max={max} />
              {value} / {max}
            </article>
          ))}
        </div>
        <h2>Mes objectifs de la semaine</h2>
        <SettingRange
          label="Minutes de jeu"
          value={b.goal}
          min={15}
          max={600}
          step={15}
          unit=" min"
          onChange={(goal) => record(id, { goal })}
        />
        <SettingRange
          label="Sessions"
          value={b.challenge}
          min={1}
          max={30}
          step={1}
          unit=""
          onChange={(challenge) => record(id, { challenge })}
        />
        <p>
          Les trophées sont attribués à la fin de chaque partie et restent
          acquis.
        </p>
      </>
    );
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
