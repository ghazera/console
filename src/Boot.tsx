import { useEffect, useState, useId } from "react";
import { FocusScope } from "./navigation/FocusScope";
import { navBus } from "./navBus";
import { usePreferences } from "./preferences";
import { sfx } from "./sfx";
import { BOOT_DURATION } from "./bootSound";
import { BootAtmosphere } from "./components/BootAtmosphere";
import { prepareConsole } from "./bootPreparation";
import "./boot.css";

export function Boot({
  ready,
  onDone,
  soundEnabled = true,
  forceIntro = false,
  onRetry,
  onPrepared,
}: {
  ready: boolean;
  onDone: () => void;
  soundEnabled?: boolean;
  forceIntro?: boolean;
  onRetry?: () => void;
  onPrepared?: () => void;
}) {
  const prefs = usePreferences();
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const still = prefs.reducedMotion || reduced;
  const [started] = useState(() => performance.now());
  const [phase, setPhase] = useState<"intro" | "preparing">("intro");
  const [attempt, setAttempt] = useState(0),
    [prepared, setPrepared] = useState(false),
    [minimum, setMinimum] = useState(false),
    [failed, setFailed] = useState(false),
    [progress, setProgress] = useState(0);
  const gradient = useId();
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)"),
      change = () => setReduced(media.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    navBus.lock();
    const timer = setTimeout(() => setPhase("preparing"), BOOT_DURATION);
    return () => {
      clearTimeout(timer);
      navBus.unlock();
    };
  }, []);
  useEffect(() => {
    if (ready && soundEnabled && phase === "intro")
      return sfx.boot((performance.now() - started) / 1000);
  }, [ready, soundEnabled, phase, started]);
  useEffect(() => {
    if (phase !== "preparing") return;
    let alive = true;
    const min = setTimeout(() => setMinimum(true), 1200);
    const deadline = setTimeout(() => {
      if (alive) setFailed(true);
    }, 12000);
    void prepareConsole((done, total) => {
      if (alive) setProgress(done / total);
    })
      .then(() => {
        if (alive) setPrepared(true);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
      clearTimeout(min);
      clearTimeout(deadline);
    };
  }, [phase, attempt]);
  const leaving = phase === "preparing" && ready && prepared && minimum;
  useEffect(() => {
    if (!leaving) return;
    onPrepared?.();
    const timer = setTimeout(onDone, still ? 200 : 700);
    return () => clearTimeout(timer);
  }, [leaving, onDone, onPrepared, still]);
  useEffect(() => {
    if (failed) navBus.unlock();
    else navBus.lock();
  }, [failed]);
  const retry = () => {
    setFailed(false);
    setPrepared(false);
    setMinimum(false);
    setProgress(0);
    setAttempt((n) => n + 1);
    onRetry?.();
  };
  return (
    <FocusScope
      id="boot"
      modal
      priority={100}
      className={`boot boot-sequence boot-origin ${still ? "origin-still" : ""}`}
      label="Démarrage de HomeConsole"
      restoreFocus={forceIntro}
      animateExit={false}
      onAction={(a) =>
        !(failed && ["confirm", "left", "right", "up", "down"].includes(a))
      }
    >
      <div className="origin-scene" data-phase={leaving ? "leaving" : phase}>
        <BootAtmosphere started={started} still={still} />
        <div className="origin-vignette" aria-hidden="true" />
        <div className="origin-identity">
          <div className="origin-mark" aria-hidden="true">
            <div className="origin-bloom" />
            <svg viewBox="0 0 200 200">
              <defs>
                <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
                  <stop stopColor="#f4ffdb" />
                  <stop offset=".55" stopColor="#b9ee64" />
                  <stop offset="1" stopColor="#5e9f56" />
                </linearGradient>
              </defs>
              <path
                className="origin-face"
                fill={`url(#${gradient})`}
                d="M28 162 162 28V162Z"
              />
              <path
                className="origin-seam"
                d="m83 107 11-11 68 63v3h-17Z"
                fill="#0b2422"
              />
              <path
                className="origin-edge"
                d="M28 162 162 28V162Z"
                pathLength="1"
                fill="none"
                stroke="#e7ffd0"
                strokeWidth="1.1"
              />
            </svg>
            <div className="origin-glint" />
          </div>
          <div className="origin-wordmark">
            home<span>console</span>
          </div>
        </div>
        <div className="origin-preparation" aria-live="polite">
          {phase !== "intro" && (
            <>
              <div
                className="origin-track"
                role="progressbar"
                aria-label="Préparation de la console"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(
                  (progress * 0.85 + (ready ? 0.15 : 0)) * 100,
                )}
              >
                <i
                  style={{
                    transform: `scaleX(${progress * 0.85 + (ready ? 0.15 : 0)})`,
                  }}
                />
              </div>
              <span>
                {failed
                  ? "La préparation a échoué."
                  : !ready
                    ? "Ouverture de la bibliothèque…"
                    : "Préparation…"}
              </span>
              {failed && (
                <div className="panel-actions">
                  <button className="btn" onClick={retry}>
                    Réessayer
                  </button>
                  <button
                    className="btn"
                    onClick={() => window.location.reload()}
                  >
                    Relancer
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </FocusScope>
  );
}
