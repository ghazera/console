// The small drawings of the interface: one stroke, 24 units wide, no colour of their own.
const PATHS = {
  bleed: "M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11Z",
  poison: "M9 3h6M10 3v5l-5 9a3 3 0 0 0 3 4h8a3 3 0 0 0 3-4l-5-9V3M8 15h8",
  infect: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 8V4M12 20v-4M8 12H4M20 12h-4M9 9 6 6M18 18l-3-3M15 9l3-3M6 18l3-3",
  sprain: "M9 3v9l-4 5v3h12v-3l-4-3V3M8 9l6-2M8 6l6-2",
  cold: "M12 3v18M4 7.500l16 9M20 7.500l-16 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500",
  hot: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M5 19l1.500-1.500M17.500 6.500 19 5",
  wet: "M7 4s4 4.500 4 7.500a4 4 0 0 1-8 0C3 8.500 7 4 7 4ZM17 9s3.500 4 3.500 6.500a3.500 3.500 0 0 1-7 0C13.500 13 17 9 17 9Z",
  tired: "M4 8h6l-6 8h6M14 5h5l-5 6h5M14 15h4l-4 5h4",
  thirst: "M8 3h8v3l-2 2v11a2 2 0 0 1-4 0V8L8 6zM10 13h4",
  cosy: "M3 11 12 4l9 7M6 9.500V20h12V9.500M10 20v-5h4v5",
  warm: "M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 2 1.300 2.500 2 2.500C12.500 9 11 6 12 3Z",
  drop: "M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11Z",
  moon: "M19 14.500A8 8 0 1 1 9.500 5a6.500 6.500 0 0 0 9.500 9.500Z",
  pair: "M8 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM16 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3 20c0-8 10-8 10 0M11 20c0-8 10-8 10 0",
  pin: "M12 21s-6-6.500-6-11a6 6 0 0 1 12 0c0 4.500-6 11-6 11ZM12 8v4",
  bed: "M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5M7 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  grave: "M7 21V9a5 5 0 0 1 10 0v12zM12 9v6M9.500 11.500h5M4 21h16",
  capsule: "M12 2v6M8 11a4 4 0 0 1 8 0v7a4 4 0 0 1-8 0zM8 14h8M5 6l1.500 1.500M19 6l-1.500 1.500",
  camp: "M3 20 12 4l9 16zM12 12l-4 8M12 12l4 8",
  site: "M4 21V8l5-4v17M9 21V10l6 3v8M15 21V7l5 3v11",
  stag: "M12 21v-7M9 14h6l-1-4h-4zM10 10 7 8V4M7 6 4 5M14 10l3-2V4M17 6l3-1",
  gate: "M4 21V6a8 3 0 0 1 16 0v15zM12 4v17M8 12h2M14 12h2",
  mouth: "M3 12c4-6 14-6 18 0-4 6-14 6-18 0ZM7 10v4M12 8.500v7M17 10v4",
  forge: "M5 4h14l-2 8H7zM9 12v3a3 3 0 0 0 6 0v-3M12 18v3",
  crown: "M4 18V8l4 4 4-7 4 7 4-4v10z",
  tide: "M3 8c3-3 6-3 9 0s6 3 9 0M3 13c3-3 6-3 9 0s6 3 9 0M3 18c3-3 6-3 9 0s6 3 9 0",
  paw: "M12 12c3 0 5 3 5 5.500s-2 2.500-5 2.500-5 0-5-2.500S9 12 12 12ZM6 11V9M10 8V5.500M14 8V5.500M18 11V9",
  wheel: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM12 4v6M12 14v6M4 12h6M14 12h6",
  danger: "M12 3 22 20H2zM12 9v5M12 17h.01",
  lock: "M12 4v4M12 16v4M4 12h4M16 12h4",
  check: "m5 12.500 4.500 4.500L19 7.500",
  hand: "M8 12V6a1.500 1.500 0 0 1 3 0v5M11 11V4.500a1.500 1.500 0 0 1 3 0V11M14 11V6a1.500 1.500 0 0 1 3 0v8c0 4-2 7-5.500 7S6 18 4.500 14.500 6.500 11 8 14",
} as const;
export type Mark = keyof typeof PATHS;
export const isMark = (id: string): id is Mark => Object.hasOwn(PATHS, id);
export const mark = (id: Mark, title = "") => `<svg class="mono-mark" viewBox="0 0 24 24" ${title ? `role="img" aria-label="${title}"` : 'aria-hidden="true"'}><path d="${PATHS[id]}"/></svg>`;
export const pathOf = (id: Mark) => PATHS[id];
