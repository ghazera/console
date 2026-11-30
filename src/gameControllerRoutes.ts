import { nativeSource } from "./inputPads";
import { hardwareIds } from "./controllerIdentity";
import type { GameInput, NativeGamepad } from "./types";
import { controllers, type Controller } from "./controllers";

// Index in the standard Gamepad layout of each action's default Xbox button.
const actions = {
  confirm: 0,
  back: 1,
  erase: 2,
  menu: 3,
  prev: 4,
  next: 5,
  home: 9,
  up: 12,
  down: 13,
  left: 14,
  right: 15,
} as const;

export function sourceFor(
  player: Controller,
  inventory: NativeGamepad[],
  players: Controller[],
) {
  const explicit = player.gameSource ?? nativeSource(player.index);
  const sources = inventory.filter((device) => device.is_connected);
  if (
    explicit !== undefined &&
    sources.some((device) => device.id === explicit)
  )
    return explicit;
  if (explicit === undefined && !player.config.disableAutoAssociation) {
    const ids = hardwareIds(player.name);
    if (ids) {
      const matches = sources.filter(
        (device) =>
          device.vendor === ids.vendor && device.product === ids.product,
      );
      const sameInput = players.filter((other) => {
        const identity = hardwareIds(other.name);
        return (
          identity?.vendor === ids.vendor && identity.product === ids.product
        );
      });
      if (sameInput.length === 1 && matches.length === 1) return matches[0].id;
    }
  }
  throw Error(
    `J${player.player} : choisissez son entrée native dans Manettes → Matériel avant de lancer le jeu.`,
  );
}

export type LaunchInput = "keyboard" | "configured" | "all" | Controller;

export function playerButtons(p:Controller) {
  const config = p.config;
  const buttons = Array.from({ length: 17 }, (_, i) => i);

  for (const [action, output] of Object.entries(actions)) {
    const input = config.buttonMap[action as keyof typeof actions];
    const index = buttons.indexOf(input);
    if (index === -1)
      throw Error(
        `J${p.player} : le bouton #${input} ne correspond pas à une entrée standard Xbox.`,
      );
    [buttons[index], buttons[output]] = [buttons[output], buttons[index]];
  }
  return buttons;
}

export async function gameControllerRoutes(
  readDevices: () => Promise<NativeGamepad[]>,
  settings?: GameInput | null,
  choice: LaunchInput = "all",
) {
  if (choice === "keyboard" || choice === "configured") return [];
  const players = controllers.get().pads.filter((p) => p.connected);
  if (choice !== "all" && !players.includes(choice)) throw Error("La manette choisie a été déconnectée.");
  if (settings?.mode === "direct") return [];
  const virtual = (choice === "all" ? players : [choice])
    .filter((p) => settings?.mode === "virtual" || p.config.virtualXbox)
    .sort((a, b) => a.player - b.player);
  if (!virtual.length && settings?.mode === "virtual")
    throw Error(
      "Connectez une manette pour utiliser la sortie Xbox de ce jeu.",
    );
  if (!virtual.length) return [];
  const inventory = await readDevices();
  return virtual.map((p) => {
    if (!p.connected)
      throw Error(`La manette de J${p.player} a été déconnectée.`);
    const source = sourceFor(p, inventory, players);
    const config = p.config;
    return {
      source,
      player: choice === "all" ? p.player : 1,
      autoReconnect:
        !config.disableAutoAssociation && p.gameSource === undefined,
      buttons: settings?.buttons ?? playerButtons(p),
      ...(p.ledRumble && p.ledPath ? {rumblePath:p.ledPath} : {}),
      rumbleGain: config.vibration ? config.rumbleStrength / 100 : 0,
      axisX: config.axisX,
      axisY: config.axisY,
      centerX: config.centerX,
      centerY: config.centerY,
      sensitivity: config.sensitivity,
      deadzone: config.deadzone,
      invertX: config.invertX,
      invertY: config.invertY,
    };
  });
}
