import { system } from "./journal";
// Short synthesized cues, shared by pointer, keyboard and controller interactions.
const movement = ["nav", "bar", "cover", "portal", "setting", "dialog"] as const;
type Movement = (typeof movement)[number];
type Note = [
  hz: number,
  duration: number,
  gain: number,
  delay?: number,
  endRatio?: number,
  type?: OscillatorType,
];
export type Cue =
  | Movement
  | "saverEnter"
  | "saverExit"
  | "confirm"
  | "click"
  | "back"
  | "tab"
  | "open"
  | "launch"
  | "toggle"
  | "toggleOff"
  | "adjust"
  | "danger"
  | "home";
function isMovement(cue: Cue): cue is Movement {
  return movement.some((name) => name === cue);
}
// Variants share the existing volume controls, including saved per-action mutes.
function levelGroup(cue: Cue) {
  if (isMovement(cue)) return "nav";
  if (cue === "click") return "confirm";
  if (cue === "adjust" || cue === "toggleOff") return "toggle";
  return cue;
}
export function cueLevel(cue: Cue) {
  return Math.min(1, Math.max(0, (system().levels[levelGroup(cue)] ?? 100) / 100));
}
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = true,
  volume = 0.4,
  unlocked = false;
const last = new Map<Cue, number>();
const voices: Record<Cue, Note[]> = {
  saverEnter: [
    [392, 0.5, 0.05],
    [261.63, 0.7, 0.04],
    [196, 0.9, 0.025],
  ],
  saverExit: [
    [196, 0.35, 0.04],
    [293.66, 0.5, 0.04],
    [392, 0.7, 0.025],
  ],
  nav: [
    [440, 0.045, 0.09],
    [880, 0.025, 0.018, 0],
  ],
  bar: [
    [587.33, 0.058, 0.068, 0, 1.035],
    [1174.66, 0.032, 0.013, 0.009],
  ],
  cover: [
    [293.66, 0.064, 0.092, 0, 0.88, "triangle"],
    [587.33, 0.032, 0.027, 0, 0.94],
  ],
  portal: [
    [523.25, 0.087, 0.066, 0, 1.04],
    [784, 0.065, 0.024, 0.014, 1.02],
  ],
  setting: [
    [740, 0.029, 0.044, 0, 0.78, "triangle"],
    [370, 0.04, 0.047, 0, 0.88],
  ],
  dialog: [
    [392, 0.05, 0.068, 0, 1.025],
    [1176, 0.022, 0.012, 0, 0.9],
  ],
  click: [
    [980, 0.018, 0.055, 0, 0.5, "triangle"],
    [330, 0.061, 0.095, 0.003, 0.78],
  ],
  confirm: [
    [392, 0.1, 0.13],
    [587.33, 0.15, 0.065],
  ],
  back: [
    [330, 0.09, 0.1],
    [220, 0.13, 0.06],
  ],
  tab: [
    [293.66, 0.09, 0.1],
    [440, 0.16, 0.06],
  ],
  open: [
    [261.63, 0.12, 0.08],
    [392, 0.2, 0.07],
    [523.25, 0.22, 0.035],
  ],
  launch: [
    [130.81, 0.32, 0.11],
    [261.63, 0.38, 0.08],
    [392, 0.45, 0.04],
  ],
  toggle: [
    [440, 0.042, 0.075, 0, 1.08],
    [660, 0.075, 0.067, 0.028, 1.015],
  ],
  toggleOff: [
    [523.25, 0.04, 0.068, 0, 0.96],
    [329.63, 0.072, 0.065, 0.026, 0.93],
  ],
  adjust: [[550, 0.032, 0.064, 0, 0.965, "triangle"]],
  danger: [
    [196, 0.17, 0.07],
    [146.83, 0.22, 0.04],
  ],
  home: [
    [261.63, 0.16, 0.08],
    [392, 0.23, 0.045],
  ],
};
function context() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = volume;
    master.connect(ctx.destination);
  }
  return ctx;
}
// A short musical contour rather than random pitches. A fast scroll softens
// the attack and leaves space for a confirmation, even across different zones.
const contour = [1, 1.12246, 1, 0.8909, 1, 1.05946];
const steps = new Map<Movement, number>();
let quietUntil = 0;
function play(cue: Cue, pitch = 1, preview = false) {
  if (!enabled || !volume || !unlocked) return;
  const moving = isMovement(cue);
  const group = levelGroup(cue);
  const now = performance.now();
  if (!moving) quietUntil = now + 150;
  const level = cueLevel(cue);
  if (!level) return;
  const elapsed = now - (last.get(group) ?? -Infinity);
  if (!preview && (elapsed < (moving ? 75 : cue === "adjust" ? 42 : 65) || (moving && now < quietUntil)))
    return;
  try {
    const audio = context();
    if (audio.state !== "running") return;
    last.set(group, now);
    if (moving) {
      const step = steps.get(cue) ?? 0;
      pitch *= contour[step];
      steps.set(cue, (step + 1) % contour.length);
    }
    const strength = level * (moving && elapsed < 165 ? 0.65 : 1);
    const base = audio.currentTime;
    voices[cue].forEach(([frequency, duration, gain, delay, endRatio = 0.97, type = "sine"], index) => {
      const oscillator = audio.createOscillator(),
        envelope = audio.createGain();
      const start = base + (delay ?? index * 0.025);
      const end = start + duration;
      const hz = frequency * pitch;
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(hz, start);
      oscillator.frequency.exponentialRampToValueAtTime(hz * endRatio, end);
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(gain * strength, start + Math.min(0.008, duration * 0.12));
      envelope.gain.exponentialRampToValueAtTime(0.00001, end);
      oscillator.connect(envelope).connect(master!);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
      };
      oscillator.start(start);
      oscillator.stop(end + 0.01);
    });
  } catch {
    /* Audio availability never blocks input. */
  }
}
export const sfx = {
  saverEnter: () => play("saverEnter"),
  saverExit: () => play("saverExit"),
  unlock() {
    unlocked = true;
    try {
      const audio = context();
      if (audio.state === "suspended") void audio.resume().catch(() => {});
    } catch {
      /* No Web Audio support. */
    }
  },
  setVolume(value: number) {
    volume = Math.max(0, Math.min(1, value));
    if (master && ctx) master.gain.setTargetAtTime(enabled ? volume : 0, ctx.currentTime, 0.02);
  },
  setEnabled(on: boolean) {
    enabled = on;
    if (master && ctx) master.gain.setTargetAtTime(on ? volume : 0, ctx.currentTime, 0.01);
  },
  isEnabled: () => enabled,
  // An intentional direction can follow a click immediately. Automatic focus
  // restoration after a dialog or page change should stay silent.
  beginMove: () => {
    quietUntil = 0;
  },
  adjust: (position: number) => play("adjust", 0.7 + 0.7 * position),
  nav: () => play("nav"),
  confirm: () => play("confirm"),
  back: () => play("back"),
  tab: () => play("tab"),
  open: () => play("open"),
  launch: () => play("launch"),
  toggle: () => play("toggle"),
  danger: () => play("danger"),
  home: () => play("home"),
};
function zone(target: HTMLElement): Movement {
  if (target.closest("[data-global-nav],.settings-nav,.settings-tabs")) return "bar";
  if (target.matches(".card-slot,.library-tile,.native-tile")) return "cover";
  if (target.matches(".portal,.source-tile,.hub-feature")) return "portal";
  if (target.closest('[role="dialog"]')) return "dialog";
  if (target.closest(".settings,.setting-row")) return "setting";
  return "nav";
}

