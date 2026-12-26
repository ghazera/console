// A television in front of the stage: the official players, in a frame that follows the picture.
import { adresse, type Clip } from "./clips";
import { min, random } from "./pinceau";
import { H, W } from "./scene";

export type Etat = "vide" | "charge" | "joue" | "fini" | "panne";
const PRES: Record<Clip["k"], string> = { y: "https://www.youtube-nocookie.com", w: "https://clips.twitch.tv", t: "https://www.tiktok.com" };
export class Ecran {
  etat: Etat = "vide";
  /** Where the picture is, in the units of the stage. */
  cadre = { x: 0, y: 0, w: 0, h: 0 };
  private box: HTMLIFrameElement | null = null;
  private clip: Clip | null = null;
  private timers: number[] = [];
  private saute = false;
  constructor() {
    addEventListener("resize", () => this.pose());
    addEventListener("message", (e) => this.entend(e));
  }
  montre(c: Clip) {
    this.ferme();
    this.clip = c;
    this.etat = "charge";
    this.saute = false;
    this.cadre = c.haut ? { x: 830, y: 46, w: 340, h: 604 } : { x: 580, y: 60, w: 840, h: 472 };
    const f = (this.box = document.createElement("iframe"));
    f.allow = "autoplay; encrypted-media";
    f.referrerPolicy = "strict-origin-when-cross-origin";
    f.title = "Clip";
    // Only Twitch may ask for a click before it starts.
    f.style.cssText = `position:fixed;border:0;background:#000;border-radius:14px;opacity:0;transition:opacity .35s;${c.k === "w" ? "" : "pointer-events:none;"}`;
    f.src = adresse(c);
    f.addEventListener("load", () => {
      if (this.box !== f) return;
      if (c.k === "w") return void this.timers.push(window.setTimeout(() => this.etat === "charge" && this.lance(), 1800));
      // Said again until it answers: the player is not listening yet when the page is there.
      const ask = () => this.etat === "charge" && this.dit(c.k === "y" ? { event: "listening", id: "mur", channel: "widget" } : { type: "play", "x-tiktok-player": true });
      ask();
      this.timers.push(window.setInterval(ask, 400));
    });
    document.body.append(f);
    this.pose();
  }
  ferme() {
    this.timers.forEach((t) => (clearTimeout(t), clearInterval(t)));
    this.timers = [];
    this.box?.remove();
    this.box = this.clip = null;
    this.etat = "vide";
  }
  private lance() {
    this.etat = "joue";
    if (this.box) this.box.style.opacity = "1";
  }
  private dit(m: object) {
    const c = this.clip;
    if (c) this.box?.contentWindow?.postMessage(c.k === "y" ? JSON.stringify(m) : m, PRES[c.k]);
  }
  private ordre = (func: string, args: unknown[] = []) => this.dit({ event: "command", func, args });
  private entend(e: MessageEvent) {
    const c = this.clip;
    if (!c || !this.box || e.source !== this.box.contentWindow || e.origin !== PRES[c.k]) return;
    let m: { event?: string; type?: string; value?: unknown; info?: { playerState?: number; duration?: number } | number };
    try {
      m = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
    } catch {
      return;
    }
    if (!m || typeof m !== "object") return;
    let s: unknown;
    if (c.k === "t") {
      if (m.type === "onError" || m.type === "onPlayerError") this.etat = "panne";
      if (m.type === "onPlayerReady") this.dit({ type: "unMute", "x-tiktok-player": true }), this.dit({ type: "play", "x-tiktok-player": true });
      if (m.type === "onStateChange") s = m.value;
    } else {
      if (m.event === "onError") this.etat = "panne";
      if (m.event === "onReady" || m.event === "initialDelivery") this.ordre("unMute"), this.ordre("setVolume", [100]), this.ordre("playVideo");
      if (typeof m.info === "object" && m.info) {
        s = m.info.playerState;
        if (c.zap && !this.saute && Number(m.info.duration) > 90) (this.saute = true), this.ordre("seekTo", [Number(m.info.duration) * (0.08 + random() * 0.76), true]);
      } else if (m.event === "onStateChange") s = m.info;
    }
    if (s === 1 && this.etat === "charge") this.lance();
    if (s === 0 && this.etat === "joue") this.etat = "fini";
  }
  private pose() {
    const f = this.box, k = min(innerWidth / W, innerHeight / H), { x, y, w, h } = this.cadre;
    if (f) Object.assign(f.style, { left: `${(innerWidth - W * k) / 2 + x * k}px`, top: `${(innerHeight - H * k) / 2 + y * k}px`, width: `${w * k}px`, height: `${h * k}px` });
  }
}
