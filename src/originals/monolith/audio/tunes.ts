// What is played, written down: chords, melodies, who plays them and when. No sound is made here.
// One motif runs through everything (four notes: down, up a step, further down), and every place
// bends it its own way.
export type Player = "piano" | "celesta" | "harp" | "strings" | "cello" | "choir" | "horn" | "brass" | "reed" | "flute" | "glass" | "organ" | "sub";
export type Tap = "low" | "mid" | "rim" | "shake" | "anvil" | "gong" | "swell";
export type Place = "title" | "calm" | "home" | "night" | "dawn" | "marsh" | "forge" | "deep" | "sea" | "cold" | "danger" | "boss" | "mother" | "titan" | "king" | "leviathan" | "colosse" | "victory";
interface Part {
  /** pad: held chords. bass: their root. arp: their notes one by one. lead: the melody. under: a second voice below it. pulse: a stubborn figure on the root. drone: one long note. spark: a few high notes, by chance. */
  role: "pad" | "bass" | "arp" | "lead" | "under" | "pulse" | "drone" | "spark" | "drums";
  who?: Player;
  /** 0..1 */
  vel: number;
  /** Lowest note, and how many, for chords; shift in semitones for melodies. */
  lo?: number;
  n?: number;
  shift?: number;
  /** One bar of figures each, taken in turn. Arp: steps of the chord. Pulse: semitones above the root, `!` for an accent. */
  figure?: string[];
  /** Short notes: share of their time they last. */
  short?: number;
  kit?: Partial<Record<Tap, string>>;
}
export interface Piece {
  /** Beats a minute, beats a bar. */
  pace: number;
  beats: number;
  /** The notes a melody may use, from the first of the scale. */
  key: string;
  sections: Record<string, { chords: string; tune?: string }>;
  parts: Record<string, Part>;
  /** Passages: sections in order, who plays, how loud. A fight has one passage a phase. */
  form: [section: string, parts: string, level: number][][];
  /** Bars of silence after a passage. */
  rest: number;
  /** The chord it stops on, when it stops. */
  close?: string;
  /** Louder or softer than the others, all of it. */
  gain?: number;
  fight?: boolean;
}
const STEPS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pitch = (s: string) => STEPS[s[0]] + (s[1] === "#" ? 1 : s[1] === "b" ? -1 : 0);
const KINDS: Record<string, number[]> = {
  "": [0, 4, 7], m: [0, 3, 7], 5: [0, 7], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 7: [0, 4, 7, 10], sus2: [0, 2, 7], sus4: [0, 5, 7], "7sus4": [0, 5, 7, 10], add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14], m9: [0, 3, 7, 10, 14], maj9: [0, 4, 7, 11, 14],
  6: [0, 4, 7, 9], m6: [0, 3, 7, 9], m7b5: [0, 3, 6, 10], dim7: [0, 3, 6, 9], aug: [0, 4, 8], "7b5": [0, 4, 6, 10], "9b5": [0, 4, 6, 10, 14],
};
const SCALES: Record<string, number[]> = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10, 11], phrygian: [0, 1, 3, 5, 7, 8, 10, 11], lydian: [0, 2, 4, 6, 7, 9, 11], whole: [0, 2, 4, 6, 8, 10] };
export interface Chord {
  /** Pitch classes, root first; the bass note. */
  notes: number[];
  bass: number;
  beats: number;
}
export function chord(s: string): Omit<Chord, "beats"> {
  const [name, under] = s.split("/"), long = name[1] === "#" || name[1] === "b" ? 2 : 1, kind = KINDS[name.slice(long)];
  if (!kind) throw new Error(`accord inconnu : ${s}`);
  const root = (pitch(name) + 12) % 12;
  return { notes: kind.map((k) => (root + k) % 12), bass: under ? (pitch(under) + 12) % 12 : root };
}
export interface Note {
  /** In beats from the start of the bar. */
  at: number;
  long: number;
  midi: number;
}
export interface Bar {
  chords: Chord[];
  tune: Note[];
}
const bars = (s: string) => s.split("|").map((b) => b.trim().split(/\s+/).filter(Boolean));
export const midi = (s: string) => 12 * (Number(s.replace(/^[A-G][#b]?/, "")) + 1) + pitch(s);
/** Reads a section: one entry a bar. */
export function read(p: Piece, name: string): Bar[] {
  const { chords, tune } = p.sections[name], sung = tune ? bars(tune) : [];
  return bars(chords).map((list, i) => {
    let at = 0;
    const notes: Note[] = [];
    for (const word of sung[i] ?? []) {
      const [n, long = "1"] = word.split(":"), beats = Number(long);
      if (n !== "-") notes.push({ at, long: beats, midi: midi(n) });
      at += beats;
    }
    if (sung[i] && Math.abs(at - p.beats) > 1e-6) throw new Error(`mesure ${i + 1} de ${name} : ${at} temps`);
    return { chords: list.map((c) => ({ ...chord(c), beats: p.beats / list.length })), tune: notes };
  });
}
/** Notes allowed by the key of a piece, as pitch classes. */
export function scale(p: Piece): number[] {
  const [root, kind] = p.key.split(" ");
  return SCALES[kind].map((k) => (pitch(root) + k + 12) % 12);
}
/** Every note of a chord from `lo` up, in order. */
export const ladder = (c: Pick<Chord, "notes">, lo: number, n: number) => {
  const out: number[] = [];
  for (let m = lo; out.length < n; m++) if (c.notes.includes(((m % 12) + 12) % 12)) out.push(m);
  return out;
};
/** `n` voices for a chord above `lo`, each as near as possible to where it was. */
export function voices(c: Pick<Chord, "notes">, lo: number, n: number, before: number[] | null): number[] {
  const all = ladder(c, lo, n + 5);
  let best: number[] = [], least = Infinity;
  for (let k = 0; k < 5; k++) for (const open of [0, 1]) {
    // Close together, or with a gap after the lowest: wider, calmer.
    const v = all.slice(k, k + 1).concat(all.slice(k + 1 + open, k + n + open)), heard = new Set(v.map((m) => m % 12)).size, third = c.notes.length > 2 && !v.some((m) => m % 12 === c.notes[1]) ? 4 : 0;
    const cost = (before ? v.reduce((s, m, i) => s + Math.abs(m - (before[i] ?? m)), 0) / n : Math.abs(v[0] - lo - 2)) + (Math.min(n, c.notes.length) - heard) * 2.5 + third + (v[0] - lo) * 0.12;
    if (cost < least) [best, least] = [v, cost];
  }
  return best;
}
// --- The motif ---------------------------------------------------------------------------
// D A B F# | D A E F#, one beat, a half, one, one and a half.
export const PIECES: Record<Place, Piece> = {
  title: {
    pace: 64, beats: 4, key: "D major", rest: 0,
    sections: {
      I: { chords: "Dadd9 | Gmaj7 | Dadd9 | Asus4" },
      A: { chords: "D | Bm7 | Gmaj7 | Asus4 A | D/F# | Bm7 | Em7 A7sus4 | Dadd9", tune: "D5 A4:.5 B4 F#4:1.5 | D5 A4:.5 E5 F#5:1.5 | G5:1.5 F#5:.5 D5 B4 | E5:3 C#5 | D5 A4:.5 B4 F#4:1.5 | D5 F#5:.5 A5 F#5:1.5 | G5 F#5:.5 E5:.5 F#5 E5 | D5:4" },
      B: { chords: "G | A | F#m7 | Bm7 | G | D/F# | Em7 | A7sus4 A", tune: "B5:1.5 A5:.5 F#5 D5 | E5:3 C#5 | A5:1.5 F#5:.5 C#5:2 | D5:3 B4 | B4 D5 E5:.5 G5:1.5 | F#5:3 A5 | G5 F#5 E5 D5 | E5:4" },
      O: { chords: "Gmaj7 | Dadd9/F# | Em7 | Asus4" },
    },
    parts: {
      arp: { role: "arp", who: "piano", vel: 0.42, lo: 50, figure: ["0 2 3 4 5 4 3 2", "0 2 4 3 5 3 4 2"] }, bass: { role: "bass", who: "harp", vel: 0.75, lo: 33 }, sub: { role: "bass", who: "sub", vel: 0.5, lo: 26 },
      str: { role: "pad", who: "strings", vel: 0.5, lo: 54, n: 4 }, choir: { role: "pad", who: "choir", vel: 0.42, lo: 59, n: 3 }, pno: { role: "lead", who: "piano", vel: 0.85 }, cel: { role: "lead", who: "cello", vel: 0.72, shift: -12 }, vln: { role: "lead", who: "cello", vel: 0.62 },
      low: { role: "under", who: "horn", vel: 0.4, shift: -12 }, star: { role: "spark", who: "celesta", vel: 0.26, lo: 79 }, drum: { role: "drums", vel: 0.55, kit: { low: "x.....o.", swell: "" } },
    },
    form: [[["I", "arp str", 0.6], ["A", "arp bass pno", 0.75], ["A", "arp bass str cel star", 0.85], ["B", "arp bass sub str choir vln low drum", 1], ["A", "arp bass sub str choir vln pno drum", 1], ["O", "arp str star", 0.6]]],
  },
  calm: {
    pace: 74, beats: 4, key: "D major", rest: 9, close: "Dadd9",
    sections: {
      A: { chords: "Dadd9 | Gmaj7 | Dadd9 | A7sus4 | Bm7 | Gmaj7 | Em7 | A7sus4", tune: "F#5:1.5 E5:.5 D5 A4 | B4:3 - | F#5:1.5 E5:.5 D5 F#5 | E5:3 - | D5:1.5 E5:.5 F#5 A5 | G5:1.5 F#5:.5 D5 B4 | - B4 D5 F#5 | E5:2 D5:2" },
      B: { chords: "G | D/F# | Em7 | Bm7 | G | D/F# | Em7 A7sus4 | Dadd9", tune: "D5 A4:.5 B4 G4:1.5 | D5 A4:.5 E5 F#5:1.5 | G5:1.5 F#5:.5 E5 B4 | D5:3 - | D5 A4:.5 B4 D5:1.5 | F#5 A5:.5 F#5 D5:1.5 | E5:1.5 F#5:.5 E5 C#5 | D5:4" },
      O: { chords: "Gmaj7 | Dadd9 | Gmaj7 | A7sus4" },
    },
    parts: {
      gtr: { role: "arp", who: "harp", vel: 0.5, lo: 50, figure: ["0 . 2 3 . 4 3 2", "0 . 3 2 4 . 3 .", "0 2 . 4 3 . 2 3"] }, bass: { role: "bass", who: "harp", vel: 0.8, lo: 35 }, pno: { role: "lead", who: "piano", vel: 0.72 }, str: { role: "pad", who: "strings", vel: 0.34, lo: 54, n: 3 },
      flt: { role: "lead", who: "flute", vel: 0.5 }, low: { role: "under", who: "cello", vel: 0.34, shift: -12 }, star: { role: "spark", who: "celesta", vel: 0.2, lo: 78 },
    },
    form: [
      [["O", "gtr bass", 0.6], ["A", "gtr bass pno", 0.8], ["B", "gtr bass str flt low", 0.95], ["O", "gtr str star", 0.6]],
      [["O", "gtr str", 0.55], ["B", "bass str pno", 0.8], ["A", "gtr bass str flt", 0.95], ["B", "gtr bass str pno low star", 1]],
      [["O", "bass str star", 0.6], ["A", "bass str low flt", 0.75], ["O", "gtr bass star", 0.6]],
    ],
  },
  /** By a fire, under a roof. */
  home: {
    pace: 78, beats: 3, key: "G major", rest: 10, close: "Gadd9",
    sections: {
      A: { chords: "G | Em7 | Cmaj7 | D7sus4 | G/B | Cmaj7 | Am7 D7 | Gadd9", tune: "D5:2 B4 | G4 A4 B4 | E5:2 D5 | A4:3 | D5:2 G5 | E5:1.5 D5:.5 C5 | C5:1.5 A4:1.5 | G4:3" },
      B: { chords: "Em7 | Bm7 | Cmaj7 | G/B | Am7 | Em7 | A7 | D7sus4", tune: "G5 D5:.5 E5 B4:.5 | D5:3 | E5:1.5 G5:.5 E5 | D5:2 B4 | C5:2 E5 | B4:2 G4 | A4:1.5 B4:.5 C#5 | D5:3" },
    },
    parts: { arp: { role: "arp", who: "piano", vel: 0.36, lo: 48, figure: ["0 2 3 4 3 2", "0 3 2 4 2 3"] }, pno: { role: "lead", who: "piano", vel: 0.72 }, str: { role: "pad", who: "strings", vel: 0.24, lo: 55, n: 3 }, box: { role: "lead", who: "celesta", vel: 0.26, shift: 12 }, bass: { role: "bass", who: "harp", vel: 0.5, lo: 36 } },
    form: [[["A", "arp pno", 0.8], ["B", "arp str pno bass", 0.9], ["A", "arp str pno box bass", 0.9]], [["A", "arp box", 0.7], ["A", "arp pno str", 0.85]]],
  },
  night: {
    pace: 56, beats: 4, key: "D minor", gain: 1.2, rest: 10, close: "Dmadd9",
    sections: {
      I: { chords: "Dmadd9 | Bbmaj7 | Dmadd9 | Gm7" },
      A: { chords: "Dm | Bbmaj7 | F/A | Gm9 | Dm/F | Bbmaj7 | Gm7 | A7sus4 A7", tune: "D5 A4:.5 Bb4 F4:1.5 | D5 A4:.5 E5 F5:1.5 | C5 F5:.5 G5 A5:1.5 | G5:3 - | D5 A4:.5 Bb4 F4:1.5 | A5:2 F5 D5 | Bb4 D5:.5 F5 G5:1.5 | E5:2 C#5:2" },
    },
    parts: { choir: { role: "pad", who: "choir", vel: 0.34, lo: 53, n: 3 }, str: { role: "pad", who: "strings", vel: 0.28, lo: 50, n: 3 }, bass: { role: "bass", who: "sub", vel: 0.5, lo: 26 }, box: { role: "lead", who: "celesta", vel: 0.42 }, cel: { role: "lead", who: "cello", vel: 0.46, shift: -12 }, arp: { role: "arp", who: "harp", vel: 0.3, lo: 50, figure: ["0 . . 2 . 3 . .", "0 . 2 . . 4 . 3", ". . 2 . 3 . . ."] }, star: { role: "spark", who: "celesta", vel: 0.16, lo: 81 } },
    form: [[["I", "choir bass arp", 0.6], ["A", "bass arp choir box", 0.8], ["I", "str bass star", 0.5]], [["I", "str bass", 0.5], ["A", "str bass arp cel", 0.85], ["A", "choir str bass box", 0.75]]],
  },
  dawn: {
    pace: 66, beats: 4, key: "D major", rest: 6, close: "Dadd9",
    sections: { A: { chords: "D5 | Gmaj7/D | D/F# | Gmaj7 | Asus4 | Dadd9", tune: "- - D4 A4 | B4 F#4:.5 D5 A4:1.5 | E5 F#5:3 | G5:1.5 F#5:.5 E5 D5 | E5:4 | D5:4" } },
    parts: { str: { role: "pad", who: "strings", vel: 0.46, lo: 54, n: 4 }, horn: { role: "lead", who: "horn", vel: 0.52 }, bass: { role: "bass", who: "sub", vel: 0.5, lo: 26 }, arp: { role: "arp", who: "harp", vel: 0.4, lo: 50, figure: ["0 1 2 3 4 5 6 7"] }, star: { role: "spark", who: "celesta", vel: 0.22, lo: 78 } },
    form: [[["A", "str horn bass arp star", 0.9]]],
  },
  marsh: {
    pace: 84, beats: 3, key: "C minor", rest: 10, close: "Cm",
    sections: {
      I: { chords: "Cm | Cm | Abmaj7 | G7" },
      A: { chords: "Cm | Cm/Eb | Abmaj7 | G7 | Cm/Eb | Fm6 | Dm7b5 | G7", tune: "C5 G4:.5 Ab4 Eb4:.5 | G4:2 F4 | C5:1.5 Bb4:.5 Ab4 | G4:3 | Eb5:2 D5 | C5:1.5 D5:.5 Ab4 | F4 Ab4 C5 | B4:3" },
      B: { chords: "Abmaj7 | Gm7 | Fm7 | Cm/Eb | Dm7b5 | G7 | Cm | Cm", tune: "C5:1.5 Eb5:.5 G5 | F5:2 D5 | Eb5:1.5 C5:.5 Ab4 | C5:2 G4 | Ab4 C5 F5 | D5:2 B4 | C5:3 | -:3" },
    },
    parts: { pizz: { role: "arp", who: "harp", vel: 0.4, lo: 48, figure: ["0 . 2 . 3 .", "0 . 3 2 . .", "0 . 2 . 3 2"] }, dr: { role: "drone", who: "cello", vel: 0.3, lo: 36 }, str: { role: "pad", who: "strings", vel: 0.3, lo: 51, n: 3 }, reed: { role: "lead", who: "reed", vel: 0.5 }, flt: { role: "lead", who: "flute", vel: 0.32, shift: 12 }, choir: { role: "pad", who: "choir", vel: 0.26, lo: 55, n: 3 }, bass: { role: "bass", who: "sub", vel: 0.45, lo: 26 } },
    form: [[["I", "dr pizz", 0.6], ["A", "dr pizz reed", 0.85], ["B", "pizz bass str reed", 0.95], ["I", "dr choir", 0.5]], [["I", "dr choir", 0.5], ["B", "bass str flt pizz", 0.8], ["A", "dr str reed pizz", 0.9]]],
  },
  forge: {
    pace: 58, beats: 4, key: "E phrygian", rest: 10, close: "E5",
    sections: {
      I: { chords: "E5 | F/E | E5 | Dm/E" },
      A: { chords: "Em | F/E | Em | Dm/E | Em | Fmaj7 | Am | Bsus4 B", tune: "E4 B3:.5 C4 G3:1.5 | E4 B3:.5 F4 A4:1.5 | G4:1.5 F4:.5 E4:2 | D4:4 | E4 B4:.5 C5 G4:1.5 | A4:2 F4:2 | E4:1.5 F4:.5 C4:2 | E4:2 D#4:2" },
    },
    parts: { org: { role: "pad", who: "organ", vel: 0.34, lo: 45, n: 3 }, dr: { role: "drone", who: "sub", vel: 0.6, lo: 28 }, horn: { role: "lead", who: "horn", vel: 0.62 }, choir: { role: "pad", who: "choir", vel: 0.3, lo: 52, n: 3 }, pno: { role: "arp", who: "piano", vel: 0.34, lo: 40, figure: ["0 . . . 2 . . .", "0 . . 1 . . 2 ."] }, drum: { role: "drums", vel: 0.5, kit: { low: "x.......", anvil: "......-." } }, more: { role: "drums", vel: 0.6, kit: { low: "x..o....", anvil: "..-...o." } } },
    form: [[["I", "dr drum pno", 0.6], ["A", "dr org horn drum", 0.85], ["I", "dr choir more pno", 0.75]], [["I", "dr org", 0.6], ["A", "dr choir horn more", 0.95], ["I", "dr drum", 0.5]]],
  },
  /** Whole tones: nothing ever comes home. */
  deep: {
    pace: 48, beats: 4, key: "C whole", gain: 1.35, rest: 10, close: "Caug",
    sections: {
      I: { chords: "Caug | Bb7b5 | Caug | D7b5" },
      A: { chords: "Caug | D7b5 | C7b5 | E7b5 | Bbaug | Caug | D7b5 | E7b5", tune: "E5 Bb4:.5 C5 G#4:1.5 | E5 Bb4:.5 F#5 G#5:1.5 | F#5:3 - | D5:1.5 E5:.5 G#5:2 | Bb5 E5:.5 F#5 D5:1.5 | C5:4 | C5 D5 F#5 C5 | G#4:4" },
    },
    parts: { choir: { role: "pad", who: "choir", vel: 0.32, lo: 54, n: 3 }, gl: { role: "pad", who: "glass", vel: 0.26, lo: 66, n: 3 }, bass: { role: "bass", who: "sub", vel: 0.5, lo: 26 }, lead: { role: "lead", who: "glass", vel: 0.5 }, box: { role: "lead", who: "celesta", vel: 0.34 }, star: { role: "spark", who: "celesta", vel: 0.2, lo: 80 } },
    form: [[["I", "choir bass star", 0.6], ["A", "choir bass lead star", 0.85]], [["I", "gl bass", 0.6], ["A", "gl bass box star", 0.8], ["I", "choir star", 0.5]]],
  },
  sea: {
    pace: 80, beats: 3, key: "F lydian", rest: 9, close: "Fmaj7",
    sections: {
      I: { chords: "Fmaj7 | Fmaj7 | G/F | G/F" },
      A: { chords: "Fmaj7 | Fmaj7 | G/F | G/F | Em7 | Am7 | Dm7 | G7sus4", tune: "C5 G4:.5 A4 E4:.5 | C5 G4:.5 D5 E5:.5 | D5:2 B4 | G4:3 | G4:2 B4 | C5:2 E5 | F5:1.5 E5:.5 C5 | D5:3" },
      B: { chords: "Am7 | G | Fmaj7 | C/E | Dm7 | Em7 | Fmaj7 | G", tune: "E5:2 A5 | G5:1.5 D5:.5 B4 | C5 E5 A5 | G5:3 | F5:2 E5 | D5:1.5 E5:.5 B4 | C5:2 A4 | B4:3" },
    },
    parts: { harp: { role: "arp", who: "harp", vel: 0.44, lo: 48, figure: ["0 1 2 3 4 5", "5 4 3 2 3 4", "0 2 1 3 2 4"] }, str: { role: "pad", who: "strings", vel: 0.42, lo: 53, n: 4 }, bass: { role: "bass", who: "sub", vel: 0.5, lo: 26 }, horn: { role: "lead", who: "horn", vel: 0.55 }, flt: { role: "lead", who: "flute", vel: 0.42 }, low: { role: "under", who: "cello", vel: 0.32, shift: -12 }, star: { role: "spark", who: "celesta", vel: 0.18, lo: 79 } },
    form: [[["I", "harp bass", 0.6], ["A", "harp bass horn str", 0.85], ["B", "harp bass str flt low", 1], ["I", "str star", 0.5]], [["I", "str bass", 0.5], ["B", "str bass horn", 0.8], ["A", "harp bass str flt star", 0.9]]],
  },
  /** Bare fifths, one note at a time. The silences do the rest. */
  cold: {
    pace: 50, beats: 4, key: "A minor", gain: 1.35, rest: 11, close: "A5",
    sections: {
      I: { chords: "A5 | Fmaj7 | A5 | Em7" },
      A: { chords: "A5 | Fmaj7 | Dm | Em7 | A5 | Fmaj7 | Dm7 | E7sus4", tune: "A5 E5:.5 F5 C5:1.5 | A5 E5:.5 B5 C6:1.5 | A5:3 - | G5:2 E5:2 | A5 E5:.5 F5 C5:1.5 | E5:3 A4 | C5 D5:.5 F5 E5:1.5 | B4:4" },
    },
    parts: { gl: { role: "pad", who: "glass", vel: 0.26, lo: 64, n: 3 }, str: { role: "pad", who: "strings", vel: 0.26, lo: 57, n: 3 }, bass: { role: "bass", who: "sub", vel: 0.45, lo: 28 }, box: { role: "lead", who: "celesta", vel: 0.42 }, cel: { role: "lead", who: "cello", vel: 0.42, shift: -12 }, pno: { role: "arp", who: "piano", vel: 0.34, lo: 45, figure: ["0 . . . . . . .", "0 . . . 2 . . .", "1 . . . . . . ."] }, star: { role: "spark", who: "celesta", vel: 0.14, lo: 84 } },
    form: [[["I", "gl pno", 0.6], ["A", "bass pno gl box", 0.85]], [["I", "str bass", 0.5], ["A", "str bass pno cel", 0.85], ["I", "gl star", 0.5]]],
  },
  danger: {
    pace: 112, beats: 4, key: "D minor", gain: 1.45, rest: 0, fight: true,
    sections: { A: { chords: "Dm | Dm | Bb | Gm" }, B: { chords: "Dm | Bb | Gm | A7" } },
    parts: { ost: { role: "pulse", who: "strings", vel: 0.62, lo: 38, short: 0.5, figure: ["0! 0 0 7 0 0 3 0", "0! 0 0 7 0! 0 1 0"] }, high: { role: "pulse", who: "strings", vel: 0.62, lo: 62, short: 0.4, figure: [". 0 . 0 . 0 1 0", ". 0 . 0 3 0 1 0"] }, sub: { role: "bass", who: "sub", vel: 0.45, lo: 26 }, drum: { role: "drums", vel: 0.8, kit: { low: "x..o..o.", rim: "..-...-.", shake: "-.-.-.-." } }, str: { role: "pad", who: "strings", vel: 0.3, lo: 57, n: 3 } },
    form: [[["A", "ost sub drum", 0.9], ["B", "ost high sub drum str", 1]]],
  },
  boss: {
    pace: 128, beats: 4, key: "D minor", rest: 0, fight: true,
    sections: {
      A: { chords: "Dm | Dm | Bb | C | Dm | F | Gm | A7", tune: "D5 A4:.5 Bb4 F4:1.5 | D5 A4:.5 E5 F5:1.5 | D5 F5:.5 G5 Bb5:1.5 | G5:2 E5:2 | A5:1.5 G5:.5 F5 D5 | C5:2 F5:2 | Bb4 D5:.5 G5 F5:1.5 | E5:2 C#5:2" },
      B: { chords: "Bb | F | Gm | Dm | Bb | F | Gm | A7", tune: "D5:2 F5:2 | A5:3 G5 | Bb5:2 A5 G5 | A5:4 | F5:2 D5:2 | C5:3 A4 | Bb4 D5 G5 Bb5 | A5:2 C#5:2" },
    },
    parts: { ost: { role: "pulse", who: "strings", vel: 0.72, lo: 38, short: 0.5, figure: ["0! 0 7 0 0! 0 10 7", "0! 0 7 0 3 0 2 0"] }, gtr: { role: "pulse", who: "harp", vel: 0.7, lo: 26, figure: ["0! . . 0 . . 0 ."] }, sub: { role: "bass", who: "sub", vel: 0.55, lo: 26 }, brs: { role: "lead", who: "brass", vel: 0.62 }, low: { role: "under", who: "horn", vel: 0.45 }, str: { role: "pad", who: "strings", vel: 0.4, lo: 57, n: 3 }, choir: { role: "pad", who: "choir", vel: 0.46, lo: 62, n: 3 }, drum: { role: "drums", vel: 0.85, kit: { low: "x..x..x.", mid: "..o...o.", rim: "....x..." } }, more: { role: "drums", vel: 1, kit: { low: "x.xx..x.", mid: "..x...xo", rim: "....x..o", shake: "x-o-x-o-", gong: "x@8" } } },
    form: [[["A", "ost gtr sub drum", 0.85], ["A", "ost sub drum brs str", 1]], [["B", "ost gtr sub drum str brs", 1], ["A", "ost gtr sub more brs low", 1]], [["A", "ost gtr sub more brs low choir", 1], ["B", "ost gtr sub more choir brs str", 1]]],
  },
  mother: {
    pace: 152, beats: 3, key: "C minor", rest: 0, fight: true,
    sections: {
      A: { chords: "Cm | Cm | Fm/C | G7 | Cm | Abmaj7 | Dm7b5 | G7", tune: "C5 G4:.5 Ab4 Eb4:.5 | C5 G4:.5 D5 Eb5:.5 | C5:2 Ab4 | B4:3 | Eb5:2 D5:.5 C5:.5 | C5:2 Ab4 | F5 D5 Ab4 | G4:3" },
      B: { chords: "Abmaj7 | Eb | Fm | Cm | Abmaj7 | Eb | Dm7b5 | G7", tune: "Eb5:2 C5 | Bb4:2 G4 | Ab4 C5 F5 | Eb5:3 | G5:2 Eb5 | Bb5:2 G5 | F5 D5 Ab4 | B4:3" },
    },
    parts: { ost: { role: "pulse", who: "strings", vel: 0.66, lo: 36, short: 0.5, figure: ["0! . 7 7 7 7", "0! . 7 7 8 7"] }, sub: { role: "bass", who: "sub", vel: 0.55, lo: 26 }, reed: { role: "lead", who: "reed", vel: 0.74 }, brs: { role: "lead", who: "brass", vel: 0.5 }, choir: { role: "pad", who: "choir", vel: 0.35, lo: 58, n: 3 }, low: { role: "under", who: "cello", vel: 0.42 }, drum: { role: "drums", vel: 0.85, kit: { low: "x.....", mid: "..o.o.", shake: "-.-.-." } }, more: { role: "drums", vel: 0.95, kit: { low: "x..x..", mid: "..x.xo", rim: "...x..", shake: "x-o-o-", gong: "x@8" } } },
    form: [[["A", "ost sub drum reed", 0.95], ["B", "ost sub drum reed low", 1]], [["A", "ost sub drum choir reed low", 1], ["B", "ost sub more choir brs", 1]], [["B", "ost sub more choir brs low", 1], ["A", "ost sub more choir brs reed", 1]]],
  },
  titan: {
    pace: 88, beats: 4, key: "E phrygian", rest: 0, fight: true,
    sections: { A: { chords: "Em | F | Em | Dm | Em | F | Am | B", tune: "E4 B3:.5 C4 G3:1.5 | A3 C4:.5 F4 E4:1.5 | G4:1.5 F4:.5 E4:2 | D4:3 A3 | E4 B3:.5 C4 G3:1.5 | A4:2 F4:2 | E4 A4:.5 C5 A4:1.5 | B4:2 D#4:2" } },
    parts: { ost: { role: "pulse", who: "strings", vel: 0.74, lo: 28, short: 0.6, figure: ["0! . 0 0 . 0 1 0", "0! . 0 0 . 0 7 5"] }, sub: { role: "bass", who: "sub", vel: 0.6, lo: 26 }, brs: { role: "lead", who: "brass", vel: 0.66 }, hi: { role: "lead", who: "horn", vel: 0.5, shift: 12 }, org: { role: "pad", who: "organ", vel: 0.42, lo: 52, n: 3 }, choir: { role: "pad", who: "choir", vel: 0.42, lo: 57, n: 3 }, drum: { role: "drums", vel: 1, kit: { low: "x.....x.", anvil: "....x..." } }, more: { role: "drums", vel: 1, kit: { low: "x..x..xx", mid: "......oo", anvil: "..o.x..o", gong: "x@8" } } },
    form: [[["A", "ost sub drum", 0.9], ["A", "ost sub drum brs", 1]], [["A", "ost sub drum brs org", 1], ["A", "ost sub more brs hi", 1]], [["A", "ost sub more brs hi choir org", 1]]],
  },
  king: {
    pace: 158, beats: 5, key: "C whole", rest: 0, fight: true,
    sections: { A: { chords: "Caug | D7b5 | Bbaug | E7b5 | Caug | C7b5 | D7b5 | E7b5", tune: "E5 Bb4:.5 C5 G#4:2.5 | E5 Bb4:.5 F#5 G#5:2.5 | F#5:2 D5:3 | D5 E5 G#5:3 | Bb5 E5:.5 F#5 C5:2.5 | E5:2 F#5:3 | C5 D5 F#5 C5:2 | G#4:5" } },
    parts: { ost: { role: "pulse", who: "celesta", vel: 0.27, lo: 60, figure: ["0! 4 8 4 10 4 8 4 2 4", "0! 6 4 6 0 6 4 6 10 6"] }, str: { role: "pulse", who: "strings", vel: 0.62, lo: 36, short: 0.5, figure: ["0! . 0 . . 0 . 0 . ."] }, sub: { role: "bass", who: "sub", vel: 0.55, lo: 26 }, lead: { role: "lead", who: "glass", vel: 0.55 }, reed: { role: "lead", who: "reed", vel: 0.5 }, choir: { role: "pad", who: "choir", vel: 0.5, lo: 58, n: 3 }, brs: { role: "lead", who: "brass", vel: 0.42, shift: -12 }, drum: { role: "drums", vel: 0.85, kit: { low: "x..x......", mid: "......o.o.", shake: "-.-.-.-.-." } }, more: { role: "drums", vel: 0.95, kit: { low: "x..x..x...", mid: "....o...xo", rim: "......x...", shake: "x-o-x-o-o-", gong: "x@8" } } },
    form: [[["A", "ost str sub drum lead", 0.95]], [["A", "ost str sub drum choir reed", 1]], [["A", "ost str sub more choir lead reed brs", 1]]],
  },
  leviathan: {
    pace: 120, beats: 4, key: "A minor", rest: 0, fight: true,
    sections: {
      A: { chords: "Am | F | C | G | Am | Dm | F | E", tune: "A4 E4:.5 F4 C4:1.5 | A4 E4:.5 B4 C5:1.5 | G4 C5:.5 D5 E5:1.5 | D5:2 B4:2 | E5 C5:.5 B4 A4:1.5 | A5:2 F5:2 | C5 D5:.5 F5 A5:1.5 | G#5:2 E5:2" },
      B: { chords: "F | G | Am | Em | F | G | E | E", tune: "A5:3 G5 | B5:2 G5:2 | C6:2 B5 A5 | G5:2 E5:2 | F5:2 A5:2 | G5:1.5 A5:.5 B5 D5 | E5:4 | G#5:2 B4:2" },
    },
    parts: { wave: { role: "arp", who: "harp", vel: 0.5, lo: 45, figure: ["0 1 2 3 4 3 2 1 0 1 2 3 4 3 2 1"] }, ost: { role: "pulse", who: "strings", vel: 0.66, lo: 33, short: 0.5, figure: ["0! . 0 7 . 0 12 7", "0! . 0 7 . 0 8 7"] }, sub: { role: "bass", who: "sub", vel: 0.55, lo: 26 }, brs: { role: "lead", who: "brass", vel: 0.6 }, horn: { role: "lead", who: "horn", vel: 0.6 }, str: { role: "pad", who: "strings", vel: 0.44, lo: 57, n: 3 }, choir: { role: "pad", who: "choir", vel: 0.46, lo: 60, n: 3 }, drum: { role: "drums", vel: 0.85, kit: { low: "x..o..x.", mid: "....o...", shake: "-.-.-.-." } }, more: { role: "drums", vel: 1, kit: { low: "x..x..x.", mid: "..o.x.oo", rim: "....x...", shake: "x-o-x-o-", gong: "x@8" } } },
    form: [[["A", "ost wave sub drum horn", 0.95]], [["B", "ost wave sub drum str brs", 1], ["A", "ost sub more str horn", 1]], [["A", "ost wave sub more choir brs horn", 1], ["B", "ost wave sub more choir str brs", 1]]],
  },
  colosse: {
    pace: 80, beats: 4, key: "D minor", rest: 0, fight: true,
    sections: { A: { chords: "Dm | Bb | Gm | A | Dm/F | Bb | Gm6 | A7", tune: "D5:2 A4 Bb4 | Bb4 F4:3 | D5:2 A4 E5 | E5 C#5:3 | F5:2 E5 D5 | F5:2 D5 Bb4 | E5:2 G5:2 | A5:2 C#5:2" } },
    parts: { org: { role: "pad", who: "organ", vel: 0.5, lo: 50, n: 4 }, ost: { role: "pulse", who: "strings", vel: 0.66, lo: 26, short: 0.7, figure: ["0! . . 0 0! . 7 .", "0! . . 0 0! . 5 3"] }, sub: { role: "bass", who: "sub", vel: 0.65, lo: 26 }, choir: { role: "lead", who: "choir", vel: 0.7 }, chp: { role: "pad", who: "choir", vel: 0.42, lo: 57, n: 3 }, brs: { role: "lead", who: "brass", vel: 0.62, shift: -12 }, run: { role: "arp", who: "strings", vel: 0.4, lo: 57, short: 0.5, figure: ["0 1 2 3 2 1 2 3 4 3 2 1 2 1 0 1"] }, drum: { role: "drums", vel: 1, kit: { low: "x...x...", mid: "......oo" } }, more: { role: "drums", vel: 1, kit: { low: "x..xx.x.", mid: "..o...xx", rim: "....x...", gong: "x@4" } } },
    form: [[["A", "org sub drum choir", 0.95]], [["A", "org ost sub drum choir brs", 1]], [["A", "org ost sub more run choir chp brs", 1]]],
  },
  /** A guardian falls: the motif, at last as it was first heard. */
  victory: {
    pace: 72, beats: 4, key: "D major", gain: 0.72, rest: 8, close: "Dadd9",
    sections: { A: { chords: "D | Bm7 | Gmaj7 | A | Bm7 | G | A7sus4 | Dadd9", tune: "D5 A4:.5 B4 F#4:1.5 | D5 A4:.5 E5 F#5:1.5 | G5:1.5 A5:.5 B5 D5 | C#5:2 E5:2 | F#5:2 D5 A4 | B4 D5:.5 E5 G5:1.5 | F#5:2 E5:2 | D5:4" } },
    parts: { str: { role: "pad", who: "strings", vel: 0.55, lo: 54, n: 4 }, choir: { role: "pad", who: "choir", vel: 0.44, lo: 62, n: 3 }, horn: { role: "lead", who: "horn", vel: 0.62, shift: -12 }, vln: { role: "lead", who: "cello", vel: 0.6 }, bass: { role: "bass", who: "sub", vel: 0.6, lo: 26 }, arp: { role: "arp", who: "piano", vel: 0.42, lo: 50, figure: ["0 2 3 4 5 4 3 2"] }, drum: { role: "drums", vel: 0.6, kit: { low: "x.....o.", gong: "x@8" } } },
    form: [[["A", "str choir horn vln bass arp drum", 1]]],
  },
};
