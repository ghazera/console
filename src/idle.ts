// Shared by DOM, navigation and native operations. A held wake input stays consumed.
let wake: (() => void) | null = null;
let swallowUntil = 0;
export const idle = {
  last: Date.now(),
  pending: 0,
  setWake(fn: (() => void) | null) { wake = fn; },
  activity() {
    idle.last = Date.now();
    if (wake) { const fn = wake; wake = null; swallowUntil = Date.now() + 500; fn(); return true; }
    if (Date.now() < swallowUntil) { swallowUntil = Date.now() + 500; return true; }
    return false;
  },
};
