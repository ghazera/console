import { consoleTheme } from "./consoleThemes";
import { Xeeron } from "./components/Xeeron";
import { SessionControls } from "./components/SessionControls";
import { LaunchTransition } from "./components/LaunchTransition";
import { ShutdownControl, QuitConsole } from "./components/DesktopSettings";
import { type Closing,dolphinClosing,reconcileAfterSleep,gameExited,sessionMenu,steamWaiting,useLaunchPending,syncSessionInput } from "./gameActions";
import { AvatarMark } from "./components/PlayerAvatar";
import { rediscoverAfterSleep, restorePlayerLights, startDiscovery } from "./nativeControllers";
import { controllerTest } from "./controllerTest";
import { TabNavigation } from "./components/TabNavigation";
import { MusicIndicator } from "./components/MusicIndicator";
import { LivingBackdrop } from "./components/LivingBackdrop";
import { Music } from "./components/Music";
import { playerLibrary } from "./playerLibrary";
import { Screensaver } from "./components/Screensaver";
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, isTauri } from "./api";
import { listen } from "@tauri-apps/api/event";
import type { AppCtx, Page } from "./ctx";
import type { LibraryData, Profile } from "./types";
import { useConsoleInput, type PadKind } from "./useConsoleInput";
import {
  Glyph,
  IconArrow,
  IconMoon,
  IconGamepad,
  IconHome,
  IconUsers,
  IconGrid,
  IconSettings,
  IconPlus,
} from "./icons";
import { avatarGradient } from "./avatars";
import { Boot } from "./Boot";
import { Home, Library, Add, Settings, Detail, ProfileSelect } from "./bootPreparation";
import { Modal } from "./components/Modal";
import { FocusScope } from "./navigation/FocusScope";
import { navBus } from "./navBus";
import { controllers, useControllers } from "./controllers";
import { usePreferences } from "./preferences";
import { toast } from "./toast";
import { sfx, installInteractionAudio } from "./sfx";

import {PinDialog} from "./components/Pin";
import {guest,verify} from "./profileAccess";
import {Pulse,PadStatus} from "./components/Pulse";
import {book,useSystem,localTimes,rememberTotal} from "./journal";
import {Display} from "./pages/Customize";
const Atlas=lazy(()=>import("./pages/Atlas"));
const SessionOptions=lazy(()=>import("./pages/Detail").then(m=>({default:m.GameOptions})));

