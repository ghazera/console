// Measures how smoothly the game really runs on this very phone, and remembers it, so that a
// visit the system cut short can still be told about.
import type { Session } from "../originals/monolith/session";

const KEY = "monolith.phone.visit";
export interface Report {
  /** When it was last written, and how long was played, in seconds. */
  at: number;
  played: number;
  /** Pictures per second: over the last minute, and in the worst second of a hundred. */
  mean: number;
  low: number;
  /** Pictures that came later than 50 ms, per minute. */
  late: number;
  grade: string;
  width: number;
  height: number;
  calls: number;
  triangles: number;
  /** Seconds to read the files, then to open the world. */
  load: number;
  open: number;
  /** Left properly, or cut by the system. */
  ended: boolean;
}
const blank = (): Report => ({ at: 0, played: 0, mean: 0, low: 0, late: 0, grade: "", width: 0, height: 0, calls: 0, triangles: 0, load: 0, open: 0, ended: false });
const past = (): Report | null => {
  try {
    const r = JSON.parse(localStorage.getItem(KEY) ?? "null") as Report | null;
    return r && typeof r.played === "number" ? { ...blank(), ...r } : null;
  } catch {
    return null;
  }
};
export class Gauge {
  /** The visit before this one. */
  readonly before = past();
  readonly now = blank();
  /** Pictures over the last second. */
  live = 0;
  session: Session | null = null;
  private gaps: number[] = [];
  private spent = 0;
  private last = 0;
  private second = { t: 0, n: 0 };
  private frame = 0;
  constructor() {
    this.frame = requestAnimationFrame(this.tick);
  }
  private tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    const gap = now - this.last, s = this.session;
    this.last = now;
    if (!s?.running || document.visibilityState !== "visible" || gap > 1000) return void (this.second = { t: 0, n: 0 });
    this.gaps.push(gap);
    this.spent += gap;
    while (this.spent > 60000) this.spent -= this.gaps.shift()!;
    this.now.played += gap / 1000;
    this.second.t += gap;
    this.second.n++;
    if (this.second.t < 1000) return;
    this.live = Math.round((this.second.n * 1000) / this.second.t);
    this.second = { t: 0, n: 0 };
    this.sum(s);
  };
  private sum(s: Session) {
    const { gaps, now: r } = this, sorted = [...gaps].sort((a, b) => b - a), worst = sorted.slice(0, Math.max(1, Math.round(sorted.length / 100))), { stage } = s, info = stage.renderer.info.render, canvas = stage.views[0].canvas.scene;
    Object.assign(r, {
      at: Date.now(), mean: Math.round((gaps.length * 1000) / this.spent), low: Math.round(1000 / (worst.reduce((a, b) => a + b, 0) / worst.length)), late: Math.round((gaps.filter((g) => g > 50).length * 60000) / this.spent),
      grade: s.grade, width: canvas.width, height: canvas.height, calls: info.calls, triangles: info.triangles,
    });
    this.write();
  }
  write() {
    try {
      if (this.now.played) localStorage.setItem(KEY, JSON.stringify(this.now));
    } catch { /* Only a memory. */ }
  }
  /** The player left or put the phone away: that is not a fall. */
  leave(ended: boolean) {
    this.now.ended = ended;
    this.write();
  }
  dispose() {
    cancelAnimationFrame(this.frame);
  }
}
