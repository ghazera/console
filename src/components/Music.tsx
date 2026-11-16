import { useEffect, useRef } from "react";
import { toast } from "../toast";
import { preferences } from "../preferences";
import { audioOutput } from "../audioOutput";
import ambient from "../../music/consoleambient.mp3?url";
import sleepOne from "../../music/veille01.mp3?url";
import sleepTwo from "../../music/veille02.mp3?url";

// One media element: never overlap tracks. Fade out → silence → fade in.
export function Music({ ready, blocked }: { ready: boolean; blocked: boolean }) {
  const availability = useRef({ready, blocked});
  useEffect(() => { availability.current = {ready, blocked}; }, [ready, blocked]);
  useEffect(() => {
    const audio = document.createElement("audio");
    audio.dataset.homeconsoleMusic = "true";
    audio.preload = "none";
    audio.volume = 0;
    document.body.append(audio);
    const output=audioOutput.attach(audio);
    let disposed = false, unlocked = true, pendingPlay = false;
    let index = 0, previousSleep = false, visitedSleep = false;
    let current = "", phase = "steady", phaseStart = performance.now(), from = 0, target = 0;
    let generation = 0;
    const play = () => {
      if (!unlocked || !current || !audio.paused || pendingPlay || phase === "out" || phase === "gap") return;
      const token = generation;
      pendingPlay = true;
      audio.volume = 0;
      void output.ready.then(() => {if(!disposed && token===generation) return audio.play();}).then(() => {
        if (disposed || token !== generation) return;
        audio.dataset.state = "playing";
        phase = "in"; phaseStart = performance.now(); from = 0;
      }).catch(() => {
        if (!disposed && token === generation) { audio.dataset.state = "awaiting-interaction"; unlocked = false; }
      }).finally(() => { if (token === generation) pendingPlay = false; });
    };
    const unlock = () => { unlocked = true; play(); };
    const ended = () => { index = (index + 1) % 2; };
    audio.addEventListener("ended", ended);
    audio.addEventListener("error", () => { if (disposed) return; audio.dataset.state = "unavailable"; unlocked = false; toast.error("La musique n’a pas pu être chargée. Réessayez après avoir relancé HomeConsole."); });
    window.addEventListener("keydown", unlock, true);
    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("homeconsole:interaction", unlock);
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const p = preferences.get(), now = performance.now();
      const sleep = ["entering", "sleeping"].includes(document.documentElement.dataset.saver ?? "");
      if (sleep && !previousSleep) { if (visitedSleep) index = (index + 1) % 2; visitedSleep = true; }
      previousSleep = sleep;
      const inhibited = !availability.current.ready || availability.current.blocked || document.hidden || !!document.querySelector(".boot:not(.departure)") ||
        Array.from(document.querySelectorAll("video")).some(v => !v.paused && !v.ended);
      const desired = !p.musicEnabled || inhibited ? "" : sleep ? [sleepOne, sleepTwo][index] : ambient;
      const volume = (sleep ? p.saverMusicVolume : p.homeMusicVolume) / 100;
      if (desired !== current && phase !== "out" && phase !== "gap") {
        phase = "out"; phaseStart = now; from = audio.volume;
      }
      if (phase === "out") {
        audio.volume = Math.max(0, from * (1 - (now - phaseStart) / (p.musicFade * 1000)));
        if (audio.volume <= 0.001) {
          audio.pause(); audio.volume = 0; generation++; pendingPlay = false;
          current = ""; phase = "gap"; phaseStart = now;
        }
      } else if (phase === "gap") {
        if (now - phaseStart >= p.musicGap * 1000) {
          current = desired; phase = "steady";
          if (current) { audio.src = current; audio.loop = !sleep; audio.dataset.track = sleep ? `veille0${index + 1}` : "consoleambient"; play(); }
          else { audio.removeAttribute("src"); audio.load(); audio.dataset.state = "paused"; }
        }
      } else if (current) {
        if (target !== volume) { from = audio.volume; target = volume; phase = "in"; phaseStart = now; }
        if (phase === "in" && !audio.paused && !pendingPlay) {
          const amount = Math.min(1, (now - phaseStart) / (p.musicFade * 1000));
          audio.volume = Math.max(0, Math.min(1, from + (target - from) * amount));
          if (amount === 1) phase = "steady";
        }
      }
      audio.dataset.phase = phase;
      timer = setTimeout(tick, inhibited && phase === "steady" && !current ? 1000 : 50);
    };
    tick();
    return () => {
      disposed = true; generation++; clearTimeout(timer); audio.pause(); audio.removeAttribute("src"); audio.load(); audio.remove();
      output.detach();
      window.removeEventListener("keydown", unlock, true); window.removeEventListener("pointerdown", unlock, true);
      window.removeEventListener("homeconsole:interaction", unlock);
    };
  }, []);
  return null;
}
