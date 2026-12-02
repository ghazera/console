import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { IconGamepad } from "../icons";

import { sessionDirectSeats } from "../gameActions";
import { useNativeDevices } from "../nativeControllers";

type Seat = { player: number; connected: boolean };
const directions = ["↑", "→", "↓", "←"];
export function SessionSeats({ id }: { id: string }) {
  const [seats, setSeats] = useState<Seat[]>([]);
  useEffect(() => {
    let live = true;
    let timer: ReturnType<typeof setTimeout>;
    async function read() {
      try {
        const next = await invoke<Seat[]>("get_session_seats", { id });
        if (live && Array.isArray(next))
          setSeats((old) =>
            JSON.stringify(next) === JSON.stringify(old) ? old : next,
          );
      } finally {
        if (live) timer = setTimeout(() => void read().catch(() => {}), 500);
      }
    }
    void read().catch(() => {});
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [id]);
  const inventory = useNativeDevices();
  const direct = sessionDirectSeats(id);
  if (!seats.length && !direct.length) return null;
  return (
    <section
      className="session-seats"
      aria-label="Manettes du jeu"
      aria-live="polite"
    >
      {direct.map((s) => {
        const present = inventory.devices.some(
          (device) => device.path === s.path,
        );
        return (
          <div
            key={s.path}
            className={present || inventory.error ? "" : "seat-missing"}
          >
            <IconGamepad />
            <strong>J{s.player}</strong>
            <span>
              {s.model} ·{" "}
              {inventory.error
                ? "État inconnu"
                : present
                  ? "Détectée par Windows"
                  : "Déconnectée"}
            </span>
            {!present && !inventory.error && (
              <p>
                Reconnectez cette manette, puis reprenez le jeu. En entrée
                directe, le jeu gère la reconnexion.
              </p>
            )}
          </div>
        );
      })}
      {seats.map((s) => (
        <div key={s.player} className={s.connected ? "" : "seat-missing"}>
          <IconGamepad />
          <strong>J{s.player}</strong>
          <span>{s.connected ? "Connectée" : "Place réservée"}</span>
          {!s.connected && (
            <p>
              Sur la manette à utiliser, maintenez{" "}
              <b>Partager / Vue + {directions[s.player - 1]}</b> pendant une
              seconde, puis relâchez.
            </p>
          )}
        </div>
      ))}
    </section>
  );
}
