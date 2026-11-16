import { useEffect, useRef } from "react";

const smooth = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};
/** Original flowing light, rendered only for the startup. No textures or remote assets. */
export function BootAtmosphere({
  started,
  still,
}: {
  started: number;
  still: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    let frame = 0,
      last = -Infinity;
    const draw = (now: number) => {
      const t = still ? 3.8 : Math.min(8, (now - started) / 1000);
      const w = canvas.width,
        h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#03090c";
      ctx.fillRect(0, 0, w, h);
      const birth = smooth(t / 1.8),
        resolve = smooth((t - 2.6) / 2.8);
      const glow = (x: number, y: number, r: number, color: string) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color);
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      };
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = birth;
      glow(
        w * 0.5,
        h * 0.46,
        w * 0.48,
        `rgba(40,100,100,${0.18 + resolve * 0.1})`,
      );
      glow(
        w * (0.43 + 0.07 * resolve),
        h * 0.47,
        h * (0.16 + 0.1 * resolve),
        "rgba(178,236,113,.19)",
      );
      // Broad, layered silk sheets converge toward the mark, then open into the room.
      for (let layer = 0; layer < 10; layer++) {
        const phase = layer * 0.17,
          open = 0.7 + resolve * 0.3;
        ctx.beginPath();
        for (let k = 0; k <= 100; k++) {
          const u = k / 100,
            x = u * w;
          const envelope = Math.pow(Math.sin(u * Math.PI), 2);
          const wave =
            Math.sin(u * 6.4 - t * 0.48 + phase) * 0.12 +
            Math.sin(u * 10 + t * 0.27 + phase) * 0.035;
          const y =
            h *
            (0.53 +
              wave * envelope * open +
              (layer - 4.5) * 0.011 +
              resolve * 0.12 * Math.sin(u * Math.PI));
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        for (let k = 100; k >= 0; k--) {
          const u = k / 100,
            envelope = Math.pow(Math.sin(u * Math.PI), 2);
          const wave =
            Math.sin(u * 6.4 - t * 0.48 + phase) * 0.12 +
            Math.sin(u * 10 + t * 0.27 + phase) * 0.035;
          ctx.lineTo(
            u * w,
            h *
              (0.53 +
                wave * envelope * open +
                (layer - 4.5) * 0.011 +
                resolve * 0.12 * Math.sin(u * Math.PI) +
                0.03 * envelope),
          );
        }
        ctx.closePath();
        const g = ctx.createLinearGradient(0, 0, w, 0);
        g.addColorStop(0, "transparent");
        g.addColorStop(0.25, `rgba(80,158,185,${0.025 * (1 - resolve * 0.3)})`);
        g.addColorStop(
          0.52,
          `rgba(190,238,146,${0.065 * (1 - resolve * 0.65)})`,
        );
        g.addColorStop(0.8, "rgba(75,147,175,.025)");
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.fill();
      }
      // A restrained halo spreads at the moment the emblem resolves.
      const ring = smooth((t - 2.8) / 2.3);
      if (ring > 0 && ring < 1) {
        ctx.globalAlpha = (1 - ring) * 0.24;
        ctx.strokeStyle = "#c4f6ae";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(
          w * 0.5,
          h * 0.46,
          w * (0.05 + ring * 0.43),
          h * (0.02 + ring * 0.18),
          -0.13,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      }
      for (let i = 0; i < 32; i++) {
        const seed = Math.sin(i * 127.1 + 7) * 43758.5453,
          u = seed - Math.floor(seed);
        const v = (i * 0.618034) % 1;
        ctx.globalAlpha =
          birth * (0.05 + 0.12 * (0.5 + 0.5 * Math.sin(t * 0.5 + i)));
        ctx.fillStyle = i % 4 === 0 ? "#d1f7ac" : "#86bac9";
        ctx.beginPath();
        ctx.arc(
          w * (0.07 + u * 0.86),
          h * (0.12 + v * 0.76) - t * (2 + (i % 3)),
          i % 5 === 0 ? 1.2 : 0.65,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      canvas.dataset.frame = String(Math.round(now));
    };
    const size = () => {
      const r = canvas.getBoundingClientRect(),
        scale = Math.min(
          devicePixelRatio,
          1600 / r.width,
          1000 / r.height,
          1.5,
        );
      canvas.width = Math.max(1, Math.round(r.width * scale));
      canvas.height = Math.max(1, Math.round(r.height * scale));
      draw(performance.now());
    };
    const tick = (now: number) => {
      if (now - last >= 1000 / 30) {
        draw(now);
        last = now;
      }
      frame = requestAnimationFrame(tick);
    };
    const visibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden && !still) frame = requestAnimationFrame(tick);
    };
    const observer = new ResizeObserver(size);
    observer.observe(canvas);
    size();
    visibility();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [started, still]);
  return <canvas ref={ref} className="origin-atmosphere" aria-hidden="true" />;
}
