import { useEffect, useRef, useState } from 'react';
import { onGamepad } from './api';
import type { GamepadEvent } from './types';
import { navBus, type NavAction } from './navBus';

const BUTTON_MAP: Record<string, NavAction> = {
  South: 'confirm', // A (Xbox) / Croix (PS)
  East: 'back', // B (Xbox) / Cercle (PS)
  North: 'menu', // Y / Triangle
  Start: 'home',
  Back: 'back',
  LeftShoulder: 'prev', // LB
  RightShoulder: 'next', // RB
  DPadUp: 'up',
  DPadDown: 'down',
  DPadLeft: 'left',
  DPadRight: 'right',
};

const STICK_THRESHOLD = 0.55;
const REPEAT_DELAY_MS = 280; // attente avant répétition
const REPEAT_RATE_MS = 130; // vitesse de répétition

export type PadKind = 'xbox' | 'playstation' | 'switch' | 'generic';

export function detectPadKind(name: string): PadKind {
  const n = name.toLowerCase();
  if (n.includes('xbox') || n.includes('xinput') || n.includes('x-elite') || n.includes('core')) return 'xbox';
  if (
    n.includes('playstation') ||
    n.includes('dualshock') ||
    n.includes('dualsense') ||
    n.includes('ps3') ||
    n.includes('ps4') ||
    n.includes('ps5') ||
    n.includes('sony')
  )
    return 'playstation';
  if (n.includes('nintendo') || n.includes('switch') || n.includes('joy-con') || n.includes('pro controller'))
    return 'switch';
  return 'generic';
}

export function useConsoleInput() {
  const [gamepads, setGamepads] = useState<{ id: number; name: string }[]>([]);
  const stickState = useRef({ x: 0, y: 0 });
  const stickHeld = useRef<{ dir: NavAction | null; since: number; lastFired: number }>({
    dir: null,
    since: 0,
    lastFired: 0,
  });
  const btnLast = useRef<{ action: NavAction; at: number }>({ action: 'up', at: 0 });

  // Directions (stick / DPad) : 1er appui immédiat, puis répétition contrôlée
  // tant que la direction reste enfoncée.
  const dispatchDir = (dir: NavAction, held: boolean) => {
    const now = performance.now();
    const h = stickHeld.current;
    if (!held) {
      if (h.dir === dir) h.dir = null;
      return;
    }
    if (h.dir !== dir) {
      h.dir = dir;
      h.since = now;
      h.lastFired = now;
      navBus.dispatch(dir);
      return;
    }
    if (now - h.since >= REPEAT_DELAY_MS && now - h.lastFired >= REPEAT_RATE_MS) {
      h.lastFired = now;
      navBus.dispatch(dir);
    }
  };

  // Boutons : un seul déclenchement par appui (pas de répétition).
  const dispatchBtn = (action: NavAction) => {
    const now = performance.now();
    if (btnLast.current.action === action && now - btnLast.current.at < 250) return;
    btnLast.current = { action, at: now };
    navBus.dispatch(action);
  };

  useEffect(() => {
    const unlisten = onGamepad((e: GamepadEvent) => {
      if (e.event_type === 'connected') {
        setGamepads((g) => [...g.filter((x) => x.id !== e.gamepad_id), { id: e.gamepad_id, name: e.name }]);
        return;
      }
      if (e.event_type === 'disconnected') {
        setGamepads((g) => g.filter((x) => x.id !== e.gamepad_id));
        return;
      }
      if (e.event_type === 'button') {
        const action = BUTTON_MAP[e.name];
        if (!action) return;
        if (['up', 'down', 'left', 'right'].includes(action)) {
          // DPad : gilrs envoie pressed=true en continu tant qu'il est maintenu
          dispatchDir(action, e.pressed);
          return;
        }
        if (e.pressed) dispatchBtn(action);
        return;
      }
      if (e.event_type === 'axis' && (e.name === 'LeftStickX' || e.name === 'LeftStickY')) {
        if (e.name === 'LeftStickX') stickState.current.x = e.value;
        else stickState.current.y = e.value;

        const { x, y } = stickState.current;
        const overX = Math.abs(x) > STICK_THRESHOLD;
        const overY = Math.abs(y) > STICK_THRESHOLD;
        // diagonales : on ne garde que l'axe dominant pour éviter les doubles déplacements
        const dx: NavAction | null =
          overX && (!overY || Math.abs(x) >= Math.abs(y))
            ? x < 0 ? 'left' : 'right'
            : null;
        const dy: NavAction | null =
          overY && (!overX || Math.abs(y) > Math.abs(x))
            ? y < 0 ? 'up' : 'down'
            : null;
        dispatchDir('left', dx === 'left');
        dispatchDir('right', dx === 'right');
        dispatchDir('up', dy === 'up');
        dispatchDir('down', dy === 'down');
      }
    });
    return () => {
      unlisten.then((f) => f());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Une vraie saisie en cours (champ HTML) ne doit jamais être interceptée
    // par les raccourcis globaux — c'est la cause du « H » impossible à taper.
    const isTyping = (ev: KeyboardEvent) => {
      const t = ev.target as HTMLElement | null;
      return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
    };
    const onKey = (ev: KeyboardEvent) => {
      if (isTyping(ev)) return;
      // clavier virtuel ouvert : les caractères imprimables vont à la saisie
      // (listener de l'OSK), Entrée/Échap/flèches continuent d'alimenter la navigation
      if (
        navBus.isTextCapture() &&
        ev.key.length === 1 &&
        !ev.ctrlKey &&
        !ev.metaKey &&
        !ev.altKey
      )
        return;
      const map: Record<string, NavAction> = {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right',
        Enter: 'confirm',
        ' ': 'confirm',
        Escape: 'back',
        q: 'prev',
        Q: 'prev',
        e: 'next',
        E: 'next',
        h: 'home',
        H: 'home',
      };
      const action = map[ev.key];
      if (action) {
        ev.preventDefault();
        if (['up', 'down', 'left', 'right'].includes(action)) dispatchDir(action, true);
        else dispatchBtn(action);
      }
    };
    const onKeyUp = (ev: KeyboardEvent) => {
      if (isTyping(ev)) return;
      const map: Record<string, NavAction> = {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right',
      };
      const action = map[ev.key];
      if (action) dispatchDir(action, false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKeyUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return gamepads;
}
