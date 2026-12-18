import type { CSSProperties } from "react";
import presets from "./emulatorPresets.json";

const colors: Record<string, string> = {
  dolphin: "#8886ff", melonds: "#4ed8c4", ryujinx: "#fa696b",
  vita3k: "#58b0ff", pcsx2: "#617cff", ppsspp: "#4ac6ee",
  rpcs3: "#bd9afb", cemu: "#4edec5", retroarch: "#ffb159",
};
export const machineStyle = (id: string) => ({
  "--machine-color": colors[id] ?? "#a6db8c",
} as CSSProperties);
export const machineSystem = (id: string) =>
  presets.find(p => p.id === id)?.system ?? "Émulateur personnalisé";

// Early presets included the system in parentheses. The gallery labels it separately.
export function machineName(id: string, name: string) {
  const preset = presets.find(p => p.id === id);
  return preset && name.startsWith(preset.name + " (") ? preset.name : name;
}
