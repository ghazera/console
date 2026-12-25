import { STORY, UPGRADES, type Tide, type Upgrade } from "./defs";
import type { World } from "./sim";

export interface Campaign {
  night: number;
  coins: number;
  owned: Upgrade[];
  /** Highest night finished. */
  best: number;
  /** The pearl was brought back. */
  done: boolean;
}
export interface Options {
  tide: Tide;
  split: "side" | "stack";
  light: 0 | 1 | 2;
  look: 0 | 1 | 2;
  flip: boolean;
  /** -1 adapts to the machine. */
  quality: -1 | 0 | 1 | 2 | 3;
  swap: boolean;
}
export const SAVE = "xeeron.mortes-eaux.v1", OPTIONS = "xeeron.mortes-eaux.options.v1";
export const fresh = (): Campaign => ({ night: 1, coins: 0, owned: [], best: 0, done: false });
const between = (v: unknown, lo: number, hi: number, otherwise: number) => (Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi ? (v as number) : otherwise);
const read = (key: string): Record<string, unknown> => {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
    return v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  } catch {
    return {}; // An unreadable save starts afresh.
  }
};
export function loadCampaign(): Campaign {
  const s = read(SAVE);
  return {
    night: between(s.night, 1, 999, 1), coins: between(s.coins, 0, 1e6, 0), best: between(s.best, 0, 999, 0), done: s.done === true,
    owned: Array.isArray(s.owned) ? UPGRADES.map((u) => u.id).filter((id) => (s.owned as unknown[]).includes(id)) : [],
  };
}
export function loadOptions(): Options {
  const s = read(OPTIONS);
  return {
    tide: between(s.tide, 0, 2, 1) as Tide, split: s.split === "stack" ? "stack" : "side", light: between(s.light, 0, 2, 1) as 0 | 1 | 2, look: between(s.look, 0, 2, 1) as 0 | 1 | 2,
    flip: s.flip === true, quality: between(s.quality, -1, 3, -1) as Options["quality"], swap: s.swap === true,
  };
}
export function after(c: Campaign, w: World): Campaign {
  const o = w.outcome!;
  if (!o.won) return c;
  return { ...c, night: w.number + 1, coins: c.coins + o.gain, best: Math.max(c.best, w.number), done: c.done || (w.number === STORY && o.pearl) };
}
/** A nickname each, for the ride home. */
export function nicknames(w: World): string[] {
  const s = w.players.map((p) => p.stats), other = (i: number) => s[1 - i], given: string[] = [];
  const list: [string, (i: number) => boolean][] = [
    ["Ange gardien", (i) => s[i].saves > 0 && s[i].saves >= (other(i)?.saves ?? 0)],
    ["Appât", (i) => s[i].falls > 1 && s[i].falls >= (other(i)?.falls ?? 0)],
    ["Doigts d’or", (i) => s[i].value > 0 && s[i].value > (other(i)?.value ?? 0)],
    ["Fanfare", (i) => s[i].loud > 25 && s[i].loud > (other(i)?.loud ?? 0)],
    ["Courant d’air", (i) => s[i].loud < 8 && s[i].metres > 60],
    ["Marathon", (i) => s[i].metres > (other(i)?.metres ?? 0)],
    ["Promeneur des fonds", () => true],
    ["Pied marin", () => true],
  ];
  s.forEach((_, i) => given.push(list.find(([name, ok]) => !given.includes(name) && ok(i))![0]));
  return given;
}
