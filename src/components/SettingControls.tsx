import { sfx } from "../sfx";
import { flushSync } from "react-dom";
import { useState, type ReactNode } from "react";
import { Modal } from "./Modal";
import { IconArrow } from "../icons";
import { toast } from "../toast";

export function SettingRow({
  label,
  value,
  note,
  disabled,
  indicator,
  onClick,
}: {
  label: string;
  value: ReactNode;
  note?: string;
  disabled?: boolean;
  indicator?: ReactNode;
  onClick: () => void;
}) {
  return (
    <button className="setting-row" disabled={disabled} onClick={onClick}>
      <span>
        <strong>{label}</strong>
        {note && <small>{note}</small>}
      </span>
      <b>
        {indicator}
        {value}
        <IconArrow className="row-arrow" size={14} />
      </b>
    </button>
  );
}
type Value = string | number | boolean;
export type Choice<T extends Value> = {
  value: T;
  label: string;
  description?: string;
  visual?: ReactNode;
};
type Save<T> = (value: T) => void | boolean | Promise<void | boolean>;
export function SettingChoice<T extends Value>({
  label,
  value,
  options,
  onChange,
  note,
  preview,
  switchValue,
}: {
  label: string;
  value: T;
  options: Choice<T>[];
  onChange: Save<T>;
  note?: string;
  switchValue?: boolean;
  preview?: (value: T) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <SettingRow
        label={label}
        indicator={switchValue !== undefined && <i aria-hidden="true" className="studio-switch" data-on={switchValue}/>}
        value={options.find((o) => o.value === value)?.label ?? String(value)}
        note={note}
        onClick={() => {
          setDraft(value);
          setOpen(true);
        }}
      />
      {open && (
        <Modal
          title={label}
          className="setting-choice-modal"
          onClose={() => {
            if (!busy) setOpen(false);
          }}
        >
          <div className="choice-grid">
            {options.map((o) => (
              <button
                className="choice-card"
                data-sound={o.value === false ? "toggleOff" : "toggle"}
                key={String(o.value)}
                data-nav-initial={o.value === value || undefined}
                aria-pressed={draft === o.value}
                onClick={() => setDraft(o.value)}
              >
                {o.visual && (
                  <span className="choice-visual" aria-hidden="true">
                    {o.visual}
                  </span>
                )}
                <strong>{o.label}</strong>
                {o.description && <span>{o.description}</span>}
                <span className="choice-check" aria-hidden="true">
                  {draft === o.value ? "✓" : ""}
                </span>
              </button>
            ))}
          </div>
          {preview?.(draft)}
          <div className="panel-actions">
            <button
              className="btn"
              disabled={busy}
              data-sound="back"
              onClick={() => setOpen(false)}
            >
              Annuler
            </button>
            <button
              className="btn accent"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  if ((await onChange(draft)) !== false) setOpen(false);
                } catch {
                  toast.error("Le réglage n’a pas pu être enregistré.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              Appliquer
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
export function SettingRange({
  label,
  value,
  min,
  max,
  step,
  unit = "",
  progress,
  onChange,
  note,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  progress?:number;
  onChange: Save<number>;
  note?: string;
}) {
  const [open, setOpen] = useState(false),
    [draft, setDraft] = useState(value),
    [busy, setBusy] = useState(false);
  const change = (v: number) => {
    const next = Math.max(min, Math.min(max, Math.round(v * 1000) / 1000));
    if (next !== draft && max > min) sfx.adjust((next - min) / (max - min));
    setDraft(next);
  };
  const format = (v: number) => `${v}${unit}`;
  return (
    <>
      <SettingRow
        label={label}
        indicator={<i aria-hidden="true" className="studio-level"><i style={{width: ((progress ?? (value-min)/(max-min))*100)+"%"}}/></i>}
        value={format(value)}
        note={note}
        onClick={() => {
          setDraft(value);
          setOpen(true);
        }}
      />
      {open && (
        <Modal
          title={label}
          className="setting-range-modal"
          onClose={() => {
            if (!busy) setOpen(false);
          }}
          onAction={(action) => {
            if (
              document.activeElement?.getAttribute("type") === "range" &&
              (action === "left" || action === "right")
            ) {
              change(draft + (action === "left" ? -step : step));
              return true;
            }
          }}
        >
          <p className="muted">
            Gauche / droite ajuste la valeur. Appliquer enregistre ; Retour
            annule.
          </p>
          <output className="range-value">{format(draft)}</output>
          <div className="range-controls">
            <button
              className="btn"
              data-sound="silent"
              data-nav-id="range-less"
              data-right={draft < max ? "range-more" : "range-value"}
              data-up="range-value"
              aria-label={`Diminuer ${label}`}
              disabled={draft <= min}
              onClick={() => change(draft - step)}
            >
              −
            </button>
            <input
              data-nav-initial
              data-nav-id="range-value"
              data-down={draft > min ? "range-less" : "range-more"}
              type="range"
              aria-label={label}
              aria-valuetext={format(draft)}
              min={min}
              max={max}
              step={step}
              value={draft}
              onChange={(e) => change(Number(e.target.value))}
            />
            <button
              className="btn"
              data-sound="silent"
              data-nav-id="range-more"
              data-left={draft > min ? "range-less" : "range-value"}
              data-up="range-value"
              aria-label={`Augmenter ${label}`}
              disabled={draft >= max}
              onClick={() => change(draft + step)}
            >
              +
            </button>
          </div>
          <div className="range-limits">
            <span>{format(min)}</span>
            <span>{format(max)}</span>
          </div>
          <div className="panel-actions">
            <button
              className="btn"
              disabled={busy}
              data-sound="back"
              onClick={() => setOpen(false)}
            >
              Annuler
            </button>
            <button
              className="btn accent"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  if ((await onChange(draft)) !== false) setOpen(false);
                } catch {
                  toast.error("Le réglage n’a pas pu être enregistré.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              Appliquer
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
export function SettingsTabs({
  labels,
  visuals,
  active,
  onChange,
}: {
  labels: string[];
  visuals?: ReactNode[];
  active: number;
  onChange: (n: number) => void;
}) {
  return (
    <nav className="settings-tabs" aria-label="Sections du panneau">
      {labels.map((label, i) => (
        <button
          key={label}
          aria-pressed={i === active}
          onClick={() => flushSync(() => onChange(i))}
        >
          {visuals?.[i]}
          {label}
        </button>
      ))}
    </nav>
  );
}
