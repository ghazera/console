import { useEffect, useMemo, useState } from 'react';
import { navBus, useNavHandler } from './navBus';
import { sfx } from './sfx';

type Key =
  | { k: 'char'; c: string }
  | { k: 'space' }
  | { k: 'back' }
  | { k: 'shift' }
  | { k: 'page' }
  | { k: 'submit' }
  | { k: 'cancel' };

const AZERTY_LOWER: string[][] = [
  ['a', 'z', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['q', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm'],
  ['w', 'x', 'c', 'v', 'b', 'n'],
];
const SYMBOLS: string[][] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['&', 'é', '"', "'", '(', '-', 'è', '_', 'ç', 'à'],
  ['.', ',', ':', ';', '!', '?', '@', '#', '%'],
];

interface Props {
  title: string;
  value: string;
  maxLength?: number;
  /** rendu intégré (création de profil) ou superposé (champ de réglage) */
  variant?: 'embedded' | 'modal';
  onChange?: (v: string) => void;
  onSubmit: (v: string) => void;
  onCancel: () => void;
}

export function OnscreenKeyboard({
  title,
  value,
  maxLength = 16,
  variant = 'modal',
  onChange,
  onSubmit,
  onCancel,
}: Props) {
  const [text, setText] = useState(value);
  const [page, setPage] = useState<'abc' | 'sym'>('abc');
  const [shift, setShift] = useState(false);
  const [pos, setPos] = useState({ row: 0, col: 0 });

  const rows = useMemo(() => {
    const letters = (page === 'abc' ? AZERTY_LOWER : SYMBOLS).map((r) =>
      r.map((c) => ({ k: 'char' as const, c: shift && page === 'abc' ? c.toUpperCase() : c })),
    );
    const specials: Key[] = [
      { k: 'page' },
      { k: 'shift' },
      { k: 'space' },
      { k: 'back' },
      { k: 'submit' },
      { k: 'cancel' },
    ];
    return [...letters, specials];
  }, [page, shift]);

  const update = (fn: (t: string) => string) => {
    setText((t) => {
      const n = fn(t).slice(0, maxLength);
      onChange?.(n);
      return n;
    });
  };

  const activate = (key: Key) => {
    switch (key.k) {
      case 'char':
        sfx.toggle();
        if (shift) setShift(false);
        update((t) => t + key.c);
        break;
      case 'space':
        update((t) => (t.length > 0 && !t.endsWith(' ') ? t + ' ' : t));
        break;
      case 'back':
        update((t) => t.slice(0, -1));
        break;
      case 'shift':
        if (page === 'abc') setShift((s) => !s);
        break;
      case 'page':
        setPage((p) => (p === 'abc' ? 'sym' : 'abc'));
        setPos({ row: 0, col: 0 });
        break;
      case 'submit':
        setText((t) => {
          if (t.trim()) onSubmit(t.trim());
          return t;
        });
        break;
      case 'cancel':
        onCancel();
        break;
    }
  };

  const keyLabel = (key: Key): string => {
    switch (key.k) {
      case 'char': return key.c;
      case 'space': return 'Espace';
      case 'back': return 'Suppr';
      case 'shift': return 'Maj';
      case 'page': return page === 'abc' ? '&123' : 'ABC';
      case 'submit': return 'Valider';
      case 'cancel': return 'Annuler';
    }
  };

  // capture clavier physique : lettres, accents, chiffres, espaces et
  // Retour arrière. Entrée/Échap/flèches passent par le bus de navigation.
  useEffect(() => {
    navBus.setTextCapture(true);
    const onKey = (ev: KeyboardEvent) => {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === 'Backspace') {
        ev.preventDefault();
        update((t) => t.slice(0, -1));
      } else if (ev.key.length === 1) {
        ev.preventDefault();
        update((t) => t + ev.key);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      navBus.setTextCapture(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useNavHandler(
    (a) => {
      if (a === 'left') setPos((p) => ({ ...p, col: Math.max(0, p.col - 1) }));
      else if (a === 'right')
        setPos((p) => ({ ...p, col: Math.min(rows[p.row].length - 1, p.col + 1) }));
      else if (a === 'up') setPos((p) => ({ row: Math.max(0, p.row - 1), col: p.col }));
      else if (a === 'down')
        setPos((p) => ({
          row: Math.min(rows.length - 1, p.row + 1),
          col: Math.min(p.col, rows[Math.min(rows.length - 1, p.row + 1)].length - 1),
        }));
      else if (a === 'confirm') activate(rows[pos.row][pos.col]);
      else if (a === 'back') {
        // B / Échap = efface ; quand le champ est vide, ça revient en arrière
        if (text.length > 0) update((t) => t.slice(0, -1));
        else onCancel();
      } else if (a === 'menu' || a === 'home') onCancel();
    },
    [rows, pos, text],
    20,
  );

  const content = (
    <div className="osk" onClick={(e) => e.stopPropagation()}>
      <div className="osk-head">
        <div className="osk-title">{title}</div>
        <div className={`osk-text ${text.length === 0 ? 'empty' : ''}`}>
          {text || '…'}
          <span className="osk-caret" />
        </div>
        <div className="osk-count">{text.length}/{maxLength}</div>
      </div>
      <div className="osk-rows">
        {rows.map((row, ri) => (
          <div className="osk-row" key={ri}>
            {row.map((key, ci) => {
              const focused = ri === pos.row && ci === pos.col;
              const wide = key.k !== 'char';
              return (
                <button
                  key={ci}
                  className={`osk-key ${wide ? 'wide' : ''} ${key.k} ${focused ? 'focused' : ''} ${key.k === 'shift' && shift ? 'on' : ''}`}
                  onMouseEnter={() => setPos({ row: ri, col: ci })}
                  onClick={() => activate(key)}
                >
                  {keyLabel(key)}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="osk-hints">
        <span><b>A</b> taper</span>
        <span><b>B</b> effacer</span>
        <span><b>✓</b> valider</span>
        <span><b>✕</b> annuler</span>
      </div>
    </div>
  );

  if (variant === 'embedded') return content;
  return (
    <div className="osk-overlay" onClick={onCancel}>
      {content}
    </div>
  );
}
