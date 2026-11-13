import { useEffect, useMemo, useRef, useState } from 'react';
import type { AppCtx } from '../ctx';
import { useNavHandler } from '../navBus';
import { GameCard } from '../components/GameCard';
import { coverUrl } from '../cover';
import { IconGrid } from '../icons';

const CARD_W = 176;
const GAP = 20;

const FILTERS = [
  { id: 'all', label: 'Tous', test: () => true },
  { id: 'favs', label: 'Favoris', test: (g: { favorite: boolean }) => g.favorite },
  { id: 'pc', label: 'PC', test: (g: { kind: string }) => g.kind === 'native' },
  { id: 'emu', label: 'Émulés', test: (g: { kind: string }) => g.kind === 'emulated' },
] as const;

export function Library({ ctx }: { ctx: AppCtx }) {
  const [filter, setFilter] = useState(0);
  const [onFilters, setOnFilters] = useState(false);
  const [sel, setSel] = useState(0);
  const [cols, setCols] = useState(6);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const focusedRef = useRef<HTMLDivElement | null>(null);

  const games = useMemo(() => ctx.games.filter(FILTERS[filter].test), [ctx.games, filter]);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const compute = () => {
      const w = el.clientWidth;
      setCols(Math.max(2, Math.floor((w + GAP) / (CARD_W + GAP))));
    };
    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const safe = Math.min(sel, Math.max(0, games.length - 1));
  const focused = games[safe] ?? null;

  useEffect(() => {
    ctx.setBackdrop(focused ? coverUrl(focused) : null);
    focusedRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focused?.id]);

  useEffect(() => () => ctx.setBackdrop(null), [ctx]);

  useEffect(() => setSel(0), [filter]);

  useNavHandler(
    (a) => {
      const n = games.length;
      if (onFilters) {
        if (a === 'left') setFilter((f) => Math.max(0, f - 1));
        else if (a === 'right') setFilter((f) => Math.min(FILTERS.length - 1, f + 1));
        else if (a === 'down' && n > 0) setOnFilters(false);
        else if (a === 'next') ctx.setPage('add');
        else if (a === 'prev') ctx.setPage('home');
        else if (a === 'menu' || a === 'home') ctx.goHome();
        return;
      }
      if (n === 0) {
        if (a === 'up') setOnFilters(true);
        else if (a === 'next') ctx.setPage('add');
        else if (a === 'prev') ctx.setPage('home');
        return;
      }
      if (a === 'right') setSel((s) => Math.min(s + 1, n - 1));
      else if (a === 'left') setSel((s) => Math.max(s - 1, 0));
      else if (a === 'down') setSel((s) => Math.min(s + cols, n - 1));
      else if (a === 'up') {
        if (safe < cols) setOnFilters(true);
        else setSel((s) => Math.max(s - cols, 0));
      } else if (a === 'confirm') {
        if (focused) ctx.openGame(focused.id);
      } else if (a === 'next') ctx.setPage('add');
      else if (a === 'prev') ctx.setPage('home');
      else if (a === 'menu' || a === 'home') ctx.goHome();
    },
    [games, safe, focused, cols, onFilters, ctx],
  );

  if (ctx.games.length === 0) {
    return (
      <div className="empty">
        <div className="big-glyph"><IconGrid size={52} /></div>
        <h1>Bibliothèque vide</h1>
        <p>Scanne un dossier ou ajoute un jeu manuellement dans l'onglet Ajouter.</p>
      </div>
    );
  }

  return (
    <div className="library">
      <div className="library-head">
        <h1 className="library-title">Bibliothèque</h1>
        <span className="library-count">{games.length} jeu{games.length > 1 ? 'x' : ''}</span>
        <div className="filters">
          {FILTERS.map((f, i) => (
            <button
              key={f.id}
              className={`filter-chip ${i === filter ? 'active' : ''} ${onFilters && i === filter ? 'focused' : ''}`}
              onClick={() => setFilter(i)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <div className="library-scroll" ref={gridRef}>
        {games.length === 0 ? (
          <div className="empty">
            <p>Aucun jeu dans ce filtre.</p>
          </div>
        ) : (
          <div className="library-grid" style={{ gridTemplateColumns: `repeat(${cols}, ${CARD_W}px)` }}>
            {games.map((g, i) => {
              const isFocused = i === safe && !onFilters;
              return (
                <div
                  key={g.id}
                  ref={isFocused ? focusedRef : undefined}
                  onClick={() => ctx.openGame(g.id)}
                  onMouseEnter={() => {
                    setOnFilters(false);
                    setSel(i);
                  }}
                  className="card-slot"
                >
                  <GameCard game={g} focused={isFocused} running={ctx.running.has(g.id)} />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
