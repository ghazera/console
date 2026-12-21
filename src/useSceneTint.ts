import { useEffect } from "react";
import type { Game } from "./types";
import { assetUrl } from "./cover";

export function useSceneTint(active?: Game) {
  useEffect(() => {
    const seed = Array.from(active?.title ?? "Xeeron").reduce(
      (n, c) => n + c.charCodeAt(0),
      0,
    );

    display(165 + (seed % 65));
    const stop = sampleColor(assetUrl(active?.hero ?? active?.cover ?? null));
    return () => {
      stop?.();
      document.documentElement.style.removeProperty("--scene");
    };
  }, [active?.id, active?.title, active?.hero, active?.cover]);
}
function display(hue: number) {
  document.documentElement.style.setProperty("--scene", `hsl(${hue} 90% 68%)`);
  window.dispatchEvent(new CustomEvent("homeconsole:ambience", { detail: hue }));
}
const hues = new Map<string, number>();
function sampleColor(src: string | null) {
  if (!src) return;
  let live = true;
  if (hues.has(src)) {
    display(hues.get(src)!);
    return;
  }
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    if (!live) return;
    try {
      const c = document.createElement("canvas").getContext("2d");
      if (!c) return;
      c.drawImage(img, 0, 0, 24, 24);
      const data = c.getImageData(0, 0, 24, 24).data;
      const bins = new Array<number>(36).fill(0);
      for (let i = 0; i < data.length; i += 4) {
        const [r, g, b] = data.subarray(i, i + 3),
          max = Math.max(r, g, b),
          delta = max - Math.min(r, g, b);
        if (delta < 20 || data[i + 3] < 120) continue;
        const h =
          max === r
            ? (g - b) / delta
            : max === g
              ? (b - r) / delta + 2
              : (r - g) / delta + 4;
        bins[Math.floor((h + 6) * 6) % 36] += delta;
      }
      const peak = Math.max(...bins);
      if (!peak) return;
      const hue = bins.indexOf(peak) * 10 + 5;
      hues.set(src, hue);
      display(hue);
    } catch {
      /* Images without CORS keep the title palette. */
    }
  };
  const timer = setTimeout(() => {
    img.src = src;
  }, 150);
  return () => {
    live = false;
    clearTimeout(timer);
  };
}
