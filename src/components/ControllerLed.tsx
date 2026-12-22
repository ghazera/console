import { LightbarColor } from "./LightbarColor";
import { controllers, type Controller } from "../controllers";
import { useState } from "react";
import {
  associate,
  discover,
  enableDiscovery,
  useNativeDevices,
} from "../nativeControllers";
import { api, isTauri } from "../api";
import { SettingChoice } from "./SettingControls";
import { toast } from "../toast";
export function ControllerLed({ controller }: { controller?: Controller }) {
  const { devices, error } = useNativeDevices();
  const [colorsByDevice, setColors] = useState<Record<string, string>>({});
  if (controller) {
    if (!isTauri) return null;
    const available = devices.filter(
      (d) =>
        !controllers
          .get()
          .pads.some((p) => p !== controller && p.nativePath === d.path),
    );
    return (
      <section>
        <SettingChoice
          label="Connexion matérielle"
          value={
            controller.nativePath ??
            (controller.association === "off" ? "off" : "auto")
          }
          options={[
            { value: "auto", label: "Détection automatique" },
            { value: "off", label: "Aucune association" },
            ...available.map((d) => ({
              value: d.path,
              label: `${d.name} · ${d.transport} ${devices.indexOf(d) + 1}`,
              visual: d.power?.percent != null ? <span>{d.power.percent} %</span> : undefined,
            })),
          ]}
          onChange={(path) => {
            if (!controller.connected) return false;
            if (path === "auto") {
              return enableDiscovery(controller);
            } else {
              const device = available.find((d) => d.path === path);
              if (path !== "off" && !device) return false;
              return associate(controller, device, true);
            }
          }}
        />
        {(error || controller.outputError) && (
          <p role="alert">{error || controller.outputError}</p>
        )}
      </section>
    );
  }
  return (
    <section>
      <h3>Barre lumineuse</h3>
      <p>
        DualShock 4, DualSense et DualSense Edge en USB ou Bluetooth sous Windows. La couleur du
        joueur reste indépendante.
      </p>
      {isTauri && (
        <button className="btn" onClick={() => void discover()}>
          Actualiser les manettes
        </button>
      )}
      {error && <p role="alert">{error}</p>}
      {!devices.some((d) => d.led) && (
        <p>
          Aucune barre lumineuse compatible détectée.
        </p>
      )}
      {devices
        .filter((d) => d.led)
        .map((d, i) => (
          <LightbarColor key={d.path} label={`${d.name} · ${d.transport ?? "Inconnu"} ${i + 1}`}
            value={colorsByDevice[d.path]}
            onChange={async (value) => {
              try {
                await api.setControllerLed(
                  d.path,
                  [1, 3, 5].map((n) => parseInt(value.slice(n, n + 2), 16)),
                );
                setColors((c) => ({ ...c, [d.path]: value }));
                toast.show("Commande envoyée. Vérifiez la barre lumineuse.");
              } catch (e) {
                toast.error(String(e));
                return false;
              }
            }}
          />
        ))}
    </section>
  );
}
