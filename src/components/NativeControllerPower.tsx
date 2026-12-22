import { useNativeDevices } from "../nativeControllers";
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
  const {devices} = useNativeDevices();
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
  // Only fold a HID sample into a Windows card when both identities
  // are unique. Otherwise keep the manually associated player's reading.
  const powers = new Map<number, NativeGamepad["power"]>();
  const selected = devices.find(d => d.path === controller?.nativePath);
  let selectedPower = selected?.power;
  for (const device of devices) {
    if (!device.power) continue;
    const matches = (p: {vendor?: number|null; product?: number|null}) =>
      p.vendor === device.vendor && p.product === device.product;
    const sources = pads.filter(matches);
    if (sources.length !== 1 || devices.filter(matches).length !== 1) continue;
    powers.set(sources[0].id, device.power);
    if (device.path === controller?.nativePath) selectedPower = undefined;
  }
  return (
    <div className="native-power">
      {isTauri && controller && (
        <SettingChoice
          label="Manette dans les jeux"
          value={
            controller.gameSource ?? (controller.config.virtualXbox ? -2 : controller.config.preferDirect ? -1 : -3)
          }
          options={[
            { value: -3, label: "Automatique · selon le jeu" },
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
          note="En automatique, les jeux PC hors Steam reçoivent une manette Xbox 360 pour les DualShock 4 et DualSense si ViGEmBus est disponible. Les autres manettes gardent leur entrée directe."
          onChange={(id) =>
            controllers.setGameSource(
              controller,
              id < 0 ? undefined : id,
              id === -2 || id >= 0,
              id === -1,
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
          <p>Pour les jeux ouverts hors de Xeeron, activez la sortie avant de lancer le jeu et laissez Xeeron ouvert. ViGEmBus est requis. Évitez de lancer DS4Windows en parallèle.</p>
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
          <p className="muted">Au lancement depuis Xeeron, les réglages du jeu prennent le relais. Pour conserver la conversion, choisissez Xbox virtuelle dans « Manette dans les jeux ».</p>
        </section>
      )}
      <h3>Batterie des manettes</h3>
      {selectedPower && <p>Batterie de J{controller?.player} · {selected?.transport} · {selectedPower.state === "charged" ? 100 : selectedPower.percent} %</p>}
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
          {!pads.length && !selectedPower && <p>Aucune manette détectée par l’application PC.</p>}
          <div className="power-cards">
            {pads.map((p) => {
              const power = powers.get(p.id) ?? p.power;
              const state = power?.state ?? "unknown", raw = power?.percent;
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
            Mesures Windows et Bluetooth actualisées toutes les 5 secondes.
            Si deux modèles sont identiques, vérifiez la connexion matérielle de chaque joueur.
          </p>
        </>
      )}
    </div>
  );
}
