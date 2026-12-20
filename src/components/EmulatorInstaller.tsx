import {notify} from "../journal"
import { useEffect, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { api } from "../api";
import packages from "../emulatorDownloads.json";

type Progress = {
  id: string;
  stage: string;
  bytes: number;
  total: number | null;
};
export function EmulatorInstaller({
  id,
  onInstalled,
  onBusy,
}: {
  id: string;
  onInstalled: (path: string) => Promise<void>;
  onBusy: (busy: boolean) => void;
}) {
  const pkg = packages.find((p) => p.id === id);
  const [enabled, setEnabled] = useState(false);
  const [working, setWorking] = useState(false);
  const [status, setStatus] = useState("");
  useEffect(() => {
    let alive = true;
    void api
      .desktopOptions()
      .then((o) => {
        if (alive) setEnabled(!!o?.installEmulators);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  if (!enabled || !pkg) return null;
  async function install() {
    setWorking(true);
    onBusy(true);
    setStatus("Vérification de l’installation…");
    let unlisten: (() => void) | undefined;
    try {
      unlisten = await listen<Progress>(
        "emulator-install-progress",
        ({ payload: p }) => {
          if (p.id !== id) return;
          const mib = (n: number) => (n / 1048576).toFixed(1);
          setStatus(
            p.stage === "extract"
              ? "Archive vérifiée. Extraction…"
              : `Téléchargement · ${mib(p.bytes)}${p.total ? " / " + mib(p.total) : ""} Mio`,
          );
        },
      );
      const path = await api.installEmulator(id);
      notify("Téléchargement terminé · "+id,"download");
      await onInstalled(path);
      setStatus("Exécutable configuré.");
    } catch (e) {
      setStatus(String(e));
    } finally {
      unlisten?.();
      setWorking(false);
      onBusy(false);
    }
  }
  return (
    <section className="emulator-installer">
      <div>
        <strong>{pkg.label}</strong>
        <small>{new URL(pkg.url).hostname} · Windows x64</small>
      </div>
      <button className="btn accent" disabled={working} onClick={install}>
        Installer et configurer
      </button>
      {status && <p role="status">{status}</p>}
    </section>
  );
}
