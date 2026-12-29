// The sounds come in small pieces: a slow or broken connection costs one piece, never the voice.
// What has arrived is put away, so that a page that starts again goes on from where it was.
import { lesquels, MORCEAU, nomMorceau } from "./couteau";

/** `vit`: called each time something moves. */
export type Va = (url: string, arret: AbortSignal, vit: () => void) => Promise<ArrayBuffer>;
/** Seconds without a single byte before a piece is asked for again. A slow one is left alone: it is coming. */
const SILENCE = 8;
/** Seconds before it leaves its place to another. */
const MOU = 2.5;
const repos = (essai: number) => Math.min(8, 0.4 * 2 ** essai);

const RANGE = "soiree-sons";
/** Pieces kept at hand, twelve megabytes: a projector has little memory, and the cupboard is not far. */
const PLEIN = 48;
/** A cupboard that will not open is not a reason to wait. */
const bref = <T>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<never>((_, no) => setTimeout(() => no(new Error("trop long")), ms))]);
/** What this browser has kept; null where it keeps nothing. */
async function armoire(bases: string[], nom: string): Promise<Cache | null> {
  try {
    const c = await bref(caches.open(nom), 2000), utiles = bases.map((b) => new URL(b, location.href).href.replace(/\.bin$/, "-"));
    // The sounds of an older version only take up room.
    for (const k of await bref(c.keys(), 2000)) if (!utiles.some((u) => k.url.indexOf(u) === 0)) void c.delete(k);
    return c;
  } catch {
    return null;
  }
}
async function lis(l: ReadableStreamDefaultReader<Uint8Array>, vit: () => void) {
  const parts: Uint8Array[] = [];
  for (let n = 0; ; ) {
    const { done, value } = await l.read();
    if (!done) parts.push(value), (n += value.length), vit();
    else {
      const out = new Uint8Array(n);
      parts.reduce((at, p) => (out.set(p, at), at + p.length), 0);
      return out.buffer;
    }
  }
}
const parLeReseau = (store: Promise<Cache | null>, range: (url: string) => void): Va => async (url, arret, vit) => {
  const c = await store;
  try {
    const had = c && (await bref(c.match(url), 2000));
    if (had) return await bref(had.arrayBuffer(), 4000);
  } catch {
    // It has been lost, or is in no mood: the network has it too.
  }
  vit();
  const r = await fetch(url, { signal: arret, cache: c ? "no-store" : "default" });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  const b = r.body ? await lis(r.body.getReader(), vit) : await r.arrayBuffer();
  // Kept if there is room; if not, too bad, it will be asked for again another night.
  if (c) void c.put(url, new Response(b.slice(0), { headers: { "content-type": "application/octet-stream" } })).then(() => range(url)).catch(() => 0);
  return b;
};
interface Bout {
  url: string;
  taille: number;
  /** Somebody is waiting for it. */
  presse: boolean;
  /** Among the first that are heard: read at once. */
  tot?: boolean;
  essai: number;
  /** Not before. */
  des: number;
  b: ArrayBuffer | null;
  /** It has been here once: counted, and maybe put away since. */
  la: boolean;
  /** It lies in the cupboard: it can leave the table. */
  range: boolean;
  part: boolean;
  /** When it last moved, or was last used. */
  vu: number;
  attend: ((b: ArrayBuffer) => void)[];
}
export class Morceaux {
  private packs = new Map<string, Bout[]>();
  private file: Bout[] = [];
  private va: Va;
  private aLaFois: number;
  private placard: Promise<Cache | null> | null;
  private horloge = 0;
  /** Bytes here, and bytes in all. */
  recu = 0;
  total = 0;
  /** Failures in a row: the connection is not well. */
  rates = 0;
  /** The server no longer knows these pieces: it has a newer version. */
  perime = false;
  /** `nom`: its own cupboard; two pages that share one would empty each other's. */
  constructor(tailles: Record<string, number>, va?: Va, aLaFois = 3, nom = RANGE) {
    const c = (this.placard = va ? null : armoire(Object.keys(tailles), nom));
    this.va = va ?? parLeReseau(c!, (url) => this.rangee(url));
    this.aLaFois = aLaFois;
    for (const base of Object.keys(tailles)) {
      const l = lesquels(0, tailles[base]).map((i): Bout => ({ url: nomMorceau(base, i), taille: Math.min(MORCEAU, tailles[base] - i * MORCEAU), presse: false, essai: 0, des: 0, b: null, la: false, range: false, part: false, vu: 0, attend: [] }));
      this.packs.set(base, l);
      this.total += tailles[base];
    }
    // What another night has put away is not fetched, nor even read before it is needed.
    void c?.then(async (x) => x && (await bref(x.keys(), 4000)).forEach((k) => this.rangee(k.url))).catch(() => 0);
  }
  private rangee(url: string) {
    const nu = url.replace(/^.*\//, "");
    this.packs.forEach((l) => l.forEach((m) => {
      if (m.url.replace(/^.*\//, "") !== nu) return;
      m.range = true;
      if (m.la) return;
      m.la = true;
      this.recu += m.taille;
      if (!m.presse && !m.part && !m.tot) this.file = this.file.filter((x) => x !== m);
    }));
    this.debarrasse();
  }
  /** Too much on the table: what has not been used for longest goes back where it was. */
  private debarrasse() {
    const la: Bout[] = [];
    this.packs.forEach((l) => l.forEach((m) => m.b && la.push(m)));
    if (la.length <= PLEIN) return;
    la.sort((a, b) => a.vu - b.vu);
    for (const m of la.slice(0, la.length - PLEIN)) if (m.range) m.b = null;
  }
  /** Everything will be needed in the end: this first, then that. */
  range(ordre: [base: string, i: number][]) {
    const vus = new Set<Bout>();
    for (const [base, i] of ordre) {
      const m = this.packs.get(base)?.[i];
      if (m && !m.b) (m.tot = true), vus.add(m);
    }
    this.packs.forEach((l) => l.forEach((m) => !m.b && !m.la && vus.add(m)));
    this.file = [...vus];
    this.avance();
  }
  /** Some bytes of a pack, as soon as they are here. It never gives up. */
  async prend(base: string, at: number, n: number): Promise<ArrayBuffer> {
    const l = this.packs.get(base)!, ou = lesquels(at, n), got = await Promise.all(ou.map((i) => this.un(l[i])));
    if (got.length === 1) return got[0].slice(at - ou[0] * MORCEAU, at - ou[0] * MORCEAU + n);
    const out = new Uint8Array(n);
    got.forEach((b, k) => {
      const de = ou[k] * MORCEAU, a = Math.max(at, de), z = Math.min(at + n, de + b.byteLength);
      out.set(new Uint8Array(b, a - de, z - a), a - at);
    });
    return out.buffer;
  }
  la(base: string, at: number, n: number) {
    const l = this.packs.get(base)!;
    return lesquels(at, n).every((i) => l[i].la);
  }
  private un(m: Bout): Promise<ArrayBuffer> {
    if (m.b) return (m.vu = Date.now()), Promise.resolve(m.b);
    m.presse = true;
    if (this.file.indexOf(m) < 0 && !m.part) this.file.push(m);
    // One place more for what is being waited for.
    const p = new Promise<ArrayBuffer>((yes) => m.attend.push(yes));
    this.avance();
    return p;
  }
  private avance() {
    const t = Date.now();
    for (;;) {
      const libre = this.file.filter((m) => !m.part && m.des <= t), m = libre.find((x) => x.presse) ?? libre[0], partis = this.file.filter((x) => x.part), plus = m?.presse ? 2 : 0;
      if (!m || partis.length >= this.aLaFois * 2 + plus || partis.filter((x) => t - x.vu < MOU * 1000).length >= this.aLaFois + plus) break;
      void this.cherche(m);
    }
    // The ones that rest are looked at again a little later.
    clearTimeout(this.horloge);
    if (this.file.some((m) => !m.part)) this.horloge = setTimeout(() => this.avance(), 400) as unknown as number;
  }
  private async cherche(m: Bout) {
    m.part = true;
    m.vu = Date.now();
    const arret = new AbortController();
    let trop = 0;
    try {
      // An answer that never comes is a refusal, whatever the browser thinks of it.
      const muet = new Promise<never>((_, no) => (trop = setInterval(() => Date.now() - m.vu > SILENCE * 1000 && no(new Error("muet")), 500) as unknown as number));
      const b = await Promise.race([this.va(m.url, arret.signal, () => (m.vu = Date.now())), muet]);
      if (b.byteLength !== m.taille) throw new Error("incomplet");
      m.b = b;
      if (!m.la) (m.la = true), (this.recu += m.taille);
      m.presse = false;
      this.rates = 0;
      this.file = this.file.filter((x) => x !== m);
      for (const yes of m.attend.splice(0)) yes(b);
      this.debarrasse();
    } catch (e) {
      arret.abort();
      this.rates++;
      m.essai++;
      m.des = Date.now() + repos(m.essai) * 1000;
      // What was kept is torn: it is thrown away, not read again.
      if ((e as Error).message === "incomplet") void this.placard?.then((c) => c?.delete(m.url)).catch(() => 0), (m.range = false);
      if (m.essai > 2 && /^404 /.test((e as Error).message ?? "")) this.perime = true;
    }
    clearInterval(trop);
    m.part = false;
    this.avance();
  }
}
