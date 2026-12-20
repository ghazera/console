import { inputPads } from "./inputPads";
import { api } from "./api";
import { controllers, type Controller } from "./controllers";
import { toast } from "./toast";

const applied = new WeakMap<Controller, { path: string; color: string }>();
export function hasAppliedColor(p: Controller) {
  const last = applied.get(p);
  return last?.path === p.ledPath && last?.color === p.config.color;
}

const pending = new Map<string, Promise<void>>();
export async function sendControllerColor(
  controller: Controller,
  color: string,
) {
  const path = controller.ledPath;
  if (!path) return;
  const write = (pending.get(path) ?? Promise.resolve())
    .catch(() => {})
    .then(async () => {
      const present = inputPads().some(
        (pad) =>
          pad?.connected &&
          pad.index === controller.index &&
          pad.id === controller.name,
      );
      if (!present || !controller.connected || controller.ledPath !== path)
        throw new Error("Manette déconnectée ou association modifiée.");

      await api.setControllerLed(
        path,
        [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)),
      );
      if (controller.connected && controller.ledPath === path) {
        controller.outputError = undefined;
        applied.set(controller, { path, color });
      }
    });
  pending.set(path, write);
  try {
    await write;
  } finally {
    if (pending.get(path) === write) pending.delete(path);
  }
}

export async function setControllerColor(
  controller: Controller,
  color: string,
) {
  const path = controller.ledPath;
  try {
    await sendControllerColor(controller, color);
    if (!controller.connected || controller.ledPath !== path) return false;
    const saved = controllers.update(controller.index, { color });
    if (saved)
      toast.show(
        path
          ? "Couleur envoyée à la barre lumineuse de J" +
              controller.player +
              "."
          : "Couleur du joueur enregistrée dans Xeeron uniquement.",
      );
    return saved;
  } catch (e) {
    toast.error(`Couleur non appliquée : ${String(e)}`);
    return false;
  }
}
