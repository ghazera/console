// MONOLITH, Beyond the Structure. This file only leads from one screen to the next: the
// world lives in sim/, the picture in view/, and session.ts keeps them going together.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "@fontsource-variable/archivo/standard.css";
import { useHardwareDialog } from "../../controllerEditor";
import { useControllers } from "../../controllers";
import { FocusScope } from "../../navigation/FocusScope";
import { originals } from "../../originals";
import { usePreferences } from "../../preferences";
import { toast } from "../../toast";
import hero from "../art/monolith-hero.webp";
import { seatPad } from "../common/pads";
import { touch } from "../common/touch";
import type { Look } from "./data/looks";
import type { Rules } from "./data/rules";
import { Sound } from "./audio/sound";
import { Hand, placesFor } from "./input";
import { Options, Remap } from "./menus/Options";
import { Crew } from "./menus/parts";
import { People } from "./menus/People";
import { Create, Worlds } from "./menus/Worlds";
import { summary } from "./menus/words";
import { Session } from "./session";
import { loadSettings, saveSettings, type Settings } from "./settings";
import { Game } from "./sim/game";
import { Library, type Entry } from "./sim/save";
import { Panel } from "./ui/Panel";
import { hourText } from "./ui/text";
import { Shelf } from "./view/shelf";
import "./monolith.css";

type Phase = "loading" | "failed" | "title" | "worlds" | "create" | "people" | "options" | "remap" | "entering" | "play" | "pause";
/** Screens over the picture of the title rather than over a stopped game. */
const OUTSIDE: Phase[] = ["loading", "failed", "title", "worlds", "create", "people", "entering"];

const newId = () => crypto.randomUUID?.().slice(0, 8) ?? Math.random().toString(36).slice(2, 10);

