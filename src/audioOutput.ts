import { useSyncExternalStore } from "react";
import { toast } from "./toast";
export type AudioOutput = { id: string; label: string };
const key = "homeconsole.audio-output.v1";
const system: AudioOutput = { id: "", label: "Sortie système" };
let output: AudioOutput & { unavailable?: boolean } = system;
try {
  const saved = JSON.parse(localStorage.getItem(key) || "null");
  if (typeof saved?.id === "string" && typeof saved?.label === "string")
    output = saved;
} catch {
  /* Keep the system output. */
}
const listeners = new Set<() => void>();
const players = new Set<HTMLAudioElement>();
let generation = 0;
const notify = () => listeners.forEach((fn) => fn());
async function route(audio: HTMLAudioElement, id: string) {
  if (typeof audio.setSinkId !== "function") {
    if (id)
      throw new Error(
        "Cette fenêtre ne permet pas de choisir une sortie audio.",
      );
    return;
  }
  await audio.setSinkId(id);
}
export const audioOutput = {
  get: () => output,
  subscribe: (fn: () => void) => {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  async choose(next: AudioOutput) {
    const previous = output;
    generation++;
    try {
      await Promise.all([...players].map((audio) => route(audio, next.id)));
      localStorage.setItem(
        key,
        JSON.stringify({ id: next.id, label: next.label }),
      );
      output = { id: next.id, label: next.label, unavailable: false };
      notify();
    } catch (e) {
      await Promise.allSettled(
        [...players].map((audio) => route(audio, previous.id)),
      );
      throw e;
    }
  },
  attach(audio: HTMLAudioElement) {
    players.add(audio);
    const apply = async () => {
      const version = generation;
      try {
        await route(audio, output.id);
        if (
          players.has(audio) &&
          version === generation &&
          output.unavailable
        ) {
          output = { ...output, unavailable: false };
          notify();
        }
      } catch {
        if (players.has(audio) && version === generation) {
          await route(audio, "").catch(() => {});
          output = { ...output, unavailable: true };
          notify();
          toast.error(
            "Sortie musicale indisponible : utilisation de la sortie système. Choisissez à nouveau votre périphérique dans les réglages audio.",
          );
        }
      }
    };
    const changed = () => {
      void apply();
    };
    navigator.mediaDevices?.addEventListener("devicechange", changed);
    return {
      ready: apply(),
      detach: () => {
        players.delete(audio);
        navigator.mediaDevices?.removeEventListener("devicechange", changed);
      },
    };
  },
};
export const useAudioOutput = () =>
  useSyncExternalStore(audioOutput.subscribe, audioOutput.get);

// A short, low-amplitude stereo tone generated locally. No microphone access.
export function testTone(): Blob {
  const rate = 22050,
    count = Math.round(rate * 0.6),
    buffer = new ArrayBuffer(44 + count * 4),
    view = new DataView(buffer);
  const word = (at: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(at + i, s.charCodeAt(i));
  };
  word(0, "RIFF");
  view.setUint32(4, buffer.byteLength - 8, true);
  word(8, "WAVE");
  word(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 2, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  word(36, "data");
  view.setUint32(40, count * 4, true);
  for (let i = 0; i < count; i++) {
    const t = i / rate,
      part = t % 0.3,
      envelope = Math.min(1, part / 0.02, (0.3 - part) / 0.04),
      sample =
        Math.sin(t * 2 * Math.PI * (t < 0.3 ? 440 : 660)) *
        Math.max(0, envelope) *
        0.15;
    view.setInt16(44 + i * 4, t < 0.3 ? sample * 32767 : 0, true);
    view.setInt16(46 + i * 4, t >= 0.3 ? sample * 32767 : 0, true);
  }
  return new Blob([buffer], { type: "audio/wav" });
}
