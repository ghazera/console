import type { CSSProperties } from "react";
import { usePreferences } from "../preferences";
export function SaverPreview({ theme }: { theme: number }) {
  const p = usePreferences();
  return (
    <span
      aria-hidden="true"
      className={`saver-preview saver-${theme} ${!p.saverAnimation || p.reducedMotion ? "still" : ""}`}
      style={
        {
          "--saver-duration": `${24 / p.saverSpeed}s`,
          "--saver-brightness": p.saverBrightness / 100,
        } as CSSProperties
      }
    >
      <span className="saver-art">
        {Array.from({ length: 18 }, (_, i) => (
          <i key={i} style={{ "--i": i } as CSSProperties} />
        ))}
      </span>
      {p.saverClock && <span className="preview-clock">21:08</span>}
    </span>
  );
}
