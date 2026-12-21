import { useEffect, useRef } from "react";
import { toast } from "../toast";
import { preferences } from "../preferences";
import { audioOutput } from "../audioOutput";
import {system,type TrackList} from "../journal";
import { getSongs, loadSongs, nowPlaying, type Song } from "../musicLibrary";
import ambient from "../../music/consoleambient.mp3?url";
import sleepOne from "../../music/veille01.mp3?url";
import sleepTwo from "../../music/veille02.mp3?url";

type Track = Song | { id: string; title: string; url: string };
const home = [{ id:"consoleambient", title:"Xeeron · Accueil", url:ambient }];
const night = [
  { id:"veille01", title:"Xeeron · Veille 01", url:sleepOne },
  { id:"veille02", title:"Xeeron · Veille 02", url:sleepTwo },
];

// One media element and one active blob URL. Fade out → silence → fade in.
export function Music({ ready, blocked }: { ready: boolean; blocked: boolean }) {
  const availability = useRef({ready, blocked});
  useEffect(() => { availability.current = {ready, blocked}; }, [ready, blocked]);
  useEffect(() => {
    void loadSongs();
    const audio = document.createElement("audio");
    audio.dataset.homeconsoleMusic = "true";
    audio.preload = "none";
    audio.volume = 0;
    document.body.append(audio);
    const output = audioOutput.attach(audio);
    const failed = new Set<string>();
    let disposed = false, unlocked = true, pendingPlay = false;
    let previousSleep = false, visitedSleep = false;
    let sleepStarted = 0, personal = false;
    let personalId = "", nightIndex = 0;
    let current: Track | undefined, blob = "";
    let phase = "steady", phaseStart = performance.now(), from = 0, target = 0, fadeOutMs = 0;
    let generation = 0;
    const play = () => {
      if (!unlocked || !current || !audio.paused || audio.ended || pendingPlay || phase === "out" || phase === "gap") return;
      const token = generation;
      pendingPlay = true;
      audio.volume = 0;
      void output.ready.then(() => {
        if (!disposed && token === generation) return audio.play();
      }).then(() => {
        if (disposed || token !== generation || !current || phase === "out") return;
        audio.dataset.state = "playing";
        nowPlaying({ id: current.id, title: current.title, audio,
          source: "file" in current ? "personal" : current.id === home[0].id ? "home" : "night",
        });
        phase = "in"; phaseStart = performance.now(); from = 0;
      }).catch(() => {
        if (!disposed && token === generation) { audio.dataset.state = "awaiting-interaction"; unlocked = false; }
      }).finally(() => { if (token === generation) pendingPlay = false; });
    };
    const unlock = () => { unlocked = true; play(); };
    const next = () => {
      if (!current || !previousSleep || current.id === home[0].id) return;
      const mode = preferences.get().saverMusicSource;
      if ("file" in current) {
        const tracks = valid;
        const i = tracks.findIndex(s => s.id === personalId);
        personalId = tracks[(i + 1) % tracks.length]?.id ?? "";
        personal = mode === "personal";
      } else {
        nightIndex = (nightIndex + 1) % night.length;
        personal = mode === "mixed";
      }
    };
    const error = () => {
      if (disposed || !current || failed.has(current.id)) return;
      failed.add(current.id);
      library = null;
      audio.dataset.state = "unavailable";
      nowPlaying(null);
      toast.error(`Lecture impossible pour « ${current.title} ». Vérifiez le format audio.`);
      next();
    };
    const release = () => {
      generation++;
      pendingPlay = false;
      current = undefined;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      if (blob) URL.revokeObjectURL(blob);
      blob = "";
      nowPlaying(null);
      audio.dataset.state = "paused";
      delete audio.dataset.track;
    };
    audio.addEventListener("ended", next);
    audio.addEventListener("error", error);
    window.addEventListener("keydown", unlock, true);
    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("homeconsole:interaction", unlock);
    let timer: ReturnType<typeof setTimeout>;
    let activeList:TrackList|undefined;
    let library: Song[] | null = getSongs(), valid = library;
    const tick = () => {
      const p = preferences.get(), now = performance.now();
      const sleep = ["entering", "sleeping"].includes(document.documentElement.dataset.saver ?? "");
      // Never resolve the home playlist through a user-selected track.
      const mode = sleep ? p.saverMusicSource : "console";
      if (sleep && !previousSleep) {
        sleepStarted = now;
        personal = mode !== "console";
        personalId = p.saverFirstTrack;
        // A removed or repaired file can be retried on the next visit.
        failed.clear();
        library = null;
        if (visitedSleep) nightIndex = (nightIndex + 1) % night.length;
        visitedSleep = true;
      }
      previousSleep = sleep;
      const timedOut = sleep && p.saverMusicTimer > 0 && now - sleepStarted >= p.saverMusicTimer * 60000;
      const inhibited = !availability.current.ready || availability.current.blocked || document.hidden ||
        !!document.querySelector(".boot:not(.departure)") ||
        Array.from(document.querySelectorAll<HTMLVideoElement>("video:not(.sleep-video,.cinema-preview)")).some(v => !v.paused && !v.ended);
      const selected=system().lists.find(l=>l.id===system().playlist);
      if (library !== getSongs()||activeList!==selected) {
        library = getSongs();
        activeList=selected;valid = library.filter(s => !failed.has(s.id)&&(!selected||selected.ids.includes(s.id)));
      }
      const custom = mode === "console" ? undefined : valid.find(s => s.id === personalId) ?? valid[0];
      if (custom) personalId = custom.id;
      const builtIn = sleep ? night[nightIndex] : home[0];
      const standard = failed.has(builtIn.id) ? (sleep ? night : home).find(t => !failed.has(t.id)) : builtIn;
      const desired = !p.musicEnabled || inhibited || timedOut ? undefined :
        mode === "personal" ? custom : mode === "console" ? standard :
          personal ? custom ?? standard : standard ?? custom;
      const volume = (sleep ? p.saverMusicVolume : p.homeMusicVolume) / 100;
      const loop = mode === "personal" ? valid.length === 1 :
        mode === "mixed" && custom ? !standard && valid.length === 1 :
          !sleep || night.some(t => failed.has(t.id));
      if (desired?.id !== current?.id && phase !== "out" && phase !== "gap") {
        phase = "out"; phaseStart = now; from = audio.volume;
        fadeOutMs = p.musicFade * 1000;
      }
      if (phase === "out") {
        // End the night track within the wake transition, even with a long fade.
        if (!sleep && current && current.id !== home[0].id) {
          const short = p.reducedMotion || matchMedia("(prefers-reduced-motion: reduce)").matches;
          fadeOutMs = Math.min(fadeOutMs, short ? 50 : 600);
        }
        audio.volume = Math.max(0, from * (1 - (now - phaseStart) / fadeOutMs));
        if (audio.volume <= 0.001 || audio.ended || audio.error) {
          release();
          audio.volume = 0;
          phase = "gap"; phaseStart = now;
        }
      } else if (phase === "gap") {
        if (now - phaseStart >= p.musicGap * 1000) {
          current = desired; phase = "steady";
          if (current) {
            if ("file" in current) blob = URL.createObjectURL(current.file);
            audio.src = "url" in current ? current.url : blob;
            audio.loop = loop;
            audio.dataset.track = current.id;
            unlocked = true;
            play();
          }
        }
      } else if (current) {
        audio.loop = loop;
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
      disposed = true;
      clearTimeout(timer);
      release();
      audio.remove();
      output.detach();
      window.removeEventListener("keydown", unlock, true);
      window.removeEventListener("pointerdown", unlock, true);
      window.removeEventListener("homeconsole:interaction", unlock);
    };
  }, []);
  return null;
}
