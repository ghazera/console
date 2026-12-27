// What a telephone feels: how it leans, how hard it moves, whether it has just been knocked.
interface Demande {
  requestPermission?: () => Promise<string>;
}
export class Capteurs {
  /** null: not asked yet, or nothing heard so far. */
  ok: boolean | null = null;
  /** Degrees, from flat on its back to standing. */
  penche = 45;
  /** Which way the sky is, for the telephone itself: its right, its top, its screen. */
  haut: [number, number, number] = [0, 0.7, 0.7];
  /** The same, for the picture on it, which turns when it is held sideways. */
  ciel(): [x: number, y: number, z: number] {
    const a = (((screen.orientation as ScreenOrientation | undefined)?.angle ?? Number((window as { orientation?: number }).orientation ?? 0)) * Math.PI) / 180, [x, y, z] = this.haut, c = Math.cos(a), s = Math.sin(a);
    return [x * c - y * s, x * s + y * c, z];
  }
  /** Strongest movement since the last time it was read, gravity left out, m/s². */
  private pic = 0;
  private g = [0, 0, 0];
  private before = 0;
  private lastHit = 0;
  private lastShake = 0;
  private asked = false;
  choc: ((force: number) => void) | null = null;
  secoue: (() => void) | null = null;
  change: ((ok: boolean) => void) | null = null;
  /** iPhones only say yes inside a tap, and forget when the page is loaded again. */
  demande() {
    if (this.asked) return;
    this.asked = true;
    const all = [typeof DeviceMotionEvent === "undefined" ? null : DeviceMotionEvent, typeof DeviceOrientationEvent === "undefined" ? null : DeviceOrientationEvent] as unknown as (Demande | null)[];
    void Promise.all(all.map((k) => (k?.requestPermission ? k.requestPermission().catch(() => "denied") : Promise.resolve(k ? "granted" : "denied")))).then((r) => {
      if (r.includes("denied")) return this.dit(false);
      addEventListener("devicemotion", this.motion);
      addEventListener("deviceorientation", this.lean);
      // Some say yes and then nothing comes: a computer, a private window.
      setTimeout(() => this.ok === null && this.dit(false), 1500);
    });
  }
  private dit(ok: boolean) {
    if (this.ok === ok) return;
    this.ok = ok;
    this.change?.(ok);
  }
  private lean = (e: DeviceOrientationEvent) => {
    if (e.beta === null) return;
    this.penche = e.beta;
    const b = (e.beta * Math.PI) / 180, q = ((e.gamma ?? 0) * Math.PI) / 180;
    this.haut = [-Math.cos(b) * Math.sin(q), Math.sin(b), Math.cos(b) * Math.cos(q)];
    this.dit(true);
  };
  private motion = (e: DeviceMotionEvent) => {
    const a = e.acceleration, w = e.accelerationIncludingGravity;
    let x = a?.x, y = a?.y, z = a?.z;
    if (x == null || y == null || z == null) {
      if (w?.x == null || w.y == null || w.z == null) return;
      // Without help: gravity is what does not change.
      const v = [w.x, w.y, w.z];
      this.g = this.g.map((old, i) => old * 0.9 + v[i] * 0.1);
      [x, y, z] = v.map((n, i) => n - this.g[i]);
    }
    this.dit(true);
    const f = Math.hypot(x, y, z), t = performance.now();
    this.pic = Math.max(this.pic, f);
    if (f > 13 && t - this.lastShake > 130) (this.lastShake = t), this.secoue?.();
    // A knock comes all at once; an arm that moves takes its time.
    if (f > 5.5 && this.before < f * 0.55 && t - this.lastHit > 350) (this.lastHit = t), this.choc?.(f);
    this.before = f;
  };
  lis() {
    const p = this.pic;
    this.pic = 0;
    return p;
  }
}
