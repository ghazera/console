export const selector =
  'summary, button:not(:disabled), [data-nav]:not([aria-disabled="true"]), input:not(:disabled), select:not(:disabled)';
export function targets(root: HTMLElement, global = false): HTMLElement[] {
  const all = [
    ...root.querySelectorAll<HTMLElement>(selector),
    ...(global
      ? document.querySelectorAll<HTMLElement>("[data-global-nav] button")
      : []),
  ];
  return Array.from(new Set(all)).filter(
    (el) =>
      !el.closest("[inert]") &&
      el.getClientRects().length > 0 &&
      getComputedStyle(el).visibility !== "hidden",
  );
}
