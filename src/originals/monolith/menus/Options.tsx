// Settings, and the page where every command can be moved to another button.
import { useEffect, useRef, useState } from "react";
import { originals } from "../../../originals";
import { button, FAMILIES, familyOf, seatPad, seatsFor, type Icons, type Seat } from "../../common/pads";
import { ACTION_IDS, ACTIONS, DEFAULTS, glyph, keyGlyph, WAYS, type Action, type KeyAction } from "../input";
import type { Grade, Settings } from "../settings";
import { Dial } from "./parts";
import { cycle } from "./words";

const GRADES: Record<Grade, string> = { auto: "Auto", low: "Légère", medium: "Moyenne", high: "Haute", ultra: "Maximale" };
const pct = (v: number) => (v ? `${Math.round(v * 100)} %` : "Coupé");
const LEVELS = [0, 0.15, 0.3, 0.5, 0.7, 0.9, 1];
const step = (v: number) => LEVELS.find((o) => o > v + 0.01) ?? 0;
const yes = (v: boolean) => (v ? "Oui" : "Non");
export function Options({ value: s, seats, grade, change, remap, back, phone }: { value: Settings; seats: Seat[]; grade?: string; change: (part: Partial<Settings>) => void; remap: () => void; back: () => void; phone?: boolean }) {
  const at = <T,>(pair: [T, T], i: number, v: T) => pair.map((o, k) => (k === i ? v : o)) as [T, T];
  return (
    <>
      <h2>Réglages</h2>
      <div className="mono-settings">
        <section>
          <h3>Image</h3>
          <Dial initial name="Qualité" onClick={() => change({ grade: cycle(["auto", "low", "medium", "high", "ultra"] as const, s.grade) })}>{GRADES[s.grade]}{s.grade === "auto" && grade ? `, ${GRADES[grade as Grade].toLowerCase()}` : ""}</Dial>
          {!phone && <Dial name="Écran partagé" onClick={() => change({ split: s.split === "vertical" ? "horizontal" : "vertical" })}>{s.split === "vertical" ? "Côte à côte" : "L’un sur l’autre"}</Dial>}
          <Dial name="Luminosité" onClick={() => change({ bright: cycle([0.8, 1, 1.2, 1.4], s.bright) })}>{pct(s.bright)}</Dial>
          <Dial name="Secousses" onClick={() => change({ sway: cycle([0, 0.5, 1], s.sway) })}>{pct(s.sway)}</Dial>
          <Dial name="Images par seconde" onClick={() => change({ cap: s.cap ? 0 : 30 })}>{s.cap || "Écran"}</Dial>
        </section>
        <section>
          <h3>Son</h3>
          <Dial name="Sons" onClick={() => change({ sound: step(s.sound) })}>{pct(s.sound)}</Dial>
          <Dial name="Musique" onClick={() => change({ music: step(s.music) })}>{pct(s.music)}</Dial>
          <h3>Jeu</h3>
          <Dial name="Conseils" onClick={() => change({ hints: !s.hints })}>{yes(s.hints)}</Dial>
          {!phone && <Dial name="Vibrations" onClick={() => change({ rumble: !s.rumble })}>{yes(s.rumble)}</Dial>}
          {!phone && <Dial name="Places inversées" onClick={() => change({ swap: !s.swap })}>{yes(s.swap)}</Dial>}
        </section>
        {seats.map((seat, i) => (
          <section key={i}>
            <h3>{s.looks[i].name}</h3>
            <Dial name="Regard" onClick={() => change({ speed: at(s.speed, i, cycle([0.5, 0.75, 1, 1.35, 1.8], s.speed[i])) })}>{pct(s.speed[i])}</Dial>
            <Dial name="Axe vertical" onClick={() => change({ flip: at(s.flip, i, !s.flip[i]) })}>{s.flip[i] ? "Inversé" : "Normal"}</Dial>
            {seat.kind === "pad" && <Dial name="Touches" onClick={() => change({ icons: at(s.icons, i, cycle(["auto", "playstation", "xbox", "switch"] as Icons[], s.icons[i])) })}>{s.icons[i] === "auto" ? `Auto, ${FAMILIES[familyOf(seat)]}` : FAMILIES[s.icons[i] as keyof typeof FAMILIES]}</Dial>}
          </section>
        ))}
      </div>
      <div className="mono-actions">
        {seats.some((o) => o.kind !== "touch") && <button onClick={remap}>Commandes</button>}
        <button data-sound="back" onClick={back}>Retour</button>
      </div>
    </>
  );
}
type Wait = { on: "pad"; action: Action } | { on: "keys"; action: KeyAction };
/** Press the button you want: whoever had it takes the old one. */
export function Remap({ value: s, seats, change, back }: { value: Settings; seats: Seat[]; change: (part: Partial<Settings>) => void; back: () => void }) {
  const [wait, setWait] = useState<Wait | null>(null), root = useRef<HTMLDivElement>(null), latest = useRef(s);
  useEffect(() => {
    latest.current = s;
  }, [s]);
  const pad = seats.find((o) => o.kind === "pad") ?? seatsFor(1)[0], family = familyOf(pad, s.icons[Math.max(0, seats.indexOf(pad))]);
  useEffect(() => {
    if (!wait) return;
    originals.play(true); // The console leaves the buttons to this page.
    let frame = 0, free = false, left = 6000, last = performance.now();
    const done = () => {
      setWait(null);
    }, set = <K extends string, V>(all: Record<K, V>, key: K, v: V) => {
      const next = { ...all }, other = (Object.keys(all) as K[]).find((k) => all[k] === v && k !== key);
      if (other) next[other] = all[key];
      next[key] = v;
      return next;
    };
    const key = (code: string) => {
      if (wait.on !== "keys") return code === "Escape" && done();
      const { binds } = latest.current;
      if (code !== "Escape" || wait.action === "pause") change({ binds: { ...binds, keys: set(binds.keys, wait.action, code) } });
      done();
    };
    const down = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) key(e.code);
    }, click = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (wait.on === "keys") key(`Mouse${e.button}`);
      else done();
    }, quiet = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
    };
    const look = (now: number) => {
      frame = requestAnimationFrame(look);
      left -= now - last;
      last = now;
      if (left < 0) return done();
      const held = seatsFor(4).filter((o) => o.kind === "pad").flatMap((o) => (seatPad(o).pad?.buttons ?? []).flatMap((b, i) => (b.pressed || b.value > 0.5 ? [i] : [])));
      if (!held.length) free = true;
      else if (free) {
        if (wait.on === "pad" && held[0] < 16) {
          const { binds } = latest.current;
          change({ binds: { ...binds, pad: set(binds.pad, wait.action, held[0]) } });
        }
        done();
      }
    };
    // The press that opened this must not answer it.
    const timer = setTimeout(() => {
      window.addEventListener("keydown", down, true);
      window.addEventListener("mousedown", click, true);
      window.addEventListener("click", quiet, true);
      window.addEventListener("contextmenu", quiet, true);
      frame = requestAnimationFrame(look);
    }, 60);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", down, true);
      window.removeEventListener("mousedown", click, true);
      // The click that ends a choice comes after its press.
      setTimeout(() => {
        window.removeEventListener("click", quiet, true);
        window.removeEventListener("contextmenu", quiet, true);
      }, 60);
      originals.play(false);
    };
  }, [wait, change]);
  const ways = Object.keys(WAYS) as (keyof typeof WAYS)[], keysOf = (a: KeyAction) => <span dangerouslySetInnerHTML={{ __html: keyGlyph(s.binds.keys[a]) }} />, asking = (on: "pad" | "keys", a: string) => wait?.on === on && wait.action === a;
  return (
    <>
      <h2>Commandes</h2>
      <div className="mono-remap" ref={root} data-waiting={!!wait || undefined}>
        {[...ways, ...ACTION_IDS].map((a, i) => (
          <div key={a}>
            <span>{a in WAYS ? WAYS[a as keyof typeof WAYS] : ACTIONS[a as Action]}</span>
            {a in WAYS ? <i dangerouslySetInnerHTML={{ __html: pad.kind === "pad" ? glyph(pad, "move", s.binds, s.icons[0]) : "" }} /> : <button aria-label={`Manette, ${ACTIONS[a as Action]}`} data-nav-initial={i === ways.length || undefined} className={asking("pad", a) ? "on" : ""} onClick={() => setWait({ on: "pad", action: a as Action })}>{asking("pad", a) ? "…" : <span dangerouslySetInnerHTML={{ __html: s.binds.pad[a as Action] === 8 || s.binds.pad[a as Action] === 9 ? glyph(pad.kind === "pad" ? pad : { kind: "pad", index: 0, name: "" }, a as Action, s.binds, family) : button(s.binds.pad[a as Action], family) }} />}</button>}
            <button aria-label={`Clavier, ${a in WAYS ? WAYS[a as keyof typeof WAYS] : ACTIONS[a as Action]}`} className={asking("keys", a) ? "on" : ""} onClick={() => setWait({ on: "keys", action: a })}>{asking("keys", a) ? "…" : keysOf(a)}</button>
          </div>
        ))}
      </div>
      <p className="mono-ask" aria-live="polite">{wait ? (wait.on === "pad" ? "Appuyez sur la manette" : "Appuyez sur une touche ou un bouton de souris") : ""}</p>
      <div className="mono-actions">
        <button onClick={() => change({ binds: { pad: { ...DEFAULTS.pad }, keys: { ...DEFAULTS.keys } } })}>Par défaut</button>
        <button data-sound="back" onClick={back}>Retour</button>
      </div>
    </>
  );
}
