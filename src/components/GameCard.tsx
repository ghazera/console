import { platform, steamArt } from "../catalog";
import type { Game } from "../types";
import { coverUrl } from "../cover";
import { IconStar } from "../icons";
import { Artwork } from "./Artwork";

interface Props {
  game: Game;
  focused?: boolean;
  running?: boolean;
}

export function GameCard({ game, focused, running }: Props) {
  const root = steamArt(game);
  const src = coverUrl(game) ?? (root ? root + "library_600x900_2x.jpg" : null);

  return (
    <div className={`game-card ${focused ? "focused" : ""}`}>
      <div className="cover" data-game-cover={game.id}>
        <div className="cover-surface">
          <Artwork src={src} title={game.title} />
          <span className="card-reflection" aria-hidden="true" />
        </div>
        {running && <div className="running-badge">EN COURS</div>}
        {game.favorite && (
          <div className="fav-badge">
            <IconStar size={16} />
          </div>
        )}
      </div>
      <div className="game-title">{game.title}</div>
      <div className="game-meta">
        {platform(game)}
        {game.players > 1 ? ` · ${game.players}P` : ""}
      </div>
    </div>
  );
}
