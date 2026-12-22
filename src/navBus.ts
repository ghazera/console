import { idle } from "./idle";
import { useLayoutEffect, useRef } from "react";
import { sfx } from "./sfx";

export type NavAction =
  | "up"
  | "down"
  | "left"
  | "right"
  | "confirm"
  | "back"
  | "prev"
  | "next"
  | "home"
  | "menu"
  | "erase";
type Handler = (a: NavAction) => void;
const stack: { owner: symbol; handler: Handler; priority: number }[] = [];
let fallback: Handler = () => {};
export const navBus = {
  _locked: true,
  _textCapture: false,
  lock() {
    navBus._locked = true;
  },
  unlock() {
    navBus._locked = false;
  },
  isLocked: () => navBus._locked,
  setTextCapture(on: boolean) {
    navBus._textCapture = on;
  },
  isTextCapture: () => navBus._textCapture,
  setFallback(handler: Handler) {
    fallback = handler;
  },
  fallback(a: NavAction) {
    fallback(a);
  },
  set(owner: symbol, handler: Handler, priority = 0) {
    const entry = { owner, handler, priority };
    stack.push(entry);
    stack.sort((a, b) => a.priority - b.priority);
    return () => {
      const i = stack.indexOf(entry);
      if (i !== -1) stack.splice(i, 1);
    };
  },
  dispatch(a: NavAction) {
    window.dispatchEvent(new Event("homeconsole:interaction"));
    if (idle.activity() || navBus._locked) return false;
    sfx.unlock();
    if (a === "up" || a === "down" || a === "left" || a === "right") sfx.beginMove();
    else if (a === "back") sfx.back();
    else if (a === "prev" || a === "next") sfx.tab();
    else if (a === "home" || a === "menu") sfx.open();
    (stack.at(-1)?.handler ?? fallback)(a);
    return true;
  },
};
// Keep a stable subscription; polling data must never reorder the modal stack.
export function useNavHandler(
  handler: Handler,
  _deps: unknown[] = [],
  priority = 0,
) {
  const latest = useRef(handler);
  useLayoutEffect(() => {
    latest.current = handler;
  });
  useLayoutEffect(
    () => navBus.set(Symbol("nav"), (a) => latest.current(a), priority),
    [priority],
  );
}