function action(target: HTMLElement): Cue | "silent" {
  const cue = target.dataset.sound;
  if (cue === "silent") return cue;
  if (cue && Object.hasOwn(voices, cue)) return cue as Cue;
  if (target.matches(".danger")) return "danger";
  if (target.matches(".back-button")) return "back";
  if (target.closest(".settings-tabs,.settings-nav,.quick-nav")) return "tab";
  if (target.matches("[aria-pressed], [aria-checked]"))
    return target.matches("[aria-pressed=true],[aria-checked=true]") ? "toggleOff" : "toggle";
  if (
    target.matches(
      ".card-slot,.portal,.native-tile,.setting-row,.source-tile,.brand,.pads-indicator,.topbar-profile",
    )
  )
    return "open";
  if (target.matches(".accent,.btn-play,.profile-card")) return "confirm";
  return "click";
}

// focus() dispatches focusin synchronously. Suppress only the destination of
// an automatic restore, even when the page loaded well after the click.
let restoring: HTMLElement | undefined;
export function focusSilently(element?: HTMLElement) {
  const previous = restoring;
  restoring = element;
  try {
    element?.focus({ preventScroll: true });
  } finally {
    restoring = previous;
  }
}

export function installInteractionAudio() {
  const unlock = () => sfx.unlock();
  const key = (event: KeyboardEvent) => {
    unlock();
    if (event.key === "Tab") sfx.beginMove();
  };
  const down = () => {
    unlock();
    quietUntil = performance.now() + 150;
  };
  const focus = (event: FocusEvent) => {
    const target = event.target;
    if (
      target === restoring ||
      !(target instanceof HTMLElement) ||
      !target.matches("button, input, select, summary, [data-nav]") ||
      target.closest("[inert], [data-sound-preview]")
    )
      return;
    play(zone(target));
  };
  const click = (event: MouseEvent) => {
    const target =
      event.target instanceof Element ? event.target.closest<HTMLElement>("button,summary,[data-nav]") : null;
    if (!target || target.matches(":disabled,[aria-disabled=true]") || target.closest("[inert]")) return;
    quietUntil = performance.now() + 150;
    const cue = action(target);
    if (cue !== "silent") play(cue, 1, target.hasAttribute("data-sound-preview"));
  };
  document.addEventListener("pointerdown", down, true);
  document.addEventListener("keydown", key, true);
  document.addEventListener("focusin", focus);
  document.addEventListener("click", click, true);
  return () => {
    document.removeEventListener("pointerdown", down, true);
    document.removeEventListener("keydown", key, true);
    document.removeEventListener("focusin", focus);
    document.removeEventListener("click", click, true);
  };
}
