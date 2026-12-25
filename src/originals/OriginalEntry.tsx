import type { ReactNode } from "react";
import { originals, type Original } from "../originals";
import "./original.css";

const GAMES: { id: Original; name: string; mark: ReactNode }[] = [
  {
    id: "lefil", name: "Le Fil",
    mark: <><path d="M9 11Q25 30 41 11" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" /><circle cx="9" cy="10" r="7" fill="#ffaa54" /><circle cx="41" cy="10" r="7" fill="#68d6ff" /></>,
  },
  {
    id: "mortes-eaux", name: "Mortes-Eaux",
    mark: <><circle cx="25" cy="10" r="8.5" fill="#e2b45c" /><circle cx="25" cy="10" r="4.6" fill="#0b2422" /><path d="M22 8.500a4 4 0 0 1 3-1.5" stroke="#c9fff3" strokeWidth="1.5" strokeLinecap="round" /><path d="M3 21q5.5-5 11 0t11 0 11 0 11 0" stroke="#57d3c0" strokeWidth="2.6" strokeLinecap="round" /></>,
  },
];
/** Games that come with the console. */
export function OriginalEntry({ disabled, down }: { disabled?: boolean; down?: string }) {
  return <div className="original-entries">{GAMES.map(({ id, name, mark }) => (
    <button key={id} className={`original-entry ${id}`} data-nav-id={`original-${id}`} data-down={down} data-sound="launch" title={`${name}, original Xeeron`}
      disabled={disabled} onClick={() => originals.show(id)}>
      <svg viewBox="0 0 50 26" aria-hidden="true" fill="none">{mark}</svg>
      {name} <small>Original Xeeron</small>
    </button>
  ))}</div>;
}
