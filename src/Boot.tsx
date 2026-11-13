import { useEffect, useState, useId, type CSSProperties } from "react";
import { FocusScope } from "./navigation/FocusScope";
import { navBus } from "./navBus";
import { usePreferences } from "./preferences";
import { sfx } from "./sfx";
import { BOOT_DURATION } from "./bootSound";

export function Boot({
  ready,
  onDone,
  soundEnabled = true,
  forceIntro = false,
}: {
  ready: boolean;
  onDone: () => void;
  soundEnabled?: boolean;
  forceIntro?: boolean;
}) {
  const prefs = usePreferences();
  const cinematic =
    (forceIntro || prefs.intro) &&
    !prefs.reducedMotion &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [finished, setFinished] = useState(false);
  const [started] = useState(() => performance.now());
  const gradient = useId();
  useEffect(() => {
    // The boot owns input at priority 100. Every activation can skip its decoration.
    navBus.unlock();
    const timer = setTimeout(
      () => setFinished(true),
      cinematic ? BOOT_DURATION : 0,
    );
    return () => clearTimeout(timer);
  }, [cinematic]);
  useEffect(() => {
    if (ready && cinematic && soundEnabled && !finished)
      return sfx.boot((performance.now() - started) / 1000);
  }, [ready, cinematic, soundEnabled, finished, started]);
  useEffect(() => {
    if (ready && finished) onDone();
  }, [ready, finished, onDone]);
  return (
    <FocusScope
      id="boot"
      modal
      priority={100}
      className={`boot boot-sequence ${cinematic ? "" : "boot-quiet"}`}
      label="Démarrage de HomeConsole"
      restoreFocus={forceIntro}
      animateExit={cinematic}
      onAction={(action) => {
        if (["confirm", "back", "home", "menu"].includes(action))
          setFinished(true);
        return true;
      }}
    >
      <div className="boot-cosmos" aria-hidden="true">
        <div className="boot-aura" />
        <div className="boot-orbit orbit-one" />
        <div className="boot-orbit orbit-two" />
        <div className="boot-wave" />
        <div className="boot-sparks">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} style={{ "--i": i } as CSSProperties} />
          ))}
        </div>
        <div className="boot-reflection" />
      </div>
      <div className="boot-emblem">
        <div className="boot-core" aria-hidden="true" />
        <svg className="boot-sigil" viewBox="0 0 200 200" aria-hidden="true">
          <defs>
            <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#f3ffd8" />
              <stop offset=".5" stopColor="#c3f779" />
              <stop offset="1" stopColor="#5b9e37" />
            </linearGradient>
          </defs>
          <path
            className="sigil-face"
            fill={`url(#${gradient})`}
            d="M24 162 162 24V162Z"
          />
          <path
            className="sigil-cut"
            fill="#101b12"
            d="m83 103 12-12 67 67v4h-17Z"
          />
          <path
            className="sigil-edge"
            fill="none"
            stroke="#eeffd4"
            strokeWidth="1.5"
            pathLength="1"
            d="M24 162 162 24V162Z"
          />
        </svg>
        <div className="boot-wordmark">
          home<span>console</span>
        </div>
      </div>
      <div className="boot-bottom">
        {!ready && <span role="status">Ouverture de la bibliothèque…</span>}
        <button
          className="boot-skip"
          aria-label="Passer l’introduction"
          onClick={() => setFinished(true)}
        >
          Passer <span>Entrée · A / ✕</span>
        </button>
      </div>
    </FocusScope>
  );
}
