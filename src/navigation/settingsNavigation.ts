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
  if (sidebar.contains(active)) {
    const list = targets(sidebar),
      i = list.indexOf(active);
    if (action === "right") return focus(activeTab ?? targets(panel)[0]);
    if (action === "down") return focus(list[Math.min(i + 1, list.length - 1)]);
    if (action === "up") return focus(i > 0 ? list[i - 1] : document.querySelector<HTMLElement>('[data-global-nav] .tab[aria-current="page"]'));
    return false;
  }
  if (tabs?.contains(active)) {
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
