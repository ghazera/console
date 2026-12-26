// Everything heard, placed for whichever player hears it best and leaning to their half.
import { heroes, type Cue, type Happening, type Hero, type World } from "../sim/state";
import { hypot } from "../world/noise";
import { Beds } from "./beds";
import { FOLEY } from "./foley";
import { Score } from "./score";
import { Synth, type Place } from "./synth";
import { COMPANY, KEEPERS } from "./keepers";
import { LIVING, STAG } from "./voices";

const { cos, sin, max } = Math;
/** Metres at which a sound is half as loud. The rest is 7. */
const REACH: Partial<Record<Cue, number>> = {
  step: 3, swim: 4, land: 4, wing: 5, growl: 9, cry: 12, warn: 12, die: 11, howl: 60, alarm: 26, crash: 22, collapse: 16, thunder: 90, siren: 160, tornado: 120, debris: 80, titan: 40, event: 60, place: 9, chop: 11, mine: 12, crack: 14, door: 7, gate: 90, vault: 30, ping: 40,
  echo: 14, stagwake: 60, stagstep: 16, stagroar: 60, stagcharge: 30, stagram: 40, stagswipe: 16, stagstomp: 28, stagbolt: 24, stagroot: 20, stagphase: 60, stagdead: 80, stagbeat: 12, column: 40, power: 60, lift: 14,
  wwake: 60, wroar: 60, wslam: 34, wswipe: 18, wspit: 16, wrise: 20, wcut: 18, wpour: 45, wwater: 40, wcrack: 40, wsplit: 40, wburst: 22, wbind: 30, wphase: 60, wdead: 90, wstep: 20, wbeat: 7, winhale: 50, wflood: 60,
  harpoon: 30, whook: 40, icebreak: 26, avalanche: 90, knock: 16, sail: 6, bell: 9,
  drill: 9, turret: 26, slagfall: 26, spore: 12, horn: 50, tame: 30,
};
/** The least time between two of the same, so that a crowd does not become a wall. */
const GAP: Partial<Record<Cue, number>> = { wing: 0.3, growl: 0.12, collapse: 0.05, stagbeat: 0.1, step: 0.04, crash: 0.07, slagfall: 0.12, drill: 0.1, turret: 0.05, wspit: 0.06, wrise: 0.08, whisper: 4, spore: 0.15, wburst: 0.08 };
export type Ui = "clay" | "move" | "open" | "close" | "tab" | "pick" | "drop" | "no" | "ok" | "start";
/** Everything that should be heard right now. */
const wanted = new Set<Sound>();
/** Phones only let sound start, or start again after a call, under a finger. */
export const wakeSounds = () => wanted.forEach((s) => s.wake());
export class Sound {
  private audio: AudioContext | null = null;
  private s: Synth | null = null;
  private beds: Beds | null = null;
  private score: Score | null = null;
  private levels: [number, number];
  private falls: { x: number; y: number; z: number; low: number }[] = [];
  private lately = new Map<Cue, number>();
  private wall = 0;
  private walls = new Map<string, number>();
  constructor(sound: number, music: number) {
    this.levels = [sound, music];
  }
  /** Browsers only allow sound after a button was pressed. */
  start(context?: BaseAudioContext) {
    wanted.add(this);
    if (this.audio) return void this.audio.resume().catch(() => {});
    try {
      this.audio = (context ?? new AudioContext()) as AudioContext;
      this.s = new Synth(this.audio, ...this.levels);
      this.beds = new Beds(this.s);
      this.score = new Score(this.s);
    } catch {
      this.audio = this.s = null; // Silence never stops the game.
    }
  }
  wake() {
    if (this.audio && this.audio.state !== "running" && this.audio.state !== "closed") void this.audio.resume?.().catch(() => {});
  }
  pause() {
    wanted.delete(this);
    void this.audio?.suspend?.().catch(() => {});
  }
  close() {
    wanted.delete(this);
    void this.audio?.close?.().catch(() => {});
    this.audio = this.s = null;
  }
  volumes(sound: number, music: number) {
    this.levels = [sound, music];
    if (!this.s) return;
    this.s.out.gain.setTargetAtTime(sound, this.s.now, 0.05);
    this.s.music.gain.setTargetAtTime(music, this.s.now, 0.05);
  }
  around(falls: { x: number; y: number; z: number; low: number }[]) {
    this.falls = falls;
  }
  private get live() {
    return this.s && this.audio?.state !== "suspended" ? this.s : null;
  }
  private ears: Hero[] = [];
  private place = (x: number, y: number, z: number, reach = 7, w?: World): Place => {
    let best: Place = { gain: 0, pan: 0, clear: 1, far: 999 };
    const two = this.ears.length > 1;
    this.ears.forEach((h, i) => {
      const dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, y - h.y, dz), clear = w && d > 3 ? this.open(w, h, x, y, z, d) : 1, gain = (0.45 + clear * 0.55) / (1 + (max(0, d - 1.5) / reach) ** 1.8);
      if (gain <= best.gain) return;
      const yaw = h.eyeYaw, side = (-dx * cos(yaw) + dz * sin(yaw)) / max(1.5, hypot(dx, dz));
      best = { gain, clear, far: d, pan: two ? (i ? 0.4 : -0.4) + side * 0.45 : side * 0.75 };
    });
    return best;
  };
  /** 1 in plain sight, less behind something. Few rays a second: neighbours share them. */
  private open(w: World, h: Hero, x: number, y: number, z: number, d: number) {
    const key = `${h.id}:${x >> 2}:${z >> 2}`, known = this.walls.get(key);
    if (known !== undefined) return known;
    if (this.wall <= 0) return 0.7;
    this.wall--;
    const v = d < 90 && !w.space.clear(h.x, h.y + 1.5, h.z, x, y + 0.8, z) ? 0.35 : 1;
    this.walls.set(key, v);
    return v;
  }
  hear(w: World, list: Happening[]) {
    const s = this.live;
    if (!s) return;
    this.ears = heroes(w);
    this.wall = 4;
    for (const e of list) {
      const say = FOLEY[e.cue] ?? LIVING[e.cue] ?? STAG[e.cue] ?? KEEPERS[e.cue] ?? COMPANY[e.cue], before = this.lately.get(e.cue) ?? -9;
      if (!say || s.now - before < (GAP[e.cue] ?? 0)) continue;
      const place = this.place(e.x, e.y, e.z, REACH[e.cue], w);
      if (e.who < 0 && place.gain < 0.012 && !["quake", "outage", "sunback", "dawn", "dusk", "learn"].includes(e.cue)) continue;
      this.lately.set(e.cue, s.now);
      const h = w.heroes[e.who], own: Place = h ? { gain: 1, clear: 1, far: 0, pan: this.ears.length > 1 ? (this.ears.indexOf(h) ? 0.42 : -0.42) : 0 } : place;
      say(s, e, own, place, w);
    }
  }
  private sweep = 0;
  tick(w: World, dt: number) {
    const s = this.live;
    if (!s) return;
    this.ears = heroes(w);
    if ((this.sweep -= dt) <= 0) {
      this.sweep = 0.35;
      this.walls.clear();
    }
    this.beds!.tick(w, dt, (x, y, z, reach) => this.place(x, y, z, reach), this.falls);
    this.score!.title = false;
    this.score!.tick(w, dt);
  }
  /** Behind the menus: only the music. */
  title(dt: number) {
    if (!this.live) return;
    this.score!.title = true;
    this.score!.tick(null, dt);
  }
  ui(name: Ui) {
    const s = this.live;
    if (!s) return;
    const tap = (f: number, gain: number, at = 0) => s.strike({ gain, wet: 0.06, at }, f, [[1, 1, 0.09], [2.7, 0.35, 0.04]]);
    if (name === "move") tap(1150, 0.035);
    else if (name === "tab") tap(780, 0.06);
    else if (name === "pick") tap(980, 0.07);
    else if (name === "drop") s.thud({ gain: 0.16, wet: 0.03 }, 150, 0.08);
    else if (name === "no") s.tone({ gain: 0.09, wet: 0.02 }, 165, 140, 0.13, "square", 0.003, 900);
    else if (name === "clay") s.burst({ gain: 0.045, wet: 0.02 }, "bandpass", 240 + Math.random() * 160, 190 + Math.random() * 90, 0.13, 2.2, 0.04);
    else if (name === "ok") [0, 0.05].forEach((at, i) => tap(780 * (1 + i * 0.5), 0.07, at));
    else if (name === "start") {
      s.thud({ gain: 0.7, wet: 1 }, 44, 1.2);
      s.strike({ gain: 0.25, wet: 1 }, 146.8, [[1, 1, 3], [1.5, 0.6, 2.4], [2.76, 0.4, 1.6], [5.4, 0.2, 0.8]]);
    } else s.burst({ gain: 0.09, wet: 0.03 }, "bandpass", name === "open" ? 500 : 1500, name === "open" ? 1700 : 450, 0.13, 1, 0.03);
  }
}
