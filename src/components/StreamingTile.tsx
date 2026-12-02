import { useRef, useState } from "react";
import { api } from "../api";
import { Modal } from "./Modal";

import type { StreamingService } from "../streamingServices";

export function StreamingTile({
  service,
  disabled,
}: {
  service: StreamingService;
  disabled: boolean;
}) {
  const [dialog, setDialog] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const tile = useRef<HTMLButtonElement>(null);
  const twitch = service.id === "twitch";

  async function run(action: () => Promise<void>) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(String(e));
      setDialog(true);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  async function open(setup = false) {
    setDialog(false);
    const outcome = await api.openStreaming(service.id, setup);
    if (outcome === "missing") setDialog(true);
    else
      requestAnimationFrame(() => tile.current?.focus({ preventScroll: true }));
  }
  return (
    <>
      <button
        ref={tile}
        className="youtube-tile streaming-tile"
        data-service={service.id}
        data-nav-id={`library-${service.id}`}
        aria-label={service.title}
        disabled={busy || disabled}
        onClick={() => void run(() => open())}
      >
        <span className="streaming-art" aria-hidden="true">
          <i />
          <em>{service.title}</em>
        </span>
        <span className="youtube-caption">
          <strong>{service.title}</strong>
          <small>{service.caption}</small>
        </span>
      </button>
      {dialog && (
        <Modal
          title={service.title}
          onClose={() => setDialog(false)}
          priority={35}
        >
          {error && <p role="alert">{error}</p>}
          <p>
            {twitch
              ? "Dans Kodi 21 ou ultérieur, ouvrez Extensions → Installer depuis un dépôt → Extensions vidéos, puis installez Twitch. La connexion à votre compte se fait dans l’extension."
              : error
                ? "Vous pouvez réessayer ou vérifier l’installation dans le Microsoft Store."
                : `Installez ${service.title} depuis le Microsoft Store, puis revenez ici pour ouvrir l’application.`}
          </p>
          {!twitch && (
            <p className="muted">
              Stick gauche · pointeur. Stick droit · défilement. Croix / A ·
              clic. Rond / B · Échap. Maintenez Partager / Vue + Options / Menu
              pour revenir.
            </p>
          )}
          <div className="panel-actions">
            <button
              className="btn accent"
              disabled={busy}
              onClick={() => void run(() => api.installStreaming(service.id))}
            >
              {twitch ? "Télécharger Kodi" : "Ouvrir le Microsoft Store"}
            </button>
            {twitch && (
              <>
                <button
                  className="btn"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      const file = await api.pickFile("exe");
                      if (file) {
                        await api.selectKodi(file);
                        await open();
                      }
                    })
                  }
                >
                  Choisir kodi.exe
                </button>
                <button
                  className="btn"
                  disabled={busy}
                  onClick={() => void run(() => open(true))}
                >
                  Configurer Kodi
                </button>
              </>
            )}
            <button
              className="btn"
              disabled={busy}
              onClick={() => void run(() => open())}
            >
              Réessayer
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
