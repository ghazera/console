import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api';
import type { AppCtx } from '../ctx';
import type { Game } from '../types';
import { useNavHandler } from '../navBus';
import { GameCard } from '../components/GameCard';
import { CoverFallback } from '../components/CoverFallback';
import { coverUrl, formatLastPlayed, formatPlaytime } from '../cover';
import { sfx } from '../sfx';
import { toast } from '../toast';
import { Glyph, IconGamepad, IconInfo, IconPlay, IconStar, IconStop } from '../icons';

interface Shelf {
  id: string;
  title: string;
  games: Game[];
}

export function Home({ ctx }: { ctx: AppCtx }) {
  const recent = useMemo(
    () =>
      [...ctx.games]
        .filter((g) => g.last_played)
        .sort((a, b) => (b.last_played ?? 0) - (a.last_played ?? 0))
        .slice(0, 14),
    [ctx.games],
  );

  const extraShelves = useMemo<Shelf[]>(() => {
    const out: Shelf[] = [];
    const favs = ctx.games.filter((g) => g.favorite);
    if (favs.length) out.push({ id: 'favs', title: 'Favoris', games: favs });
    if (ctx.games.length) out.push({ id: 'all', title: 'Tous les jeux', games: [...ctx.games] });
    return out;
  }, [ctx.games]);

  // la rangée de reprise + les étagères secondaires forment la navigation verticale
  const shelves = useMemo<Shelf[]>(
    () => [
      ...(recent.length ? [{ id: 'recent', title: 'Reprendre', games: recent }] : []),
      ...extraShelves,
    ],
    [recent, extraShelves],
  );

  const [pos, setPos] = useState({ row: 0, col: 0 });

  const clamp = (r: number, c: number) => {
    const row = shelves[Math.min(r, shelves.length - 1)];
    return {
      row: Math.max(0, Math.min(r, shelves.length - 1)),
      col: Math.max(0, Math.min(c, row ? row.games.length - 1 : 0)),
    };
  };

  const focused = shelves[pos.row]?.games[pos.col] ?? null;
  const focusedRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  // décalage d'index : la rangée 0 est la rangée de reprise quand elle existe
  const stripOffset = recent.length > 0 ? 1 : 0;

  const art = focused ? (focused.hero ?? coverUrl(focused)) : null;
  const running = focused ? ctx.running.has(focused.id) : false;

  useEffect(() => {
    ctx.setBackdrop(null); // l'accueil gère son propre fond plein écran
    return () => ctx.setBackdrop(null);
  }, [ctx]);

  // la rangée focalisée se cale en haut de la zone scrollable
  useEffect(() => {
    if (pos.row < stripOffset) return;
    const container = scrollRef.current;
    const shelfEl = container?.children[pos.row - stripOffset] as HTMLElement | undefined;
    if (!container || !shelfEl) return;
    const top =
      container.scrollTop +
      shelfEl.getBoundingClientRect().top -
      container.getBoundingClientRect().top;
    container.scrollTo({ top: Math.max(0, top - 2), behavior: 'smooth' });
  }, [pos.row, stripOffset]);

  useEffect(() => {
    focusedRef.current?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [focused?.id]);

  const play = (g: Game) => {
    if (ctx.running.has(g.id)) {
      api.stopGame(g.id).then(ctx.refresh).catch(() => toast.error("Impossible d'arrêter le jeu"));
    } else {
      sfx.launch();
      api.launchGame(g.id).then(ctx.refresh).catch((e) => toast.error(`Échec du lancement : ${e}`));
    }
  };

  useNavHandler(
    (a) => {
      if (shelves.length === 0) {
        if (a === 'next') ctx.setPage('library');
        else if (a === 'prev') ctx.setPage('settings');
        return;
      }
      if (a === 'down') setPos((p) => clamp(p.row + 1, p.col));
      else if (a === 'up') setPos((p) => clamp(p.row - 1, p.col));
      else if (a === 'right')
        setPos((p) => {
          const row = shelves[p.row];
          return row ? clamp(p.row, Math.min(p.col + 1, row.games.length - 1)) : p;
        });
      else if (a === 'left') setPos((p) => clamp(p.row, p.col - 1));
      else if (a === 'confirm') {
        if (focused) ctx.openGame(focused.id);
      } else if (a === 'next') ctx.setPage('library');
      else if (a === 'prev') ctx.setPage('settings');
      else if (a === 'menu' || a === 'home') ctx.goHome();
    },
    [shelves, focused, ctx],
  );

  if (ctx.games.length === 0) {
    return (
      <div className="empty">
        <div className="big-glyph"><IconGamepad size={52} /></div>
        <h1>Bienvenue sur HomeConsole</h1>
        <p>Ta bibliothèque est vide.</p>
        <p>
          Va dans <strong>Ajouter</strong> (RB) pour scanner un dossier de jeux ou ajouter un exe.
        </p>
      </div>
    );
  }

  return (
    <div className="home">
      <div className="home-bg">
        {art ? (
          <img key={focused!.id} className="home-bg-art" src={art} alt="" draggable={false} />
        ) : (
          focused && (
            <div className="home-bg-fallback" key={focused.id}>
              <CoverFallback title={focused.title} big />
            </div>
          )
        )}
        <div className="home-bg-shade" />
      </div>

      <div className="home-content">
        {focused && (
          <div className="home-hero" key={focused.id}>
            <div className="kicker">
              {running ? 'EN COURS DE JEU' : focused.last_played ? 'REPRENDRE' : 'DÉCOUVRIR'}
            </div>
            <h1 className="home-title">{focused.title}</h1>
            <div className="meta-line">
              <span>{focused.kind === 'emulated' ? 'Émulé' : 'Jeu PC'}</span>
              <span className="sep">·</span>
              <span>{focused.players} joueur{focused.players > 1 ? 's' : ''}</span>
              {focused.genres.length > 0 && (
                <>
                  <span className="sep">·</span>
                  <span>{focused.genres.slice(0, 2).join(', ')}</span>
                </>
              )}
              {focused.playtime_secs > 0 && (
                <>
                  <span className="sep">·</span>
                  <span>{formatPlaytime(focused.playtime_secs)}</span>
                </>
              )}
              {focused.last_played && (
                <>
                  <span className="sep">·</span>
                  <span>{formatLastPlayed(focused.last_played)}</span>
                </>
              )}
            </div>
            <div className="home-actions">
              <button className="btn-play" onClick={() => play(focused)}>
                {running ? <IconStop size={16} /> : <IconPlay size={16} />}
                {running ? 'Arrêter' : focused.last_played ? 'Reprendre' : 'Jouer'}
                <Glyph btn="a" kind={ctx.padKind} />
              </button>
              <button
                className={`icon-btn ${focused.favorite ? 'on' : ''}`}
                title="Favori"
                onClick={() => {
                  sfx.toggle();
                  ctx.saveGame({ ...focused, favorite: !focused.favorite });
                }}
              >
                <IconStar size={18} />
              </button>
              <button className="action-quiet" onClick={() => ctx.openGame(focused.id)}>
                <IconInfo size={16} /> Détails
              </button>
            </div>
          </div>
        )}
      </div>

      {recent.length > 0 && (
        <div className="home-strip-wrap">
          <div className="home-strip">
          {recent.map((g, ci) => {
            const isFocused = pos.row === 0 && ci === pos.col;
            const src = coverUrl(g);
            return (
              <div
                key={g.id}
                ref={isFocused ? focusedRef : undefined}
                className={`mini-card ${isFocused ? 'focused' : ''}`}
                onClick={() => ctx.openGame(g.id)}
                onMouseEnter={() => setPos({ row: 0, col: ci })}
              >
                <div className="mini-cover">
                  {src ? (
                    <img src={src} alt={g.title} draggable={false} />
                  ) : (
                    <CoverFallback title={g.title} />
                  )}
                  {ctx.running.has(g.id) && <div className="running-badge">EN COURS</div>}
                </div>
                <div className="mini-title">{g.title}</div>
              </div>
            );
          })}
          </div>
        </div>
      )}

      <div className="home-scroll" ref={scrollRef}>
        {extraShelves.map((shelf, ri) => (
          <section className="shelf" key={shelf.id} style={{ animationDelay: `${ri * 70}ms` }}>
            <h2 className="shelf-title">
              {shelf.title}
              <span className="shelf-count">{shelf.games.length}</span>
            </h2>
            <div className="shelf-track">
              {shelf.games.map((g, ci) => {
                const isFocused = pos.row === ri + stripOffset && ci === pos.col;
                return (
                  <div
                    key={g.id}
                    ref={isFocused ? focusedRef : undefined}
                    onClick={() => ctx.openGame(g.id)}
                    onMouseEnter={() => setPos({ row: ri + stripOffset, col: ci })}
                    className="card-slot"
                  >
                    <GameCard game={g} focused={isFocused} running={ctx.running.has(g.id)} />
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
