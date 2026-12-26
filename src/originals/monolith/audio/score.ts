// The music: a slow bass guitar, tired tape strings and iron percussion. It is written bar by
// bar while it plays, from the place, the hour and the danger, and it knows how to be silent.
import { heroes, lightOf, type World } from "../sim/state";
import { WARDEN_KINDS, type WardenKind } from "../sim/wardens";
import { regionAt } from "../world/land";
import { hypot } from "../world/noise";
import { hz, type Synth } from "./synth";

const { random, floor, max, min } = Math;
type Mood = "calm" | "night" | "marsh" | "forge" | "deep" | "sea" | "cold" | "danger" | "boss" | WardenKind | "title";
const FIGHTS: Mood[] = ["danger", "boss", "mother", "titan", "king", "leviathan", "colosse"];
interface Page {
  /** Beats a minute. */
  pace: number;
  /** Bass note and the notes above it, one entry a bar. */
  chords: number[][];
  /** Notes the lead may choose from. */
  scale: number[];
  pluck: number;
  pad: number;
  lead: number;
  drums: number;
  /** Bars of silence between two passages. */
  rest: number;
  bars: number;
}
const PAGES: Record<Mood, Page> = {
  // D major leaning on its second: open, a little sad.
  title: { pace: 62, chords: [[38, 57, 62, 66], [35, 54, 62, 66], [43, 55, 59, 66], [45, 57, 61, 64]], scale: [66, 69, 71, 74, 76, 78, 81], pluck: 1, pad: 1, lead: 0.8, drums: 0, rest: 0, bars: 16 },
  calm: { pace: 66, chords: [[38, 57, 62, 66], [43, 59, 62, 66], [40, 55, 59, 66], [45, 57, 62, 64], [35, 54, 62, 66], [43, 55, 59, 69], [38, 57, 64, 66], [45, 57, 61, 64]], scale: [62, 64, 66, 69, 71, 74, 76, 78], pluck: 1, pad: 0.6, lead: 0.6, drums: 0, rest: 14, bars: 16 },
  night: { pace: 54, chords: [[38, 57, 60, 65], [34, 53, 58, 62], [41, 57, 60, 64], [36, 55, 60, 62]], scale: [62, 65, 67, 69, 72, 74, 77], pluck: 0.6, pad: 1, lead: 0.4, drums: 0, rest: 18, bars: 12 },
  marsh: { pace: 58, chords: [[36, 55, 60, 63], [36, 54, 60, 63], [44, 56, 60, 63], [43, 55, 58, 62]], scale: [60, 63, 65, 67, 70, 72, 75], pluck: 0.5, pad: 1, lead: 0.5, drums: 0.15, rest: 14, bars: 12 },
  // Phrygian, with an anvil far behind.
  forge: { pace: 50, chords: [[40, 52, 59, 64], [41, 53, 57, 64], [40, 52, 55, 62], [38, 53, 57, 60]], scale: [64, 65, 67, 71, 72, 76], pluck: 0.45, pad: 1.1, lead: 0.3, drums: 0.22, rest: 16, bars: 12 },
  // Whole tones: nothing ever comes home.
  deep: { pace: 46, chords: [[36, 60, 64, 70], [34, 58, 64, 68], [38, 60, 66, 70], [36, 58, 62, 66]], scale: [70, 72, 74, 76, 78, 80, 82], pluck: 0.35, pad: 0.9, lead: 0.75, drums: 0, rest: 18, bars: 10 },
  // Lydian, wide apart, in no hurry: the tide counts the bars.
  sea: { pace: 52, chords: [[41, 60, 64, 71], [36, 59, 64, 67], [43, 59, 62, 69], [38, 57, 65, 72]], scale: [69, 71, 72, 74, 76, 79, 81], pluck: 0.55, pad: 1.1, lead: 0.6, drums: 0, rest: 16, bars: 12 },
  // Bare fifths, one note at a time. The rests do the rest.
  cold: { pace: 42, chords: [[45, 57, 64, 76], [41, 57, 65, 72], [38, 57, 62, 74], [40, 59, 64, 71]], scale: [76, 79, 81, 83, 84, 88], pluck: 0.28, pad: 0.7, lead: 0.7, drums: 0, rest: 20, bars: 10 },
  leviathan: { pace: 116, chords: [[33, 52, 57, 64], [33, 53, 57, 65], [36, 55, 60, 64], [31, 50, 55, 62], [33, 52, 57, 67], [29, 53, 57, 60], [38, 50, 57, 65], [28, 52, 56, 62]], scale: [64, 65, 69, 71, 72, 76, 77], pluck: 1, pad: 1.1, lead: 0.6, drums: 1.4, rest: 0, bars: 8 },
  colosse: { pace: 84, chords: [[38, 50, 57, 64], [38, 50, 58, 65], [36, 48, 55, 63], [34, 53, 58, 65], [38, 50, 57, 69], [31, 50, 55, 62]], scale: [69, 70, 74, 76, 77, 81], pluck: 1, pad: 1.2, lead: 0.45, drums: 1.9, rest: 0, bars: 8 },
  mother: { pace: 108, chords: [[36, 48, 55, 60], [36, 48, 54, 60], [44, 56, 60, 63], [43, 55, 59, 62], [36, 48, 55, 63], [41, 53, 56, 60], [38, 50, 56, 60], [43, 55, 59, 65]], scale: [60, 63, 65, 66, 67, 70, 72], pluck: 1, pad: 0.8, lead: 0.4, drums: 1.3, rest: 0, bars: 8 },
  titan: { pace: 92, chords: [[40, 52, 59, 64], [40, 52, 59, 65], [41, 53, 57, 60], [40, 52, 56, 62]], scale: [64, 65, 68, 71, 74], pluck: 1, pad: 0.9, lead: 0.3, drums: 1.8, rest: 0, bars: 8 },
  king: { pace: 138, chords: [[36, 54, 60, 64], [36, 54, 60, 66], [34, 52, 58, 64], [38, 56, 62, 66], [36, 54, 60, 70], [32, 50, 56, 62]], scale: [66, 68, 70, 72, 74, 76, 78], pluck: 0.9, pad: 1, lead: 0.7, drums: 1.2, rest: 0, bars: 8 },
  danger: { pace: 104, chords: [[38, 50, 57, 60], [38, 50, 57, 61], [34, 50, 58, 62], [36, 52, 55, 60]], scale: [62, 65, 69, 72], pluck: 1, pad: 0.35, lead: 0, drums: 1, rest: 0, bars: 4 },
  boss: { pace: 126, chords: [[38, 50, 57, 62], [38, 50, 58, 63], [34, 50, 58, 65], [36, 48, 55, 64], [38, 50, 57, 65], [43, 55, 58, 62], [41, 53, 57, 60], [45, 52, 57, 61]], scale: [62, 65, 69, 70, 74, 77], pluck: 1, pad: 0.7, lead: 0.55, drums: 1.4, rest: 0, bars: 8 },
};
export class Score {
  private s: Synth;
  private mood: Mood = "calm";
  /** Time of the next bar, bars left to play, bars left to rest. */
  private at = 0;
  private left = 0;
  private rest = 2;
  private bar = 0;
  private threat = 0;
  private last = 69;
  private bus: GainNode;
  title = false;
  constructor(s: Synth) {
    this.s = s;
    this.bus = s.node(1, s.music);
    // The music has its own small room.
    const echo = s.audio.createDelay(1), back = s.node(0.34, echo), dark = s.filter("lowpass", 1700, back);
    echo.delayTime.value = 0.42;
    echo.connect(dark);
    this.bus.connect(s.node(0.22, echo));
    echo.connect(s.node(0.5, s.music));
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
  private home(w: World): Mood {
    const low = heroes(w).length ? min(...heroes(w).map((h) => regionAt(h.z))) : 0;
    return low === 5 ? "cold" : low === 4 ? "sea" : low === 3 ? "deep" : low === 2 ? "forge" : low === 1 ? "marsh" : lightOf(w) < 0.3 ? "night" : "calm";
  }
  tick(w: World | null, dt: number) {
    const { s } = this, want: Mood = this.title || !w ? "title" : this.keeper(w) ?? (w.stag.engaged && !w.stag.done ? "boss" : (this.threat = max(this.danger(w), this.threat - dt * 0.12)) > 0.35 ? "danger" : this.home(w));
    if (want !== this.mood) {
      const urgent = want === "title" || FIGHTS.includes(want), over = FIGHTS.includes(this.mood);
      if (urgent || over || !this.left) {
        this.mood = want;
        this.bar = 0;
        this.left = urgent ? PAGES[want].bars : 0;
        this.rest = over && !urgent ? 5 : urgent ? 0 : this.rest;
        // The old passage lets go; the new one starts at once.
        this.at = min(this.at, s.now + 0.12);
      }
    }
    if (this.at < s.now) this.at = s.now + 0.06;
    if (this.at - s.now > 0.35) return;
    const page = PAGES[this.mood], beat = 60 / page.pace;
    if (!this.left && page.rest && this.rest > 0) this.rest--;
    else {
      if (!this.left) this.left = page.bars;
      this.write(page, beat, w);
      this.bar++;
      if (!--this.left) this.rest = floor(page.rest * (0.6 + random() * 0.8));
    }
    this.at += beat * 4;
  }
  private write(page: Page, beat: number, w: World | null) {
    const { s, at, bus, bar } = this, chord = page.chords[bar % page.chords.length], [bass, ...top] = chord, opening = min(1, (bar + 1) / 3), fight = FIGHTS.includes(this.mood), phase = !w ? 1 : this.mood === "boss" ? w.stag.phase : fight && this.mood !== "danger" ? w.wardens[this.mood as WardenKind].phase : 1;
    // Under the blows, not over them.
    bus.gain.setTargetAtTime(fight ? 0.42 : 1, at, 0.2);
    const note = (m: number, when: number, gain: number, bright = 0.45) => s.play(s.pluck(m, bright), at + when * beat + random() * 0.012, gain * 0.32, bus);
    // Bass, then broken chords.
    if (fight) for (let i = 0; i < 8; i++) note(bass + (i % 4 === 3 ? 12 : 0) - (i === 6 ? 2 : 0), i / 2, i % 2 ? 0.55 : 0.95, 0.8);
    else {
      note(bass, 0, 0.9, 0.3);
      if (random() < 0.6) note(bass + 7, 2.5, 0.45, 0.3);
    }
    const order = [0, 1, 2, 1, 0, 2, 1, 2];
    if (!fight) for (let i = 1; i < 8; i++) if (random() < 0.62 * page.pluck) note(top[order[i]], i / 2, (0.32 + random() * 0.2) * opening, 0.35 + random() * 0.2);
    // Tape strings: three slightly wrong saws a note, breathing.
    if (page.pad) for (const m of fight ? [bass + 12, ...top] : top) for (const d of [-7, 6]) {
      const long = beat * 4 * 1.12, g = s.audio.createGain(), o = s.osc("sawtooth", hz(m), s.filter("lowpass", fight ? 900 : 620, g), d + random() * 3);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(0.021 * page.pad * opening, at + long * 0.4);
      g.gain.linearRampToValueAtTime(0.0001, at + long);
      g.connect(bus);
      o.start(at);
      o.stop(at + long + 0.05);
    }
    // A line that hesitates.
    if (page.lead && bar > 1) for (let i = 0; i < 4; i++) if (random() < page.lead * (i === 0 ? 0.55 : 0.36)) {
      const near = page.scale.filter((m) => Math.abs(m - this.last) < 6 && m !== this.last), m = near[floor(random() * near.length)] ?? page.scale[0];
      this.last = m;
      if (fight) note(m, i + (random() < 0.4 ? 0.5 : 0), 0.7, 0.9);
      else {
        // A glass rubbed by a finger.
        const t = at + i * beat, long = beat * (1.5 + random() * 1.5), g = s.audio.createGain(), o = s.osc("sine", hz(m + 12), g);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.03, t + long * 0.35);
        g.gain.linearRampToValueAtTime(0.0001, t + long);
        g.connect(bus);
        o.start(t);
        o.stop(t + long + 0.05);
      }
    }
    if (!page.drums) return;
    const hit = (when: number, f: number, gain: number, hold: number) => {
      const t = at + when * beat, g = s.env(t, 0.002, hold, gain * 0.5 * page.drums, bus), o = s.osc("sine", f * 2.1, g);
      o.frequency.setValueAtTime(f * 2.1, t);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
      o.start(t);
      o.stop(t + hold + 0.05);
    }, iron = (when: number, gain: number, low = 3400, hold = 0.05) => {
      const t = at + when * beat, { source, from } = s.noise(s.filter("bandpass", low, s.env(t, 0.001, hold, gain * 0.2 * page.drums, bus), 1.6));
      source.start(t, from);
      source.stop(t + hold + 0.05);
    };
    if (!fight) return hit(0, 46, 0.6, 0.5);
    for (const b of phase > 1 ? [0, 0.75, 1.5, 2, 2.75, 3.5] : [0, 1.5, 2]) hit(b, 48, 0.8, 0.26);
    for (const b of [1, 3]) {
      hit(b, 92, 0.4, 0.12);
      iron(b, 1, 1500, 0.14);
    }
    for (let i = 0; i < 8 * (phase > 2 ? 2 : 1); i++) iron(phase > 2 ? i / 4 : i / 2, i % 2 ? 0.25 : 0.5);
    if (fight && this.mood !== "danger" && bar % 4 === 0) iron(0, 1.6, 5200, 1.1);
  }
}
