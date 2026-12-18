// Icônes SVG maison (style ligne, cohérent). `className` permet les animations CSS.
import type { CSSProperties, ReactNode } from "react";

interface IconProps {
  size?: number;
  className?: string;
  style?: CSSProperties;
  fill?: string;
  stroke?: string;
  children?: ReactNode;
}

function I({ size = 16, className, style, children, fill, stroke }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill ?? "none"}
      stroke={stroke ?? "currentColor"}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden
    >
      {children}
    </svg>
  );
}

export const IconPlay = (p: IconProps) => (
  <I {...p} fill="currentColor" stroke="none">
    <path className="play-triangle" d="M7 4.8c0-1.1 1.2-1.8 2.2-1.2l10.4 6.2c1 .6 1 2 0 2.6L9.2 20.2C8.2 20.8 7 20 7 19V4.8z" />
  </I>
);

export const IconStop = (p: IconProps) => (
  <I {...p} className={`icon-stop ${p.className ?? ""}`} fill="currentColor" stroke="none">
    <rect x="5" y="5" width="14" height="14" rx="2.5" />
  </I>
);

export const IconStar = (p: IconProps) => (
  <I {...p} fill="currentColor" stroke="none">
    <path className="favorite-star" d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9 2.9-6z" />
  </I>
);

export const IconStarOff = (p: IconProps) => (
  <I {...p}>
    <path className="favorite-star" d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9 2.9-6z" />
  </I>
);

export const IconRefresh = (p: IconProps) => (
  <I {...p} className={`icon-refresh ${p.className ?? ""}`}>
    <path d="M21 12a9 9 0 1 1-2.6-6.4" />
    <path d="M21 3v6h-6" />
  </I>
);

export const IconImage = (p: IconProps) => (
  <I {...p} className={`icon-image ${p.className ?? ""}`}>
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <circle cx="9" cy="10" r="1.6" />
    <path d="M21 16l-5-5L7 20" />
  </I>
);

export const IconTrash = (p: IconProps) => (
  <I {...p} className={`icon-trash ${p.className ?? ""}`}>
    <path d="M4 7h16" />
    <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
    <path d="M6 7l1 13a2 2 0 0 0 2 1.8h6a2 2 0 0 0 2-1l1-14" />
    <path d="M10 11v6M14 11v6" />
  </I>
);

export const IconUsers = (p: IconProps) => (
  <I {...p} className={`icon-party ${p.className ?? ""}`}>
    <circle cx="9" cy="8" r="3.4" />
    <path d="M3.5 20c.6-3.3 2.9-5 5.5-5s4.9 1.7 5.5 5" />
    <circle cx="17.5" cy="9" r="2.6" />
    <path d="M16 15.3c2.4.2 4 1.8 4.5 4.7" />
  </I>
);

export const IconGamepad = (p: IconProps) => (
  <I {...p} className={`icon-pad ${p.className ?? ""}`}>
    <path d="M6.5 6h11c2.8 0 4.6 2 4.9 4.8l.5 5.4c.2 1.9-1.3 3.4-3 3.1-1.2-.2-2.1-1-2.7-2.2-.5-.9-1.4-1.4-2.5-1.4h-5.4c-1 0-2 .5-2.5 1.4-.6 1.2-1.5 2-2.7 2.2-1.7.3-3.2-1.2-3-3.1l.5-5.4C2 8 3.7 6 6.5 6z" />
    <path d="M6.8 9v2.7m-1.35-1.35h2.7" strokeWidth="1.5"/>
    <g className="pad-thumb left"><circle cx="9.7" cy="13.1" r="1.4" strokeWidth="1.3"/><circle cx="9.7" cy="13.1" r=".5" fill="currentColor"/></g>
    <g className="pad-thumb right"><circle cx="14.2" cy="13.1" r="1.4" strokeWidth="1.3"/><circle cx="14.2" cy="13.1" r=".5" fill="currentColor"/></g>
    <g className="pad-keys" fill="currentColor" stroke="none"><circle cx="16" cy="9.4" r=".75"/><circle cx="18" cy="11" r=".75"/></g>
  </I>
);

export const IconFolder = (p: IconProps) => (
  <I {...p}>
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
    <path className="folder-flap" d="M3.5 11h17l-2.2 7.5h-13z" fill="currentColor" fillOpacity=".15" strokeWidth="1.5" />
  </I>
);

export const IconPlus = (p: IconProps) => (
  <I {...p} className={`icon-plus ${p.className ?? ""}`}>
    <path d="M12 4v16" />
    <path d="M4 12h16" />
  </I>
);

export function Glyph({
  btn,
  kind,
}: {
  btn: "a" | "b" | "x" | "y";
  kind: "xbox" | "playstation" | "switch" | "generic";
}) {
  const label =
    kind === "switch"
      ? { a: "B", b: "A", x: "Y", y: "X" }[btn]
      : btn.toUpperCase();
  const psLabel = { a: "Croix", b: "Rond", x: "Carré", y: "Triangle" }[btn];
  return (
    <span
      className={`glyph ${btn}`}
      aria-label={kind === "playstation" ? psLabel : label}
    >
      {kind === "playstation" ? (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          {btn === "a" ? (
            <path d="m5 5 10 10M15 5 5 15" />
          ) : btn === "b" ? (
            <circle cx="10" cy="10" r="6" />
          ) : btn === "x" ? (
            <rect x="4" y="4" width="12" height="12" />
          ) : (
            <path d="M10 3 18 16H2Z" />
          )}
        </svg>
      ) : (
        label
      )}
    </span>
  );
}
export const IconArrow = (p: IconProps) => (
  <I {...p} className={`icon-arrow ${p.className ?? ""}`}>
    <path d="M6 18 18 6M6 6h12v12" />
  </I>
);
export const IconBack = (p: IconProps) => (
  <I {...p} className={`icon-back ${p.className ?? ""}`}>
    <path d="m10 5-7 7 7 7M3 12h18" />
  </I>
);

