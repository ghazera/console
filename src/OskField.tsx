import { useEffect, useRef, useState } from 'react';
import { OnscreenKeyboard } from './OnscreenKeyboard';
import { navBus } from './navBus';

interface Props {
  label: string;
  value: string;
  placeholder?: string;
  maxLength?: number;
  /** le champ est la cible du focus manette : A ouvre le clavier virtuel */
  focused?: boolean;
  /** mode contrôlé : n'affiche que le champ (le parent gère l'OSK) */
  displayOnly?: boolean;
  onSubmit: (v: string) => void;
}

/** Champ texte utilisable à 100 % à la manette : A ouvre le clavier virtuel. */
export function OskField({ label, value, placeholder, maxLength, focused, displayOnly, onSubmit }: Props) {
  const [open, setOpen] = useState(false);
  const owner = useRef(Symbol('osk-field')).current;

  useEffect(() => {
    if (displayOnly || !focused || open) return;
    return navBus.set(
      owner,
      (a) => {
        if (a === 'confirm') setOpen(true);
      },
      5,
    );
  }, [displayOnly, focused, open, owner]);

  return (
    <>
      <div
        className={`osk-field ${focused ? 'focused' : ''}`}
        onClick={() => !displayOnly && setOpen(true)}
        role="button"
        tabIndex={-1}
      >
        <span className="osk-field-label">{label}</span>
        <span className={`osk-field-value ${value ? '' : 'empty'}`}>
          {value || placeholder || '…'}
        </span>
        <span className="osk-field-edit">✎</span>
      </div>
      {!displayOnly && open && (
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
