import { useEffect, useState, type ReactNode } from 'react';
import { api } from '../api';
import type { AppCtx } from '../ctx';
import type { Game } from '../types';
import { useNavHandler } from '../navBus';
import { coverUrl, formatPlaytime } from '../cover';
import { sfx } from '../sfx';
import { toast } from '../toast';
import { Glyph, IconImage, IconPlay, IconRefresh, IconStar, IconStarOff, IconStop, IconTrash, IconUsers } from '../icons';
import { CoverFallback } from '../components/CoverFallback';

interface Action {
  id: string;
  label: string;
  icon?: ReactNode;
  note?: string;
  danger?: boolean;
  run: () => void;
}

function formatDate(ts: number): string {
  return new Date(ts * 1000).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function Detail({ ctx }: { ctx: AppCtx }) {
  const game = ctx.games.find((g) => g.id === ctx.detailId) ?? null;
  const [sel, setSel] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [local, setLocal] = useState<Game | null>(null);

  useEffect(() => {
    setLocal(game);
    setSel(0);
    setConfirmDelete(false);
  }, [game?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const cover = local ? coverUrl(local) : null;
  const hero = local?.hero ?? null;
  const trailer = local?.trailer ?? null;

  useEffect(() => {
    ctx.setBackdrop(hero ? null : cover);
    return () => ctx.setBackdrop(null);
  }, [hero, cover, ctx]);

  const running = game ? ctx.running.has(game.id) : false;
  const emulator = ctx.emulators.find((e) => e.id === game?.emulator);

  const patch = async (p: Partial<Game>) => {
    if (!local) return;
    const updated = { ...local, ...p };
    setLocal(updated);
    await ctx.saveGame(updated);
  };

  const enrich = async () => {
    if (!local || fetching) return;
    setFetching(true);
    try {
      const info = await api.fetchGameInfo(local.title, ctx.settings.rawg_api_key);
      if (info) {
        await patch({
          description: info.description ?? local.description,
          cover: info.cover ?? local.cover,
          hero: info.hero ?? local.hero,
          trailer: info.trailer ?? local.trailer,
          genres: info.genres.length ? info.genres : local.genres,
          rating: info.rating ?? local.rating,
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    if (local && !local.description && !fetching) enrich();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [local?.id]);

  const cyclePlayers = (dir: 1 | -1) => {
    if (!local) return;
    patch({ players: ((local.players - 1 + dir + 8) % 8) + 1 });
  };

  const play = () => {
    if (!game) return;
    if (running) {
      api.stopGame(game.id).then(ctx.refresh).catch(() => toast.error("Impossible d'arrêter le jeu"));
    } else {
      sfx.launch();
      api.launchGame(game.id).then(ctx.refresh).catch((e) => toast.error(`Échec du lancement : ${e}`));
    }
  };

  const actions: Action[] = [];
  if (game && local) {
    actions.push(
      {
        id: 'fav',
        label: local.favorite ? 'Favori' : 'Ajouter aux favoris',
        icon: local.favorite ? <IconStar size={16} /> : <IconStarOff size={16} />,
        run: () => {
          sfx.toggle();
          patch({ favorite: !local.favorite });
        },
      },
      {
        id: 'enrich',
        label: fetching ? 'Récupération...' : 'Métadonnées',
        icon: <IconRefresh size={16} className={fetching ? 'spin' : ''} />,
        note: local.description ? 'à jour' : 'RAWG / Steam',
        run: enrich,
      },
      {
        id: 'cover',
        label: 'Couverture',
        icon: <IconImage size={16} />,
        run: () => {
          api.pickFile('image').then((p) => {
            if (p) patch({ cover: p });
          });
        },
      },
      ...(game.kind === 'emulated'
        ? [
            {
              id: 'emu',
              label: `Émulateur : ${emulator?.name ?? '?'}`,
              note: '◄ ►',
              run: () => {
                if (ctx.emulators.length === 0) return;
                const idx = ctx.emulators.findIndex((e) => e.id === local.emulator);
                patch({ emulator: ctx.emulators[(idx + 1) % ctx.emulators.length].id });
              },
            } as Action,
          ]
        : []),
      {
        id: 'players',
        label: `${local.players} joueur${local.players > 1 ? 's' : ''}`,
        icon: <IconUsers size={16} />,
        note: '◄ ►',
        run: () => cyclePlayers(1),
      },
      {
        id: 'delete',
        label: confirmDelete ? 'Confirmer la suppression ?' : 'Supprimer',
        icon: <IconTrash size={16} />,
        danger: true,
        run: () => {
          if (confirmDelete) {
            sfx.danger();
            ctx.removeGame(game.id).then(() => ctx.goHome());
          } else {
            setConfirmDelete(true);
            setTimeout(() => setConfirmDelete(false), 3000);
          }
        },
      },
    );
  }

  const safeSel = Math.max(0, Math.min(sel, actions.length - 1));

  useNavHandler(
    (a) => {
      if (actions.length === 0) {
        if (a === 'back') ctx.backFromDetail();
        else if (a === 'menu' || a === 'home') ctx.goHome();
        return;
      }
      // left/right pilule jouer + actions ; le focus commence sur Jouer
      if (a === 'left') {
        const act = actions[safeSel - 1];
        setSel((s) => Math.max(0, s - 1));
        if (act?.id === 'players') cyclePlayers(-1);
        else if (act?.id === 'emu') act.run();
      } else if (a === 'right') {
        const act = actions[safeSel];
        setSel((s) => Math.min(actions.length, s + 1));
        if (act?.id === 'players') cyclePlayers(1);
        else if (act?.id === 'emu') act.run();
      } else if (a === 'confirm') {
        if (sel === 0) play();
        else actions[safeSel - 1]?.run();
      } else if (a === 'back') ctx.backFromDetail();
      else if (a === 'menu' || a === 'home') ctx.goHome();
    },
    [actions.length, safeSel, actions, local, ctx, sel],
  );

  if (!game || !local) {
    return (
      <div className="empty">
        <p>Jeu introuvable.</p>
      </div>
    );
  }

  const playtime = formatPlaytime(local.playtime_secs);
  const lastPlayed = local.last_played ? formatDate(local.last_played) : 'Jamais joué';

  return (
    <div className="detail">
      <div className="detail-hero" key={local.id}>
        {trailer ? (
          <video src={trailer} autoPlay muted loop playsInline poster={hero ?? undefined} />
        ) : hero ? (
          <img src={hero} alt="" draggable={false} />
        ) : null}
      </div>

      <div className="detail-inner">
        <div className="detail-poster">
          {cover ? (
            <img src={cover} alt={local.title} draggable={false} />
          ) : (
            <CoverFallback title={local.title} big />
          )}
          {running && <div className="running-badge">EN COURS</div>}
        </div>

        <div className="detail-body">
          <div className="kicker">
            {local.kind === 'emulated' ? `ÉMULÉ · ${(emulator?.name ?? '').toUpperCase()}` : 'JEU PC'}
          </div>
          <h1 className="detail-title">{local.title}</h1>
          <div className="meta-line">
            {local.rating != null && (
              <>
                <span>★ {local.rating}</span>
                <span className="sep">·</span>
              </>
            )}
            {local.genres.slice(0, 3).map((g) => (
              <span key={g}>{g}</span>
            ))}
            {local.genres.length > 0 && <span className="sep">·</span>}
            <span>{local.players} joueur{local.players > 1 ? 's' : ''}</span>
            {running && (
              <>
                <span className="sep">·</span>
                <span style={{ color: 'var(--accent)' }}>En cours</span>
              </>
            )}
          </div>
          {local.description && <p className="detail-desc">{local.description}</p>}
          <div className="detail-stats">
            <span><b>{playtime || '—'}</b></span>
            <span><b>{lastPlayed}</b></span>
            <span>ajouté le <b>{formatDate(local.added_at)}</b></span>
          </div>
          <div className="detail-actions">
            <button className={`btn-play ${sel === 0 ? 'focused' : ''}`} onClick={play} onMouseEnter={() => setSel(0)}>
              {running ? <IconStop size={16} /> : <IconPlay size={16} />}
              {running ? 'Arrêter' : 'Jouer'}
              <Glyph btn="a" kind={ctx.padKind} />
            </button>
            {actions.map((act, i) => (
              <button
                key={act.id}
                className={`action-quiet ${act.danger ? 'danger' : ''} ${sel === i + 1 ? 'focused' : ''}`}
                onClick={act.run}
                onMouseEnter={() => setSel(i + 1)}
              >
                {act.icon}
                {act.label}
                {act.note && <span className="note">{act.note}</span>}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
