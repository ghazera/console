import { IconErase, IconShift } from "./icons";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { navBus } from "./navBus";
import { FocusScope } from "./navigation/FocusScope";

const LETTERS = ["azertyuiop", "qsdfghjklm", "wxcvbn"];
const SYMBOLS = ["1234567890", "éèêàâçùôîï", "@/\\.:_-{}()"];
interface Props {
  title: string;
  value: string;
  maxLength?: number;
  variant?: "embedded" | "modal";
  onChange?: (v: string) => void;
  onSubmit: (v: string) => void;
  onCancel: () => void;
}
export function OnscreenKeyboard({
  title,
  value,
  maxLength = 64,
  variant = "modal",
  onChange,
  onSubmit,
  onCancel,
}: Props) {
  const [text, setText] = useState(value);
  const input = useRef<HTMLInputElement>(null);
  const selection = useRef({ start: value.length, end: value.length });
  const [symbols, setSymbols] = useState(false);
  const [shift, setShift] = useState(false);
  const latest = useRef({ text, onChange, onSubmit });
  useEffect(() => {
    latest.current = { text, onChange, onSubmit };
  });
  const update = useCallback(
    (next: string) => {
      const v = Array.from(next).slice(0, maxLength).join("");
      selection.current = {
        start: Math.min(selection.current.start, v.length),
        end: Math.min(selection.current.end, v.length),
      };
      latest.current.text = v;
      setText(v);
      latest.current.onChange?.(v);
    },
    [maxLength],
  );
  const insert = useCallback(
    (characters: string) => {
      const current = latest.current.text;
      const { start, end } = selection.current;
      const next = current.slice(0, start) + characters + current.slice(end);
      selection.current = {
        start: start + characters.length,
        end: start + characters.length,
      };
      update(next);
    },
    [update],
  );
  const erase = useCallback(() => {
    const current = latest.current.text;
    let { start, end } = selection.current;
    if (start === end)
      start -= Array.from(current.slice(0, start)).at(-1)?.length ?? 0;
    selection.current = { start, end: start };
    update(current.slice(0, start) + current.slice(end));
  }, [update]);
  useLayoutEffect(() => {
    const start = Math.min(selection.current.start, text.length);
    const end = Math.min(selection.current.end, text.length);
    selection.current = { start, end };
    input.current?.setSelectionRange(start, end);
  }, [text]);
  useEffect(() => {
    navBus.setTextCapture(true);
    const onKey = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "a" &&
        e.target !== input.current
      ) {
        e.preventDefault();
        input.current?.focus();
        input.current?.select();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      if (e.target === input.current && e.key !== "Enter") return;
      if (e.key === "Enter") {
        // Buttons are activated by the shared input dispatcher. Enter inside the
        // text field submits; Enter on a virtual letter must type that letter.
        if (e.target !== input.current) return;
        e.preventDefault();
        if (!e.repeat) latest.current.onSubmit(latest.current.text.trim());
      } else if (e.key === "Backspace") {
        e.preventDefault();
        erase();
      } else if (e.key.length === 1) {
        e.preventDefault();
        insert(e.key);
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      navBus.setTextCapture(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [erase, insert]);
  const content = (
    <FocusScope
      id={`keyboard-${title}`}
      priority={40}
      modal
      label={title}
      className="osk"
      onAction={(a) => {
        if (a === "confirm" && document.activeElement === input.current) {
          input.current
            ?.closest(".osk")
            ?.querySelector<HTMLButtonElement>(".osk-key")
            ?.focus();
          return true;
        }
        if (a === "back" || a === "home") {
          onCancel();
          return true;
        }
        if (a === "erase") {
          erase();
          return true;
        }
      }}
    >
      <div className="osk-head">
        <div className="osk-title">{title}</div>
        <div className="osk-count">
          {Array.from(text).length} / {maxLength}
        </div>
      </div>
      <input
        ref={input}
        className="osk-text"
        aria-label={title}
        placeholder="Votre texte…"
        value={text}
        maxLength={maxLength}
        onChange={(e) => {
          selection.current = {
            start: e.target.selectionStart ?? e.target.value.length,
            end: e.target.selectionEnd ?? e.target.value.length,
          };
          update(e.target.value);
        }}
        onSelect={(e) => {
          selection.current = {
            start: e.currentTarget.selectionStart ?? 0,
            end: e.currentTarget.selectionEnd ?? 0,
          };
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            navBus.dispatch(e.key === "ArrowDown" ? "down" : "up");
          }
          if (e.key === "Escape") {
            e.preventDefault();
            onCancel();
          }
        }}
      />
      <div className="osk-rows">
        {(symbols ? SYMBOLS : LETTERS).map((row, ri) => (
          <div className="osk-row" key={ri}>
            {Array.from(row).map((c, ci) => (
              <button
                data-nav-initial={(ri === 0 && ci === 0) || undefined}
                data-nav-id={`key-${ri}-${ci}`}
                className="osk-key"
                key={ci}
                onClick={() => {
                  insert(shift ? c.toUpperCase() : c);
                  setShift(false);
                }}
              >
                {shift ? c.toUpperCase() : c}
              </button>
            ))}
          </div>
        ))}
        <div className="osk-row">
          <button className="osk-key wide" onClick={() => setSymbols(!symbols)}>
            {symbols ? "ABC" : "123 / é"}
          </button>
          <button
            className={`osk-key wide ${shift ? "on" : ""}`}
            aria-pressed={shift}
            onClick={() => setShift(!shift)}
          >
            <IconShift size={18} /> Maj
          </button>
          <button className="osk-key wide space" onClick={() => insert(" ")}>
            Espace
          </button>
          <button className="osk-key wide" onClick={erase} aria-label="Effacer">
            <IconErase size={22} />
          </button>
        </div>
      </div>
      <div className="osk-actions">
        <button className="btn" onClick={onCancel}>
          Annuler
        </button>
        <button className="btn accent" onClick={() => onSubmit(text.trim())}>
          Valider
        </button>
      </div>
      <p className="muted small">
        Entrée / A / ✕ : touche sélectionnée · Valider : terminer · Échap / B /
        ○ : retour
      </p>
    </FocusScope>
  );
  if (variant === "embedded") return content;
  return createPortal(
    <div
      className="osk-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      {content}
    </div>,
    document.body,
  );
}
