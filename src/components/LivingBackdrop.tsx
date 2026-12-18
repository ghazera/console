import { consoleTheme } from "../consoleThemes";
import { useEffect, useRef } from "react";
import { usePreferences } from "../preferences";
import { drawLivingBackdrop } from "../livingBackdrop";

/** One continuous, bounded canvas across all routes, independent of artwork availability. */
export function LivingBackdrop({ paused, page = 'home' }: { paused: boolean; page?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const targetHue = useRef(174);
  const elapsed = useRef(4);
  const prefs = usePreferences();
  useEffect(() => {
    if(page!=='home') window.dispatchEvent(new CustomEvent('homeconsole:ambience',{detail:({library:208,settings:185,add:260,detail:220} as Record<string,number>)[page]??174}));
  },[page]);

  useEffect(() => {
    const canvas = ref.current!;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, previous = 0, hue = targetHue.current, pulse = 0;
    let sleeping = ["entering", "sleeping", "leaving"].includes(document.documentElement.dataset.saver ?? "");
    const canMove = () => !paused && !sleeping && !document.hidden &&
      !prefs.reducedMotion && !reduced.matches && prefs.effects;
    const { shift } = consoleTheme(prefs.theme);
    const draw = () => drawLivingBackdrop(context, canvas.width, canvas.height, elapsed.current, hue + shift, pulse);
    const tick = (now: number) => {
      if (!canMove()) {
        canvas.dataset.motion = "paused";
        return;
      }
      frame = requestAnimationFrame(tick);
      if (previous && now - previous < 1000 / 30) return;
      const dt = previous ? Math.min(0.1, (now - previous) / 1000) : 0;
      previous = now;
      elapsed.current += dt;
      // Hue and the response to focus ease into place without restarting the scene.
      hue += (((targetHue.current - hue + 540) % 360) - 180) * Math.min(1, dt * 0.7);
      pulse *= Math.exp(-dt * 1.4);
      draw();
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      canvas.dataset.motion = canMove() ? "running" : "paused";
      draw();
      if (canMove()) frame = requestAnimationFrame(tick);
    };
    const resize = () => {
      const box = canvas.getBoundingClientRect();
      // Deliberately soft light, capped at 1 MP even on a 4K screen.
      const ratio = Math.min(1, 1280 / Math.max(1, box.width), 800 / Math.max(1, box.height));
      canvas.width = Math.max(1, Math.round(box.width * ratio));
      canvas.height = Math.max(1, Math.round(box.height * ratio));
      sync();
    };
    const selection = (e: Event) => {
      const value = (e as CustomEvent<number>).detail;
      if (Number.isFinite(value)) targetHue.current = value;
      if (canMove()) pulse = 1;
      else { hue = targetHue.current; draw(); }
    };
    const saver = (e: Event) => { sleeping = (e as CustomEvent<string>).detail !== "off"; sync(); };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    window.addEventListener("homeconsole:ambience", selection);
    window.addEventListener("homeconsole:saver", saver);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    resize();
    return () => {
      cancelAnimationFrame(frame); observer.disconnect();
      window.removeEventListener("homeconsole:ambience", selection);
      window.removeEventListener("homeconsole:saver", saver);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
    };
  }, [paused, prefs.effects, prefs.reducedMotion, prefs.theme]);

  return <div className="living-backdrop" data-page={page} aria-hidden="true"><canvas ref={ref} /><div className="living-vignette" /></div>;
}
