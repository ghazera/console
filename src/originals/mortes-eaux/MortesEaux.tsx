import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { controllerLabel } from "../../controllerIdentity";
import { useHardwareDialog } from "../../controllerEditor";
import { useControllers } from "../../controllers";
import { FocusScope } from "../../navigation/FocusScope";
import { originals } from "../../originals";
import { usePreferences } from "../../preferences";
import { playRumble } from "../../rumble";
import { toast } from "../../toast";
import { after, fresh, loadCampaign, loadOptions, nicknames, OPTIONS, SAVE, type Campaign, type Options } from "./campaign";
import { Chart } from "./Chart";
import { Coin } from "./Coin";
import { nightAt, placeOf, residentsAt, RESIDENTS, STORY, TIDES, WEATHERS, weatherOf } from "./defs";
import { FAMILIES, familyOf, glyph, type Icons, type Part } from "./glyphs";
import type { PlaceId } from "./hotel";
import { Hud } from "./hud";
import { Hand, pausePressed, seatPad, seatsFor, type Seat } from "./seats";
import { Shop, type Buy } from "./Shop";
import { createWorld, DT, step, type Happening, type World } from "./sim";
import { Sound } from "./sound";
import { Stage, storm, TINTS, type Rect, type Shot } from "./view/stage";
import "./mortesEaux.css";

type Phase = "loading" | "failed" | "title" | "options" | "chart" | "brief" | "play" | "pause" | "result" | "shop" | "end";
interface Tally {
  won: boolean;
  haul: number;
  quota: number;
  gain: number;
  night: number;
  crew: { name: string; value: number; saves: number; falls: number; aboard: boolean }[];
}
const layout = (count: number, split: Options["split"]): Rect[] =>
  count < 2 ? [{ x: 0, y: 0, w: 1, h: 1 }] : split === "side" ? [{ x: 0, y: 0, w: 0.5, h: 1 }, { x: 0.5, y: 0, w: 0.5, h: 1 }] : [{ x: 0, y: 0, w: 1, h: 0.5 }, { x: 0, y: 0.5, w: 1, h: 0.5 }];
const LIGHTS = [0.72, 1, 1.45], LOOKS = [0.65, 1, 1.45];

function shotFor(phase: Phase, w: World, t: number): Shot {
  const mid = w.hotel.entrance.x, a = Math.sin(t * 0.13), b = Math.sin(t * 0.21);
  // Coming in: the whole place, and its one open door.
  if (phase === "brief") return { x: mid - 8.4 + a * 0.4, y: 3 + b * 0.12, z: 27 - 6 * (1 - Math.exp(-t * 0.06)), yaw: -0.1 + b * 0.012, pitch: 0.09 + a * 0.006, fov: 50 };
  // Alongside the barge, close enough to be looked at.
  if (phase === "shop") return { x: mid - 3.1 + a * 0.08, y: 1.52 + b * 0.05, z: 12.75, yaw: 2.03 + a * 0.012, pitch: 0.045 + b * 0.01, fov: 47 };
  // The pearl is out: the boat sails into the morning.
  if (w.outcome?.pearl && w.outcome.won) return { x: mid + 3.4 + a * 0.3, y: Math.max(-0.6, w.water) + 2.5 + b * 0.1, z: 11 + Math.min(6, t * 0.25), yaw: Math.PI - 0.24 + b * 0.012, pitch: 0.03 + a * 0.006, fov: 46 };
  // The ride home: the boat ahead of the lens, the hotel going under.
  if (phase === "result") return { x: mid - 7.5 + a * 0.4, y: Math.max(-0.6, w.water) + 3.4 + b * 0.12, z: 45 + Math.min(12, t * 0.4), yaw: 0.06 + b * 0.012, pitch: 0.03 + a * 0.006, fov: 46 };
  return { x: mid - 4.5 + a * 0.3, y: 1.8 + b * 0.06, z: 13.4, yaw: 0.02 + a * 0.012, pitch: 0.1 + b * 0.008, fov: 54 };
}
/** The pair on the pier, before anything goes wrong. */
function overture() {
  const w = createWorld(303, 1, 2);
  w.players.forEach((p, i) => Object.assign(p, { x: w.hotel.entrance.x + (i ? 0.75 : -0.75), z: i ? 5.3 : 5.8, yaw: i ? 0.1 : -0.08, pitch: 0.06, aboard: false }));
  return w;
}

