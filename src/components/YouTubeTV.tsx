import { useEffect, useState } from "react";
import { api } from "../api";
import { Modal } from "./Modal";

export function YouTubeTV({
  onLaunch,
  disabled,
}: {
  onLaunch: () => void;
  disabled: boolean;
}) {
  const [windows, setWindows] = useState(false),
    [open, setOpen] = useState(false),
    [path, setPath] = useState<string | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    void api
      .desktopOptions()
      .then((o) => {
        if (alive) setWindows(!!o?.windows);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }
  if (!windows) return null;
  return (
    <>
      <button
        className="setting-row"
        disabled={disabled}
        onClick={() => {
          setOpen(true);
          void run(async () => setPath(await api.youtubePath()));
        }}
      >
        <span>YouTube sur TV</span>
        <small>VacuumTube</small>
      </button>
      {open && (
        <Modal
          title="YouTube sur TV"
          priority={35}
          onClose={() => setOpen(false)}
        >
          <p>
            VacuumTube ouvre l’interface TV de YouTube en plein écran avec
            navigation à la manette.
          </p>
          <p className="muted">
            {path ??
              "Installez le client Windows ou sélectionnez votre copie de VacuumTube.exe."}
          </p>
          {error && <p role="alert">{error}</p>}
          <div className="panel-actions">
            {path && (
              <button
                className="btn accent"
                disabled={busy}
                onClick={() =>
                  void run(async () => {
                    await api.openYoutube();
                    setOpen(false);
                    onLaunch();
                  })
                }
              >
                Ouvrir YouTube
              </button>
            )}
            <button
              className="btn"
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  const file = await api.pickFile("exe");
                  if (file) {
                    await api.selectYoutube(file);
                    setPath(file);
                  }
                })
              }
            >
              Choisir VacuumTube.exe
            </button>
            <button
              className="btn"
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await api.openYoutube(true);
                })
              }
            >
              Téléchargements du projet
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
