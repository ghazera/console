import { useEffect } from "react";
import { navBus } from "./navBus";
import { usePreferences } from "./preferences";
export function Boot({
  ready,
  onDone,
}: {
  ready: boolean;
  onDone: () => void;
}) {
  const prefs = usePreferences();
  useEffect(() => {
    navBus.lock();
    return () => navBus.unlock();
  }, []);
  useEffect(() => {
    if (!ready) return;
    // The exit begins as soon as data are ready; there is no fake loading timer.
    const t = setTimeout(
      onDone,
      prefs.intro &&
        !prefs.reducedMotion &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 380
        : 0,
    );
    return () => clearTimeout(t);
  }, [ready, onDone, prefs.intro, prefs.reducedMotion]);
  return (
    <div
      className={`boot ${ready ? "leaving" : ""}`}
      role="status"
      aria-label="Démarrage de HomeConsole"
    >
      <div className="boot-floor" />
      <div className="boot-halo" />
      <div className="boot-center">
        <div className="boot-logo">◢</div>
        <div className="boot-title">HOMECONSOLE</div>
        <div className="boot-subtitle">VOTRE PROCHAIN TERRAIN DE JEU</div>
        {!ready && (
          <span className="muted">Ouverture de votre bibliothèque…</span>
        )}
      </div>
    </div>
  );
}
