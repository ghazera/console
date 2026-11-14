import { useDeparture } from "../useDeparture";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { navBus, useNavHandler, type NavAction } from "../navBus";

const memory = new Map<string, string>();
const scopes: { el: HTMLElement; priority: number }[] = [];
const selector =
  'summary, button:not(:disabled), [data-nav]:not([aria-disabled="true"]), input:not(:disabled), select:not(:disabled)';
function targets(root: HTMLElement, global = false): HTMLElement[] {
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
function initialTarget(nodes: HTMLElement[]) {
  return (
    nodes.find((n) => n.hasAttribute("data-nav-initial")) ??
    nodes.find((n) => n.getAttribute("aria-label") !== "Fermer") ??
    nodes[0]
  );
}
function activeScope() {
  return [...scopes].sort((a, b) => a.priority - b.priority).at(-1);
}
function syncScopes() {
  const top = activeScope();
  scopes.forEach((s) => {
    s.el.inert = !!top && s !== top && !s.el.contains(top.el);
  });
}
function moveFocus(root: HTMLElement, direction: NavAction, global = false) {
  const nodes = targets(root, global);
  const active = document.activeElement as HTMLElement;
  if (!nodes.includes(active)) {
    nodes[0]?.focus();
    return;
  }
  const explicit = active.dataset[direction];
  if (explicit) {
    nodes
      .find((n) => n.dataset.navId === explicit)
      ?.focus({ preventScroll: true });
    return;
  }
  const a = active.getBoundingClientRect();
  const horizontal = direction === "left" || direction === "right";
  const sign = direction === "left" || direction === "up" ? -1 : 1;
  const cx = a.x + a.width / 2,
    cy = a.y + a.height / 2;
  let best: HTMLElement | undefined,
    score = Infinity;
  for (const node of nodes) {
    if (node === active) continue;
    const b = node.getBoundingClientRect();
    const dx = b.x + b.width / 2 - cx,
      dy = b.y + b.height / 2 - cy;
    const main = (horizontal ? dx : dy) * sign;
    if (main < 3) continue;
    const cross = Math.abs(horizontal ? dy : dx);
    const overlap = horizontal
      ? b.bottom > a.top + 2 && b.top < a.bottom - 2
      : b.right > a.left + 2 && b.left < a.right - 2;
    const candidate = main + cross * 2.5 + (overlap ? 0 : 1000);
    if (candidate < score) {
      score = candidate;
      best = node;
    }
  }
  best?.focus({ preventScroll: true });
}
interface Props {
  id: string;
  priority?: number;
  modal?: boolean;
  className?: string;
  children: ReactNode;
  onAction?: (a: NavAction) => boolean | void;
  label?: string;
  restoreFocus?: boolean;
  animateExit?: boolean;
  scroll?: boolean;
}
export function FocusScope({
  id,
  priority = 0,
  modal = false,
  className,
  children,
  onAction,
  label,
  restoreFocus = true,
  animateExit = true,
  scroll = false,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const returnTarget = useRef<HTMLElement | null>(null);
  useDeparture(
    ref,
    animateExit && (modal || !!className?.includes("console-screen")),
  );
  useNavHandler(
    (a) => {
      const root = ref.current;
      if (!root) return;
      if (onAction?.(a)) return;
      if (["left", "right", "up", "down"].includes(a))
        moveFocus(root, a, !modal);
      else if (a === "confirm") {
        const el = document.activeElement as HTMLElement;
        if (targets(root, !modal).includes(el)) el.click();
        else targets(root)[0]?.focus();
      } else if (!modal) navBus.fallback(a);
    },
    [],
    priority,
  );
  useLayoutEffect(() => {
    const root = ref.current!;
    // Keep the opener through StrictMode's effect replay: the first setup already
    // focused the panel, so a second setup must not capture that child as its opener.
    if (!root.contains(document.activeElement))
      returnTarget.current = document.activeElement as HTMLElement | null;
    const previous = returnTarget.current;
    const scope = { el: root, priority };
    scopes.push(scope);
    syncScopes();
    const restore = () => {
      if (
        activeScope() !== scope ||
        targets(root).includes(document.activeElement as HTMLElement)
      )
        return;
      const items = targets(root);
      (
        items.find(
          (n) => !!memory.get(id) && n.dataset.navId === memory.get(id),
        ) ?? initialTarget(items)
      )?.focus({ preventScroll: true });
    };
    const observer = new MutationObserver(restore);
    observer.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["disabled", "hidden"],
    });
    const focus = (e: FocusEvent) => {
      const el = e.target as HTMLElement;
      if (el.dataset.navId) memory.set(id, el.dataset.navId);
      const hero = el.closest<HTMLElement>(".hero-stage");
      if (hero) {
        hero.scrollIntoView({ block: "start", behavior: "instant" });
        return;
      }
      const shelf = el.closest<HTMLElement>(".shelf");
      if (shelf)
        shelf.scrollIntoView({ block: "nearest", behavior: "instant" });
      // Immediate reveal keeps spatial navigation reliable during rapid stick repeats.
      // Containers reserve padding for card elevation and focus rings.
      el.scrollIntoView({
        block: "nearest",
        inline: "nearest",
        behavior: "instant",
      });
    };
    const tab = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || activeScope() !== scope) return;
      const nodes = targets(root, !modal),
        i = nodes.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      nodes[(i + (e.shiftKey ? -1 : 1) + nodes.length) % nodes.length]?.focus();
    };
    root.addEventListener("focusin", focus);
    document.addEventListener("keydown", tab);
    restore();
    return () => {
      observer.disconnect();
      root.removeEventListener("focusin", focus);
      document.removeEventListener("keydown", tab);
      scopes.splice(scopes.indexOf(scope), 1);
      syncScopes();
      if (modal)
        queueMicrotask(() => {
          if (root.isConnected && scopes.some((s) => s.el === root)) return;
          if (
            restoreFocus &&
            previous?.isConnected &&
            !previous.closest("[inert]")
          )
            previous.focus({ preventScroll: true });
          else {
            const top = activeScope();
            if (top) {
              const nodes = targets(top.el);
              initialTarget(nodes)?.focus({ preventScroll: true });
            }
          }
        });
    };
  }, [id, priority, modal, restoreFocus]);
  return (
    <div
      ref={ref}
      className={className}
      data-focus-scope={id}
      data-scroll={scroll || modal || undefined}
      role={modal ? "dialog" : undefined}
      aria-modal={modal || undefined}
      aria-label={label}
      onPointerMove={(e) => {
        // Layout/scroll can generate a stationary pointer event; it must not steal keyboard focus.
        if (!e.movementX && !e.movementY) return;
        const el = (e.target as HTMLElement).closest<HTMLElement>(selector);
        if (
          el &&
          ref.current?.contains(el) &&
          activeScope()?.el === ref.current
        )
          el.focus({ preventScroll: true });
      }}
    >
      {children}
    </div>
  );
}