const SECTIONS = [
  { id: "home", label: "Accueil", icon: IconHome },
  { id: "library", label: "Bibliothèque", icon: IconGrid },
  { id: "add", label: "Ajouter", icon: IconPlus },
  { id: "settings", label: "Réglages", icon: IconSettings },
] as const;
function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(t);
  }, []);
  return (
    <time className="clock">
      {now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
    </time>
  );
}
function ActionGlyph({
  action,
  kind,
}: {
  action: "confirm" | "back" | "menu";
  kind: PadKind;
}) {
  const p = usePreferences();
  const pads = useControllers();
  const access=useSystem()
  if(access.single&&action!=="menu")return <kbd>{kind==="playstation"?(action==="confirm"?"L2":"L1"):(action==="confirm"?"LT":"LB")}</kbd>
  const buttonMap =
    pads.pads.find((c) => c.connected && c.index === pads.host)?.config
      .buttonMap ?? p.buttonMap;
  const btn = ({ 0: "a", 1: "b", 2: "x", 3: "y" } as const)[
    buttonMap[action] as 0 | 1 | 2 | 3
  ];
  return btn ? (
    <Glyph btn={btn} kind={kind} />
  ) : (
    <kbd>#{buttonMap[action]}</kbd>
  );
}
export default function App() {
  useEffect(startDiscovery, []);
  useEffect(installInteractionAudio, []);
  const [lib, setLib] = useState<LibraryData>({
    games: [],
    emulators: [],
    profiles: [],
    last_profile_id: null,
    settings: { rawg_api_key: null, sound_enabled: true },
  });
  const [externalMedia,setExternalMedia]=useState(false);
  useEffect(()=>{
    if(!isTauri)return;
    const sub=listen<boolean>("media-session",event=>setExternalMedia(event.payload));
    return ()=>{void sub.then(f=>f());};
  },[]);
  useEffect(()=>{
    if(!externalMedia)return;
    document.documentElement.dataset.externalMedia="true";
    return ()=>{delete document.documentElement.dataset.externalMedia;};
  },[externalMedia]);
  const [running, setRunning] = useState<Set<string>>(new Set());
  const [lastSession,setLastSession]=useState<string|null>(null);
  const [sessionOptions,setSessionOptions]=useState(false);
  useEffect(() => {
    if (!isTauri) return;
    let live = true, received = false;
    const overlay = listen<string | null>("session-menu",({payload})=>{
      received = true;
      if (live) sessionMenu(payload);
    });
    void overlay.then(()=>api.sessionMenu()).then(id=>{
      if (live && !received && typeof id === "string") sessionMenu(id);
    }).catch(()=>{});

    const closing=listen<Closing>("dolphin-closing",({payload})=>dolphinClosing(payload));
    const waiting=listen<string>("steam-launch-pending",({payload})=>steamWaiting(payload));
    const subscription = listen<{id: string; success: boolean; seconds?:number}>("game-exited", async ({payload}) => {
      if (!payload.success) toast.show("Le processus du jeu s’est terminé avec un code non nul. Vérifiez le jeu si cet arrêt était inattendu.");
      setRunning(current=>{
        if (!current.has(payload.id)) return current;
        const remaining=new Set(current);
        remaining.delete(payload.id);
        return remaining;
      });
      restorePlayerLights();
      setLastSession(payload.id);
      received = true;
      gameExited(payload.id, payload.success, payload.seconds);
    });
    return () => { live = false; void subscription.then(unlisten => unlisten()); void waiting.then(unlisten=>unlisten());void closing.then(fn=>fn()); void overlay.then(unlisten=>unlisten()); };
  }, []);
  const lastRunning = useRef("[]");
  const launchPending = useLaunchPending();
  const sessionWasActive = useRef(false);
  useEffect(() => {
    document.documentElement.dataset.gaming = running.size ? "true" : "false";
    if (running.size) document.querySelectorAll("video").forEach(v=>v.pause());
    return () => { delete document.documentElement.dataset.gaming; };
  }, [running.size]);
  useEffect(() => {
    if (!isTauri) return;
    const outputErrors = listen<string>("controller-output-error", ({payload})=>toast.error(payload));
    const subscription = listen<string>("session-save-error", ({payload})=>toast.error(`Temps de jeu non enregistré : ${payload}`));
    return () => { void subscription.then(fn=>fn()); void outputErrors.then(fn=>fn()); };
  }, []);
  const [page, setPageState] = useState<Page>("home"),
    [detailId, setDetailId] = useState<string | null>(null),
    [returnPage, setReturnPage] = useState<Page>("home");
  const { gamepads, source, padKind } = useConsoleInput();
  const prefs = usePreferences();
  const [ready, setReady] = useState(false),
    [loadError, setLoadError] = useState(false),
    [booted, setBooted] = useState(false);
  const [profileOverlay, setProfileOverlay] = useState<
    null | "boot" | "change" | number
  >(null);
  const [quick, setQuick] = useState(false);
  const knownPads = useRef(new Map<number, string>());
  const pendingProfiles = useRef<number[]>([]);
  const initialProfileComplete = useRef(false);
  const [toasts, setToasts] = useState(toast.current());
  useEffect(() => toast.subscribe(setToasts), []);
  const refresh = useCallback(async () => {
    const [data, run] = await Promise.all([api.getLibrary(), api.getRunning()]);
    syncSessionInput(run);
    lastRunning.current = JSON.stringify(run);
    setLib((old) =>
      JSON.stringify(old) === JSON.stringify(data) ? old : data,
    );
    setRunning((old) =>
      old.size === run.length && run.every((id) => old.has(id))
        ? old
        : new Set(run),
    );
  }, []);
  useEffect(()=>{
    if(!isTauri)return;
    const sub=listen("system-resumed",()=>{
      window.dispatchEvent(new Event("homeconsole:resume"));
      void Promise.all([refresh(),reconcileAfterSleep()]).catch(e=>toast.error(String(e)));
      rediscoverAfterSleep();
    });
    return ()=>{void sub.then(f=>f());};
  },[refresh]);
  const load = useCallback(async () => {
    try {
      await refresh();
      setLoadError(false);
    } catch {
      setLoadError(true);
    } finally {
      setReady(true);
    }
  }, [refresh]);
  // Initial fetch synchronizes the UI with the existing library store.
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    void load();
  }, [load]);
  useEffect(() => {
    // No overlapping requests and no full library re-render every few seconds.
    let live = true,
      timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        const ids = await api.getRunning();
        if(live) syncSessionInput(ids);
        if (live && JSON.stringify(ids) !== lastRunning.current)
          await refresh();
      } catch {
        /* Keep last known status; explicit actions report errors. */
      }
      if (live) timer = setTimeout(poll, 3000);
    };
    timer = setTimeout(poll, 3000);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [refresh]);
  useEffect(() => {
    sfx.setEnabled(lib.settings.sound_enabled);
    sfx.setVolume(prefs.volume / 100);
    const palette = consoleTheme(prefs.theme);
    document.documentElement.style.setProperty("--accent", palette.accent);
    document.documentElement.dataset.theme = palette.value;
    document.documentElement.dataset.display = prefs.tvDisplay ? "tv" : "desktop";
    document.documentElement.dataset.motion = prefs.reducedMotion
      ? "reduced"
      : "system";
    document.documentElement.dataset.effects = prefs.effects ? "on" : "off";
  }, [lib.settings.sound_enabled, prefs]);
  const [visitor,visit]=useState(false)
  const extra=useSystem()
  const profile=visitor?guest:lib.profiles.find(p=>p.id===lib.last_profile_id)
  const policy=book(profile?.id)
  const restricted=policy.restricted||visitor
  const setPage = useCallback((p: Page) => {
    if(restricted&&["add","settings","storage","system","apps","inbox"].includes(p)){toast.show(visitor?"Invité · Accès limité":"Mode famille · Accès limité");return}
    setPageState(p);
    if (p !== "detail") setDetailId(null);
  }, [restricted,visitor]);
  const openGame = useCallback(
    (id: string) => {
      setDetailId(id);
      setReturnPage((rp) => (page === "detail" ? rp : page));
      setPageState("detail");
    },
    [page],
  );
  const goHome = useCallback(() => setPage("home"), [setPage]);
  const backFromDetail = useCallback(
    () => setPage(returnPage === "detail" ? "home" : returnPage),
    [returnPage, setPage],
  );
  const [focusGame,setFocusGame]=useState<string|null>(null);
  const clearFocusGame=useCallback(()=>setFocusGame(null),[]);
  const returnToGame=useCallback((id:string)=>{
    const origin=page==="detail"?returnPage:page;
    setPage(origin==="library"?"library":"home");
    setFocusGame(id);
    void refresh().catch(()=>toast.error("Actualisation de la bibliothèque indisponible."));
  },[page,returnPage,setPage,refresh]);
  const currentProfile =
    profile ?? null;
  const requestedInitialProfile = useRef(false);
  // Profile selection is a lifecycle overlay opened after data initialization.
  /* oxlint-disable react/set-state-in-effect */
  useEffect(() => {
    if (!booted || loadError) return;
    if (!requestedInitialProfile.current) {
      requestedInitialProfile.current = true;
      if (!prefs.rememberProfile || !currentProfile || book(currentProfile.id).pin) setProfileOverlay("boot");
      else initialProfileComplete.current = true;
    } else if (!currentProfile) setProfileOverlay((o) => o ?? "boot");
  }, [booted, loadError, prefs.rememberProfile, currentProfile]);
  /* oxlint-enable react/set-state-in-effect */
  /* oxlint-disable react/set-state-in-effect */
  /* Connection prompts are queued; a second connection never overwrites the first. */
  useEffect(() => {
    if (!booted || controllerTest.active()) return;
    for (const id of knownPads.current.keys()) if (!gamepads.some(g=>g.id===id)) knownPads.current.delete(id);
    for (const g of gamepads) {
      if (!controllers.get().pads.some(p=>p.connected && p.index===g.id && p.name===g.name)) continue;
      if (knownPads.current.get(g.id) !== g.name) {
        knownPads.current.set(g.id,g.name);
        if (!pendingProfiles.current.includes(g.id)) pendingProfiles.current.push(g.id);
      }
    }
    pendingProfiles.current=pendingProfiles.current.filter(id=>gamepads.some(g=>g.id===id));
    if (typeof profileOverlay === "number" && !gamepads.some(g=>g.id===profileOverlay)) {
      setProfileOverlay(null);
      return;
    }
    if (launchPending || running.size) {
      sessionWasActive.current = true;
      return;
    }
    if (profileOverlay !== null || !initialProfileComplete.current || !currentProfile) return;
    // Give the native session time to unplug its virtual targets before offering another player seat.
    if (sessionWasActive.current) {
      const timer = setTimeout(() => {
        sessionWasActive.current = false;
        const next = pendingProfiles.current.find(id=>controllers.get().pads.some(p=>p.connected && p.index===id));
        if (next !== undefined) {
          pendingProfiles.current=pendingProfiles.current.filter(id=>id!==next);
          setProfileOverlay(next);
        }
      }, 600);
      return () => clearTimeout(timer);
    }
    const next=pendingProfiles.current.shift();
    if (next !== undefined) setProfileOverlay(next);
  }, [gamepads, booted, currentProfile, profileOverlay, running.size, launchPending]);
  /* oxlint-enable react/set-state-in-effect */
  useEffect(()=>{
    controllers.prompt(typeof profileOverlay === "number" ? profileOverlay : null);
    return ()=>controllers.prompt(null);
  },[profileOverlay]);
  const associateProfile = useCallback((index:number,id:string) => {
    if (!controllers.assignProfile(index,id)) throw new Error("Manette déconnectée ou stockage indisponible");
    if (controllers.get().host === null) controllers.host(index);
  }, []);
  const handleSelectProfile = useCallback(
    async (id: string) => {
      if(typeof profileOverlay!=="number"&&currentProfile&&restricted&&id!==currentProfile.id&&!await verify(currentProfile.id))return
      if(!await verify(id))return
      if (typeof profileOverlay === "number")
        associateProfile(profileOverlay, id);
      else if(id===guest.id){rememberTotal(lib.games);visit(true);goHome()}
      else {
        await api.selectProfile(id); visit(false); if(currentProfile?.id!==id)goHome();
        await refresh();
      }
      if (profileOverlay === "boot") {
        const first=controllers.get().pads.find(p=>p.connected);
        if(first) {if(id!==guest.id)associateProfile(first.index,id);pendingProfiles.current=pendingProfiles.current.filter(i=>i!==first.index);}
        initialProfileComplete.current=true;
      }
      setProfileOverlay(null);
    },
    [profileOverlay, refresh, associateProfile,currentProfile,restricted,goHome,lib.games],
  );
  const handleCreateProfile = useCallback(
    async (name: string, avatar: number) => {
      if(restricted&&currentProfile&&!await verify(currentProfile.id))return;
      const profile: Profile = {
        id: `p-${crypto.randomUUID()}`,
        name,
        avatar,
        created_at: Math.floor(Date.now() / 1000),
      };
      await api.saveProfile(profile);
      if (typeof profileOverlay === "number")
        associateProfile(profileOverlay, profile.id);
      else {await api.selectProfile(profile.id);visit(false);goHome()}
      await refresh();
      if(profileOverlay === "boot") {
        const first=controllers.get().pads.find(p=>p.connected);
        if(first) {associateProfile(first.index,profile.id);pendingProfiles.current=pendingProfiles.current.filter(i=>i!==first.index);}
        initialProfileComplete.current=true;
      }
      setProfileOverlay(null);
    },
    [refresh, profileOverlay, associateProfile,restricted,currentProfile,goHome],
  );
  const openProfileSelect = useCallback(() => setProfileOverlay("change"), []);
  useEffect(() => {
    navBus.setFallback((a) => {
      if (a === "home" || a === "menu") setQuick(true);
      else if (a === "back") {
        if (page === "detail") backFromDetail();
        else if (page !== "home") goHome();
      } else if (a === "prev" || a === "next") {
        const i = SECTIONS.findIndex((s) => s.id === page);
        const destination = SECTIONS[(Math.max(i, 0) + (a === "next" ? 1 : 3)) % 4].id;
        const inNavbar = !!document.activeElement?.closest("[data-global-nav]");
        setPage(destination);
        if (inNavbar) document.querySelector<HTMLElement>(`[data-nav-id="tab-${destination}"]`)?.focus();
      }
    });
    return () => navBus.setFallback(() => {});
  }, [page, backFromDetail, goHome, setPage]);
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{if(e.key==="F3"&&booted&&profileOverlay===null&&!running.size&&!document.querySelector('[role="dialog"]')){e.preventDefault();setPage("search")}}
    window.addEventListener("keydown",key);return ()=>window.removeEventListener("keydown",key)
  },[booted,profileOverlay,running,setPage])
  const playerGames = useMemo(() => localTimes(playerLibrary.apply(currentProfile?.id ?? null, lib.games),currentProfile?.id??"").filter(g=>!policy.restricted||!policy.blocked.includes(g.id)), [currentProfile, lib,policy]);
  const ctx: AppCtx = useMemo(
    () => ({
      games: playerGames,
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
      returnToGame,focusGame,clearFocusGame,
      openGame,
      goHome,
      backFromDetail,
      refresh,
      saveGame: async (g) => {
        const original = lib.games.find(game => game.id === g.id);
        if (currentProfile) {
          playerLibrary.favorite(currentProfile.id, g.id, g.favorite);
          setLib(old => ({...old}));
          if(!visitor&&!restricted)await api.saveGame({...g, favorite: original?.favorite ?? false,playtime_secs:original?.playtime_secs??g.playtime_secs,last_played:original?.last_played??g.last_played});
        } else await api.saveGame(g);
        await refresh();
      },
      removeGame: async (id) => {
        if(visitor||restricted)throw Error("Action réservée au profil principal");
        await api.removeGame(id);
        await refresh();
      },
      saveSettings: async (key, sound) => {
        await api.saveSettings(key, sound);
        await refresh();
      },
      saveProfile: async (p) => {
        if(!await verify(p.id))return; await api.saveProfile(p);
        await refresh();
      },
      removeProfile: async (id) => {
        if(!await verify(id))return; await api.removeProfile(id);
        await refresh();
      },
      selectProfile: async (id) => {
        if(!await verify(id))return;visit(false);
        await api.selectProfile(id);
        await refresh();
      },
      openProfileSelect,
    }),
    [
      lib,
      playerGames,visitor,restricted,
      currentProfile,
      running,
      gamepads,
      padKind,
      page,
      detailId,
      setPage,
      returnToGame,focusGame,clearFocusGame,
      openGame,
      goHome,
      backFromDetail,
      refresh,
      openProfileSelect,
    ],
  );
  const [shellPrepared, setShellPrepared] = useState(false);
  const prepareShell = useCallback(() => setShellPrepared(true), []);
  const finishBoot = useCallback(() => setBooted(true), []);
  const seatState = useControllers();
  const promptPad = profileOverlay === "boot" ? seatState.pads.find(p => p.connected) :
    seatState.pads.find(p => p.connected && p.index === profileOverlay);
  const padInput = !["keyboard", "mouse"].includes(source);
  const completedGame=playerGames.find(g=>g.id===lastSession);
  return (
    <FocusScope id="shell" priority={-10} className="app">
      {!booted && (
        <Boot
          ready={ready}
          onDone={finishBoot}
          onPrepared={prepareShell}
          onRetry={() => void load()}
          soundEnabled={lib.settings.sound_enabled}
        />
      )}
      <Music ready={booted && ready && !loadError} blocked={launchPending || externalMedia || running.size > 0} />
      <Screensaver blocked={launchPending || externalMedia || !booted || loadError || profileOverlay !== null || running.size > 0} />
      <PinDialog/><Pulse games={lib.games} active={booted&&!restricted&&!running.size}/><Display/>
      <div className="backdrop">
        <div className="backdrop-default" />
        <div className="ambient-orbit" />
        <LivingBackdrop page={page} paused={externalMedia || !booted || loadError || profileOverlay !== null || quick || running.size > 0} />
      </div>
      <header className="topbar" data-global-nav>
        <button
          className="brand"
          title="Xeeron"
          onClick={() => setQuick(true)}
          aria-label="Ouvrir le menu rapide"
        >
          <Xeeron />
        </button>
        <TabNavigation active={page}>
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              data-nav-id={`tab-${s.id}`}
              data-sound="tab"
              className={`tab ${page === s.id ? "active" : ""}`}
              aria-current={page === s.id ? "page" : undefined}
              onClick={() => setPage(s.id)}
            >
              <s.icon size={19} /> {s.label}
            </button>
          ))}
        </TabNavigation>
        <div className="topbar-right">
          <button className="explore-link" data-nav-id="explore" onClick={()=>setPage("explore")}><IconGrid size={18}/>Explorer</button>
          <MusicIndicator />
          <button
            className={`pads-indicator ${gamepads.length ? "on" : ""}`}
            aria-label="État des manettes"
            onClick={() => setQuick(true)}
          >
            <PadStatus/>
          </button>
          <Clock />
          <button
            className="topbar-profile"
            onClick={openProfileSelect}
            title="Changer de profil"
            aria-label="Changer de profil"
          >
            <span
              className="topbar-avatar"
              style={{
                background: currentProfile
                  ? avatarGradient(currentProfile.avatar)
                  : undefined,
              }}
            >
              <AvatarMark value={currentProfile?.avatar ?? 0} name={currentProfile?.name ?? "?"}/>
            </span>
            <span>{currentProfile?.name ?? "Profil"}</span>
          </button>
        </div>
      </header>
      <main
        className="page"
        key={page === "detail" ? `${page}-${detailId}` : page}
      >
        <Suspense fallback={null}>{loadError ? (
          <div className="empty">
            <h1>Votre bibliothèque est indisponible.</h1>
            <p>
              Vos données n’ont pas été remplacées. Réessayez de les charger.
            </p>
            <button className="btn accent" onClick={load}>
              Réessayer
            </button>
          </div>
        ) : (
          (booted || shellPrepared) && ready && (
            <>
              {page === "home" && <Home ctx={ctx} />}
              {page === "library" && <Library ctx={ctx} restricted={restricted} mediaBusy={externalMedia || launchPending || running.size>0}/>}
              {page === "add" && <Add ctx={ctx} />}
              {page === "settings" && <Settings ctx={ctx} />}
              {page === "detail" && <Detail ctx={ctx} />}
              {currentProfile&&!["home","settings","library","detail","add"].includes(page)&&<Atlas key={currentProfile.id} ctx={ctx} all={lib.games} restricted={restricted}/>}
            </>
          )
        )}</Suspense>
      </main>
      <LaunchTransition/>
      <SessionControls ctx={ctx}/>
      <footer className="hints">
        <div className="hint-group">
          <span className="hint-item">
            {padInput ? (
              <ActionGlyph action="confirm" kind={padKind} />
            ) : (
              <kbd>Entrée</kbd>
            )}{" "}
            {extra.hold?"Maintenir pour valider":"Sélectionner"}
          </span>
          <span className="hint-item">
            {padInput ? (
              <ActionGlyph action="back" kind={padKind} />
            ) : (
              <kbd>Échap</kbd>
            )}{" "}
            Retour
          </span>
          <span className="hint-item">
            <kbd>
              {padInput&&!extra.single
                ? padKind === "playstation"
                  ? "L1 / R1"
                  : "LB / RB"
                : "Q / E"}
            </kbd>{" "}
            Onglets
          </span>
          {page==="library"&&padInput&&!extra.single&&<span className="hint-item"><kbd>{padKind==="playstation"?"L2 / R2":"LT / RT"}</kbd> Défilement rapide</span>}
          {page === "detail" && (
            <span className="hint-item">
              {padInput ? (
                <ActionGlyph action="menu" kind={padKind} />
              ) : (
                <kbd>F2</kbd>
              )}{" "}
              Options du jeu
            </span>
          )}
        </div>
        <span className="footer-status">
          <span className="status-dot" />
          {padInput ? "Manette" : source === "mouse" ? "Souris" : "Clavier"}
          <span className="footer-divider">/</span>
          <kbd>
            {padInput ? (padKind === "playstation" ? "Options" : "Start") : "H"}
          </kbd>{" "}
          Menu rapide
        </span>
      </footer>
      {profileOverlay !== null && booted && !loadError && (
        <Suspense fallback={null}><ProfileSelect
          key={String(profileOverlay)}
          profiles={lib.profiles}
          activeId={profileOverlay === "change" ? currentProfile?.id : undefined}
          confirmGlyph={padInput ? <ActionGlyph action="confirm" kind={padKind} /> : <kbd>Entrée</kbd>}
          backGlyph={padInput ? <ActionGlyph action="back" kind={padKind} /> : <kbd>Échap</kbd>}
          seat={promptPad && {player:promptPad.player, host:seatState.host === promptPad.index || seatState.host === null, color:promptPad.config.color}}
          title={
            typeof profileOverlay === "number"
              ? `Joueur ${controllers.get().pads.find(p=>p.connected && p.index===profileOverlay)?.player ?? profileOverlay+1} · Choisir un profil`
              : profileOverlay === "boot"
              ? "Choisir un profil"
              : "Changer de profil"
          }
          subtitle={
            typeof profileOverlay === "number"
              ? gamepads.find(g=>g.id===profileOverlay)?.name ?? ""
              : ""
          }
          onSelect={handleSelectProfile}
          onCreate={handleCreateProfile}
          onCancel={
            profileOverlay === "boot"
              ? undefined
              : () => setProfileOverlay(null)
          }
        /></Suspense>
      )}
      {quick && (
        <Modal
          title="Menu rapide"
          className="quick-modal"
          onClose={() => setQuick(false)}
          priority={25}
        >
          <div className="quick-profile">
            <span
              className="topbar-avatar"
              style={{
                background: currentProfile
                  ? avatarGradient(currentProfile.avatar)
                  : undefined,
              }}
            >
              <AvatarMark value={currentProfile?.avatar ?? 0} name={currentProfile?.name ?? "?"}/>
            </span>
            <div>
              <strong>{currentProfile?.name ?? "Bienvenue"}</strong>
              <p className="muted">
                {gamepads.length
                  ? `${gamepads.length} manette${gamepads.length > 1 ? "s connectées" : " connectée"}`
                  : "Navigation au clavier et à la souris"}
              </p>
            </div>
            <Clock />
          </div>
          <div className="quick-links">
            <div className="toolbar-x">{(["explore","search","random","me"] as const).map((p,i)=><button key={p} className="btn" onClick={()=>{setQuick(false);setPage(p)}}>{["Explorer","Recherche globale","Surprends-moi","Mon profil"][i]}</button>)}</div>
            {gamepads.length>0&&<PadStatus full/>}
            {seatState.pads.some(p=>p.connected&&p.index!==seatState.host)&&
              <div className="toolbar-x host-actions">{seatState.pads.filter(p=>p.connected).map(p=>
                <button key={p.index} className="btn" aria-pressed={p.index===seatState.host}
                  onClick={()=>{if(controllers.host(p.index)){toast.show("J"+p.player+" contrôle les menus.");setQuick(false)}}}>
                  <IconGamepad size={19}/>{p.index===seatState.host?"J"+p.player+" · Hôte":"Définir J"+p.player+" comme hôte"}
                </button>)}</div>}
            {SECTIONS.map((s) => (
              <button
                className="setting-row"
                key={s.id}
                aria-current={page === s.id ? "page" : undefined}
                onClick={() => {
                  setQuick(false);
                  setPage(s.id);
                }}
              >
                <span>
                  <s.icon size={22} /> {s.label}
                </span>
                <IconArrow size={18} />
              </button>
            ))}
            <button
              className="setting-row"
              onClick={() => {
                setQuick(false);
                openProfileSelect();
              }}
            >
              <span><IconUsers /> Changer de profil</span><IconArrow size={18} />
            </button>
            {!visitor&&!restricted&&completedGame && !running.size && <button className="setting-row" onClick={()=>{setQuick(false);setSessionOptions(true);}}>
              <span>Ajuster les commandes · {completedGame.title}</span><IconGamepad size={21}/>
            </button>}
            <button className="setting-row" disabled={launchPending || running.size > 0 || externalMedia}
              onClick={() => {
                setQuick(false);
                requestAnimationFrame(() => window.dispatchEvent(new Event("homeconsole:saver-preview")));
              }}>
              <span><IconMoon /> Lancer la veille</span><IconArrow size={18} />
            </button>
            {isTauri && <QuitConsole playing={launchPending || running.size > 0} />}
            {!restricted&&isTauri && <ShutdownControl playing={launchPending || running.size > 0}/>}
          </div>
          <button className="btn accent" onClick={() => setQuick(false)}>
            Revenir à Xeeron
          </button>
        </Modal>
      )}
      {sessionOptions && completedGame && <Suspense fallback={null}><SessionOptions controlsFirst game={completedGame} ctx={ctx} onClose={()=>setSessionOptions(false)}/></Suspense>}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.kind}`}>
            {t.msg}
          </div>
        ))}
      </div>
    </FocusScope>
  );
}
