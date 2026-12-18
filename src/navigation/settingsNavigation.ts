import type { NavAction } from "../navBus";
import { targets } from "./focusTargets";

/** Stable paths across settings columns, independent of row width and scrolling. */
export function navigateSettings(action: NavAction): boolean {
  const active = document.activeElement as HTMLElement;
  const root = active.closest<HTMLElement>('[data-focus-scope="settings"]');
  if (!root || !["up", "down", "left", "right"].includes(action)) return false;
  const sidebar = root.querySelector<HTMLElement>(".settings-nav")!;
  const panel = root.querySelector<HTMLElement>(".settings-panel")!;
  const selected = sidebar.querySelector<HTMLElement>('[aria-current="page"]');
  const tabs = panel.querySelector<HTMLElement>(".settings-tabs");
  const activeTab = tabs?.querySelector<HTMLElement>('[aria-pressed="true"]');
  const focus = (el: HTMLElement | null | undefined) => {
    el?.focus({ preventScroll: true });
    return true;
  };
  const manager = panel.querySelector<HTMLElement>(".controller-manager");
  const rows = manager ? [".controller-toolbar", ".pairing-strip", ".pairing-callout", ".controller-showcase"]
    .map(selector => manager.querySelector<HTMLElement>(selector))
    .filter((row): row is HTMLElement => !!row)
    .map(row => targets(row)).filter(row => row.length) : [];
  const rowIndex = rows.findIndex(row => row.includes(active));
  if (rowIndex >= 0) {
    const row = rows[rowIndex], index = row.indexOf(active);
    if (action === "left") return focus(row[index-1] ?? selected);
    if (action === "right") return focus(row[index+1] ?? activeTab ?? rows[rowIndex+1]?.[0] ?? active);
    if (action === "up") return focus(rows[rowIndex-1]?.[0] ?? selected);
    const next = rows[rowIndex+1]?.[0] ?? activeTab;
    if (next) return focus(next);
  }
  if (sidebar.contains(active)) {
    const list = targets(sidebar),
      i = list.indexOf(active);
    if (action === "right") return focus(activeTab ?? targets(panel)[0]);
    if (action === "down") return focus(list[Math.min(i + 1, list.length - 1)]);
    if (action === "up") return focus(i > 0 ? list[i - 1] : document.querySelector<HTMLElement>('[data-global-nav] .tab[aria-current="page"]'));
    return false;
  }
  if (tabs?.contains(active)) {
    if (action === "up" && rows.length) return focus(rows[0][0]);
    const list = targets(tabs),
      i = list.indexOf(active);
    if (action === "left") return focus(i > 0 ? list[i - 1] : selected);
    if (action === "right")
      return focus(list[Math.min(i + 1, list.length - 1)]);
    if (action === "down")
      return focus(
        panel
          .querySelector<HTMLElement>(".settings-content")
          ?.querySelector<HTMLElement>(
            "button:not(:disabled),input:not(:disabled)",
          ),
      );
  }
  const catalog = active.closest<HTMLElement>(".emulator-catalog");
  if (catalog) {
    const machines = targets(catalog);
    const index = machines.indexOf(active);
    // Read the rendered row so wrapping follows the available width and TV zoom.
    const columns = machines.filter(m => m.offsetTop === machines[0].offsetTop).length;
    if (action === "left") return focus(index % columns ? machines[index-1] : selected);
    if (action === "right") return focus((index+1) % columns ? machines[index+1] : active);
    if (action === "up") return focus(machines[index-columns] ?? active);
    const nextRow = index - index % columns + columns;
    return focus(nextRow < machines.length ? machines[index+columns] ?? machines.at(-1) : active);
  }
  const content = active.closest<HTMLElement>(".settings-content");
  if (content) {
    const list = targets(content),
      i = list.indexOf(active);
    if (action === "up")
      return focus(i > 0 ? list[i - 1] : (activeTab ?? selected));
    if (action === "down") return focus(list[Math.min(i + 1, list.length - 1)]);
    if (action === "left") return focus(selected);
    // Right never jumps to a different category; confirm opens a value selector.
    if (action === "right") return true;
  }
  return false;
}
