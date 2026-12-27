// A thread between two screens. It breaks when a phone is locked, and ties itself again.
export class Fil {
  private ws: WebSocket | null = null;
  private tries = 0;
  private timer = 0;
  private over = false;
  /** Joined, as far as we know. */
  open = false;
  private url: string;
  private hear: (text: string) => void;
  private state: (open: boolean, code: number) => void;
  constructor(query: string, hear: (text: string) => void, state: (open: boolean, code: number) => void) {
    this.url = `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/soiree/ws?${query}`;
    this.hear = hear;
    this.state = state;
    this.tie();
    // Back from the lock screen: at once, without waiting for the next try.
    const wake = () => !document.hidden && !this.open && this.tie();
    document.addEventListener("visibilitychange", wake);
    addEventListener("online", wake);
    addEventListener("pageshow", wake);
  }
  private tie() {
    clearTimeout(this.timer);
    if (this.over || this.ws?.readyState === WebSocket.CONNECTING || this.ws?.readyState === WebSocket.OPEN) return;
    const ws = (this.ws = new WebSocket(this.url));
    // A network that says nothing is worse than one that refuses.
    const late = setTimeout(() => ws.close(), 6000);
    ws.onopen = () => {
      clearTimeout(late);
      this.tries = 0;
      this.open = true;
      this.state(true, 0);
    };
    ws.onmessage = (e) => this.hear(String(e.data));
    ws.onclose = (e) => {
      clearTimeout(late);
      if (this.ws !== ws) return;
      this.ws = null;
      this.open = false;
      // 4409: the same screen opened elsewhere. 4403, 4404, 4429: no such room, or no room left.
      if (e.code === 4409 || e.code === 4403) this.over = true;
      this.state(false, e.code);
      this.timer = window.setTimeout(() => this.tie(), Math.min(4000, 300 * 1.6 ** this.tries++));
    };
  }
  say(text: string) {
    if (this.ws?.readyState === WebSocket.OPEN && this.ws.bufferedAmount < 2e6) this.ws.send(text);
  }
  /** It says it is tied, and nothing comes: a phone that slept, a wifi that changed. Tied again, at once. */
  relance() {
    if (this.over) return;
    const old = this.ws;
    this.ws = null;
    old?.close();
    if (this.open) (this.open = false), this.state(false, 0);
    this.tries = 0;
    this.tie();
  }
  end() {
    this.over = true;
    this.ws?.close();
  }
}
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
export const secret = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => LETTERS[x % LETTERS.length]).join("");
/** Kept from one visit to the next; private windows forget, and that is fine. */
export const kept = (key: string, make?: () => string) => {
  try {
    let v = localStorage.getItem(key);
    if (!v && make) localStorage.setItem(key, (v = make()));
    return v;
  } catch {
    return make?.() ?? null;
  }
};
export const keep = (key: string, v: string | null) => {
  try {
    if (v === null) localStorage.removeItem(key);
    else localStorage.setItem(key, v);
  } catch {
    // Nothing to keep it in.
  }
};
