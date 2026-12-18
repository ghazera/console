// One gate for DOM, browser/native gamepads and navigation during sleep transitions.
let wake: (() => void) | null = null;
let swallowUntil = 0;
let started = 0;
let completed = false;
let instant = false;
const held = new Set<string>();
export const idle = {
  last: Date.now(), pending: 0,
  setWake(fn: (() => void) | null, onPress = false) {
    instant = onPress;
    wake = fn; held.clear(); started = 0; completed = false;
    if (!fn) swallowUntil = Date.now() + 500;
  },
  cancelHold() { held.clear(); started = 0; },
  holding(source: string, down: boolean) {
    if (down) idle.last = Date.now();
    if (!wake) return;
    if (down) {
      if (!held.size) started = Date.now();
      held.add(source);
      if (instant && !completed) { completed = true; wake(); }
    }
    else { held.delete(source); if (!held.size) started = 0; }
  },
  progress(milliseconds: number) {
    const value = held.size ? Math.min(1, (Date.now() - started) / milliseconds) : 0;
    if (value === 1 && !completed) { completed = true; wake?.(); }
    return value;
  },
  activity(extendGuard = true) {
    idle.last = Date.now();
    if (wake) return true;
    if (Date.now() < swallowUntil) {
      // Consume repeated button presses until release without trapping mouse movement.
      if (extendGuard) swallowUntil = Date.now() + 500;
      return true;
    }
    return false;
  },
};
