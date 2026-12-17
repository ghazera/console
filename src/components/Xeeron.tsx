import { useId } from "react";
import { facetPaint, facets, gradients, wordmark } from "../xeeron";

export function Xeeron({ symbolOnly = false }: { symbolOnly?: boolean }) {
  const id = useId();
  return (
    <span className="xeeron" aria-hidden="true">
      <svg className="brand-mark" viewBox="0 0 100 100">
        <defs>
          {Object.entries(gradients).map(([name, stops]) => (
            <linearGradient id={id + name} key={name} x2="0" y2="1" gradientUnits="objectBoundingBox">
              {stops.map((color, i) => <stop key={color} offset={i / 2} stopColor={color} />)}
            </linearGradient>
          ))}
        </defs>
        {facets.map((points, i) => <path key={i} d={`M${points.join("L")}Z`} fill={`url(#${id + facetPaint[i]})`} />)}
      </svg>
      {!symbolOnly && <svg className="xeeron-name" viewBox="0 0 307 40" fill="none" stroke="currentColor"
        strokeWidth="5.6" strokeLinejoin="round" strokeLinecap="round">
        {wordmark.map((d, i) => <path key={i} d={d}/>)}
      </svg>}
    </span>
  );
}
