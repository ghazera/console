import { useRef, useState } from "react";
import { api } from "../api";
import { Modal } from "./Modal";

import type { StreamingService } from "../streamingServices";

export function StreamingTile({
  service,
  disabled,
  options,
  setOptions,
}: {
  service: StreamingService;
  disabled: boolean;
  options: boolean;
  setOptions: (open: boolean) => void;
}) {
  const [dialog, setDialog] = useState(false);
  const [storeFailed, setStoreFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const tile = useRef<HTMLButtonElement>(null);
  const twitch = service.id === "twitch";

  async function run(action: () => Promise<void>, storeRequest = false) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    setStoreFailed(false);
    try {
      await action();
    } catch (e) {
      setStoreFailed(storeRequest);
      setError(e instanceof Error ? e.message : String(e));
      setDialog(true);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  async function open(setup = false, dedicated = false) {
    setOptions(false);
    setDialog(false);
    const outcome = await api.openStreaming(service.id, setup, dedicated);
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
        aria-description="Options avec Triangle / Y, F2 ou clic droit"
        onContextMenu={(event) => {
          event.preventDefault();
          setError("");
          setOptions(true);
        }}
        disabled={busy || disabled}
        onClick={() => void run(() => open())}
      >
        <span className="streaming-art" aria-hidden="true">
          <i />
          {service.id === "twitch" && (
            <span className="live-wave">
              <b />
              <b />
              <b />
              <b />
            </span>
          )}
          <em>{service.title}</em>
        </span>
        <span className="youtube-caption">
          <strong>{service.title}</strong>
          <small>{service.caption}</small>
        </span>
      </button>
      {(dialog || options) && (
        <Modal
          className="streaming-options"
          title={service.title}
          onClose={() => {
            setOptions(false);
            setDialog(false);
            setError("");
          }}
          priority={35}
        >
          {error && <p role="alert">{error}</p>}
          <p>
            {twitch
              ? "Dans Kodi 21 ou ultérieur, ouvrez Extensions → Installer depuis un dépôt → Extensions vidéos, puis installez Twitch. La connexion à votre compte se fait dans l’extension."
              : options
                ? "Choisissez comment ouvrir le service ou consultez ses commandes."
                : error
                  ? "Vous pouvez réessayer ou choisir une autre option ci-dessous."
                  : `Installez ${service.title} depuis le Microsoft Store, puis revenez ici pour ouvrir l’application.`}
          </p>
          {!twitch && (
            <p className="muted">
              L1 / R1 · élément précédent ou suivant. Croix / A · valider. Stick
              gauche · pointeur et clic avec Croix / A. Stick droit ·
              défilement. Rond / B · Échap.
            </p>
          )}
          <p className="muted">Pour revenir à la console, appuyez sur PS, Guide Xbox ou Ctrl + Alt + Origine.</p>
          <div className="panel-actions">
            <button
              className="btn accent"
              disabled={busy}
              onClick={() =>
                void run(() => api.installStreaming(service.id), true)
              }
            >
              {twitch ? "Télécharger Kodi" : "Ouvrir le Microsoft Store"}
            </button>
            {service.id === "netflix" && (
              <button
                className="btn"
                disabled={busy}
                onClick={() => void run(() => open(false, true))}
              >
                Ouvrir Netflix dans une fenêtre Edge dédiée
              </button>
            )}
            {!twitch && storeFailed && (
              <button
                className="btn"
                disabled={busy}
                onClick={() =>
                  void run(() => api.installStreaming(service.id, true))
                }
              >
                Voir la fiche Microsoft en ligne
              </button>
            )}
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
              {options ? "Ouvrir l’application" : "Réessayer"}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
