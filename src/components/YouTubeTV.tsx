import { useRef, useState } from "react";
import { api } from "../api";
import { Modal } from "./Modal";

export function YouTubeTV({
  onReturn,
  disabled,
}: {
  onReturn: () => void;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false),
    [path, setPath] = useState<string | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const tile = useRef<HTMLButtonElement>(null);
  const pending = useRef(false);
  async function run(action: () => Promise<void>) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(String(e));
      setOpen(true);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  async function launch() {
    setOpen(false);
    try {
      await api.openYoutube();
    } finally {
      onReturn();
      requestAnimationFrame(() => tile.current?.focus({ preventScroll: true }));
    }
  }
  return (
    <>
      <button
        ref={tile}
        className="youtube-tile"
        data-nav-id="library-youtube"
        aria-label="YouTube sur TV"
        disabled={disabled || busy}
        onClick={() =>
          void run(async () => {
            const found = await api.youtubePath();
            setPath(found);
            if (found) await launch();
            else setOpen(true);
          })
        }
      >
        <span className="youtube-art" aria-hidden="true">
          <i />
        </span>
        <span className="youtube-caption">
          <strong>YouTube</strong>
          <small>Application TV</small>
        </span>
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
                onClick={() => void run(launch)}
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
