import { useLayoutEffect, type RefObject } from "react";

let departure: HTMLElement | null = null;
export function reducedMotion() {
  return (
    document.documentElement.dataset.motion === "reduced" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** A short, inert visual afterimage. React unmounts and restores navigation immediately. */
export function useDeparture(
  ref: RefObject<HTMLDivElement | null>,
  enabled: boolean,
) {
  useLayoutEffect(() => {
    if (!enabled) return;
    const root = ref.current!;
    return () => {
      if (reducedMotion()) return;
      const source =
        root.closest<HTMLElement>(".modal-shade, .osk-overlay") ?? root;
      const rect = source.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const clone = source.cloneNode(true) as HTMLElement;
      // StrictMode replays effects without removing the DOM. Do not animate those cleanups.
      queueMicrotask(() => {
        if (root.isConnected) return;
        departure?.remove();
        departure = clone;
        clone.inert = true;
        clone.setAttribute("aria-hidden", "true");
        clone.classList.add("departure");
        clone.removeAttribute("data-focus-scope");
        clone.querySelectorAll("[id], [data-focus-scope]").forEach((el) => {
          el.removeAttribute("id");
          el.removeAttribute("data-focus-scope");
        });
        Object.assign(clone.style, {
          position: "fixed",
          inset: "auto",
          left: `${rect.left}px`,
          top: `${rect.top}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`,
          margin: "0",
          pointerEvents: "none",
          zIndex: source.classList.contains("boot")
            ? "200"
            : source === root
              ? "4"
              : "110",
        });
        document.body.append(clone);
        // Preserve scrolled panels in their last visual position.
        const originals = [
          source,
          ...source.querySelectorAll<HTMLElement>("*"),
        ];
        [clone, ...clone.querySelectorAll<HTMLElement>("*")].forEach(
          (el, index) => {
            el.scrollTop = originals[index].scrollTop;
            el.scrollLeft = originals[index].scrollLeft;
          },
        );
        const animation = clone.animate(
          [
            { opacity: 1, transform: "translateY(0)" },
            { opacity: 0, transform: "translateY(6px)" },
          ],
          {
            duration: source.classList.contains("boot") ? 380 : 150,
            easing: "ease-out",
            fill: "forwards",
          },
        );
        const remove = () => {
          clone.remove();
          if (departure === clone) departure = null;
        };
        animation.onfinish = remove;
        animation.oncancel = remove;
      });
    };
  }, [enabled, ref]);
}
