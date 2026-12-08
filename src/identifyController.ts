import { api, isTauri } from "./api";
import { sendControllerColor } from "./controllerColor";
import { controllers, type Controller } from "./controllers";
import { sourceFor } from "./gameControllerRoutes";
import { inputPads } from "./inputPads";
import { browserMotor, motorSource, playRumble } from "./rumble";

export async function identifyController(c: Controller) {
  const pad = inputPads().find(
    (p) => p.connected && p.index === c.index && p.id === c.name,
  );
  if (!c.connected || !pad) throw Error("Manette déconnectée.");
  const gain = c.config.rumbleStrength / 100;
  let failure = "Aucun moteur ni barre lumineuse accessible.";
  if (c.config.vibration && gain > 0) {
    try {
      if ((c.ledPath && c.ledRumble) || browserMotor(pad) || motorSource(c) !== undefined) {
        const result = await playRumble(
          c,
          pad,
          { duration: 420, strongMagnitude: gain, weakMagnitude: gain },
          true,
        );
        if (result.status === "complete") return;
        throw Error("Vibration interrompue.");
      }
      if (isTauri) {
        const devices = await api.nativeGamepads();
        if (!c.connected) throw Error("Manette déconnectée.");
        const source = sourceFor(
          c,
          devices,
          controllers.get().pads.filter((p) => p.connected),
        );
        await api.identifyNative(source, gain);
        return;
      }
    } catch (e) {
      failure = String(e);
    }
  }
  const path = c.ledPath;
  if (!c.connected || !path) throw Error(failure);
  try {
    await sendControllerColor(
      c,
      c.config.color.toLowerCase() === "#ffffff" ? "#2060ff" : "#ffffff",
    );
    await new Promise((resolve) => setTimeout(resolve, 350));
  } finally {
    if (c.connected && c.ledPath === path)
      await sendControllerColor(c, c.config.color);
  }
  if (!c.connected || c.ledPath !== path) throw Error("Manette déconnectée.");
}
