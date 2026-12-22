import { useHardwareDialog } from "../controllerEditor";
import { BluetoothCenter, BluetoothIcon } from "./BluetoothCenter";
import { useEffect, useRef, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { api } from "../api";
import { IconArrow, IconCheck, IconChip, IconGamepad, IconRefresh } from "../icons";
import { notify } from "../journal";
import { Modal } from "./Modal";
import "../drivers.css";

type Progress = { step: "download" | "verify" | "setup" | "check"; percent: number };
const steps = {
  download: "Téléchargement depuis GitHub",
  verify: "Vérification du fichier et de la signature Windows",
  setup: "Installation par Windows · Confirmez la demande si elle apparaît",
  check: "Vérification de la sortie Xbox",
};
type Report = Awaited<ReturnType<typeof api.driverReport>>;
const states = {
  ready: ["Prêt à jouer", "La sortie Xbox 360 est disponible pour les manettes PlayStation."],
  missing: [
    "Pilote manquant",
    "Convertissez votre DualShock 4 ou DualSense en manette Xbox 360 pour les jeux PC.",
  ],
  inactive: [
    "Pilote inaccessible",
    "Redémarrez Windows. Si le pilote reste inaccessible, vérifiez ViGEmBus dans les applications installées.",
  ],
  restart: [
    "Redémarrage requis",
    "Enregistrez votre travail puis redémarrez Windows pour activer le pilote.",
  ],
};

export function DriverEntry({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <button className="driver-entry" onClick={onClick} disabled={disabled}>
      <span className="driver-emblem">
        <IconChip size={27} />
      </span>
      <span>
        <strong>Centre des pilotes</strong>
        <small>Xbox virtuelle, USB et Bluetooth</small>
      </span>
      <span className="driver-go">
        Vérifier <IconArrow />
      </span>
    </button>
  );
}

export function DriverCenter({ onClose, playing }: { onClose: () => void; playing: boolean }) {
  useHardwareDialog();
  const [bluetooth, showBluetooth] = useState(false);
  const [report, setReport] = useState<Report>();
  const [scanning, setScanning] = useState(true);
  const [confirm, setConfirm] = useState(false);
  const [progress, setProgress] = useState<Progress>();
  const [error, setError] = useState("");
  const [attempt, retry] = useState(0);
  const working = useRef(false);
  const primary = useRef<HTMLButtonElement>(null);
  function scan() {
    setError("");
    setScanning(true);
    retry((current) => current + 1);
  }
  useEffect(() => {
    let active = true;
    api
      .driverReport()
      .then((result) => {
        if (active) setReport(result);
      })
      .catch((e) => {
        if (active) {
          setError(String(e));
          setReport(undefined);
        }
      })
      .finally(() => {
        if (active) setScanning(false);
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  useEffect(() => {
    if (!scanning && !progress) primary.current?.focus();
  }, [scanning, confirm, progress]);
  async function install() {
    if (working.current || !confirm || playing || report?.bus !== "missing" || report.external) return;
    working.current = true;
    setConfirm(false);
    setError("");
    setProgress({ step: "download", percent: 0 });
    let stop: (() => void) | undefined;
    try {
      stop = await listen<Progress>("driver-progress", ({ payload }) => {
        if (working.current) setProgress(payload);
      });
      const next = await api.installMissingDrivers();
      setReport(next);
      if (next.bus === "ready") notify("ViGEmBus · Sortie Xbox 360 disponible", "download");
      if (next.bus === "restart")
        notify("ViGEmBus · Redémarrez Windows pour terminer l’installation", "download");
    } catch (e) {
      setError(String(e));
      // Recheck even after cancellation. A separate installer may have finished.
      try {
        setReport(await api.driverReport());
      } catch {
        setReport(undefined);
      }
    } finally {
      working.current = false;
      stop?.();
      setProgress(undefined);
    }
  }
  function external(action: () => Promise<void>) {
    void action().catch((e) => setError(String(e)));
  }
  const missing = report?.bus === "missing";
  const blocked = playing || report?.external;
  const [title, description] = report
    ? states[report.bus]
    : ["Diagnostic", "Recherche des composants Windows…"];
  return (
    <Modal
      title="Centre des pilotes"
      className="driver-center"
      priority={65}
      onClose={progress ? undefined : confirm ? () => setConfirm(false) : onClose}
    >
      {bluetooth && <BluetoothCenter onClose={() => { showBluetooth(false); scan(); }} />}
      <div className="driver-content" data-scroll>
        <section className="driver-feature" data-state={report?.bus} aria-live="polite">
          <div className="driver-orbit" aria-hidden="true">
            <IconGamepad size={56} />
          </div>
          <div>
            <small>ViGEmBus · Xbox 360</small>
            <h3>
              {progress
                ? "Installation en cours"
                : confirm
                  ? "Installer ViGEmBus ?"
                  : scanning
                    ? "Vérification…"
                    : report
                      ? title
                      : "Diagnostic indisponible"}
            </h3>
            {progress ? (
              <>
                <p>
                  {steps[progress.step]}
                  {progress.step === "download" && " · " + progress.percent + " %"}
                </p>
                <progress
                  aria-label="Installation"
                  max={100}
                  value={progress.step === "download" ? progress.percent : undefined}
                />
              </>
            ) : confirm && report ? (
              <p>
                ViGEmBus {report.version} · {(report.bytes / 1e6).toFixed(1).replace(".", ",")} Mo · Nefarius
                Software Solutions e.U.
              </p>
            ) : (
              report && <p>{description}</p>
            )}
          </div>
        </section>
        {error && (
          <p className="driver-error" role="alert">
            {error}
          </p>
        )}
        {confirm && (
          <div className="driver-confirm">
            <p>Ce pilote s’installe pour tous les utilisateurs du PC. Son éditeur a archivé le projet.</p>
            <p>
              Xeeron vérifiera le fichier officiel et sa signature. Windows vous demandera une autorisation
              administrateur. Vous gardez la main sur le redémarrage.
            </p>
            <div className="driver-actions">
              <button ref={primary} className="btn" onClick={() => setConfirm(false)}>
                Annuler
              </button>
              <button className="btn accent" disabled={!!blocked} onClick={install}>
                Installer ViGEmBus
              </button>
            </div>
          </div>
        )}
        {!confirm && !progress && (
          <>
            {report && (
              <div className="driver-items">
                <div>
                  <IconChip />
                  <span>
                    ViGEmBus<small>Manette Xbox virtuelle</small>
                  </span>
                  <b>
                    {report.bus === "ready" ? (
                      <>
                        <IconCheck /> Accessible
                      </>
                    ) : report.bus === "missing" ? (
                      "À installer · " + report.version
                    ) : report.bus === "restart" ? (
                      "Redémarrer"
                    ) : (
                      "À vérifier"
                    )}
                  </b>
                </div>
                <div>
                  <IconGamepad />
                  <span>
                    USB et XInput<small>Entrées détectées par Windows</small>
                  </span>
                  <b>
                    {report.usb !== null && "USB · " + report.usb + " / "}XInput · {report.xinput}
                  </b>
                </div>
                <div>
                  <BluetoothIcon />
                  <span>
                    Bluetooth<small>Adaptateur du PC</small>
                  </span>
                  <b>{report.bluetooth ? "Détecté" : "Non détecté"}</b>
                </div>
              </div>
            )}
            {report && (
              <p className="driver-note">
                Windows gère les pilotes USB, Bluetooth et XInput. Pour les mises à jour facultatives, ouvrez
                Windows Update.
              </p>
            )}
            {report?.external && (
              <p className="driver-note">
                {missing
                  ? "Fermez DS4Windows puis vérifiez à nouveau."
                  : "DS4Windows est actif. Privilégiez l’entrée directe pour éviter les doubles commandes."}
              </p>
            )}
            {playing && missing && <p className="driver-note">Fermez le jeu pour installer le pilote.</p>}
            <div className="driver-actions">
              {missing && !blocked && (
                <button
                  className="btn accent"
                  ref={primary}
                  disabled={scanning}
                  onClick={() => {
                    setConfirm(true);
                    setError("");
                  }}
                >
                  Installer les pilotes manquants
                </button>
              )}
              {report?.bus === "ready" && (
                <button className="btn accent" ref={primary} onClick={onClose}>
                  Terminé
                </button>
              )}
              <button
                className="btn"
                ref={(!missing || blocked) && report?.bus !== "ready" ? primary : undefined}
                disabled={scanning}
                onClick={scan}
              >
                <IconRefresh /> Vérifier à nouveau
              </button>
            </div>
            <div className="driver-links">
              <button onClick={() => external(() => api.driverSettings("updates"))}>
                Windows Update <IconArrow />
              </button>
              <button onClick={() => showBluetooth(true)}>
                Réglages Bluetooth
              </button>
              {report?.bus === "inactive" && (
                <button onClick={() => external(() => api.driverSettings("apps"))}>
                  Applications installées <IconArrow />
                </button>
              )}
              <button onClick={() => external(api.driverWebsite)}>
                Site de ViGEmBus <IconArrow />
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
