import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from './api';
import type { AppCtx, Page } from './ctx';
import type { LibraryData, Profile } from './types';
import { detectPadKind, useConsoleInput } from './useConsoleInput';
import { Glyph, IconGamepad } from './icons';
import { avatarGradient } from './avatars';
import { Home } from './pages/Home';
import { Library } from './pages/Library';
import { Add } from './pages/Add';
import { Settings } from './pages/Settings';
import { Detail } from './pages/Detail';
import { Boot } from './Boot';
import { ProfileSelect } from './ProfileSelect';
import { toast } from './toast';
import { sfx } from './sfx';

const SECTIONS: { id: Page; label: string }[] = [
  { id: 'home', label: 'Accueil' },
  { id: 'library', label: 'Bibliothèque' },
  { id: 'add', label: 'Ajouter' },
  { id: 'settings', label: 'Réglages' },
];

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 5000);
    return () => clearInterval(t);
  }, []);
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return <span className="clock">{hh}:{mm}</span>;
}

/** Pastille de bouton manette, s'adapte Xbox / PlayStation. */
export default function App() {
  const [lib, setLib] = useState<LibraryData>({
    games: [],
    emulators: [],
    profiles: [],
    last_profile_id: null,
    settings: { rawg_api_key: null, sound_enabled: true },
  });
  const [running, setRunning] = useState<Set<string>>(new Set());
  const [page, setPageState] = useState<Page>('home');
  const [detailId, setDetailId] = useState<string | null>(null);
  const [returnPage, setReturnPage] = useState<Page>('home');
  const gamepads = useConsoleInput();
  const [backdrop, setBackdrop] = useState<{ current: string | null; previous: string | null }>({
    current: null,
    previous: null,
  });
  const [booted, setBooted] = useState(false);
  // null = fermé · 'boot'/'change' = sélection écran · nombre = assignation manette
  const [profileOverlay, setProfileOverlay] = useState<null | 'boot' | 'change' | number>(null);
  const [padProfiles, setPadProfiles] = useState<Record<number, string>>({});
  const knownPads = useRef<Set<number>>(new Set());

  const refresh = useCallback(async () => {
    try {
      const [data, run] = await Promise.all([api.getLibrary(), api.getRunning()]);
      setLib(data);
      setRunning(new Set(run));
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 3000);
    return () => clearInterval(t);
  }, [refresh]);

  // le réglage son s'applique au moteur audio
  useEffect(() => {
    sfx.setEnabled(lib.settings.sound_enabled);
  }, [lib.settings.sound_enabled]);

  const [toasts, setToasts] = useState(toast.current());
  useEffect(() => toast.subscribe(setToasts), []);

  const setPage = useCallback((p: Page) => {
    setPageState(p);
    if (p !== 'detail') setDetailId(null);
  }, []);

  const openGame = useCallback((id: string) => {
    setDetailId(id);
    setReturnPage((rp) => (page === 'detail' ? rp : page));
    setPageState('detail');
  }, [page]);

  const goHome = useCallback(() => {
    setPageState('home');
    setDetailId(null);
  }, []);

  const backFromDetail = useCallback(() => {
    setPageState(returnPage === 'detail' ? 'home' : returnPage);
    setDetailId(null);
  }, [returnPage]);

  const changeBackdrop = useCallback((url: string | null) => {
    setBackdrop((b) => (b.current === url ? b : { current: url, previous: b.current }));
  }, []);

  const padKind = detectPadKind(gamepads[0]?.name ?? '');
  const currentProfile = lib.profiles.find((p) => p.id === lib.last_profile_id) ?? null;

  // Après le boot : sélection de profil si aucun profil actif
  useEffect(() => {
    if (booted && !currentProfile && profileOverlay === null) {
      setProfileOverlay('boot');
    }
  }, [booted, currentProfile, profileOverlay]);

  // Nouvelle manette branchée → son joueur choisit un profil
  useEffect(() => {
    for (const g of gamepads) {
      if (!knownPads.current.has(g.id)) {
        knownPads.current.add(g.id);
        if (booted && !(g.id in padProfiles)) {
          setProfileOverlay((o) => (o === null ? g.id : o));
        }
      }
    }
  }, [gamepads, booted, padProfiles]);

  const handleSelectProfile = useCallback(
    async (id: string) => {
      if (typeof profileOverlay === 'number') {
        setPadProfiles((m) => ({ ...m, [profileOverlay]: id }));
      } else {
        await api.selectProfile(id);
        await refresh();
      }
      setProfileOverlay(null);
    },
    [profileOverlay, refresh],
  );

  const handleCreateProfile = useCallback(
    async (name: string, avatar: number) => {
      const profile: Profile = {
        id: `p-${Date.now().toString(16)}${Math.floor(Math.random() * 1e6).toString(16)}`,
        name,
        avatar,
        created_at: 0,
      };
      await api.saveProfile(profile);
      await refresh();
      if (typeof profileOverlay === 'number') {
        setPadProfiles((m) => ({ ...m, [profileOverlay]: profile.id }));
        setProfileOverlay(null);
      } else {
        await api.selectProfile(profile.id);
        await refresh();
        setProfileOverlay(null);
      }
    },
    [profileOverlay, refresh],
  );

  const openProfileSelect = useCallback(() => setProfileOverlay('change'), []);

  const ctx: AppCtx = useMemo(
    () => ({
      games: lib.games,
      emulators: lib.emulators,
      profiles: lib.profiles,
      currentProfile,
      settings: lib.settings,
      running,
      gamepads,
      padKind,
      page,
      detailId,
      setPage,
      openGame,
      goHome,
      backFromDetail,
      refresh,
      saveGame: api.saveGame,
      removeGame: api.removeGame,
      saveSettings: api.saveSettings,
      saveProfile: api.saveProfile,
      removeProfile: api.removeProfile,
      selectProfile: api.selectProfile,
      openProfileSelect,
      setBackdrop: changeBackdrop,
    }),
    [lib, currentProfile, running, gamepads, padKind, page, detailId, setPage, openGame, goHome, backFromDetail, refresh, openProfileSelect, changeBackdrop],
  );

  return (
    <div className="app">
      {!booted && <Boot onDone={() => setBooted(true)} />}
      <div className="backdrop">
        <div className="backdrop-default">
          <div className="aurora a1" />
          <div className="aurora a2" />
          <div className="aurora a3" />
          <div className="grid-floor" />
          <div className="grid-horizon" />
          <div className="backdrop-grain" />
        </div>
        {backdrop.previous && (
          <div key={`p-${backdrop.previous}`} className="backdrop-layer on" style={{ backgroundImage: `url(${backdrop.previous})` }} />
        )}
        {backdrop.current && (
          <div key={`c-${backdrop.current}`} className="backdrop-layer on" style={{ backgroundImage: `url(${backdrop.current})` }} />
        )}
      </div>

      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">◢</span>
          HomeConsole
        </div>
        <nav className="tabs">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              className={`tab ${page === s.id ? 'active' : ''}`}
              onClick={() => setPage(s.id)}
            >
              {s.label}
            </button>
          ))}
        </nav>
        <div className="topbar-right">
          <span className={gamepads.length ? 'pads-indicator on' : 'pads-indicator'}>
            <IconGamepad size={16} />
            {gamepads.length > 0 && <span className="dot-live" />}
            {gamepads.length > 0 ? `${gamepads.length}` : ''}
          </span>
          <Clock />
          <button className="topbar-profile" onClick={openProfileSelect} title="Changer de profil">
            <span
              className="topbar-avatar"
              style={{ background: currentProfile ? avatarGradient(currentProfile.avatar) : undefined }}
            >
              {currentProfile ? currentProfile.name.charAt(0).toUpperCase() : '?'}
            </span>
            <span>{currentProfile ? currentProfile.name : 'Profil'}</span>
          </button>
        </div>
      </header>

      <main className="page">
        {page === 'home' && <Home ctx={ctx} />}
        {page === 'library' && <Library ctx={ctx} />}
        {page === 'add' && <Add ctx={ctx} />}
        {page === 'settings' && <Settings ctx={ctx} />}
        {page === 'detail' && <Detail ctx={ctx} />}
      </main>

      <footer className="hints">
        <span className="hint-item">
          <Glyph btn="a" kind={padKind} /> Sélectionner
        </span>
        <span className="hint-item">
          <Glyph btn="b" kind={padKind} /> Retour
        </span>
        <span className="hint-item">
          <span className="glyph wide">LB·RB</span> Onglets
        </span>
        <span className="hint-item">
          <span className="glyph wide">◄►▲▼</span> Naviguer
        </span>
        <span className="hint-item">
          <span className="glyph wide">START</span> Accueil
        </span>
      </footer>

      {profileOverlay !== null && booted && (
        <ProfileSelect
          profiles={lib.profiles}
          title={
            typeof profileOverlay === 'number'
              ? 'Nouvelle manette détectée'
              : profileOverlay === 'boot'
                ? 'Qui joue ?'
                : 'Changer de profil'
          }
          subtitle={
            typeof profileOverlay === 'number'
              ? 'QUEL JOUEUR UTILISE CETTE MANETTE ?'
              : 'SÉLECTION DU PROFIL'
          }
          onSelect={handleSelectProfile}
          onCreate={handleCreateProfile}
          onCancel={profileOverlay === 'boot' ? undefined : () => setProfileOverlay(null)}
        />
      )}

      <div className="toasts">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.kind}`}>
            {t.msg}
          </div>
        ))}
      </div>
    </div>
  );
}
