import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { controllerLabel } from "../../controllerIdentity";
import { useHardwareDialog } from "../../controllerEditor";
import { useControllers } from "../../controllers";
import { FocusScope } from "../../navigation/FocusScope";
import { originals } from "../../originals";
import { usePreferences } from "../../preferences";
import { playRumble } from "../../rumble";
import { toast } from "../../toast";
import { STEP, createWorld, retreat, step, summary, type GameEvent } from "./engine";
import { LEVELS, type Biome } from "./levels";
import { Scene } from "./scene";
import { pausePressed, readSeat, seatKeys, seatPad, seatsFor, type Mode, type Seat } from "./seats";
import { Sound } from "./sound";
import "./leFil.css";

type Phase = "title" | "play" | "pause" | "end";
type Result = ReturnType<typeof summary>;
interface Save {
  /** Highest chapter open so far. */
  open: number;
  best: (Result | null)[];
}
const key = "xeeron.lefil.v2";
function loadSave(): Save {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    if (saved && Number.isInteger(saved.open) && Array.isArray(saved.best))
      return {
        open: Math.max(0, Math.min(LEVELS.length - 1, saved.open)),
        best: LEVELS.map((_, i) => {
          const r = saved.best[i];
          return r && ["time", "stars", "bloom", "snaps", "falls"].every((k) => Number.isFinite(r[k])) ? r : null;
        }),
      };
  } catch { /* An unreadable save starts afresh. */ }
  return { open: 0, best: LEVELS.map(() => null) };
}
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
/** What both hands feel. */
const RUMBLES: Partial<Record<GameEvent["type"], [strength: number, ms: number]>> = {
  snap: [0.85, 240], win: [0.7, 400], link: [0.4, 120], lamp: [0.4, 120], open: [0.35, 110], crystal: [0.4, 130],
  catch: [0.8, 220], bounce: [0.65, 150], hurt: [1, 420], slam: [0.55, 150], ray: [0.5, 140], nova: [1, 380], shield: [0.6, 220], calm: [0.8, 600],
};

const EMBLEMS: Record<Biome, ReactNode> = {
  garden: <><circle cx="12" cy="9" r="2.4" /><path d="M12 6.6a2.6 2.6 0 1 0-2.4 2.4M12 6.6a2.6 2.6 0 1 1 2.4 2.4M9.6 9A2.6 2.6 0 1 0 12 11.4M14.4 9A2.6 2.6 0 1 1 12 11.4M12 13v8M12 18c-3 0-4-1.5-4-3" /></>,
  moth: <><path d="M12 8v10M12 9C10 4 4 3 3 6s2 6 9 5M12 9c2-5 8-6 9-3s-2 6-9 5M12 12c-5 0-7 3-5 5s4 0 5-3M12 12c5 0 7 3 5 5s-4 0-5-3M12 8l-2-4M12 8l2-4" /></>,
  glass: <><path d="M4 21V11a8 8 0 0 1 16 0v10ZM12 3v18M4 12h16M6.5 5.5 12 12l5.5-6.5" /></>,
  clock: <><circle cx="12" cy="12" r="8" /><path d="M12 7v5l3.5 2M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.3 1.3M17.7 17.7 19 19M19 5l-1.3 1.3M6.3 17.7 5 19" /></>,
  tower: <><path d="M8 21V9l4-6 4 6v12ZM5 21h14M12 11v3M12 17v4" /></>,
  eclipse: <><circle cx="12" cy="12" r="5" fill="currentColor" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8" /></>,
};
const Icon = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

