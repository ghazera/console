import { useEffect, useState } from "react";
import { api, isTauri } from "../api";
import type { NativeGamepad } from "../types";
export function NativeControllerPower() {
  const [pads, setPads] = useState<NativeGamepad[]>([]),
    [error, setError] = useState(false);
  useEffect(() => {
    if (!isTauri) return;
    let alive = true,
      pending = false;
    const read = async () => {
      if (pending || document.hidden) return;
      pending = true;
      try {
        const data = await api.nativeGamepads();
        if (alive) {
          setPads(
            data.filter((p) => p.is_connected).sort((a, b) => a.id - b.id),
          );
          setError(false);
        }
      } catch {
        if (alive) setError(true);
      } finally {
        pending = false;
      }
    };
    void read();
    const timer = setInterval(read, 5000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);
  return (
    <div className="native-power">
      <h3>Batterie des manettes</h3>
      {!isTauri ? (
        <p>
          Le navigateur ne fournit pas la batterie des manettes. Ouvrez
          l’application PC pour les niveaux disponibles.
        </p>
      ) : error ? (
        <p role="status">
          Informations d’alimentation indisponibles. Vérifiez la version de
          l’application PC.
        </p>
      ) : (
        <>
          {!pads.length && <p>Aucune manette détectée par l’application PC.</p>}
          <div className="power-cards">
            {pads.map((p) => {
              const state = p.power?.state ?? "unknown",
                raw = p.power?.percent;
              const percent =
                (state === "charging" || state === "discharging") &&
                typeof raw === "number" &&
                Number.isFinite(raw) &&
                raw >= 0 &&
                raw <= 100
                  ? raw
                  : null;
              return (
                <div className="power-card" key={p.id}>
                  <strong>{p.name}</strong>
                  <span>Périphérique {p.id}</span>
                  <b>
                    {percent !== null
                      ? `${percent} %${state === "charging" ? " · En charge" : ""}`
                      : ((
                          {
                            wired: "Alimentation filaire",
                            charged: "Batterie chargée",
                          } as Record<string, string>
                        )[state] ?? "Niveau non communiqué")}
                  </b>
                  {percent !== null && (
                    <meter
                      aria-label={`Batterie ${p.name} ${p.id}`}
                      min="0"
                      max="100"
                      value={percent}
                    />
                  )}
                </div>
              );
            })}
          </div>
          <p className="muted">
            Liste fournie par le système, actualisée toutes les 5 secondes. Les
            niveaux dépendent du pilote. Si des noms sont identiques, débranchez
            une manette pour l’identifier ; aucune association automatique avec
            les joueurs n’est supposée.
          </p>
        </>
      )}
    </div>
  );
}
