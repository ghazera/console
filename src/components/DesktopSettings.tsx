import { useEffect, useState } from "react";
import { api, isTauri, type DesktopOptions } from "../api";
import { toast } from "../toast";
import { Modal } from "./Modal";
import { SettingChoice, SettingRow } from "./SettingControls";

function useDesktopOptions() {
  const [options, setOptions] = useState<DesktopOptions | null>(null);
  useEffect(() => {
    if (!isTauri) return;
    let alive = true;
    const refresh = () => {
      void api
        .desktopOptions()
        .then((value) => {
          if (alive) setOptions(value ?? null);
        })
        .catch(() => {
          if (alive) setOptions(null);
        });
    };
    refresh();
    window.addEventListener("focus", refresh);
    return () => {
      alive = false;
      window.removeEventListener("focus", refresh);
    };
  }, []);
  return [options, setOptions] as const;
}
const yesNo = [
  { value: true, label: "Oui" },
  { value: false, label: "Non" },
];

export function DesktopDisplay() {
  const [options, setOptions] = useDesktopOptions();
  const [webFull, setWebFull] = useState(!!document.fullscreenElement);
  useEffect(() => {
    const update = () => setWebFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);
  const fullscreen = isTauri ? !!options?.fullscreen : webFull;
  return (
    <>
      <SettingRow
        label="Affichage"
        value={fullscreen ? "Quitter le plein écran" : "Plein écran"}
        onClick={async () => {
          try {
            if (isTauri) {
              const next = !(await api.desktopOptions()).fullscreen;
              await api.setFullscreenNow(next);
              setOptions(await api.desktopOptions());
            } else if (document.fullscreenElement)
              await document.exitFullscreen();
            else await document.documentElement.requestFullscreen();
          } catch {
            toast.error("Impossible de changer le mode d’affichage.");
          }
        }}
      />
      {options && (
        <SettingChoice
          label="Plein écran à l’ouverture"
          value={options.startFullscreen}
          switchValue={options.startFullscreen}
          options={yesNo}
          onChange={async (enabled) => {
            await api.setStartFullscreen(enabled);
            setOptions(await api.desktopOptions());
          }}
        />
      )}
      {options?.windows &&
        (options.startup === null ? (
          <p role="status">Le réglage de démarrage Windows est inaccessible.</p>
        ) : (
          <SettingChoice
            label="Ouvrir Xeeron à la connexion Windows"
            value={options.startup}
            switchValue={options.startup}
            options={yesNo}
            onChange={async (enabled) => {
              await api.setWindowsStartup(enabled);
              setOptions(await api.desktopOptions());
            }}
          />
        ))}
    </>
  );
}

export function ShutdownControl({ playing }: { playing: boolean }) {
  const [options] = useDesktopOptions();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!options?.windows) return null;
  const close = () => {
    if (!busy) setConfirm(false);
  };
  return (
    <>
      <button
        className="quick-shutdown"
        disabled={playing}
        onClick={() => setConfirm(true)}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M12 2v10M6.4 5.3a9 9 0 1 0 11.2 0" />
        </svg>{" "}
        Éteindre le PC {playing && <small>Quittez d’abord le jeu</small>}
      </button>
      {confirm && (
        <Modal title="Éteindre le PC ?" onClose={close} priority={35}>
          <p>
            Windows fermera la session et les applications ouvertes. Enregistrez
            votre travail avant de continuer.
          </p>
          <div className="panel-actions">
            <button
              className="btn"
              data-nav-initial
              disabled={busy}
              onClick={close}
            >
              Annuler
            </button>
            <button
              className="btn danger-btn"
              disabled={busy || playing}
              onClick={async () => {
                if (busy) return;
                setBusy(true);
                try {
                  await api.shutdownPC();
                  setConfirm(false);
                  toast.show("Arrêt demandé à Windows.");
                } catch (e) {
                  toast.error(String(e));
                } finally {
                  setBusy(false);
                }
              }}
            >
              Éteindre maintenant
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

export function QuitConsole({ playing }: { playing: boolean }) {
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const cancel = () => {
    if (!busy) setConfirm(false);
  };
  return (
    <>
      <button className="quick-quit" onClick={() => setConfirm(true)}>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M9 12h12m-5-5 5 5-5 5" />
        </svg>{" "}
        Quitter Xeeron
      </button>
      {confirm && (
        <Modal title="Quitter Xeeron ?" priority={35} onClose={cancel}>
          <p>
            Fermer l’application et revenir au bureau. Le PC restera allumé.
          </p>
          {playing && (
            <p className="quit-warning">
              Un jeu est en cours. Le suivi de la session et les manettes
              virtuelles de Xeeron s’arrêteront.
            </p>
          )}
          <div className="panel-actions">
            <button
              className="btn"
              disabled={busy}
              data-nav-initial
              onClick={cancel}
            >
              Annuler
            </button>
            <button
              className="btn accent"
              disabled={busy}
              onClick={async () => {
                if (busy) return;
                setBusy(true);
                try {
                  await api.quitConsole();
                  setConfirm(false);
                } catch {
                  toast.error("Impossible de fermer Xeeron.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              Quitter
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