const Key = ({ seat, part, icons }: { seat: Seat; part: Part; icons: Icons }) => <span dangerouslySetInnerHTML={{ __html: glyph(seat, part, icons) }} />;
function Crew({ seats, busy, icons }: { seats: Seat[]; busy: boolean[]; icons: [Icons, Icons] }) {
  const shown: [Part, string][] = [["use", "Agir"], ["run", "Courir"], ["crouch", "Se baisser"], ["lamp", "Lampe"], ["call", "Siffler"], ["drop", "Lâcher"], ["tool", "Outil"], ["swap", "Changer"]];
  return (
    <div className="eaux-crew">
      {seats.map((seat, i) => {
        const name = seat.kind === "pad" ? controllerLabel(seat.name) : seat.hand === "mouse" ? "Clavier et souris" : "Clavier, flèches";
        return (
          <section key={i} data-busy={busy[i] || undefined} style={{ "--tint": TINTS[i] } as CSSProperties} aria-label={name}>
            <h3>{name}</h3>
            <dl>{shown.map(([a, label]) => <div key={a}><dt><Key seat={seat} part={a} icons={icons[i]} /></dt><dd>{label}</dd></div>)}</dl>
          </section>
        );
      })}
    </div>
  );
}

export default function MortesEaux({ soundEnabled }: { soundEnabled: boolean }) {
  useHardwareDialog(); // A second pad joins the crew, not the profile prompt.
  useControllers();
  const prefs = usePreferences();
  const [setup] = useState(() => ({ volume: soundEnabled ? prefs.volume / 100 : 0, calm: prefs.reducedMotion || matchMedia("(prefers-reduced-motion: reduce)").matches }));
  const [phase, setPhase] = useState<Phase>("loading");
  const [save, setSave] = useState(loadCampaign);
  const [options, setOptions] = useState(loadOptions);
  const [count, setCount] = useState(2);
  const [tally, setTally] = useState<Tally | null>(null);
  const [pictures, setPictures] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState([false, false]);
  const [sure, setSure] = useState(false);
  const [back, setBack] = useState<"title" | "pause">("title");
  const canvas = useRef<HTMLCanvasElement>(null), overlay = useRef<HTMLDivElement>(null), panel = useRef<HTMLDivElement>(null);
  const [first] = useState(overture);
  const game = useRef({
    phase: "loading" as Phase, since: 0, world: first, stage: null as Stage | null, sound: null as Sound | null, hud: null as Hud | null, hands: [] as Hand[], held: new Set<string>(), rects: layout(1, "side"),
    options, pictures: {} as Record<string, string>, locked: false,
  });

  const go = (next: Phase) => {
    const g = game.current;
    if (g.phase !== next && !(next === "shop" && g.phase === "result") && !(next === "end" && g.phase === "result")) g.since = performance.now();
    g.phase = next;
    g.held.clear();
    originals.play(next === "play");
    g.sound?.mood(next === "play" ? "play" : next === "pause" ? "off" : ["result", "end"].includes(next) ? "shore" : next === "shop" ? "market" : "menu");
    if (next === "play") {
      g.hands.forEach((h) => h.reset());
      if (g.hands.some((h) => h.seat.kind === "keys" && h.seat.hand === "mouse")) void Promise.resolve(canvas.current?.requestPointerLock?.()).catch(() => {});
    } else if (document.pointerLockElement) document.exitPointerLock();
    setSure(false);
    setPhase(next);
  };
  const keep = (next: Campaign) => {
    setSave(next);
    try {
      localStorage.setItem(SAVE, JSON.stringify(next));
    } catch {
      toast.error("Progression non enregistrée. Stockage indisponible.");
    }
  };
  const change = (part: Partial<Options>) => {
    const next = { ...options, ...part };
    setOptions(next);
    game.current.options = next;
    try {
      localStorage.setItem(OPTIONS, JSON.stringify(next));
    } catch { /* The choice still applies to this session. */ }
  };
  const seat = (crew: number, o = options) => {
    const g = game.current;
    g.hands = seatsFor(crew, o.swap).map((s) => new Hand(s));
    g.hands.forEach((h) => {
      h.speed = LOOKS[o.look];
      h.flip = o.flip;
      h.reset();
    });
    g.rects = layout(crew, o.split);
    // What a wider view shows also counts as being watched.
    g.world.fov = crew < 2 ? 0.82 : o.split === "side" ? 0.56 : 0.98;
  };
  /** The chart is unfolded on the wheelhouse table. */
  const plan = (crew: number) => {
    const g = game.current;
    g.sound?.start();
    setCount(crew);
    g.hud?.clear();
    g.hud = null;
    g.stage!.market = false;
    go("chart");
  };
  const prepare = (crew: number, place: PlaceId = save.place) => {
    const g = game.current, campaign = { ...save, place };
    if (place !== save.place) keep(campaign);
    g.stage!.market = false;
    // A share of the clock is enough: every night gets its own hotel.
    const seed = (Date.now() ^ (campaign.night * 7919)) & 0x7fffffff;
    g.world = createWorld(seed, campaign.night, crew, campaign.owned, undefined, options.tide, { place, weather: weatherOf(campaign.night, place), wares: campaign.wares });
    g.stage!.dawn = 0;
    g.stage!.enter(g.world);
    g.stage!.dress(campaign.fancies);
    go("brief");
  };
  const board = () => {
    const g = game.current;
    g.hud = new Hud(overlay.current!, g.world, g.hands.map((h) => h.seat), g.rects, { pictures: g.pictures, icons: options.icons, met: save.met });
  };
  const dive = () => {
    const g = game.current, { place } = save, { fare } = placeOf(place);
    // Paid once a night: a second attempt is on the house.
    if (fare && save.paid !== place) keep({ ...save, paid: place, coins: Math.max(0, save.coins - fare) });
    seat(count);
    board();
    g.stage!.keep();
    go("play");
  };
  const resume = () => {
    const g = game.current;
    seat(count);
    board();
    g.sound?.start();
    go("play");
  };
  const title = () => {
    const g = game.current;
    g.hud?.clear();
    g.hud = null;
    g.world = overture();
    g.world.players.length = count;
    g.stage!.dawn = 0;
    g.stage!.market = false;
    g.stage!.enter(g.world);
    g.stage!.dress(save.fancies);
    go("title");
  };
  const quit = () => originals.show(null);
  const show = (crew: number) => {
    const g = game.current;
    if (g.phase !== "title" || g.world.players.length === crew) return;
    setCount(crew);
    // The second diver steps in or out of the picture.
    g.world.players = overture().players.slice(0, crew);
  };
  const trade = () => {
    const g = game.current;
    g.stage!.market = true;
    go("shop");
  };
  const buy = (what: Buy, price: number, allowed: boolean) => {
    const g = game.current;
    g.stage!.deal(allowed ? "sold" : "poor");
    g.sound?.tap(allowed ? "sold" : "poor");
    if (!allowed) return;
    const next = { ...save, coins: save.coins - price };
    if (what.shelf === "upgrade") next.owned = [...save.owned, what.id];
    else if (what.shelf === "ware") next.wares = { ...save.wares, [what.id]: save.wares[what.id] + 1 };
    else g.stage!.dress((next.fancies = [...save.fancies, what.id]));
    keep(next);
  };
  const controls = useRef({ go, finish: () => {} });
  useLayoutEffect(() => {
    controls.current = {
      go,
      finish() {
        const g = game.current, w = g.world, o = w.outcome!, names = nicknames(w);
        g.hud?.clear();
        g.hud = null;
        setTally({ won: o.won, haul: o.haul, quota: o.quota, gain: o.gain, night: w.number, crew: w.players.map((p, i) => ({ name: names[i], value: p.stats.value, saves: p.stats.saves, falls: p.stats.falls, aboard: o.aboard[i] })) });
        keep(after(save, w));
        g.sound?.tap("stamp");
        g.stage!.market = false;
        go(o.won && w.number === STORY ? "end" : "result");
      },
    };
  });

  useEffect(() => {
    const boot = () => {
      const g = game.current, sound = (g.sound = new Sound(setup.volume));
      let frame = 0, last = performance.now(), spare = 0, closed = false, slow = 0, frames = 0, cap = 3, steady = 0, polled = 0;
      let stage: Stage;
      try {
        stage = new Stage(canvas.current!);
      } catch {
        // Told on the next turn: the first paint must not wait for it.
        queueMicrotask(() => controls.current.go("failed"));
        return () => sound.close();
      }
      stage.calm = setup.calm;
      // Lets the tests jump to the end of a night.
      if (import.meta.env.DEV) Object.assign(window, { mortesEaux: g });
      g.stage = stage;
      const size = () => {
        const c = canvas.current;
        if (!c) return;
        const { clientWidth: w, clientHeight: h } = c, ratio = Math.min(devicePixelRatio || 1, Math.sqrt((2560 * 1440) / Math.max(1, w * h)));
        stage.resize(w, h, ratio * [0.55, 0.75, 1, 1][stage.quality]);
      };
      const observer = new ResizeObserver(size);
      observer.observe(canvas.current!);
      const rumble = (who: number, strong: number, weak: number, duration: number) => {
        const s = g.hands[who]?.seat;
        if (!s) return;
        const { pad, device } = seatPad(s);
        if (device?.config.vibration) void playRumble(device, pad, { duration, strongMagnitude: Math.min(1, strong), weakMagnitude: Math.min(1, weak) }).catch(() => {});
      };
      sound.onBeat = (who, fear) => {
        if (fear > 0.25) rumble(who, fear * 0.35, fear * 0.2, 70);
      };
      const feel = (w: World, e: Happening) => {
        const own = (strong: number, weak: number, ms: number) => e.who >= 0 && rumble(e.who, strong, weak, ms);
        const all = (strong: number, weak: number, ms: number) => w.players.forEach((_, i) => rumble(i, strong, weak, ms));
        const near = (reach: number, strong: number, ms: number) => w.players.forEach((p, i) => {
          const k = 1 - Math.hypot(p.x - e.x, p.z - e.z) / reach;
          if (k > 0.05) rumble(i, strong * k, strong * k * 0.5, ms);
        });
        switch (e.cue) {
          case "caught": stage.shock(e.who, 1); own(1, 1, 700); break;
          case "shock": stage.shock(e.who, 0.55); own(0.5, 1, 320); break;
          case "spotted": if (e.amount > 0.35) { stage.shock(e.who, 0.3 * e.amount); own(0.5 * e.amount, 0.7 * e.amount, 160); } break;
          case "down": own(0.9, 0.3, 500); break;
          case "stomp": near(11, 0.6 * e.amount, 80); break;
          case "pound": near(10, 0.6, 110); break;
          case "smash": near(18, 1, 320); break;
          case "surge": near(14, 0.7, 420); break;
          case "heard": near(20, 0.75, 260); break;
          case "clack": near(6, 0.25, 40); break;
          case "power": case "powerout": all(0.4, 0.3, 200); break;
          case "horn": all(0.45, 0.2, 700); break;
          case "pearl": all(1, 0.6, 1100); break;
          case "leave": all(0.4, 0.4, 900); break;
          case "pick": own(0, 0.35, 45); break;
          case "bank": own(0.15, 0.45, 70); break;
          case "quota": all(0.3, 0.6, 350); break;
          case "revive": case "return": case "wind": own(0.4, 0.6, 260); break;
          case "locked": own(0.25, 0.4, 90); break;
          case "unlock": case "door": own(0.1, 0.25, 50); break;
          case "flare": own(0.4, 0.6, 140); break;
          case "grab": stage.shock(e.who, 0.8); own(1, 0.8, 520); break;
          case "struggle": stage.struggle(e.who); own(0.35 + e.amount * 0.5, 0.7, 70); break;
          case "free": stage.shock(e.who, 0.3); own(0.8, 0.8, 240); break;
          case "scream": stage.shock(e.who, 0.6); near(26, 0.9, 700); break;
          case "breath": own(0.04, 0.3, 380); break;
          case "scan": own(0.12, 0.3, 260); break;
          case "glare": stage.shock(e.who, 0.5); near(22, 0.8, 600); break;
          case "laugh": near(9, 0.35, 300); break;
          case "nip": if (e.amount < 1) near(5, 0.4, 60); else own(0.3, 0.8, 110); break;
          case "snatch": own(0.4, 0.5, 160); break;
          case "charm": stage.shock(e.who, 0.6); own(1, 1, 420); break;
          case "wound": own(0.05, 0.3, 320); break;
          case "serum": own(0.3, 0.6, 500); break;
          case "swap": own(0, 0.2, 30); break;
        }
      };
      const loop = (now: number) => {
        frame = requestAnimationFrame(loop);
        const dt = Math.min(0.1, (now - last) / 1000), w = g.world, { phase: at } = g;
        last = now;
        if (at === "play") {
          const present = g.hands.map((h) => h.sample(g.held));
          if (present.includes(false) || g.hands.some((h) => pausePressed(h.seat))) {
            if (present.includes(false)) toast.show("Manette déconnectée");
            controls.current.go("pause");
          } else {
            spare = Math.min(spare + dt, DT * 6);
            while (spare >= DT && !w.outcome) {
              spare -= DT;
              stage.keep();
              step(w, g.hands.map((h) => h.take()));
              for (const e of w.events) {
                sound.react(w, e);
                g.hud?.react(w, e);
                feel(w, e);
              }
              w.events.length = 0;
            }
            g.hands.forEach((h, i) => (h.steady = !!w.players[i].target));
            if (g.hud?.update(w, stage, now / 1000)) sound.tap("coin");
            if (w.outcome) controls.current.finish();
          }
        } else if (now - polled > 90 && ["title", "options", "pause"].includes(at)) {
          polled = now;
          const next = g.hands.map((h) => h.busy(g.held));
          setBusy((old) => (next.some((b, i) => b !== !!old[i]) ? next : old));
        }
        const t = (now - g.since) / 1000, still = at !== "play" && at !== "pause";
        if (["result", "end"].includes(at)) {
          // The sea closes over the roof, or the sun comes up.
          const morning = w.outcome?.pearl && w.outcome.won;
          w.water += ((morning ? 0.4 : 2.7) - w.water) * Math.min(1, dt * 0.09);
          stage.dawn += ((morning ? 1 : 0) - stage.dawn) * Math.min(1, dt * 0.35);
        }
        stage.gamma = LIGHTS[g.options.light];
        stage.render(at === "play" ? spare / DT : 1, at === "pause" ? 0 : dt, still ? [{ x: 0, y: 0, w: 1, h: 1 }] : g.rects, still ? shotFor(at, w, t) : undefined);
        sound.tick(w, dt, storm(stage.time));

        // Picture quality follows what the machine can hold.
        const wanted = g.options.quality;
        if (wanted >= 0) {
          if (stage.quality !== wanted) {
            stage.setQuality(wanted);
            size();
          }
        } else if (document.visibilityState === "visible" && now - g.since > 1500) {
          slow += dt;
          frames++;
          if (slow > 1.6) {
            const rate = frames / slow;
            steady = rate > 56 ? steady + slow : 0;
            if (rate < 47 && stage.quality > 0) {
              cap = stage.quality - 1;
              stage.setQuality(cap);
              size();
            } else if (steady > 9 && stage.quality < cap) {
              stage.setQuality(stage.quality + 1);
              size();
              steady = 0;
            }
            slow = frames = 0;
          }
        }
      };
      void stage.load().then(() => {
        if (closed) return stage.dispose();
        size();
        g.pictures = stage.pictures();
        setPictures(g.pictures);
        stage.enter(g.world);
        last = performance.now();
        controls.current.go("title");
        frame = requestAnimationFrame(loop);
      }, () => {
        if (!closed) controls.current.go("failed");
      });

      const playing = () => g.phase === "play";
      const down = (e: KeyboardEvent) => {
        if (!playing()) return void g.held.add(e.code);
        if (e.altKey || e.metaKey) return;
        e.preventDefault();
        e.stopPropagation();
        if (e.repeat) return;
        if (e.code === "Escape" || e.code === "KeyP") controls.current.go("pause");
        else g.held.add(e.code);
      };
      const up = (e: KeyboardEvent) => void g.held.delete(e.code);
      const press = (e: MouseEvent) => {
        if (!playing()) return;
        e.preventDefault();
        g.held.add(`Mouse${e.button}`);
      };
      const release = (e: MouseEvent) => void g.held.delete(`Mouse${e.button}`);
      const move = (e: MouseEvent) => {
        if (playing() && document.pointerLockElement) g.hands.find((h) => h.seat.kind === "keys" && h.seat.hand === "mouse")?.move(e.movementX, e.movementY);
      };
      const menu = (e: Event) => playing() && e.preventDefault();
      const lock = () => {
        const lost = g.locked && !document.pointerLockElement;
        g.locked = !!document.pointerLockElement;
        if (lost && playing()) controls.current.go("pause");
      };
      const blur = () => playing() && controls.current.go("pause");
      window.addEventListener("keydown", down, true);
      window.addEventListener("keyup", up, true);
      window.addEventListener("mousedown", press, true);
      window.addEventListener("mouseup", release, true);
      window.addEventListener("mousemove", move);
      window.addEventListener("contextmenu", menu);
      document.addEventListener("pointerlockchange", lock);
      window.addEventListener("blur", blur);
      return () => {
        closed = true;
        cancelAnimationFrame(frame);
        observer.disconnect();
        sound.close();
        originals.play(false);
        if (document.pointerLockElement) document.exitPointerLock();
        if (g.phase !== "loading") stage.dispose();
        g.stage = null;
        window.removeEventListener("keydown", down, true);
        window.removeEventListener("keyup", up, true);
        window.removeEventListener("mousedown", press, true);
        window.removeEventListener("mouseup", release, true);
        window.removeEventListener("mousemove", move);
        window.removeEventListener("contextmenu", menu);
        document.removeEventListener("pointerlockchange", lock);
        window.removeEventListener("blur", blur);
      };
    };
    // A turn later, so that opening and closing at once does not build everything twice.
    let stop = () => {};
    const timer = setTimeout(() => (stop = boot()));
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [setup]);

  // Every panel opens on its main action.
  useEffect(() => {
    if (phase !== "play") panel.current?.querySelector<HTMLElement>("[data-nav-initial]")?.focus({ preventScroll: true });
  }, [phase]);

  const seats = seatsFor(count, options.swap), seatKey = seats.map((s) => (s.kind === "pad" ? `${s.index}${s.name}` : s.hand)).join();
  useEffect(() => {
    // While a menu is open, listen to whoever would play.
    if (game.current.phase !== "play") game.current.hands = seatsFor(count, options.swap).map((s) => new Hand(s));
  }, [seatKey, count, options.swap, phase]);
  const place = placeOf(save.place), weather = weatherOf(save.night, save.place), tonight = nightAt(save.night, count, options.tide, save.place, weather), started = save.night > 1 || save.coins > 0 || save.owned.length > 0;
  const cycle = <T,>(list: readonly T[], value: T) => list[(list.indexOf(value) + 1) % list.length];
  const label = (n: number) => (n > STORY ? `Nuit ${n}` : `Nuit ${n} sur ${STORY}`);
  return createPortal(
    <FocusScope
      id="mortes-eaux" label="Mortes-Eaux" modal priority={30} className="eaux" animateExit={false}
      onAction={(a) => {
        if (a === "back") {
          if (phase === "pause") resume();
          else if (phase === "options") go(back);
          else if (phase === "title" || phase === "failed" || phase === "loading") quit();
          else if (phase === "brief" || phase === "shop") plan(count);
          else if (phase === "chart" || phase === "end") title();
          return true;
        }
        if (a === "home" && phase === "pause") {
          resume();
          return true;
        }
      }}
    >
      <canvas ref={canvas} aria-hidden="true" data-phase={phase} data-night={save.night} />
      <div className="eaux-hud" ref={overlay} aria-hidden="true" hidden={phase !== "play"} />
      {phase !== "play" && (
        <div className={`eaux-panel eaux-${phase}`} ref={panel}>
          {phase === "loading" && <h1>Mortes-Eaux</h1>}
          {phase === "failed" && (
            <>
              <h1>Mortes-Eaux</h1>
              <p>Le moteur 3D n’a pas pu démarrer sur cet appareil.</p>
              <div className="eaux-actions"><button className="main" data-nav-initial data-sound="back" onClick={quit}>Retour</button></div>
            </>
          )}
          {phase === "title" && (
            <>
              <h1>Mortes-Eaux</h1>
              <p className="eaux-lead">{started ? label(save.night) : "La mer se retire. L’hôtel remonte."}</p>
              <div className="eaux-actions">
                <button className="main" data-nav-initial data-sound="confirm" onFocus={() => show(2)} onClick={() => plan(2)}>À deux</button>
                <button data-sound="confirm" onFocus={() => show(1)} onClick={() => plan(1)}>Seul</button>
              </div>
              <div className="eaux-actions small">
                <button onClick={() => { setBack("title"); go("options"); }}>Réglages</button>
                {started && <button className={sure ? "danger" : ""} onBlur={() => setSure(false)} onClick={() => (sure ? (keep({ ...fresh(), best: save.best, done: save.done, met: save.met }), setSure(false)) : setSure(true))}>{sure ? "Tout effacer ?" : "Nouvelle partie"}</button>}
                <button data-sound="back" onClick={quit}>Quitter</button>
              </div>
              <Crew seats={seats} busy={busy} icons={options.icons} />
            </>
          )}
          {phase === "options" && (
            <>
              <h1>Réglages</h1>
              <div className="eaux-options">
                {back === "title" && <button data-nav-initial onClick={() => change({ tide: cycle([0, 1, 2] as const, options.tide) })}>Marée <b>{TIDES[options.tide]}</b></button>}
                <button data-nav-initial={back === "pause" || undefined} onClick={() => change({ split: cycle(["side", "stack"] as const, options.split) })}>Écran <b>{options.split === "side" ? "Côte à côte" : "L’un sur l’autre"}</b></button>
                <button onClick={() => change({ swap: !options.swap })}>Places <b>{options.swap ? "Inversées" : "Normales"}</b></button>
                {seats.map((s, i) => s.kind === "pad" && (
                  <button key={i} onClick={() => change({ icons: options.icons.map((k, j) => (j === i ? cycle(["auto", "playstation", "xbox", "switch"] as const, k) : k)) as [Icons, Icons] })}>
                    Touches{seats.length > 1 ? ` ${i + 1}` : ""} <b>{options.icons[i] === "auto" ? `Auto, ${FAMILIES[familyOf(s)]}` : FAMILIES[options.icons[i] as keyof typeof FAMILIES]}</b>
                  </button>
                ))}
                <button onClick={() => change({ light: cycle([0, 1, 2] as const, options.light) })}>Luminosité <b>{["Sombre", "Normale", "Claire"][options.light]}</b></button>
                <button onClick={() => change({ look: cycle([0, 1, 2] as const, options.look) })}>Regard <b>{["Lent", "Normal", "Vif"][options.look]}</b></button>
                <button onClick={() => change({ flip: !options.flip })}>Axe vertical <b>{options.flip ? "Inversé" : "Normal"}</b></button>
                <button onClick={() => change({ quality: cycle([-1, 0, 1, 2, 3] as const, options.quality) })}>Image <b>{["Auto", "Légère", "Moyenne", "Haute", "Maximale"][options.quality + 1]}</b></button>
              </div>
              <div className="eaux-actions"><button data-sound="back" onClick={() => go(back)}>Retour</button></div>
              <Crew seats={seats} busy={busy} icons={options.icons} />
            </>
          )}
          {phase === "chart" && <Chart save={save} count={count} tide={options.tide} pictures={pictures} sail={(to) => prepare(count, to)} shop={trade} back={title} />}
          {phase === "brief" && (
            <>
              <h1>{place.name}</h1>
              <p className="eaux-lead">{[label(save.night), WEATHERS[weather].name].join(", ")}</p>
              <p className="eaux-goal"><Coin /> {tonight.quota}</p>
              <div className="eaux-warned">
                {residentsAt(tonight).map((who) => {
                  const known = who === "pearl" || save.met.includes(who);
                  return (
                    <figure key={who} data-unknown={!known || undefined}>
                      <img src={pictures[who]} alt="" />
                      <figcaption>{known && <strong>{RESIDENTS[who].name}</strong>}{RESIDENTS[who].rule}</figcaption>
                    </figure>
                  );
                })}
              </div>
              <div className="eaux-actions">
                <button className="main" data-nav-initial data-sound="launch" onClick={dive}>Entrer</button>
                <button data-sound="back" onClick={() => plan(count)}>Carte</button>
              </div>
            </>
          )}
          {phase === "pause" && (
            <>
              <h1>Pause</h1>
              <div className="eaux-actions column">
                <button className="main" data-nav-initial onClick={resume}>Reprendre</button>
                <button onClick={() => { setBack("pause"); go("options"); }}>Réglages</button>
                <button onClick={() => prepare(count)}>Recommencer la nuit</button>
                <button data-sound="back" onClick={title}>Menu</button>
              </div>
              <Crew seats={seats} busy={busy} icons={options.icons} />
            </>
          )}
          {(phase === "result" || phase === "end") && tally && (
            <>
              <h1>{phase === "end" ? "Le jour se lève" : tally.won ? "Sortis de l’eau" : tally.crew.some((c) => c.aboard) ? "Pas assez" : "La mer vous garde"}</h1>
              <p className="eaux-goal" data-won={tally.won}><Coin /> {tally.haul} <small>sur {tally.quota}</small></p>
              <ul className="eaux-tally">
                {tally.crew.map((c, i) => (
                  <li key={i} style={{ "--tint": TINTS[i] } as CSSProperties} data-lost={!c.aboard || undefined}>
                    <strong>{c.name}</strong>
                    <span><Coin /> {c.value}</span>
                    {tally.crew.length > 1 && <span aria-label={`${c.saves} sauvetages`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20C2 13 4 5 9 6c2 .3 3 2 3 2s1-1.7 3-2c5-1 7 7-3 14Z" /></svg>{c.saves}</span>}
                    <span aria-label={`${c.falls} chutes`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 11a7 7 0 1 1 14 0v4l-2.5 1v3h-9v-3L5 15ZM9 11.500h.01M15 11.500h.01M12 16v3" /></svg>{c.falls}</span>
                  </li>
                ))}
              </ul>
              <div className="eaux-actions">
                {tally.won
                  ? <button className="main" data-nav-initial data-sound="confirm" onClick={trade}>{phase === "end" ? "Y retourner" : "Continuer"}</button>
                  : <button className="main" data-nav-initial data-sound="confirm" onClick={() => plan(count)}>Réessayer</button>}
                <button data-sound="back" onClick={title}>Menu</button>
              </div>
            </>
          )}
          {phase === "shop" && <Shop save={save} pictures={pictures} buy={buy} look={(lean) => { if (game.current.stage) game.current.stage.pick = lean; }} next={() => plan(count)} menu={title} />}
        </div>
      )}
    </FocusScope>,
    document.body,
  );
}
