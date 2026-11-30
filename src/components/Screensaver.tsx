import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { usePreferences } from "../preferences";
import { sfx } from "../sfx";
import { idle } from "../idle";
export function Screensaver({ blocked }: { blocked: boolean }) {
  const p = usePreferences();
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
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const inhibited = () => blocked || idle.pending > 0 || document.hidden ||
      Array.from(document.querySelectorAll('[role="dialog"], [aria-busy="true"]')).some(el=>!el.closest('.departure')) ||
      Array.from(document.querySelectorAll("video")).some(v => !v.paused && !v.ended);
    const resume=()=>{idle.last=Date.now();idle.cancelHold();setPhase("off");setProgress(0);};
    window.addEventListener("homeconsole:resume",resume);
    const preview = () => { if (!inhibited()) setPhase("entering"); };
    const activity = (e: Event) => {
      if (e instanceof PointerEvent && e.type === "pointermove" && !e.movementX && !e.movementY) return;
      if (e.type === "keydown") idle.holding(`key:${(e as KeyboardEvent).code}`, true);
      if (e.type === "keyup") idle.holding(`key:${(e as KeyboardEvent).code}`, false);
      if (e.type === "pointerdown") idle.holding("pointer", true);
      if (e.type === "pointerup" || e.type === "pointercancel") idle.holding("pointer", false);
      if (idle.activity()) { e.preventDefault(); e.stopImmediatePropagation(); }
    };
    const events = ["keydown", "keyup", "pointerdown", "pointerup", "click", "pointermove", "wheel", "pointercancel"];
    events.forEach(e => window.addEventListener(e, activity, {capture: true, passive: false}));
    window.addEventListener("homeconsole:saver-preview", preview);
    window.addEventListener("blur", idle.cancelHold);
    const tick = setInterval(() => {
      if (inhibited()) { idle.last = Date.now(); if (active) setPhase("leaving"); return; }
      if (!active && p.saverEnabled && Date.now() - idle.last >= p.saverDelay * 60000) setPhase("entering");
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
    idle.setWake(() => setPhase("leaving"));
    return () => { idle.setWake(null); idle.last = Date.now(); if (app) app.inert = wasInert ?? false; if (focus?.isConnected) focus.focus({preventScroll: true}); };
  }, [active]);
  if (!active) return null;
  return createPortal(<div role="region" aria-label="Écran de veille" data-phase={phase} className={`screensaver phase-${phase} saver-${p.saverTheme} ${!p.saverAnimation || p.reducedMotion ? "still" : ""}`} style={{"--saver-duration": `${24 / p.saverSpeed}s`, "--saver-brightness": p.saverBrightness / 100} as CSSProperties}>
    <div className="saver-art" aria-hidden="true">{Array.from({length: 18}, (_, i) => <i key={i} style={{"--i": i} as CSSProperties} />)}</div>
    <div className="saver-caption"><span>H O M E C O N S O L E</span>{p.saverClock && <time>{time.toLocaleTimeString("fr-FR", {hour: "2-digit", minute: "2-digit"})}</time>}<p>Maintenez une touche ou un bouton pour revenir</p><div className="wake-progress" role="progressbar" aria-label="Maintenir pour revenir" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{transform: `scaleX(${progress})`}} /></div></div>
  </div>, document.body);
}
