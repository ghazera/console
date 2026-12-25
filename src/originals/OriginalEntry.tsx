import { originals } from "../originals";
import "./lefil/leFil.css";

export function OriginalEntry({ disabled, down }: { disabled?: boolean; down?: string }) {
  return (
    <button className="original-entry" data-nav-id="original-lefil" data-down={down} data-sound="launch"
      disabled={disabled} onClick={() => originals.show(true)}>
      <svg viewBox="0 0 50 26" aria-hidden="true" fill="none">
        <path d="M9 11Q25 30 41 11" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="9" cy="10" r="7" fill="#ffaa54" />
        <circle cx="41" cy="10" r="7" fill="#68d6ff" />
      </svg>
      Le Fil <small>Original Xeeron</small>
    </button>
  );
}
