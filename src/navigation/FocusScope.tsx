import { landCover } from "../glass";
import { selector, targets } from "./focusTargets";
import { useDeparture } from "../useDeparture";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { navBus, useNavHandler, type NavAction } from "../navBus";

const focusKey=(el:HTMLElement)=>el.dataset.navId||el.getAttribute("aria-label")||el.querySelector("strong")?.textContent||el.textContent?.trim().slice(0,100)
const memory = new Map<string, string>();
const scopes: { el: HTMLElement; priority: number }[] = [];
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
  const scrolledDetail = root.classList.contains("detail") && root.scrollTop > 0;
  const nodes = targets(root, global && !scrolledDetail);
  const active = document.activeElement as HTMLElement;
  if (!nodes.includes(active)) {
    initialTarget(targets(root))?.focus({ preventScroll: true });
    return;
  }
  const bar = global && active.closest<HTMLElement>("[data-global-nav]");
  if (bar) {
    // Scrolled panel controls can overlap the header geometrically.
    // Keep horizontal input within its visible controls, in reading order.
    if (direction === "down") initialTarget(targets(root))?.focus({preventScroll:true});
    if (direction === "left" || direction === "right") {
      const row = targets(root, true).filter(el => el.closest("[data-global-nav]"));
      row[row.indexOf(active) + (direction === "left" ? -1 : 1)]?.focus({preventScroll:true});
    }
    return;
  }
  const explicit = active.dataset[direction];
  if (explicit) {
    const next = nodes.find((n) => n.dataset.navId === explicit);
    if (next) {
      next.focus({ preventScroll: true });
      return;
    }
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
  if (!best && scrolledDetail && direction === "up") {
    // The right stick can leave the very first button focused offscreen.
    root.scrollTo({top: 0, behavior: "instant"});
    return;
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
      if(["left","right","up","down"].includes(a)){
        const before=document.activeElement
        queueMicrotask(()=>{if(before&&before===document.activeElement&&document.documentElement.dataset.motion!=="reduced"&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
          const sign=a==="up"||a==="left"?-1:1
          before.animate([{translate:"0"},{translate:a==="left"||a==="right"?sign*5+"px":"0 "+sign*5+"px"},{translate:"0"}],{duration:180})
        }})
      }
      if (onAction?.(a)) return;
      if (["left", "right", "up", "down"].includes(a))
        moveFocus(root, a, !modal);
      else if (a === "confirm") {
        const el = document.activeElement as HTMLElement;
        if (targets(root, !modal).includes(el)) el.click();
        else initialTarget(targets(root))?.focus({ preventScroll: true });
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
        targets(root, !modal).includes(document.activeElement as HTMLElement)
      )
        return;
      // A shell between pages must not invent a navbar selection.
      // The incoming page owns initial focus; shell-only errors still get their action.
      const items = targets(root).filter(n => priority >= 0 || !n.closest("[data-global-nav]"));
      (
        items.find(n => n.hasAttribute("data-nav-resume")) ??
        items.find(
          (n) => !!memory.get(id) && focusKey(n) === memory.get(id),
        ) ?? initialTarget(items)
      )?.focus({ preventScroll: true });
    };
    // Let the destination scope mount before recovering focus from a removed node.
    let restoreFrame = 0;
    const observer = new MutationObserver(() => {
      cancelAnimationFrame(restoreFrame);
      restoreFrame = requestAnimationFrame(restore);
    });
    observer.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["disabled", "hidden"],
    });
    const reveal = (el: HTMLElement) => {
      const detail = el.closest<HTMLElement>(".detail");
      if (detail && el.closest('.detail-actions, [data-nav-id="detail-back"]')) {
        detail.scrollTo({top: 0, behavior: "instant"});
      }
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
    const focus = (e: FocusEvent) => {
      const el = e.target as HTMLElement;
      const key=focusKey(el);if(key&&(!modal||el.dataset.navId))memory.set(id,key);
      reveal(el);
    };
    // Fullscreen changes can hide a selected cover without moving focus.
    const revealShelf = () => {
      const el = document.activeElement;
      if (el instanceof HTMLElement && root.contains(el) && el.closest(".shelf")) reveal(el);
    };
    const tab = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || activeScope() !== scope) return;
      const nodes = targets(root, !modal),
        i = nodes.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      nodes[(i + (e.shiftKey ? -1 : 1) + nodes.length) % nodes.length]?.focus();
    };
    if (id === "home") window.addEventListener("resize", revealShelf);
    root.addEventListener("focusin", focus);
    document.addEventListener("keydown", tab);
    restore();
    if (!modal && priority === 0) landCover(root);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(restoreFrame);
      if (id === "home") window.removeEventListener("resize", revealShelf);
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
            if (top?.el.contains(document.activeElement)) return;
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
