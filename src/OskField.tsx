import { IconArrow } from "./icons";
import { useState } from "react";
import { OnscreenKeyboard } from "./OnscreenKeyboard";
interface Props {
  label: string;
  value: string;
  placeholder?: string;
  maxLength?: number;
  focused?: boolean;
  displayOnly?: boolean;
  onSubmit: (v: string) => void;
}
export function OskField({
  label,
  value,
  placeholder,
  maxLength,
  onSubmit,
}: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="osk-field" onClick={() => setOpen(true)}>
        <span className="osk-field-label">{label}</span>
        <span className={`osk-field-value ${value ? "" : "placeholder"}`}>
          {value || placeholder || "Non renseigné"}
        </span>
        <IconArrow className="osk-field-edit" size={18} />
      </button>
      {open && (
        <OnscreenKeyboard
          title={label}
          value={value}
          maxLength={maxLength}
          onSubmit={(v) => {
            onSubmit(v);
            setOpen(false);
          }}
          onCancel={() => setOpen(false)}
        />
      )}
    </>
  );
}