export const IconHome = (p: IconProps) => (
  <I {...p} className={`icon-home ${p.className ?? ""}`}>
    <path className="home-base" d="M5 10v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9" />
    <path className="home-roof" d="m2 12 9-8a1.5 1.5 0 0 1 2 0l9 8" />
    <path className="home-door" d="M10 19v-5h4v5" />
  </I>
);

export const IconGrid = (p: IconProps) => (
  <I {...p} className={`icon-grid ${p.className ?? ""}`}>
    <g className="book-spine first"><rect x="3" y="4" width="4" height="16" rx=".9"/><path d="M4 8h2"/></g>
    <g className="book-spine middle"><rect x="9.7" y="4" width="4" height="16" rx=".9"/><path d="M10.7 15h2"/></g>
    <g className="book-spine last"><path d="m15.5 5 3.8-.7 2.8 14.9-3.8.7z"/><path d="m17 9 2.5-.5"/></g>
  </I>
);

export const IconSettings = (p: IconProps) => (
  <I {...p} className={`icon-gear ${p.className ?? ""}`}>
    <circle cx="12" cy="12" r="3.2" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.9 2.9l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.9-2.9l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.9-2.9l.1.1a1.7 1.7 0 0 0 1.9.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5h.1a1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.9 2.9l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5 1h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
  </I>
);

export const IconKey = (p: IconProps) => (
  <I {...p} className={`icon-key ${p.className ?? ""}`}>
    <circle cx="8" cy="15" r="4.5" />
    <path d="M11 12l9-9" />
    <path d="M17 6l3 3M14 9l3 3" />
  </I>
);

export const IconChip = (p: IconProps) => (
  <I {...p} className={`icon-chip ${p.className ?? ""}`}>
    <rect x="6" y="6" width="12" height="12" rx="2" />
    <rect className="chip-core" x="9.5" y="9.5" width="5" height="5" rx=".8" fill="currentColor" stroke="none" />
    <path d="M9 1v5M15 1v5M9 18v5M15 18v5M1 9h5M1 15h5M18 9h5M18 15h5" />
  </I>
);

export const IconInfo = (p: IconProps) => (
  <I {...p} className={`icon-info ${p.className ?? ""}`}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8h.01" />
    <path d="M11 12h1v5h1" />
  </I>
);

export const IconSparkle = (p: IconProps) => (
  <I {...p} className={`icon-sparkle ${p.className ?? ""}`}>
    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
    <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" />
  </I>
);

export const IconClose = (p: IconProps) => (
  <I {...p} className={`icon-close ${p.className ?? ""}`}>
    <path d="m6 6 12 12" />
    <path d="M18 6 6 18" />
  </I>
);
export const IconSort = (p: IconProps) => (
  <I {...p} className={`icon-sort ${p.className ?? ""}`}>
    <path d="M7 3v18m-4-4 4 4 4-4" />
    <path d="M17 21V3m-4 4 4-4 4 4" />
  </I>
);
export const IconErase = (p: IconProps) => (
  <I {...p} className={`icon-erase ${p.className ?? ""}`}>
    <path d="M9 5h12v14H9l-7-7Z" />
    <path d="m12 9 6 6m0-6-6 6" />
  </I>
);
export const IconShift = (p: IconProps) => (
  <I {...p} className={`icon-shift ${p.className ?? ""}`}>
    <path d="m12 3 9 9h-5v8H8v-8H3Z" />
  </I>
);

export const IconDown = (p: IconProps) => (
  <I {...p} className={`icon-down ${p.className ?? ""}`}>
    <path d="M5 6l7 6 7-6" opacity=".55" />
    <path d="M5 12l7 6 7-6" />
  </I>
);

export const IconClock = (p: IconProps) => (
  <I {...p} className={`icon-clock ${p.className ?? ""}`}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 6.5V12l4 2" />
  </I>
);

export const IconMonitor = (p: IconProps) => (
  <I {...p} className={`icon-monitor ${p.className ?? ""}`}>
    <rect x="2" y="4" width="20" height="13" rx="2" />
    <path d="M12 17v3M8 20h8" />
    <path d="M6 13h12" strokeWidth="1.5" opacity=".65" />
  </I>
);

export const IconCartridge = (p: IconProps) => (
  <I {...p} className={`icon-cartridge ${p.className ?? ""}`}>
    <path d="M4 3h13l3 3v12H4Z" />
    <path d="M8 3v6h8V3" />
    <path d="M7 18v3h10v-3M10 18v3m4-3v3" strokeWidth="1.6" />
  </I>
);

export const IconApps = (p: IconProps) => (
  <I {...p} className={`icon-apps ${p.className ?? ""}`}>
    {[3, 14].flatMap(y => [3, 14].map(x =>
      <rect key={x + "-" + y} x={x} y={y} width="7" height="7" rx="1.8" />
    ))}
  </I>
);

export const IconCheck = (p: IconProps) => (
  <I {...p} className={`icon-check ${p.className ?? ""}`}>
    <path d="M12 2 3.5 5.5V11c0 5 4.5 9 8.5 11 4-2 8.5-6 8.5-11V5.5Z" />
    <path d="m8 12 2.5 2.5 5.5-6" pathLength="1" />
  </I>
);

export const IconMoon = (p: IconProps) => (
  <I {...p} className="icon-sparkle">
    <path d="M20 14A9 9 0 0 1 10 4a9 9 0 1 0 10 10Z"/>
    <path d="M17 3v6m-3-3h6"/>
  </I>
);
