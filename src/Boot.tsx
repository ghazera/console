import { useEffect, useRef } from "react";
import { useDeparture } from "./useDeparture";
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
  const ref = useRef<HTMLDivElement>(null);
  useDeparture(ref, prefs.intro && !prefs.reducedMotion);
  useEffect(() => {
    if (ready) return;
    navBus.lock();
    return () => navBus.unlock();
  }, [ready]);
  useEffect(() => {
    if (ready) onDone();
  }, [ready, onDone]);
  return (
    <div
      ref={ref}
      className="boot"
      role="status"
      aria-label="Démarrage de HomeConsole"
    >
      <div className="boot-floor" />
      <div className="boot-halo" />
      <div className="boot-center">
        <div className="boot-logo">◢</div>
        <div className="boot-title">HOMECONSOLE</div>

        {!ready && (
          <span className="muted">Ouverture de votre bibliothèque…</span>
        )}
      </div>
    </div>
  );
}
