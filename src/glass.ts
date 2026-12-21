import { useEffect } from "react";
import { reducedMotion } from "./useDeparture";
import { system } from "./journal";

function fluid() {
  const d = document.documentElement.dataset;
  return d.glass !== "performance" && d.effects === "on" && d.contrast !== "true" &&
    d.soft !== "true" && d.gaming !== "true" && (!d.saver || d.saver === "off") &&
    !document.hidden && !reducedMotion();
}

// Animate an inert copy. Neither the focus target nor its scroll container moves.
let pending: { id: string; back: boolean; at: number; box: DOMRect; image: HTMLElement } | null = null;
let flight: HTMLElement | null = null;
function findCover(root: ParentNode, id: string, detail: boolean) {
  const selector = (detail ? ".detail-poster" : ".cover") + '[data-game-cover="' + CSS.escape(id) + '"]';
  return root.querySelector<HTMLElement>(".card-slot:focus " + selector) ??
    root.querySelector<HTMLElement>(selector);
}
export function captureCover(id: string, back: boolean) {
  flight?.remove();
  pending = null;
  if (!fluid()) return;
  const from = findCover(document, id, back);
  const art = from?.querySelector(".artwork");
  if (!from || !art) return;
  const box = from.getBoundingClientRect();
  if (box.bottom < 0 || box.top > innerHeight || box.right < 0 || box.left > innerWidth) return;
  pending = { id, back, at: performance.now(), box, image: art.cloneNode(true) as HTMLElement };
}

export function landCover(root: HTMLElement) {
  if (!pending) return;
  const { id, back, box, image, at } = pending;
  pending = null;
  if (!fluid() || performance.now() - at > 750) return;
  const to = findCover(root, id, !back)?.getBoundingClientRect();
  if (!to?.width || !to.height || to.bottom < 0 || to.top > innerHeight) return;
  flight = image;
  image.classList.add("glass-flight");
  image.inert = true;
  image.setAttribute("aria-hidden", "true");
  Object.assign(image.style, {
    left: box.left + "px", top: box.top + "px", width: box.width + "px", height: box.height + "px",
  });
  document.body.append(image);
  const transform = `translate(${to.x-box.x}px,${to.y-box.y}px) scale(${to.width/box.width},${to.height/box.height})`;
  const anim = image.animate([
    { transform: "none", opacity: 1 },
    { transform, opacity: 1, offset: .79 },
    { transform, opacity: 0 },
  ], { duration: (back ? 330 : 425) * 100 / system().speed, easing: "cubic-bezier(.27,.7,.25,1)" });
  anim.oncancel = anim.onfinish = () => {
    image.remove();
    if (flight === image) flight = null;
  };
}

export function useGlass() {
  useEffect(() => {
    let lens: HTMLElement | undefined;
    let press: Animation | undefined;
    let shine: HTMLElement | null = null;
    function focus(e: FocusEvent) {
      lens?.remove();
      const from = e.relatedTarget, to = e.target;
      if (!(from instanceof HTMLButtonElement) || !(to instanceof HTMLButtonElement) ||
          from.closest("[data-focus-scope]") !== to.closest("[data-focus-scope]") ||
          !to.matches(":focus-visible") || !fluid()) return;
      const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
      if (Math.hypot(a.x - b.x, a.y - b.y) > innerWidth * .42 || !b.width || !b.height) return;
      const glow = document.createElement("i");
      glow.className = "glass-focus";
      glow.setAttribute("aria-hidden", "true");
      Object.assign(glow.style, {
        left: b.x + "px", top: b.y + "px", width: b.width + "px", height: b.height + "px",
        borderRadius: getComputedStyle(to).borderRadius
      });
      lens = glow;
      document.body.append(glow);
      const anim = glow.animate([
        { transform: `translate(${a.x-b.x}px,${a.y-b.y}px) scale(${a.width/b.width},${a.height/b.height})`, opacity: .48 },
        { transform: "scale(1.025,1.04)", opacity: .82, offset: .68 },
        { transform: "none", opacity: 0 }
      ], {duration: 235 * 100 / system().speed, easing: "cubic-bezier(.22,.62,.34,1)"});
      anim.onfinish = anim.oncancel = () => glow.remove();
    }
    function click(e: MouseEvent) {
      const button = e.target instanceof Element && e.target.closest("button");
      if (!button || !fluid() || button.matches(".card-slot,.tab")) return;
      press?.cancel();
      press = button.animate([{scale: "1"}, {scale: ".96"}, {scale: "1.012"}, {scale: "1"}],
        {duration: 225 * 100 / system().speed, easing: "ease-out"});
    }
    function light(e: PointerEvent) {
      if (document.documentElement.dataset.glass !== "ultra" || !fluid()) return;
      const target = e.target instanceof Element ? e.target.closest<HTMLElement>(
        ".btn, .cinema-action, .setting-row, .quick-nav button, .osk-key, .settings-nav-item, .tab"
      ) : null;
      if (shine !== target) {
        shine?.style.removeProperty("--glint-x");
        shine = target;
      }
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--glint-x", Math.round(e.clientX - rect.x) + "px");
    }
    document.addEventListener("focusin", focus);
    document.addEventListener("click", click, true);
    document.addEventListener("pointermove", light);
    return () => {
      document.removeEventListener("focusin", focus);
      document.removeEventListener("click", click, true);
      document.removeEventListener("pointermove", light);
      lens?.remove();
      press?.cancel();
      flight?.remove();
      pending = null;
    };
  }, []);
}
