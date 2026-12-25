import { createContext, useContext, useEffect, type Dispatch, type SetStateAction } from "react";
import { controllers, correctedAxis } from "./controllers";
import type { InputPad } from "./inputPads";
import { originals } from "./originals";

// Bluetooth may connect a new controller before Windows finishes pairing.
// Let the open hardware dialogs finish before handing input to that player.
export const HardwareDialogs = createContext<Dispatch<SetStateAction<number>> | null>(null);
export function useHardwareDialog() {
  const count = useContext(HardwareDialogs);
  useEffect(() => {
    count?.(n => n + 1);
    return () => count?.(n => n - 1);
  }, [count]);
}

// Carry the selected input through portals, without sharing unrelated dialogs.
export const ControllerEditor = createContext<number | undefined>(undefined);

export function menuInput(pads: InputPad[]) {
  const { host, profilePrompt, pairing, pads: devices } = controllers.get();
  if (profilePrompt !== null) return profilePrompt;
  if (pairing !== null || pads.length < 2) return host;

  const editor = document.activeElement?.closest<HTMLElement>(
    "[data-controller-editor]",
  );
  // The menus of a built-in game belong to everyone who plays it.
  const crew = !editor && originals.get() !== null;
  if (!editor && !crew) return host;
  const selected = editor ? Number(editor.dataset.controllerEditor) : null;
  if (selected === host) return host;

  function active(index: number | null) {
    const pad = pads.find((p) => p.index === index);
    const config = devices.find(
      (c) => c.connected && c.index === index,
    )?.config;
    if (!pad || !config) return false;
    const {
      axisX,
      axisY,
      centerX,
      centerY,
      sensitivity,
      invertX,
      invertY,
      scrollAxis,
      deadzone,
    } = config;
    return (
      pad.buttons.some((b) => b.pressed) ||
      Math.abs(
        correctedAxis(pad.axes[axisX] ?? 0, centerX, sensitivity, invertX),
      ) > deadzone ||
      Math.abs(
        correctedAxis(pad.axes[axisY] ?? 0, centerY, sensitivity, invertY),
      ) > deadzone ||
      Math.abs(pad.axes[scrollAxis] ?? 0) > deadzone
    );
  }
  if (active(host)) return host;
  if (crew) return pads.find((p) => p.index !== host && active(p.index))?.index ?? host;
  return active(selected) ? selected : host;
}
