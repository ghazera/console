import { composeBoot } from "./bootSound";
// Short synthesized cues, shared by pointer, keyboard and controller interactions.
type Cue =
  | "saverEnter"
  | "saverExit"
  | "nav"
  | "confirm"
  | "back"
  | "tab"
  | "open"
  | "launch"
  | "toggle"
  | "danger"
  | "home";
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = true,
  volume = 0.4,
  unlocked = false;
const last = new Map<Cue, number>();
let bootSession: { start: number; played: boolean; stop?: () => void } | null =
  null;
function tryBoot() {
  const session = bootSession;
  if (
    !session ||
    session.played ||
    !enabled ||
    !volume ||
    ctx?.state !== "running" ||
    !master
  )
    return;
  const offset = (performance.now() - session.start) / 1000;
  if (offset >= 5.4) return;
  session.played = true;
  session.stop = composeBoot(ctx, master, offset);
}
const voices: Record<Cue, [number, number, number][]> = {
  saverEnter: [[392, 0.5, 0.05], [261.63, 0.7, 0.04], [196, 0.9, 0.025]],
  saverExit: [[196, 0.35, 0.04], [293.66, 0.5, 0.04], [392, 0.7, 0.025]],
  nav: [
    [440, 0.045, 0.09],
    [880, 0.025, 0.018],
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
  toggle: [[660, 0.055, 0.055]],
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
function play(cue: Cue) {
  if (!enabled || !volume || !unlocked) return;
  const now = performance.now();
  if (now - (last.get(cue) ?? -Infinity) < (cue === "nav" ? 75 : 90)) return;
  last.set(cue, now);
  try {
    const audio = context();
    if (audio.state !== "running") return;
    voices[cue].forEach(([frequency, duration, gain], index) => {
      const oscillator = audio.createOscillator(),
        envelope = audio.createGain();
      const start = audio.currentTime + (cue === "nav" ? 0 : index * 0.025);
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, start);
      oscillator.frequency.exponentialRampToValueAtTime(
        frequency * 0.97,
        start + duration,
      );
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(gain, start + 0.008);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(envelope).connect(master!);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
      };
      oscillator.start(start);
      oscillator.stop(start + duration + 0.02);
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
      if (audio.state === "suspended")
        void audio
          .resume()
          .then(tryBoot)
          .catch(() => {});
      else tryBoot();
    } catch {
      /* No Web Audio support. */
    }
  },
  setVolume(value: number) {
    volume = Math.max(0, Math.min(1, value));
    if (master && ctx)
      master.gain.setTargetAtTime(enabled ? volume : 0, ctx.currentTime, 0.02);
  },
  setEnabled(on: boolean) {
    enabled = on;
    if (master && ctx)
      master.gain.setTargetAtTime(on ? volume : 0, ctx.currentTime, 0.01);
  },
  isEnabled: () => enabled,
  nav: () => play("nav"),
  confirm: () => play("confirm"),
  back: () => play("back"),
  tab: () => play("tab"),
  open: () => play("open"),
  launch: () => play("launch"),
  toggle: () => play("toggle"),
  danger: () => play("danger"),
  home: () => play("home"),
  boot(offset = 0) {
    bootSession?.stop?.();
    const session = {
      start: performance.now() - offset * 1000,
      played: false,
    } as NonNullable<typeof bootSession>;
    bootSession = session;
    // Browsers may suspend audio until a real gesture; only this live intro may resume it.
    sfx.unlock();
    return () => {
      session.stop?.();
      if (bootSession === session) bootSession = null;
    };
  },
};
export function installInteractionAudio() {
  const unlock = () => sfx.unlock();
  const focus = (event: FocusEvent) => {
    if ((event.target as HTMLElement).matches("button, input, [data-nav]"))
      sfx.nav();
  };
  const click = (event: MouseEvent) => {
    const target = (event.target as HTMLElement).closest<HTMLButtonElement>(
      "button",
    );
    if (!target || target.disabled || target.closest("[inert]")) return;
    const cue = target.dataset.sound as Cue | undefined;
    play(cue && cue in voices ? cue : "confirm");
  };
  document.addEventListener("pointerdown", unlock, true);
  document.addEventListener("keydown", unlock, true);
  document.addEventListener("focusin", focus);
  document.addEventListener("click", click, true);
  return () => {
    document.removeEventListener("pointerdown", unlock, true);
    document.removeEventListener("keydown", unlock, true);
    document.removeEventListener("focusin", focus);
    document.removeEventListener("click", click, true);
  };
}
