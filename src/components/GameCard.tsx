import type { Game } from '../types';
import { coverUrl } from '../cover';
import { IconStar } from '../icons';
import { CoverFallback } from './CoverFallback';

interface Props {
  game: Game;
  focused?: boolean;
  running?: boolean;
}

export function GameCard({ game, focused, running }: Props) {
  const src = coverUrl(game);

  return (
    <div className={`game-card ${focused ? 'focused' : ''}`}>
      <div className="cover">
        {src ? (
          <img src={src} alt={game.title} draggable={false} />
        ) : (
          <CoverFallback title={game.title} />
        )}
        {running && <div className="running-badge">EN COURS</div>}
        {game.favorite && (
          <div className="fav-badge">
            <IconStar size={16} />
          </div>
        )}
      </div>
      <div className="game-title">{game.title}</div>
      <div className="game-meta">
        {game.kind === 'emulated' ? 'Émulé' : 'PC'}
        {game.players > 1 ? ` · ${game.players}P` : ''}
      </div>
    </div>
  );
}
