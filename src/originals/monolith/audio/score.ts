// The conductor: chooses a piece from the place, the hour and the danger, and has it played bar by
// bar, a little ahead of time. It also knows how to be silent.
import { heroes, lightOf, type World } from "../sim/state";
import { WARDEN_KINDS } from "../sim/wardens";
import { regionAt } from "../world/land";
import { hypot } from "../world/noise";
import { Band } from "./band";
import type { Synth } from "./synth";
import { ladder, PIECES, read, voices, type Bar, type Chord, type Piece, type Place, type Player, type Tap } from "./tunes";

const { random, floor, max, min } = Math;
/** Seconds written in advance. */
const AHEAD = 0.35;
const HALLS: Place[] = ["calm", "marsh", "forge", "deep", "sea", "cold"];
const NEXT: Partial<Record<Place, Place[]>> = { calm: ["dawn", "home", "victory", "boss", "danger"], marsh: ["victory", "mother", "danger"], forge: ["victory", "titan", "danger"], deep: ["victory", "king", "danger"], sea: ["victory", "leviathan", "danger"], cold: ["victory", "colosse", "danger"] };
const books = new Map<string, Bar[]>();
const section = (place: Place, name: string) => {
  const key = `${place}:${name}`;
  let b = books.get(key);
  if (!b) books.set(key, (b = read(PIECES[place], name)));
  return b;
};
export class Score {
  title = false;
  /** What is being played. */
  place: Place = "calm";
  private s: Synth;
  private band: Band;
  /** Time of the next bar, and how many bars of silence come first. */
  private at = 0;
  private rest = 1;
  /** The passage: which one, which of its sections, which bar; bars heard since the start. */
  private turn = 0;
  private part = 0;
  private bar = 0;
  private count = 0;
  private threat = 0;
  /** Where each held voice was, and the last sung note, so that the next one is near. */
  private held = new Map<string, number[]>();
  private sung = new Map<string, number>();
  private light = -1;
  private doubt = 0;
  private beat = 0;
  /** Played once, before anything else. */
  private event: Place | null = null;
  constructor(s: Synth) {
    this.s = s;
    this.band = new Band(s);
    for (const p of ["night", "calm", "danger", "title"] as const) this.learn(p);
  }
  /** Has the instruments of a piece made before they are needed. */
  private learn(place: Place) {
    const p = PIECES[place];
    this.band.hurry();
    if (p.fight) for (const t of ["gong", "low", "mid", "rim", "shake", "anvil"] as const) this.band.wantTap(t);
    const asked = new Set<string>(), want = (who: Player, m: number) => {
      if (!asked.has(`${who}${m}`)) this.band.want(who, m);
      asked.add(`${who}${m}`);
    };
    for (const name of Object.keys(p.sections)) for (const b of section(place, name)) for (const part of Object.values(p.parts)) if (part.who) {
      if (part.role === "lead") b.tune.forEach((n) => want(part.who!, n.midi + (part.shift ?? 0)));
      else if (part.role === "pad") b.chords.forEach((c) => ladder(c, part.lo!, 3).forEach((m) => want(part.who!, m)));
      else if (part.role === "bass" || part.role === "drone" || part.role === "pulse") b.chords.forEach((c) => want(part.who!, low(c, part.lo!)));
      else if (part.role === "arp") b.chords.forEach((c) => ladder(c, part.lo!, 6).forEach((m) => want(part.who!, m)));
    }
  }
  /** Danger as it is felt by whoever is in the worst place. */
  private danger(w: World) {
    let near = 0;
    for (const h of heroes(w)) for (const b of w.beasts.values()) if (b.foe === h.id && (b.mood === "chase" || b.mood === "fight")) {
      const d = hypot(b.x - h.x, b.z - h.z);
      near = max(near, d < 26 ? 1 - d / 40 : 0);
    }
    return near;
  }
  private keeper = (w: World) => WARDEN_KINDS.find((k) => w.wardens[k].engaged && w.wardens[k].mood !== "dead");
  /** Where the lowest of the two stands decides, once both are there. */
  private home(w: World): Place {
    const all = heroes(w), low = all.length ? min(...all.map((h) => regionAt(h.z))) : 0;
    if (all.length && all.every((h) => h.roof && h.warmth > 0.15 && h.cover > 0.65)) return "home";
    return low === 0 && lightOf(w) < 0.3 ? "night" : HALLS[low];
  }
  private wants(w: World | null, dt: number): Place {
    if (this.title || !w) return "title";
    this.threat = max(this.danger(w), this.threat - dt * 0.12);
    const keeper = this.keeper(w), { place } = this;
    if (keeper) return keeper;
    if (w.stag.engaged && !w.stag.done) return "boss";
    if (PIECES[place].fight && place !== "danger" && (place === "boss" ? w.stag.done : w.wardens[place as "mother"].mood === "dead")) this.event = "victory";
    if (this.event === "victory") return "victory";
    // Harder to start than to go on: a beast that hesitates does not cut the music in pieces.
    if (this.threat > (this.place === "danger" ? 0.2 : 0.38)) return "danger";
    const light = lightOf(w), rose = this.light >= 0 && this.light < 0.25 && light >= 0.25;
    this.light = light;
    if (rose && this.home(w) === "calm" && !this.event) this.event = "dawn";
    return this.event ?? this.home(w);
  }
  tick(w: World | null, dt: number) {
    const { s, band } = this, want = this.wants(w, dt);
    // Someone who only crosses a doorway does not change the music.
    this.doubt = want === this.place ? 0 : this.doubt + dt;
    if (want !== this.place && (this.doubt > 2.5 || PIECES[want].fight || PIECES[this.place].fight || want === "title" || this.place === "title" || !this.count)) this.change(want);
    // Instruments are made one by one, and not in every picture.
    if (++this.beat % 5 === 0 || this.title) band.prepare();
    if (this.at < s.now) this.at = s.now + 0.06;
    if (this.at - s.now > AHEAD) return;
    const p = PIECES[this.place], long = 60 / p.pace;
    if (this.rest > 0 && !p.fight) {
      this.rest--;
      this.at += long * p.beats;
      return;
    }
    // Each phase of a fight has its passage; elsewhere they take turns.
    const passage = p.form[p.fight ? min(p.form.length, this.phase(w)) - 1 : this.turn % p.form.length], [name, parts, level] = passage[this.part % passage.length], book = section(this.place, name), last = this.part >= passage.length - 1 && this.bar === book.length - 1 && !p.fight && this.place !== "title";
    // Out of breath at the end of a passage.
    const slow = last ? long * 1.14 : long;
    this.write(p, book[this.bar], parts.split(" "), level * (this.place === "danger" ? 0.72 + this.threat * 0.4 : 1), slow);
    this.at += slow * p.beats;
    this.count++;
    if (++this.bar < book.length) return;
    this.bar = 0;
    this.part++;
    if (this.part < passage.length) return;
    this.part = 0;
    if (p.fight || this.place === "title") return;
    this.turn++;
    if (p.close) this.ring(p, p.close, long);
    this.rest = floor(p.rest * (0.7 + random() * 0.6)) + 2;
    if (this.event === this.place) this.event = null;
  }
  private phase(w: World | null) {
    if (!w || this.place === "danger" || !PIECES[this.place].fight) return 1;
    return this.place === "boss" ? w.stag.phase : w.wardens[this.place as "mother"].phase;
  }
  private change(want: Place) {
    const { s, band } = this, now = PIECES[want], was = PIECES[this.place], urgent = now.fight || want === "title" || want === "victory" || this.place === "title";
    // A walk from one place to another waits for the end of the bar; a fight does not.
    band.bite = now.fight ? 2.2 : 1;
    band.hush(urgent ? 0.5 : was.fight ? 2.6 : this.place === "victory" || this.place === "dawn" ? 5 : 1.8);
    band.bus.gain.setTargetAtTime((now.fight ? 0.56 : 1) * (now.gain ?? 1), s.now, 0.25);
    // Who guards this place, and what is played when they fall, before they are met; what is needed now, first.
    for (const next of NEXT[want] ?? []) this.learn(next);
    this.learn(want);
    this.at = s.now + (urgent ? 0.14 : 1.2);
    this.rest = urgent ? 0 : was.fight ? 3 : 1;
    if (was.fight && !now.fight && want !== "victory") this.ring(was, "D5", 0.6, 0.5);
    if (now.fight) {
      band.tap("gong", this.at, want === "danger" ? 0.3 : 1);
      band.tap("low", this.at, want === "danger" ? 0.5 : 1);
    } else if (want === "victory") band.tap("gong", this.at, 0.7);
    if (this.event !== want) this.event = null;
    this.place = want;
    this.part = this.bar = this.count = 0;
    this.held.clear();
    this.sung.clear();
  }
  /** The last chord, left to ring. */
  private ring(p: Piece, name: string, beat: number, soft = 1) {
    const [c] = read({ ...p, sections: { X: { chords: name } } }, "X")[0].chords, at = this.at + (p.fight ? 0.05 : 0), { band } = this;
    band.play("sub", low(c, 26), at, beat * p.beats * 1.2, 0.5 * soft);
    voices(c, 54, 3, null).forEach((m, i) => {
      band.play("strings", m, at, beat * p.beats * 1.3, 0.34 * soft);
      if (!p.fight) band.play("piano", m + (i === 2 ? 12 : 0), at + i * 0.09 + 0.02, 4, 0.36);
    });
  }
  private write(p: Piece, bar: Bar, names: string[], level: number, beat: number) {
    const { band, at } = this, bars = this.count, loose = () => (random() - 0.5) * (p.fight ? 0.008 : 0.022);
    // A passage breathes: it leans on its middle bars.
    const arch = p.fight ? 1 : 0.9 + 0.14 * Math.sin((min(1, (this.bar + 0.5) / 8) * Math.PI));
    for (const name of names) {
      const part = p.parts[name], vel = part.vel * level * arch, who = part.who!, lo = part.lo ?? 48, shift = part.shift ?? 0;
      let from = 0;
      if (part.role === "pad") for (const c of bar.chords) {
        const now = voices(c, lo, part.n ?? 3, this.held.get(name) ?? null);
        this.held.set(name, now);
        now.forEach((m, i) => band.play(who, m, at + from * beat, c.beats * beat, vel * (i === now.length - 1 ? 1 : 0.86), { swell: c.beats * beat > 2 }));
        from += c.beats;
      } else if (part.role === "bass") for (const c of bar.chords) {
        const m = low(c, lo), long = c.beats * beat;
        band.play(who, m, at + from * beat, long * 0.96, vel);
        // The fifth, sometimes, to get up again.
        if (who !== "sub" && c.beats >= 3 && random() < 0.55) band.play(who, m + (c.notes.includes((m + 7) % 12) ? 7 : 12), at + (from + c.beats * 0.625) * beat, long * 0.35, vel * 0.55);
        from += c.beats;
      } else if (part.role === "drone") {
        if (this.bar % 2 === 0) [0, 7].forEach((k) => band.play(who, low(bar.chords[0], lo) + k, at, beat * p.beats * 2, vel * (k ? 0.6 : 1), { rise: 1.1 }));
      } else if (part.role === "lead" || part.role === "under") {
        const from = this.sung.get(name) ?? 0;
        let before = from;
        for (const n of bar.tune) {
          const c = bar.chords[min(bar.chords.length - 1, floor((n.at / p.beats) * bar.chords.length))], m = part.role === "lead" ? n.midi + shift : below(n.midi, c) + shift;
          if (part.role === "under" && n.long < 1) continue;
          // Higher is a little louder, and so is what falls on the first beat.
          const hard = vel * (1 + clampNote(n.midi) * 0.1 + (n.at === 0 ? 0.05 : 0)) * (0.96 + random() * 0.08);
          band.play(who, m, at + n.at * beat + loose() + (n.at ? 0 : 0.004), n.long * beat * (part.short ?? 0.99), hard, { from: before && n.at > 0 ? before : 0, swell: n.long * beat > 1.3 });
          before = m;
        }
        this.sung.set(name, before);
      } else if (part.role === "arp" || part.role === "pulse") {
        const figure = part.figure![bars % part.figure!.length].split(" "), step = p.beats / figure.length;
        figure.forEach((f, i) => {
          if (f === ".") return;
          const c = bar.chords[min(bar.chords.length - 1, floor((i / figure.length) * bar.chords.length))], strong = f.endsWith("!"), k = parseInt(f), m = part.role === "arp" ? ladder(c, lo, 8)[k] : low(c, lo) + k;
          // Broken chords are never twice the same.
          if (part.role === "arp" && !p.fight && i && random() < 0.08) return;
          const hard = vel * (strong ? 1.15 : part.role === "pulse" ? 0.78 : i === 0 ? 1.05 : 0.78 + random() * 0.2);
          band.play(who, m, at + i * step * beat + loose(), step * beat * (part.short ?? 1.6), hard, { rise: 0.018 });
        });
      } else if (part.role === "spark") {
        if (random() < 0.5) {
          const c = bar.chords[0], all = ladder(c, lo, 5), n = 1 + floor(random() * 3), first = floor(random() * 3), when = floor(random() * p.beats);
          for (let i = 0; i < n; i++) band.play(who, all[min(4, first + i)], at + (when + i * 0.5) * beat + loose(), beat, vel * (0.7 + random() * 0.4));
        }
      } else for (const [tap, line] of Object.entries(part.kit!) as [Tap, string][]) {
        const [marks, every] = line.split("@");
        if (every) {
          if (bars % Number(every) === 0) band.tap(tap, at, vel);
          continue;
        }
        [...marks].forEach((mark, i) => {
          if (mark !== "." && mark) band.tap(tap, at + ((i * p.beats) / marks.length) * beat + loose() * 0.5, vel * (mark === "x" ? 1 : mark === "o" ? 0.68 : 0.42) * (0.94 + random() * 0.1));
        });
      }
    }
  }
}
/** The bass of a chord, at `lo` or just above. */
const low = (c: Pick<Chord, "bass">, lo: number) => lo + ((((c.bass - lo) % 12) + 12) % 12);
/** -1..1: how high a note is among those one sings. */
const clampNote = (m: number) => max(-1, min(1, (m - 72) / 12));
/** The nearest note of the chord, a third to a sixth below. */
function below(m: number, c: Pick<Chord, "notes">) {
  for (let k = 3; k <= 9; k++) if (c.notes.includes((((m - k) % 12) + 12) % 12)) return m - k;
  return m - 12;
}
