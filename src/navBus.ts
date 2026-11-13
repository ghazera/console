import { useEffect, useRef } from 'react';
import { sfx } from './sfx';

export type NavAction =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'confirm'
  | 'back'
  | 'prev'
  | 'next'
  | 'home'
  | 'menu';

type Handler = (a: NavAction) => void;
type Entry = { owner: symbol; handler: Handler; priority: number };

// Pile de handlers : le dernier inscrit reçoit les événements.
// - `owner` : ré-inscription d'un même composant (deps modifiées) = remplacement,
//   sans doublon.
// - `priority` : un overlay (ex. sélection de profil) garde la main même si la
//   page en dessous se ré-inscrit ensuite (son ctx change à chaque refresh).
const stack: Entry[] = [];

const ACTION_SFX: Partial<Record<NavAction, () => void>> = {
  up: sfx.nav,
  down: sfx.nav,
  left: sfx.nav,
  right: sfx.nav,
  confirm: sfx.confirm,
  back: sfx.back,
  prev: sfx.tab,
  next: sfx.tab,
  home: sfx.home,
  menu: sfx.toggle,
};

export const navBus = {
  // Verrou global (boot, modales bloquantes) : les entrées sont ignorées,
  // jamais mises en file ni rejouées ensuite.
  // Verrouillé dès le chargement du module : le boot déverrouille à la fin de
  // la séquence — aucune pression ne peut fuiter vers les pages en dessous.
  _locked: true,
  // Capture texte (clavier virtuel ouvert) : le clavier physique alimente la
  // saisie au lieu de la navigation.
  _textCapture: false,
  lock() { navBus._locked = true; },
  unlock() { navBus._locked = false; },
  isLocked() { return navBus._locked; },
  setTextCapture(on: boolean) { navBus._textCapture = on; },
  isTextCapture() { return navBus._textCapture; },

  set(owner: symbol, handler: Handler, priority = 0): () => void {
    const i = stack.findIndex((e) => e.owner === owner);
    if (i >= 0) stack.splice(i, 1);
    // le tableau est trié par priorité croissante (le sommet = la fin)
    // → insérer avant la première entrée de priorité strictement supérieure
    let pos = 0;
    while (pos < stack.length && stack[pos].priority <= priority) pos++;
    stack.splice(pos, 0, { owner, handler, priority });
    return () => {
      const j = stack.findIndex((e) => e.owner === owner);
      if (j >= 0) stack.splice(j, 1);
    };
  },
  dispatch(a: NavAction) {
    if (navBus._locked) return;
    const top = stack[stack.length - 1];
    if (!top) return;
    ACTION_SFX[a]?.();
    top.handler(a);
  },
};

export function useNavHandler(handler: Handler, deps: unknown[] = [], priority = 0) {
  const owner = useRef(Symbol('nav')).current;
  useEffect(() => navBus.set(owner, handler, priority), deps);
  // eslint-disable-next-line react-hooks/exhaustive-deps
}