/** `phone` is the page made for one player holding a phone; it follows the game through `watch`. */
export default function Monolith({ soundEnabled, phone, watch }: { soundEnabled: boolean; phone?: boolean; watch?: (s: Session | null, loaded: boolean) => void }) {
  useHardwareDialog();
  useControllers();
  const prefs = usePreferences(), [library] = useState(() => new Library(localStorage)), [phase, setPhase] = useState<Phase>("loading"), [settings, setSettings] = useState(() => ({ ...loadSettings(), ...(phone ? { crew: 1 as const } : {}) })), [worlds, setWorlds] = useState<Entry[]>(() => library.list());
  const [share, setShare] = useState(0), [busy, setBusy] = useState<boolean[]>([]), [shelf, setShelf] = useState<Shelf | null>(null), [held] = useState(() => new Set<string>()), [, redraw] = useState(0), [reason, setReason] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null), overlay = useRef<HTMLDivElement>(null), panel = useRef<HTMLDivElement>(null);
  const live = useRef({ phase: "loading" as Phase, session: null as Session | null, settings, held, hands: [] as Hand[] });
  const [session, setSession] = useState<Session | null>(null);
  const loud = soundEnabled ? prefs.volume / 100 : 0;
  const audible = useCallback((s: Settings): Settings => ({ ...s, sound: s.sound * loud, music: s.music * loud }), [loud]);

  const go = useCallback((next: Phase) => {
    const l = live.current;
    l.phase = next;
    l.held.clear();
    originals.play(next === "play");
    if (next === "play") l.session?.start();
    else l.session?.stop();
    setPhase(next);
  }, []);
  const change = useCallback((part: Partial<Settings>) => {
    const l = live.current, next = { ...l.settings, ...part };
    l.settings = next;
    saveSettings(next);
    setSettings(next);
    l.session?.apply(audible(next));
  }, [audible]);
  const leave = useCallback(() => {
    const l = live.current;
    if (l.session) {
      l.session.save();
      l.session.dispose();
      l.session = null;
      setSession(null);
    }
    setWorlds(library.list());
    go("title");
  }, [go, library]);
  /** Opens the gates of a world, new or known. */
  const enter = useCallback(async (id: string, game: Game) => {
    const l = live.current, s = l.settings;
    game.join(0, s.looks[0]);
    if (s.crew > 1) game.join(1, s.looks[1]);
    setShare(0.02);
    go("entering");
    // Lets the loading screen show before the heavy work.
    await new Promise((r) => setTimeout(r, 60));
    try {
      const next = new Session({
        canvas: canvas.current!, overlay: overlay.current!, shelf: shelf!, library,
        pause: (why) => {
          setReason(why === "lost" ? "Manette déconnectée" : "");
          live.current.session?.save();
          go("pause");
        },
        changed: () => redraw((n) => n + 1),
        knock: (seat) => {
          if (phone) return live.current.session!.seat([seat]);
          const g = live.current.session!, free = g.world.heroes.findIndex((h) => !h.here), i = free < 0 ? 1 : free;
          g.join(i, live.current.settings.looks[i], seat);
          change({ crew: 2 });
          toast.show(`${live.current.settings.looks[i].name} arrive`);
        },
        trouble: (text) => toast.show(text, "error"),
      }, id, game, audible(s));
      l.session = next;
      await next.prepare(setShare);
      if (live.current.session !== next) return next.dispose();
      setSession(next);
      next.save();
      setWorlds(library.list());
      next.sound.start();
      next.sound.ui("start");
      go("play");
    } catch (e) {
      console.error(e);
      l.session?.dispose();
      l.session = null;
      go("failed");
    }
  }, [audible, change, go, library, phone, shelf]);
  const begin = (name: string, seed: number, rules: Rules) => void enter(newId(), Game.create(name, seed, rules));
  const open = (e: Entry) => {
    const found = library.read(e.id);
    if (!found) return void toast.show("Ce monde est illisible.", "error");
    if (found.rescued) toast.show("Dernière sauvegarde abîmée : la précédente a été ouverte.");
    void enter(e.id, Game.load(found.world));
  };
  const resume = useCallback(() => {
    const l = live.current, g = l.session;
    if (!g) return;
    const seats = g.hands.map((h) => h.seat);
    // Somebody may have changed pads, places or commands while it was stopped.
    g.seat(seats.every((s) => s.kind === "keys" || seatPad(s).pad) && seats.some((s) => s.kind === "pad") === placesFor(seats.length).some((s) => s.kind === "pad") ? (g.swapped === l.settings.swap || seats.length < 2 ? seats : seats.toReversed()) : undefined);
    setReason("");
    go("play");
  }, [go]);
  const company = () => {
    const g = live.current.session!;
    if (g.hands.length > 1) {
      g.leave(g.halves[1].hero);
      change({ crew: 1 });
    } else {
      const i = Math.max(0, g.world.heroes.findIndex((h) => !h.here)) || (g.world.heroes[0].here ? 1 : 0);
      g.join(i, live.current.settings.looks[i]);
      change({ crew: 2 });
    }
    resume();
  };
  /** An explorer takes a new shape, here and in the worlds to come. */
  const remake = (n: number, look: Look) => {
    const l = live.current, mine = l.session?.world.heroes[n];
    if (mine) mine.look = look;
    change({ looks: l.settings.looks.map((o, k) => (k === n ? look : o)) as [Look, Look] });
  };
  const quit = () => originals.show(null);
  // The memory of a phone is short: a picture that was taken away ends the visit, not the world.
  const lost = () => {
    const l = live.current;
    if (!phone || !l.session) return;
    l.session.save();
    l.session.dispose();
    l.session = null;
    setSession(null);
    setReason("Le téléphone a repris la mémoire de l’image. Votre monde est sauvegardé.");
    go("failed");
  };
  const calls = useRef({ go, resume, lost });
  useLayoutEffect(() => {
    calls.current = { go, resume, lost };
  });
  useEffect(() => watch?.(session, !!shelf), [watch, session, shelf]);

  useEffect(() => {
    let closed = false;
    const l = live.current;
    // A turn later, so that opening and closing at once does not read everything twice.
    const timer = setTimeout(() => void Shelf.load((k) => !closed && setShare(k)).then((s) => {
      if (closed) return;
      setShelf(s);
      calls.current.go("title");
    }, () => !closed && calls.current.go("failed")));
    const playing = () => l.phase === "play" && l.session;
    const down = (e: KeyboardEvent) => (playing() ? l.session!.key(e, true) : void l.held.add(e.code)), up = (e: KeyboardEvent) => (l.session?.key(e, false), l.held.delete(e.code));
    const press = (e: MouseEvent) => playing() && l.session!.click(e, true), release = (e: MouseEvent) => l.session?.click(e, false), move = (e: MouseEvent) => playing() && l.session!.moved(e), wheel = (e: WheelEvent) => playing() && l.session!.wheel(e);
    const menu = (e: Event) => playing() && e.preventDefault(), lock = () => l.session?.lockChanged(), pause = () => {
      if (!playing()) return;
      l.session!.save();
      calls.current.go("pause");
    }, hidden = () => document.visibilityState === "hidden" && pause(), last = () => l.session?.save();
    const view = canvas.current!, gone = () => calls.current.lost();
    // A phone held upright shows nothing of the game: the world waits.
    const upright = matchMedia("(orientation: portrait) and (max-width: 700px)"), stand = () => touch.on && upright.matches && pause();
    upright.addEventListener("change", stand);
    view.addEventListener("webglcontextlost", gone);
    window.addEventListener("keydown", down, true);
    window.addEventListener("keyup", up, true);
    window.addEventListener("mousedown", press, true);
    window.addEventListener("mouseup", release, true);
    window.addEventListener("mousemove", move);
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("contextmenu", menu);
    window.addEventListener("blur", pause);
    window.addEventListener("beforeunload", last);
    document.addEventListener("visibilitychange", hidden);
    document.addEventListener("pointerlockchange", lock);
    return () => {
      closed = true;
      clearTimeout(timer);
      upright.removeEventListener("change", stand);
      view.removeEventListener("webglcontextlost", gone);
      window.removeEventListener("keydown", down, true);
      window.removeEventListener("keyup", up, true);
      window.removeEventListener("mousedown", press, true);
      window.removeEventListener("mouseup", release, true);
      window.removeEventListener("mousemove", move);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("contextmenu", menu);
      window.removeEventListener("blur", pause);
      window.removeEventListener("beforeunload", last);
      document.removeEventListener("visibilitychange", hidden);
      document.removeEventListener("pointerlockchange", lock);
      if (l.session) {
        l.session.save();
        l.session.dispose();
        l.session = null;
      }
      originals.play(false);
    };
  }, []);
  // Music of the menus. The game brings its own.
  const menus = phase !== "loading" && phase !== "failed" && phase !== "entering" && !session, tune = settings.music * loud;
  useEffect(() => {
    if (!menus || !tune) return;
    const band = new Sound(0, tune);
    band.start();
    const timer = setInterval(() => document.visibilityState === "visible" && band.title(0.12), 120);
    return () => {
      clearInterval(timer);
      band.volumes(0, 0);
      setTimeout(() => band.close(), 400);
    };
  }, [menus, tune]);
  // While a menu is open, light up whoever presses something.
  const count = session ? session.hands.length : settings.crew, seats = session ? session.hands.map((h) => h.seat) : placesFor(count, settings.swap && count > 1), key = JSON.stringify(seats);
  useEffect(() => {
    if (!["title", "pause", "options"].includes(phase)) return;
    const l = live.current, hands = (JSON.parse(key) as typeof seats).map((s) => new Hand(s, l.settings.binds));
    const timer = setInterval(() => {
      const next = hands.map((h) => h.busy(l.held));
      setBusy((old) => (next.length !== old.length || next.some((b, i) => b !== old[i]) ? next : old));
    }, 90);
    return () => clearInterval(timer);
  }, [phase, key]);
  useEffect(() => {
    if (phase !== "play") panel.current?.querySelector<HTMLElement>("[data-nav-initial]")?.focus({ preventScroll: true });
  }, [phase]);

  const outside = !session || (OUTSIDE.includes(phase) && phase !== "people"), home = () => go(session ? "pause" : "title"), latest = worlds[0], crew = { seats, busy, icons: settings.icons, binds: settings.binds, looks: session ? session.halves.map((h) => session.world.heroes[h.hero].look) : settings.looks };
  return createPortal(
    <FocusScope
      id="monolith" label="Monolith" modal priority={30} className={touch.on ? "mono touched" : "mono"} animateExit={false}
      onAction={(a) => {
        // In the workshop, each pad speaks for its own half.
        if (phase === "entering" || phase === "people") return true;
        if (a === "back") {
          if (phase === "pause") resume();
          else if (phase === "remap") go("options");
          else if (phase === "create") go(worlds.length ? "worlds" : "title");
          else if (phase === "options") home();
          else if (phase === "worlds") go("title");
          else if (!phone) quit();
          return true;
        }
        if (a === "home" && phase === "pause") {
          resume();
          return true;
        }
      }}
    >
      {outside && <div className="mono-art" data-far={!["title", "loading", "entering"].includes(phase) || undefined} style={{ backgroundImage: `url(${hero})` }} aria-hidden="true" />}
      <canvas ref={canvas} className="mono-view" aria-hidden="true" data-phase={phase} hidden={outside && phase !== "entering"} />
      <div className="mono-overlay" ref={overlay} hidden={phase !== "play"} />
      {session && phase === "play" && session.halves.map((h, i) => createPortal(<Panel desk={session.desks[i]} seat={session.hands[i].seat} binds={settings.binds} icons={settings.icons[h.hero]} chart={session.chart} />, h.slot, `${h.hero}`))}
      {phase !== "play" && (
        <div className={`mono-screen mono-at-${phase}`} ref={panel} data-over={!outside || undefined}>
          {(phase === "loading" || phase === "entering" || phase === "title" || phase === "failed") && <h1>Monolith<small>Beyond the Structure</small></h1>}
          {(phase === "entering" || (phase === "loading" && share > 0)) && <div className="mono-share" role="progressbar" aria-label={phase === "entering" ? "Ouverture du monde" : "Chargement"} aria-valuenow={Math.round(share * 100)}><i style={{ scale: `${share} 1` }} /></div>}
          {phase === "failed" && (
            <>
              <p>{reason || "Le moteur 3D n’a pas pu démarrer sur cet appareil."}</p>
              <div className="mono-actions">{phone ? <button className="main" data-nav-initial onClick={() => location.reload()}>Recharger</button> : <button className="main" data-nav-initial data-sound="back" onClick={quit}>Quitter</button>}</div>
            </>
          )}
          {phase === "title" && (
            <>
              <div className="mono-actions column">
                {latest && <button className="main" data-nav-initial data-sound="launch" onClick={() => open(latest)}>Continuer<small>{latest.name}, {summary(latest).toLowerCase()}</small></button>}
                <button className={latest ? "" : "main"} data-nav-initial={!latest || undefined} data-sound="confirm" onClick={() => go("create")}>Nouveau monde</button>
                {latest && <button onClick={() => go("worlds")}>Mondes</button>}
                {!phone && <button onClick={() => change({ crew: settings.crew > 1 ? 1 : 2 })}>Joueurs<b>{settings.crew}</b></button>}
                <button onClick={() => go("people")}>{phone ? "Explorateur" : "Explorateurs"}</button>
                <button onClick={() => go("options")}>Réglages</button>
                {!phone && <button data-sound="back" onClick={quit}>Quitter</button>}
              </div>
              {!phone && <Crew {...crew} />}
            </>
          )}
          {phase === "worlds" && <Worlds list={worlds} open={open} create={() => go("create")} back={() => go("title")} remove={(e) => { library.remove(e.id); setWorlds(library.list()); }} />}
          {phase === "create" && <Create begin={begin} back={() => go(worlds.length ? "worlds" : "title")} />}
          {phase === "people" && shelf && (
            <People
              makers={seats.map((seat, i) => {
                const n = session ? session.halves[i].hero : i;
                return { hero: n, seat, icons: settings.icons[n], look: session ? session.world.heroes[n].look : settings.looks[n] };
              })}
              shelf={shelf} binds={settings.binds} held={held} sound={settings.sound * loud} rumble={settings.rumble} save={remake} done={() => { session?.save(); home(); }}
            />
          )}
          {phase === "options" && <Options value={settings} seats={seats} grade={session?.grade} change={change} remap={() => go("remap")} back={home} phone={phone} />}
          {phase === "remap" && <Remap value={settings} seats={seats} change={change} back={() => go("options")} />}
          {phase === "pause" && session && (
            <>
              <h2>{reason || "Pause"}</h2>
              <p className="mono-lead">{session.world.name}, jour {Math.floor(session.world.day) + 1}, {hourText(session.world)}</p>
              <div className="mono-actions column">
                <button className="main" data-nav-initial onClick={resume}>Reprendre</button>
                <button onClick={() => session.save() && toast.show("Partie sauvegardée")}>Sauvegarder</button>
                {!phone && <button onClick={company}>{session.hands.length > 1 ? `${session.world.heroes[session.halves[1].hero].look.name} s’en va` : "Jouer à deux"}</button>}
                <button onClick={() => go("people")}>{seats.length > 1 ? "Explorateurs" : "Explorateur"}</button>
                <button onClick={() => go("options")}>Réglages</button>
                <button data-sound="back" onClick={leave}>Sauvegarder et quitter</button>
              </div>
              <Crew {...crew} wide />
            </>
          )}
        </div>
      )}
    </FocusScope>,
    document.body,
  );
}
