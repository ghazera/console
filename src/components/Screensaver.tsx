import {DreamVideo,Spectrum} from "./DreamOptions";
import {useSystem} from "../journal";
import { SaverClock } from "./SaverClock";
import { Xeeron } from "./Xeeron";
import { SaverArt } from "./SaverArt";
import { saverThemes } from "../saverThemes";
import { usePlaying } from "../musicLibrary";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { usePreferences } from "../preferences";
import { sfx } from "../sfx";
import { idle } from "../idle";
function TrackProgress({ audio }: { audio: HTMLAudioElement }) {
  const bar = useRef<HTMLProgressElement>(null);
  useEffect(() => {
    const update = () => {
      if (bar.current) bar.current.value = Number.isFinite(audio.duration) && audio.duration > 0
        ? audio.currentTime / audio.duration : 0;
    };
    update();
    audio.addEventListener("timeupdate", update);
    return () => audio.removeEventListener("timeupdate", update);
  }, [audio]);
  return <progress ref={bar} max={1} aria-label="Progression du morceau"/>;
}

export function Screensaver({ blocked }: { blocked: boolean }) {
  const p = usePreferences();
  const playing = usePlaying();
  const [offset, setOffset] = useState(0);
  const s=useSystem()
  const rotation=s.rotation.length?s.rotation:saverThemes.map((_,i)=>i)
  const theme=p.saverRotate?rotation[(Math.max(0,rotation.indexOf(p.saverTheme))+offset)%rotation.length]:p.saverTheme;
  const [phase, setPhase] = useState<"off" | "entering" | "sleeping" | "leaving">("off");
  const active = phase !== "off";
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    document.documentElement.dataset.saver = phase;
    window.dispatchEvent(new CustomEvent("homeconsole:saver", {detail: phase}));
    if (phase === "entering") sfx.saverEnter();
    if (phase === "leaving") sfx.saverExit();
    const delay = p.reducedMotion || matchMedia("(prefers-reduced-motion: reduce)").matches ? 100 : phase === "entering" ? 1100 : 800;
    if (phase === "entering" || phase === "leaving") {
      const timer = setTimeout(() => setPhase(phase === "entering" ? "sleeping" : "off"), delay);
      return () => clearTimeout(timer);
    }
  }, [phase, p.reducedMotion]);
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setProgress(idle.progress(p.saverHold * 1000)), 40);
    return () => clearInterval(timer);
  }, [active, p.saverHold]);
  useEffect(() => {
    if (!active || !p.saverRotate) return;
    const timer = setInterval(() => setOffset(n => n + 1), 300000);
    return () => clearInterval(timer);
  }, [active, p.saverRotate]);
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const inhibited = () => blocked || idle.pending > 0 || document.hidden ||
      Array.from(document.querySelectorAll('[role="dialog"], [aria-busy="true"]')).some(el=>!el.closest('.departure')) ||
      Array.from(document.querySelectorAll<HTMLVideoElement>("video:not(.sleep-video,.cinema-preview)")).some(v => !v.paused && !v.ended);
    const resume=()=>{idle.last=Date.now();idle.cancelHold();setPhase("off");setProgress(0);};
    window.addEventListener("homeconsole:resume",resume);
    const start = () => {
      setTime(new Date());
      setOffset(0);
      setProgress(0);
      setPhase("entering");
    };
    const preview = () => { if (!active && !inhibited()) start(); };
    const activity = (e: Event) => {
      if (e instanceof PointerEvent && e.type === "pointermove" && !e.movementX && !e.movementY) return;
      if (e.type === "keydown") idle.holding(`key:${(e as KeyboardEvent).code}`, true);
      if (e.type === "keyup") idle.holding(`key:${(e as KeyboardEvent).code}`, false);
      if (e.type === "pointerdown") idle.holding("pointer", true);
      if (e.type === "pointerup" || e.type === "pointercancel") idle.holding("pointer", false);
      if (idle.activity(e.type !== "pointermove")) { e.preventDefault(); e.stopImmediatePropagation(); }
    };
    const events = ["keydown", "keyup", "pointerdown", "pointerup", "click", "pointermove", "wheel", "pointercancel"];
    events.forEach(e => window.addEventListener(e, activity, {capture: true, passive: false}));
    window.addEventListener("homeconsole:saver-preview", preview);
    window.addEventListener("blur", idle.cancelHold);
    const tick = setInterval(() => {
      if (inhibited()) { idle.last = Date.now(); if (active) setPhase("leaving"); return; }
      if (!active && p.saverEnabled && Date.now() - idle.last >= p.saverDelay * 60000) start();
      if (active) setTime(new Date());
    }, 1000);
    return () => { window.removeEventListener("homeconsole:resume",resume);clearInterval(tick); events.forEach(e => window.removeEventListener(e, activity, true)); window.removeEventListener("homeconsole:saver-preview", preview); window.removeEventListener("blur", idle.cancelHold); };
  }, [blocked, active, p.saverEnabled, p.saverDelay]);
  useEffect(() => {
    if (!active) return;
    const focus = document.activeElement as HTMLElement | null;
    const app = document.querySelector<HTMLElement>(".app");
    const wasInert = app?.inert;
    if (app) app.inert = true;
    idle.setWake(() => setPhase("leaving"), p.wakeOnPress);
    return () => { idle.setWake(null); idle.last = Date.now(); if (app) app.inert = wasInert ?? false; if (focus?.isConnected) focus.focus({preventScroll: true}); };
  }, [active, p.wakeOnPress]);
  if (!active) return null;
  const still = !p.saverAnimation || p.reducedMotion || !p.effects || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const date = time.toLocaleDateString("fr-FR", { weekday:"long", day:"numeric", month:"long" });
  return createPortal(
    <div role="region" aria-label="Écran de veille" data-phase={phase}
      className={`screensaver phase-${phase} saver-${theme} ${still ? "still" : ""}`}
      style={{"--saver-duration": `${24 / p.saverSpeed}s`, "--saver-brightness": p.saverBrightness / 100} as CSSProperties}>
      <SaverArt key={theme} theme={theme}/>
      {s.video&&!still&&<DreamVideo/>}
      {s.weather&&<div className={"weather weather-"+Math.floor(time.getHours()/6)}/>}
      {s.spectrum&&playing&&!still&&<Spectrum key={playing.title} audio={playing.audio}/>}
      <div className="sleep-info" data-position={s.clock}>
        <Xeeron/>
        <div className="sleep-time">
          {p.saverClock && <SaverClock style={p.saverClockStyle} hours={time.getHours()} minutes={time.getMinutes()}/>}
          {p.saverDate && <div>{date}</div>}
        </div>
        <div className="sleep-footer">
          <div className="sleep-now">
            {p.saverSong && playing && playing.source !== "home" && p.saverMusicVolume > 0 &&
              <div className="night-track" data-source={playing.source}>
                <span className="night-disc" aria-hidden="true"><i/></span>
                <div>
                  <small>
                    <span className="sleep-level" aria-hidden="true"><i/><i/><i/><i/></span>
                    {playing.source === "personal" ? "Mes morceaux" : "Xeeron"}
                  </small>
                  <strong>{playing.title}</strong>
                  <TrackProgress audio={playing.audio}/>
                </div>
              </div>}
          </div>
          <div className="wake-hint">
            {p.wakeOnPress ? "Appuyez sur une touche ou un bouton pour revenir" : <>
              <p>Maintenez une touche ou un bouton pour revenir · {p.saverHold.toLocaleString("fr-FR")} s</p>
              <div className="wake-progress" role="progressbar" aria-label="Maintenir pour revenir"
                aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
                <i style={{transform: `scaleX(${progress})`}} />
              </div>
            </>}
          </div>
        </div>
      </div>
    </div>, document.body);
}
