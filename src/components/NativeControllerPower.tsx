import { useEffect, useState } from "react";
import { toast } from "../toast";
import { api, isTauri } from "../api";
import type { NativeGamepad } from "../types";
import { SettingChoice } from "./SettingControls";
import { controllers, type Controller } from "../controllers";
export function NativeControllerPower({
  controller,
}: {
  controller?: Controller;
}) {
  const [desktop, setDesktop] = useState(false);
  const [switching, setSwitching] = useState(false);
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
        const active = await api.desktopXboxActive().catch(() => false);
        if (alive) setDesktop(!!active);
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
      {isTauri && controller && (
        <SettingChoice
          label="Manette dans les jeux"
          value={
            controller.gameSource ?? (controller.config.virtualXbox ? -2 : -1)
          }
          options={[
            { value: -1, label: "Entrée directe" },
            { value: -2, label: "Xbox virtuelle · reconnaître à la connexion" },
            ...pads
              .filter(
                (p) =>
                  !controllers
                    .get()
                    .pads.some(
                      (c) =>
                        c !== controller &&
                        c.connected &&
                        c.gameSource === p.id,
                    ),
              )
              .map((p) => ({
                value: p.id,
                label: `Xbox virtuelle depuis ${p.name} · entrée ${p.id}`,
              })),
          ]}
          note="Sous Windows, choisissez la source physique de ce joueur pour appliquer ses touches et sa calibration en jeu via ViGEmBus. Dans le jeu ou l’émulateur, sélectionnez la sortie Xbox 360."
          onChange={(id) =>
            controllers.setGameSource(
              controller,
              id < 0 ? undefined : id,
              id !== -1,
            )
          }
        />
      )}
      {controller?.config.virtualXbox && <p>En cas de coupure en jeu, votre place J{controller.player} reste réservée.
        Pour la reprendre avec cette manette, maintenez une seconde Partager / Sélection et la flèche {["haut","droite","bas","gauche"][controller.player-1]}.</p>}
      {controller?.gameSource !== undefined &&
        !pads.some((p) => p.id === controller.gameSource) && (
          <p role="status">
            Source native indisponible. Rechoisissez l’entrée avant de lancer un
            jeu.
          </p>
        )}
      {isTauri && (desktop || controller) && (
        <section>
          <h3>Mode bureau · Xbox 360</h3>
          <p>Pour les jeux ouverts hors de HomeConsole, activez la sortie avant de lancer le jeu et laissez HomeConsole ouvert. ViGEmBus est requis. Évitez de lancer DS4Windows en parallèle.</p>
          <button className="btn" disabled={switching} aria-pressed={desktop}
            onClick={async () => {
              setSwitching(true);
              try {
                await api.setDesktopXbox(desktop ? undefined : controller);
                setDesktop(!desktop);
              } catch (e) {
                toast.error(String(e));
              } finally {
                setSwitching(false);
              }
            }}>
            {desktop ? "Arrêter la sortie Xbox du bureau" : `Activer la sortie Xbox du bureau pour J${controller?.player}`}
          </button>
          <p className="muted">Au lancement depuis HomeConsole, les réglages du jeu prennent le relais. Pour conserver la conversion, choisissez Xbox virtuelle dans « Manette dans les jeux ».</p>
        </section>
      )}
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
