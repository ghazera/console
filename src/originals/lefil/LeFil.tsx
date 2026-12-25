import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { controllerLabel } from "../../controllerIdentity";
import { useHardwareDialog } from "../../controllerEditor";
import { useControllers } from "../../controllers";
import { Glyph } from "../../icons";
import { FocusScope } from "../../navigation/FocusScope";
import { originals } from "../../originals";
import { usePreferences } from "../../preferences";
import { playRumble } from "../../rumble";
import { toast } from "../../toast";
import { detectPadKind } from "../../useConsoleInput";
import { STEP, createWorld, retreat, step, summary } from "./engine";
import { level } from "./level";
import { Scene } from "./scene";
import { pausePressed, readSeat, seatPad, seatsFor, type Mode, type Seat } from "./seats";
import { Sound } from "./sound";
import "./leFil.css";

type Phase = "title" | "play" | "pause" | "end";
type Result = ReturnType<typeof summary>;
const key = "xeeron.lefil.v1";
function savedBest(): Result | null {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    return saved && ["time", "stars", "bloom", "snaps", "falls"].every((k) => Number.isFinite(saved[k])) ? saved : null;
  } catch {
    return null;
  }
}
const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)} min ${String(Math.floor(seconds % 60)).padStart(2, "0")} s`;

function Commands({ seat, name }: { seat: Seat; name: string }) {
  const keyboard = seat.kind === "keys";
  const kind = keyboard ? "generic" : detectPadKind(seat.name);
  const sony = kind === "playstation";
  let move = "Stick gauche", jump = <Glyph btn="a" kind={kind} />, grip = <Glyph btn="x" kind={kind} />;
  let where = keyboard ? "Clavier" : controllerLabel(seat.name);
  if (seat.kind === "keys") {
    const right = seat.keys === "right";
    move = right ? "Flèches ← →" : "Q / D";
    jump = <kbd>{right ? "↑" : "Z"}</kbd>;
    grip = <kbd>{right ? "Entrée" : "Espace"}</kbd>;
    if (seat.keys === "both") where = "Clavier · ZQSD ou flèches";
  } else if (seat.half) {
    const right = seat.half === "right";
    move = right ? "Stick droit" : "Stick gauche";
    const n = right ? 1 : 0;
    jump = <kbd>{(sony ? ["L1", "R1"] : ["LB", "RB"])[n]}</kbd>;
    grip = <kbd>{(sony ? ["L2", "R2"] : ["LT", "RT"])[n]}</kbd>;
  }
  return (
    <section className={`fil-seat ${name === "Braise" ? "ember" : "mist"}`} aria-label={name}>
      <h3>{name}</h3>
      <p>{where}</p>
      <dl>
        <div><dt>Bouger</dt><dd>{move}</dd></div>
        <div><dt>Sauter</dt><dd>{jump}</dd></div>
        <div><dt>S’accrocher</dt><dd>{grip}</dd></div>
      </dl>
    </section>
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
  const [phase, setPhase] = useState<Phase>("title");
  const [mode, setMode] = useState<Mode>("duo");
  const [best, setBest] = useState(savedBest);
  const [result, setResult] = useState<Result | null>(null);
  const [record, setRecord] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const game = useRef({
    world: createWorld(), seats: seatsFor("duo"), phase: "title" as Phase,
    held: new Set<string>(), sound: null as Sound | null,
  });

  const enter = (next: Phase) => {
    const g = game.current;
    g.phase = next;
    g.held.clear();
    originals.play(next === "play");
    if (next === "play") g.sound?.start();
    if (next === "pause") g.sound?.pause();
    setPhase(next);
  };
  const begin = (chosen: Mode) => {
    const g = game.current;
    g.world = createWorld();
    g.seats = seatsFor(chosen);
    setMode(chosen);
    enter("play");
  };
  const resume = () => {
    game.current.seats = seatsFor(mode);
    enter("play");
  };
  const quit = () => originals.show(false);
  const controls = useRef({ enter, finish: (() => {}) as (done: Result) => void });
  useLayoutEffect(() => {
    controls.current = {
      enter,
      finish(done) {
        const improved = !best || done.stars + done.bloom > best.stars + best.bloom
          || (done.stars + done.bloom === best.stars + best.bloom && done.time < best.time);
        if (improved) {
          setBest(done);
          try {
            localStorage.setItem(key, JSON.stringify(done));
          } catch {
            toast.error("Record non enregistré. Stockage indisponible.");
          }
        }
        setRecord(improved);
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
    let frame = 0, last = performance.now(), spare = 0, wonFor = 0;
    const strained = [0, 0];
    const rumble = (who: number, strength: number, duration: number) => {
      const seat = g.seats[who];
      const { pad, device } = seatPad(seat);
      if (!device?.config.vibration) return;
      const level = Math.min(1, strength);
      void playRumble(device, pad, { duration, strongMagnitude: level, weakMagnitude: level * 0.8 }).catch(() => {});
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = g.world;
      if (g.phase === "play") {
        const lost = g.seats.some((s) => s.kind === "pad" && !seatPad(s).pad);
        if (lost || g.seats.some(pausePressed)) {
          if (lost) toast.show("Manette déconnectée · partie en pause");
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
              if (e.type === "snap" || e.type === "win") [0, 1].forEach((i) => rumble(i, 0.85, 240));
              else if (e.type === "link" || e.type === "lamp") [0, 1].forEach((i) => rumble(i, 0.4, 120));
              else if (e.type === "hit" || (e.type === "grip" && e.power)) rumble(e.who!, 0.45, 120);
            }
          }
          // The pull of the thread is felt in both hands before it gives way.
          if (w.linked && w.tension > 0.22)
            strained.forEach((at, i) => {
              if (now - at < 190) return;
              strained[i] = now;
              rumble(i, 0.14 + (w.tension - 0.22) * 1.1, 170);
            });
          sound.tick(w);
        }
        wonFor = w.won ? wonFor + dt : 0;
        if (wonFor > 3.6) controls.current.finish(summary(w));
      } else if (g.phase === "end") sound.tick(w);
      scene.title = g.phase === "title";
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

  const duo = seatsFor("duo"), solo = seatsFor("solo");
  const [preview, setPreview] = useState<Mode>("duo");
  const shown = phase === "title" ? (preview === "duo" ? duo : solo) : seatsFor(mode);
  return createPortal(
    <FocusScope
      id="le-fil" label="Le Fil" modal priority={30} className="fil" animateExit={false}
      onAction={(a) => {
        if (a === "back") {
          if (phase === "pause") resume();
          else if (phase !== "play") quit();
          return true;
        }
        if (a === "home" && phase === "pause") {
          resume();
          return true;
        }
      }}
    >
      <canvas ref={canvas} aria-hidden="true" data-phase={phase} />
      {phase !== "play" && (
        <div className={`fil-panel fil-${phase}`} ref={panel}>
          {phase === "title" && (
            <>
              <p className="fil-origin">Original Xeeron</p>
              <h1>Le Fil</h1>
              <p className="fil-story">
                La lune s’est endormie, et le jardin avec elle. Braise et Brume n’ont qu’un fil pour aller la réveiller, ensemble.
              </p>
              <div className="fil-seats"><Commands seat={shown[0]} name="Braise" /><Commands seat={shown[1]} name="Brume" /></div>
              <p className="fil-tip">Accroché, tirez vers le bas pour remonter l’autre. Si le fil casse, retrouvez-vous vite.</p>
              <div className="fil-actions">
                <button className="fil-main" data-nav-initial data-sound="confirm" onFocus={() => setPreview("duo")} onClick={() => begin("duo")}>Jouer à deux</button>
                <button onFocus={() => setPreview("solo")} onClick={() => begin("solo")}>Seul, deux sticks</button>
                <button data-sound="back" onClick={quit}>Retour</button>
              </div>
              {best && <p className="fil-best">Meilleure partie : {best.stars} étoiles sur {level.stars.length}, jardin réveillé à {best.bloom} %, {clock(best.time)}</p>}
            </>
          )}
          {phase === "pause" && (
            <>
              <h1>Pause</h1>
              <div className="fil-seats"><Commands seat={shown[0]} name="Braise" /><Commands seat={shown[1]} name="Brume" /></div>
              <div className="fil-actions column">
                <button className="fil-main" data-nav-initial onClick={resume}>Reprendre</button>
                <button onClick={() => { retreat(game.current.world); resume(); }}>Revenir à la dernière lampe</button>
                <button onClick={() => begin(mode)}>Recommencer</button>
                <button data-sound="back" onClick={quit}>Quitter le jeu</button>
              </div>
            </>
          )}
          {phase === "end" && result && (
            <>
              <h1>La lune est réveillée</h1>
              {record && <p className="fil-origin">Votre meilleure partie</p>}
              <dl className="fil-results">
                <div><dt>Étoiles</dt><dd>{result.stars} / {level.stars.length}</dd></div>
                <div><dt>Jardin réveillé</dt><dd>{result.bloom} %</dd></div>
                <div><dt>Temps</dt><dd>{clock(result.time)}</dd></div>
                <div><dt>Fil cassé</dt><dd>{result.snaps} fois</dd></div>
                <div><dt>Chutes</dt><dd>{result.falls}</dd></div>
              </dl>
              <div className="fil-actions">
                <button className="fil-main" data-nav-initial onClick={() => begin(mode)}>Rejouer</button>
                <button data-sound="back" onClick={quit}>Retour à l’accueil</button>
              </div>
            </>
          )}
        </div>
      )}
      {phase === "play" && <p className="fil-hint">Pause : <kbd>{shown.some((s) => s.kind === "pad") ? (shown.some((s) => s.kind === "pad" && detectPadKind(s.name) === "playstation") ? "Options" : "Start") : "Échap"}</kbd></p>}
    </FocusScope>,
    document.body,
  );
}