function Commands({ seat, name }: { seat: Seat; name: "Braise" | "Brume" }) {
  const keys = seatKeys(seat);
  return (
    <section className={`fil-seat ${name === "Braise" ? "ember" : "mist"}`} aria-label={`${name}, ${seat.kind === "keys" ? "clavier" : controllerLabel(seat.name)}`}>
      <span className="fil-dot" aria-hidden="true" />
      <dl>
        {([["Bouger", keys.move, <path key="m" d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4" />],
          ["Sauter", keys.jump, <path key="j" d="M4 20c2-13 14-13 16 0M12 3v0M8 6l4-4 4 4" />],
          ["S’accrocher", keys.grip, <path key="g" d="M12 2v5M7 12a5 5 0 1 1 10 0 5 5 0 0 1-10 0M12 17v5" />]] as const).map(([label, value, icon]) => (
          <div key={label}><dt aria-label={label} title={label}><Icon>{icon}</Icon></dt><dd><kbd>{value}</kbd></dd></div>
        ))}
      </dl>
    </section>
  );
}
function Score({ result, id }: { result: Result; id: number }) {
  const total = LEVELS[id].stars.length;
  return (
    <ul className="fil-score">
      {total > 0 && <li className="stars" aria-label={`${result.stars} étoiles sur ${total}`}><Icon><path fill="currentColor" d="m12 3 2.7 5.7 6.3.9-4.5 4.4 1 6.2L12 17.2 6.5 20.2l1-6.2L3 9.6l6.3-.9Z" /></Icon>{result.stars}<small>/{total}</small></li>}
      {total > 0 && <li aria-label={`${result.bloom} % de fleurs`}><Icon>{EMBLEMS.garden}</Icon>{result.bloom}<small>%</small></li>}
      <li aria-label={`Temps ${clock(result.time)}`}><Icon><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3 2" /></Icon>{clock(result.time)}</li>
      <li aria-label={`Fil cassé ${result.snaps} fois`}><Icon><path d="M2 14c3-5 5 1 8-4M14 14c3 3 5-4 8-3M11 5l1 3M15 6l-1.5 2.5" /></Icon>{result.snaps}</li>
    </ul>
  );
}

export default function LeFil({ soundEnabled }: { soundEnabled: boolean }) {
  useHardwareDialog(); // A second pad joins the game, not the profile prompt.
  useControllers(); // Refresh the seats shown when a pad connects.
  const prefs = usePreferences();
  const [options] = useState(() => ({
    volume: soundEnabled ? prefs.volume / 100 : 0,
    calm: prefs.reducedMotion || matchMedia("(prefers-reduced-motion: reduce)").matches,
  }));
  const [save, setSave] = useState(loadSave);
  const [chapter, setChapter] = useState(save.open);
  const [phase, setPhase] = useState<Phase>("title");
  const [mode, setMode] = useState<Mode>("duo");
  const [result, setResult] = useState<Result | null>(null);
  const [record, setRecord] = useState(false);
  const [stuck, setStuck] = useState(false);
  const [preview, setPreview] = useState<Mode>("duo");
  const [run, setRun] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [first] = useState(() => createWorld(save.open));
  const game = useRef({
    world: first, seats: seatsFor("duo"), phase: "title" as Phase,
    held: new Set<string>(), sound: null as Sound | null,
  });

  const enter = (next: Phase) => {
    const g = game.current;
    g.phase = next;
    g.held.clear();
    originals.play(next === "play");
    if (next === "play") g.sound?.start();
    if (next === "pause") {
      g.sound?.pause();
      setStuck(g.world.falls > 2 || g.world.time > 240);
    }
    setPhase(next);
  };
  const choose = (id: number) => {
    if (id === chapter) return;
    game.current.world = createWorld(id);
    setChapter(id);
  };
  const begin = (chosen: Mode, id = chapter) => {
    const g = game.current;
    g.world = createWorld(id);
    g.seats = seatsFor(chosen);
    setChapter(id);
    setMode(chosen);
    setRun((n) => n + 1);
    enter("play");
  };
  const resume = () => {
    game.current.seats = seatsFor(mode);
    enter("play");
  };
  const menu = (id = chapter) => {
    game.current.world = createWorld(id);
    game.current.sound?.pause();
    setChapter(id);
    enter("title");
  };
  const quit = () => originals.show(false);
  const store = (next: Save) => {
    setSave(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      toast.error("Progression non enregistrée. Stockage indisponible.");
    }
  };
  const reach = (id: number) => Math.max(save.open, Math.min(LEVELS.length - 1, id));
  const skip = () => {
    store({ ...save, open: reach(chapter + 1) });
    begin(mode, chapter + 1);
  };
  const controls = useRef({ enter, finish: (() => {}) as (done: Result) => void });
  useLayoutEffect(() => {
    controls.current = {
      enter,
      finish(done) {
        const best = save.best[chapter];
        const points = (r: Result) => r.stars * 3 + r.bloom - r.time / 1000;
        const improved = !best || points(done) > points(best);
        store({ open: reach(chapter + 1), best: save.best.map((b, i) => (i === chapter && improved ? done : b)) });
        setRecord(improved && !!best);
        setResult(done);
        enter("end");
      },
    };
  });

  useEffect(() => {
    const g = game.current;
    const scene = new Scene(canvas.current!, options.calm);
    const sound = (g.sound = new Sound(options.volume));
    scene.resize();
    const observer = new ResizeObserver(() => scene.resize());
    observer.observe(canvas.current!);
    let frame = 0, last = performance.now(), spare = 0, wonFor = 0, slow = 0;
    const strained = [0, 0];
    const rumble = (who: number, strength: number, duration: number) => {
      const seat = g.seats[who];
      const { pad, device } = seatPad(seat);
      if (!device?.config.vibration) return;
      const level = Math.min(1, strength);
      void playRumble(device, pad, { duration, strongMagnitude: level, weakMagnitude: level * 0.8 }).catch(() => {});
    };
    const feel = (e: GameEvent) => {
      const both = RUMBLES[e.type];
      if (both) [0, 1].forEach((i) => rumble(i, both[0], both[1]));
      else if (e.type === "hit" || e.type === "freeze" || (e.type === "grip" && e.power)) rumble(e.who!, 0.45, 120);
      if (!options.calm && (e.type === "hurt" || e.type === "calm")) slow = e.type === "calm" ? 1.1 : 0.7;
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const real = Math.min(0.05, (now - last) / 1000);
      last = now;
      slow = Math.max(0, slow - real);
      // The strongest moments hang in the air.
      const dt = g.phase === "play" && slow > 0 ? real * 0.3 : real;
      const w = g.world;
      if (g.phase === "play") {
        const lost = g.seats.some((s) => s.kind === "pad" && !seatPad(s).pad);
        if (lost || g.seats.some(pausePressed)) {
          if (lost) toast.show("Manette déconnectée");
          if (!w.won) controls.current.enter("pause");
        } else {
          const inputs = [readSeat(g.seats[0], g.held), readSeat(g.seats[1], g.held)] as const;
          spare += dt;
          while (spare >= STEP) {
            spare -= STEP;
            step(w, inputs);
            for (const e of w.events) {
              scene.react(e);
              sound.react(e);
              feel(e);
            }
          }
          // The pull of the thread is felt in both hands before it gives way.
          if (w.linked && w.tension > 0.22)
            strained.forEach((at, i) => {
              if (now - at < 190) return;
              strained[i] = now;
              rumble(i, 0.14 + (w.tension - 0.22) * 1.1, 170);
            });
          sound.tick(w, (w.lights[0].x + w.lights[1].x) / 2);
        }
        wonFor = w.won ? wonFor + real : 0;
        if (wonFor > 3) controls.current.finish(summary(w));
      } else if (g.phase === "end") sound.tick(w);
      scene.title = g.phase === "title";
      scene.keys = [seatKeys(g.seats[0]), seatKeys(g.seats[1])];
      scene.draw(w, dt, g.phase === "play" && !w.won && w.fading <= 0 ? spare : 0);
    };
    frame = requestAnimationFrame(loop);

    // Capture before the menus: during a game the keyboard belongs to the players.
    const down = (e: KeyboardEvent) => {
      if (g.phase !== "play" || e.ctrlKey || e.altKey || e.metaKey) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.repeat) return;
      if (e.code === "Escape" || e.code === "KeyP") {
        if (!g.world.won) controls.current.enter("pause");
      } else g.held.add(e.code);
    };
    const up = (e: KeyboardEvent) => g.held.delete(e.code);
    const blur = () => {
      if (g.phase === "play" && !g.world.won) controls.current.enter("pause");
    };
    window.addEventListener("keydown", down, true);
    window.addEventListener("keyup", up, true);
    window.addEventListener("blur", blur);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      sound.close();
      originals.play(false);
      window.removeEventListener("keydown", down, true);
      window.removeEventListener("keyup", up, true);
      window.removeEventListener("blur", blur);
    };
  }, [options]);

  // Each panel starts on its main action.
  useEffect(() => {
    if (phase !== "play")
      panel.current?.querySelector<HTMLElement>("[data-nav-initial]")?.focus({ preventScroll: true });
  }, [phase]);

  const shown = seatsFor(phase === "title" ? preview : mode), level = LEVELS[chapter], last = chapter === LEVELS.length - 1;
  const seats = <div className="fil-seats"><Commands seat={shown[0]} name="Braise" /><Commands seat={shown[1]} name="Brume" /></div>;
  return createPortal(
    <FocusScope
      id="le-fil" label="Le Fil" modal priority={30} className="fil" animateExit={false}
      onAction={(a) => {
        if (a === "back") {
          if (phase === "pause") resume();
          else if (phase === "end") menu();
          else if (phase === "title") quit();
          return true;
        }
        if (a === "home" && phase === "pause") {
          resume();
          return true;
        }
      }}
    >
      <canvas ref={canvas} aria-hidden="true" data-phase={phase} data-chapter={chapter} />
      {phase !== "play" && (
        <div className={`fil-panel fil-${phase}`} ref={panel}>
          {phase === "title" && (
            <>
              <h1>Le Fil</h1>
              <div className="fil-chapters" role="group" aria-label="Chapitres" style={{ "--done": save.open / (LEVELS.length - 1) } as CSSProperties}>
                {LEVELS.map((l, i) => (
                  <button key={l.name} className={`fil-chapter ${l.biome}${l.boss ? " boss" : ""}`} aria-label={l.name} aria-pressed={i === chapter}
                    disabled={i > save.open} data-chapter={i} onFocus={() => choose(i)} onClick={() => begin(preview, i)}>
                    <Icon>{EMBLEMS[l.biome]}</Icon>
                  </button>
                ))}
              </div>
              <div className="fil-chosen">
                <h2 aria-live="polite">{level.name}</h2>
                {save.best[chapter] && <Score result={save.best[chapter]!} id={chapter} />}
              </div>
              <div className="fil-actions">
                <button className="fil-main" data-nav-initial data-sound="confirm" onFocus={() => setPreview("duo")} onClick={() => begin("duo")}>À deux</button>
                <button onFocus={() => setPreview("solo")} onClick={() => begin("solo")}>Seul</button>
                <button data-sound="back" onClick={quit}>Retour</button>
              </div>
              {seats}
            </>
          )}
          {phase === "pause" && (
            <>
              <h1>Pause</h1>
              <div className="fil-actions column">
                <button className="fil-main" data-nav-initial onClick={resume}>Reprendre</button>
                {!level.boss && <button onClick={() => { retreat(game.current.world); resume(); }}>Dernière lampe</button>}
                <button onClick={() => begin(mode)}>Recommencer</button>
                {stuck && !last && <button onClick={skip}>Passer ce chapitre</button>}
                <button onClick={() => menu()}>Chapitres</button>
                <button data-sound="back" onClick={quit}>Quitter le jeu</button>
              </div>
              {seats}
            </>
          )}
          {phase === "end" && result && (
            <>
              <h1>{last ? "La lune est réveillée" : level.name}</h1>
              <Score result={result} id={chapter} />
              {record && <p className="fil-record">Record</p>}
              <div className="fil-actions">
                {!last && <button className="fil-main" data-nav-initial data-sound="confirm" onClick={() => begin(mode, chapter + 1)}>Suite</button>}
                <button className={last ? "fil-main" : ""} data-nav-initial={last || undefined} onClick={() => menu()}>Chapitres</button>
                <button onClick={() => begin(mode)}>Rejouer</button>
              </div>
            </>
          )}
        </div>
      )}
      {phase === "play" && <p className="fil-card" key={run} aria-hidden="true">{level.name}</p>}
    </FocusScope>,
    document.body,
  );
}
