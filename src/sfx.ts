// Moteur de sons d'interface façon console, 100 % Web Audio (aucun fichier).
// Les volumes sont volontairement discrets.

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = true;
let volume = 0.4;

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = volume;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
      return null;
    }
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  freq: number,
  dur: number,
  type: OscillatorType,
  vol: number,
  delay = 0,
  slideTo?: number,
) {
  if (!enabled) return;
  const c = ac();
  if (!c || !master) return;
  const t0 = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function sweep(
  from: number,
  to: number,
  dur: number,
  vol: number,
  type: OscillatorType = "sine",
) {
  if (!enabled) return;
  const c = ac();
  if (!c || !master) return;
  const t0 = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t0);
  osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.06);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.1);
}

export const sfx = {
  setVolume(value: number) {
    volume = Math.max(0, Math.min(1, value));
    if (master) master.gain.value = volume;
  },
  setEnabled(on: boolean) {
    enabled = on;
  },
  isEnabled() {
    return enabled;
  },
  /** Tick sec de navigation entre cards */
  nav: () => tone(880, 0.045, "sine", 0.09),
  /** Validation / ouverture */
  confirm: () => {
    tone(620, 0.07, "triangle", 0.12);
    tone(930, 0.1, "triangle", 0.11, 0.055);
  },
  /** Retour */
  back: () => {
    tone(520, 0.07, "triangle", 0.1);
    tone(370, 0.09, "triangle", 0.09, 0.05);
  },
  /** Changement d'onglet : petit balayage */
  tab: () => sweep(500, 980, 0.12, 0.08),
  /** Ouverture d'une page de jeu */
  open: () => {
    tone(392, 0.08, "sine", 0.11);
    tone(587, 0.1, "sine", 0.11, 0.06);
    tone(784, 0.16, "sine", 0.1, 0.12);
  },
  /** Lancement d'un jeu : montée énergique */
  launch: () => {
    sweep(220, 1400, 0.35, 0.12, "sawtooth");
    tone(523, 0.09, "triangle", 0.1, 0.05);
    tone(659, 0.09, "triangle", 0.1, 0.12);
    tone(784, 0.2, "triangle", 0.12, 0.19);
  },
  /** Action secondaire (favori, option) */
  toggle: () => tone(740, 0.06, "square", 0.05),
  /** Suppression / danger */
  danger: () => {
    tone(196, 0.12, "square", 0.07);
    tone(147, 0.16, "square", 0.06, 0.09);
  },
  /** Retour accueil */
  home: () => {
    tone(523, 0.07, "sine", 0.1);
    tone(392, 0.12, "sine", 0.1, 0.06);
  },
  /** Séquence de démarrage de la console */
  boot: () => {
    sweep(110, 660, 0.7, 0.1, "sawtooth");
    tone(220, 0.5, "sine", 0.09, 0.05);
    tone(277, 0.5, "sine", 0.09, 0.25);
    tone(330, 0.6, "sine", 0.1, 0.45);
    tone(440, 0.7, "sine", 0.11, 0.7);
    tone(880, 0.9, "sine", 0.12, 0.95);
  },
};
