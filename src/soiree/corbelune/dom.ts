type Bout = Node | string | null | undefined | false | 0;
/** One element: what it is, what it carries, what is in it. */
export function el<K extends keyof HTMLElementTagNameMap>(nom: K, a: Record<string, unknown> | null = null, ...dans: (Bout | Bout[])[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(a ?? {})) if (v !== undefined && v !== false && v !== null) k.slice(0, 2) === "on" ? e.addEventListener(k.slice(2), v as EventListener) : k === "style" ? (e.style.cssText = String(v)) : e.setAttribute(k, v === true ? "" : String(v));
  for (const x of ([] as Bout[]).concat(...(dans as Bout[][]))) if (x) e.append(x);
  return e;
}
/** Only this is in it now. Projectors have old browsers. */
export function mets(e: Element, ...dans: Bout[]) { e.textContent = ""; for (const x of dans) if (x) e.append(x); }
