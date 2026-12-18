import { SaverClock } from "./SaverClock";
import { SaverArt } from "./SaverArt";
import type { CSSProperties } from "react";
import { usePreferences } from "../preferences";
export function SaverPreview({ theme }: { theme: number }) {
  const p = usePreferences();
  return (
    <span
      aria-hidden="true"
      className={`saver-preview saver-${theme} ${!p.saverAnimation || p.reducedMotion || !p.effects ? "still" : ""}`}
      style={
        {
          "--saver-duration": `${24 / p.saverSpeed}s`,
          "--saver-brightness": p.saverBrightness / 100,
        } as CSSProperties
      }
    >
      <SaverArt theme={theme}/>
      {p.saverClock && <span className="preview-clock"><SaverClock style={p.saverClockStyle}/></span>}
    </span>
  );
}
