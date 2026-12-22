import { useHardwareDialog } from "../controllerEditor";
import { useEffect, useRef, useState } from "react";
import { api, type BluetoothDevice, type BluetoothRadio } from "../api";
import { IconArrow, IconCheck, IconRefresh } from "../icons";
import { Modal } from "./Modal";
import "../bluetooth.css";

export function BluetoothIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.85"
      aria-hidden="true"
    >
      <path d="M5 6l13 11-6 5V2l6 5L5 18" />
    </svg>
  );
}

const statusText = {
  on: ["Bluetooth activé", "Choisissez votre appareil à proximité pour l’associer à ce PC."],
  off: [
    "Bluetooth désactivé",
    "Activez le Bluetooth de ce PC pour trouver les manettes et autres appareils à proximité.",
  ],
  absent: [
    "Aucun adaptateur détecté",
    "Branchez un adaptateur Bluetooth ou vérifiez ses pilotes dans Windows.",
  ],
  blocked: [
    "Bluetooth indisponible",
    "Vérifiez le mode avion et le commutateur sans fil du PC dans Windows.",
  ],
};

export function BluetoothCenter({ onClose }: { onClose: () => void }) {
  useHardwareDialog();
  const [request, setRequest] = useState({ enable: false });
  const [radio, setRadio] = useState<BluetoothRadio>();
  const [checking, setChecking] = useState(true);
  const [searching, setSearching] = useState(false);
  const [devices, setDevices] = useState<BluetoothDevice[]>([]);
  const [choice, choose] = useState<BluetoothDevice>();
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState<BluetoothDevice>();
  const [error, setError] = useState("");
  const session = useRef("");
  const pairing = useRef(false);
  const main = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const previous = useRef<number | null>(null);
  const panel = useRef<HTMLDivElement>(null);

  function refresh(next: { enable: boolean }) {
    setChecking(true);
    setError("");
    setDevices([]);
    setSearching(false);
    setSuccess(undefined);
    setRequest(next);
  }

  useEffect(() => {
    let live = true;
    const id = crypto.randomUUID();
    session.current = id;
    let started = false;
    async function discover() {
      try {
        const state = await api.bluetoothRadio(request.enable);
        if (!live) return;
        setRadio(state);
        setChecking(false);
        if (state !== "on") return;
        started = true;
        setSearching(true);
        await api.bluetoothScan(id, (list) => {
          if (live) setDevices(list);
        });
      } catch (e) {
        if (live) {
          setError(String(e));
          if (!started) setRadio(request.enable ? "off" : undefined);
        }
      } finally {
        if (live) {
          setChecking(false);
          setSearching(false);
        }
      }
    }
    void discover();
    return () => {
      live = false;
      if (started) void api.bluetoothStop(id).catch(() => {});
    };
  }, [request]);

  useEffect(() => {
    if (checking || busy) return;
    const target = choice
      ? cancel.current
      : (panel.current?.querySelector<HTMLButtonElement>(`[data-bt-key="${previous.current}"]`) ??
        main.current);
    target?.focus();
    if (!choice) previous.current = null;
  }, [choice, checking, busy]);

  useEffect(() => {
    // Restore a usable focus if the selected device disappears while scanning.
    if (!checking && !choice && document.activeElement === document.body) main.current?.focus();
  }, [devices, choice, checking]);

  async function pair() {
    if (!choice || pairing.current) return;
    pairing.current = true;
    setBusy(true);
    setError("");
    try {
      await api.bluetoothPair(session.current, choice.key);
      setSuccess(choice);
      previous.current = null;
    } catch (e) {
      setError(String(e));
    } finally {
      choose(undefined);
      pairing.current = false;
      setBusy(false);
    }
  }

  const [title, description] = radio
    ? statusText[radio]
    : ["État indisponible", "Vérifiez les paramètres Bluetooth de Windows."];
  const nearby = devices.filter((d) => !d.paired && d.key !== success?.key);
  const paired = devices.filter((d) => d.paired && d.key !== success?.key);
  if (success) paired.unshift(success);
  const back = choice ? () => choose(undefined) : onClose;
  return (
    <Modal title="Bluetooth" priority={75} className="bt-dialog" onClose={busy ? undefined : back}>
      <div className="bt-content" data-scroll ref={panel}>
        <section className="bt-hero" data-pulse={searching || busy} aria-live="polite">
          <span className="bt-beacon">
            <BluetoothIcon />
          </span>
          <div>
            <h3>
              {checking
                ? request.enable
                  ? "Activation du Bluetooth…"
                  : "Vérification du Bluetooth…"
                : choice
                  ? busy
                    ? "Association en cours…"
                    : "Associer cet appareil ?"
                  : success
                    ? "Appareil associé"
                    : title}
            </h3>
            {choice ? (
              <p>
                <bdi>{choice.name}</bdi> ·{" "}
                {busy
                  ? "Confirmez la demande ou le code dans Windows si nécessaire."
                  : "Vérifiez que c’est bien votre appareil avant de confirmer."}
              </p>
            ) : (
              !checking && (
                <p>
                  {success ? (
                    <>
                      <bdi>{success.name}</bdi> · Pour une manette, appuyez sur une touche afin de rejoindre
                      Xeeron.
                    </>
                  ) : (
                    description
                  )}
                </p>
              )
            )}
          </div>
        </section>
        {error && (
          <p className="bt-error" role="alert">
            {error}
          </p>
        )}
        {choice ? (
          <div className="bt-actions">
            {!busy && (
              <>
                <button ref={cancel} className="btn" onClick={back}>
                  Annuler
                </button>
                <button className="btn accent" onClick={pair}>
                  Associer
                </button>
              </>
            )}
          </div>
        ) : (
          !checking && (
            <>
              <div className="bt-actions">
                <button
                  ref={main}
                  className={radio === "off" || success ? "btn accent" : "btn"}
                  onClick={() => (success ? onClose() : refresh({ enable: radio === "off" }))}
                >
                  {success ? (
                    <>
                      <IconCheck /> Terminé
                    </>
                  ) : radio === "off" ? (
                    <>
                      <BluetoothIcon /> Activer le Bluetooth
                    </>
                  ) : (
                    <>
                      <IconRefresh />
                      {radio === "on" ? "Relancer la recherche" : "Actualiser"}
                    </>
                  )}
                </button>
                {success && (
                  <button className="btn" onClick={() => refresh({ enable: false })}>
                    Ajouter un appareil
                  </button>
                )}
                <button
                  className="btn"
                  onClick={() => void api.driverSettings("bluetooth").catch((e) => setError(String(e)))}
                >
                  Ouvrir les paramètres Windows <IconArrow />
                </button>
              </div>
              {radio === "on" && (
                <>
                  <div className="bt-label">
                    <strong>À proximité</strong>
                    <small role="status">{searching ? "Recherche en cours…" : "Recherche terminée"}</small>
                  </div>
                  {nearby.length === 0 && (
                    <p className="bt-empty">
                      {searching
                        ? "Placez votre appareil en mode appairage."
                        : "Aucun nouvel appareil trouvé. Vérifiez le mode appairage puis relancez la recherche."}
                    </p>
                  )}
                  {nearby.map((d) => (
                    <button
                      className="bt-device"
                      key={d.key}
                      data-bt-key={d.key}
                      onClick={() => {
                        previous.current = d.key;
                        setError("");
                        choose(d);
                      }}
                    >
                      <BluetoothIcon />
                      <strong>
                        <bdi>{d.name}</bdi>
                      </strong>
                      <small>
                        {d.ble ? "Bluetooth LE" : "Bluetooth"} · nº {d.key}
                      </small>
                      <span>Associer</span>
                    </button>
                  ))}
                  <section className="bt-guide">
                    <strong>Mettre une manette en mode appairage</strong>
                    <p>
                      <b>DualShock 4</b> PS + SHARE · <b>DualSense</b> PS + Création, jusqu’au clignotement
                      rapide.
                    </p>
                    <p>
                      <b>Xbox</b> Maintenez le bouton de synchronisation jusqu’au clignotement.
                    </p>
                    <p>
                      <b>8BitDo</b> Sélectionnez le mode Bluetooth puis maintenez Pair si votre modèle en
                      dispose.
                    </p>
                  </section>
                  {!!paired.length && (
                    <>
                      <div className="bt-label">
                        <strong>Déjà associés</strong>
                      </div>
                      {paired.map((d) => (
                        <div key={d.key} className="bt-device">
                          <IconCheck />
                          <bdi>{d.name}</bdi>
                          <small>{d.ble ? "Bluetooth LE" : "Bluetooth"}</small>
                        </div>
                      ))}
                    </>
                  )}
                </>
              )}
            </>
          )
        )}
      </div>
    </Modal>
  );
}
