// What fingers ask of a game: written by the controls drawn on the glass, read once per frame.
const fresh = new Set<string>(), brief = new Set<string>();
export const touch = {
  /** Set by the phone page, never on the console. */
  on: false,
  /** The stick, -1..1 each way, up and right positive. */
  x: 0,
  y: 0,
  /** Pushed past its rim. */
  run: false,
  /** How far the view was dragged since it was last read, in pixels. */
  dx: 0,
  dy: 0,
  held: new Set<string>(),
  press(name: string) {
    touch.held.add(name);
    fresh.add(name);
    brief.delete(name);
  },
  /** A tap shorter than a frame still counts: it is let go once it was read. */
  release(name: string) {
    if (fresh.has(name)) brief.add(name);
    else touch.held.delete(name);
  },
  /** Everything was seen. */
  read() {
    brief.forEach((n) => touch.held.delete(n));
    brief.clear();
    fresh.clear();
    touch.dx = touch.dy = 0;
  },
  clear() {
    touch.held.clear();
    fresh.clear();
    brief.clear();
    Object.assign(touch, { x: 0, y: 0, dx: 0, dy: 0, run: false });
  },
};
