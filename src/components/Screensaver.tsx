import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { usePreferences } from "../preferences";
import { idle } from "../idle";
export function Screensaver({ blocked }: { blocked: boolean }) {
  const p = usePreferences();
  const [active, setActive] = useState(false);
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const inhibited = () => blocked || idle.pending > 0 || document.hidden ||
      !!document.querySelector('[role="dialog"], [aria-busy="true"]') ||
      Array.from(document.querySelectorAll("video")).some(v => !v.paused && !v.ended);
    const preview = () => { if (!inhibited()) setActive(true); };
    const activity = (e: Event) => {
      if (e instanceof PointerEvent && e.type === "pointermove" && !e.movementX && !e.movementY) return;
      if (idle.activity()) { e.preventDefault(); e.stopImmediatePropagation(); }
    };
    const events = ["keydown", "keyup", "pointerdown", "pointerup", "click", "pointermove", "wheel", "touchstart"];
    events.forEach(e => window.addEventListener(e, activity, {capture: true, passive: false}));
    window.addEventListener("homeconsole:saver-preview", preview);
    const tick = setInterval(() => {
      if (inhibited()) { idle.last = Date.now(); if (active) setActive(false); return; }
      if (!active && p.saverEnabled && Date.now() - idle.last >= p.saverDelay * 60000) setActive(true);
      if (active) setTime(new Date());
    }, 1000);
    return () => { clearInterval(tick); events.forEach(e => window.removeEventListener(e, activity, true)); window.removeEventListener("homeconsole:saver-preview", preview); };
  }, [blocked, active, p.saverEnabled, p.saverDelay]);
  useEffect(() => {
    if (!active) return;
    const focus = document.activeElement as HTMLElement | null;
    const app = document.querySelector<HTMLElement>(".app");
    const wasInert = app?.inert;
    if (app) app.inert = true;
    idle.setWake(() => setActive(false));
    return () => { idle.setWake(null); idle.last = Date.now(); if (app) app.inert = wasInert ?? false; if (focus?.isConnected) focus.focus({preventScroll: true}); };
  }, [active]);
  if (!active) return null;
  return createPortal(<div role="region" aria-label="Écran de veille" className={`screensaver saver-${p.saverTheme} ${!p.saverAnimation || p.reducedMotion ? "still" : ""}`} style={{"--saver-duration": `${24 / p.saverSpeed}s`, "--saver-brightness": p.saverBrightness / 100} as CSSProperties}>
    <div className="saver-art" aria-hidden="true">{Array.from({length: 18}, (_, i) => <i key={i} style={{"--i": i} as CSSProperties} />)}</div>
    <div className="saver-caption"><span>H O M E C O N S O L E</span>{p.saverClock && <time>{time.toLocaleTimeString("fr-FR", {hour: "2-digit", minute: "2-digit"})}</time>}<p>Une touche pour revenir</p></div>
  </div>, document.body);
}
