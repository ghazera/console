// Links to videos: those Marcel knows, and yours. They are played where they are, by their own players.
import { shuffle } from "./pinceau";
import { keep, kept } from "./fil";

export interface Clip {
  /** YouTube, Twitch, TikTok. */
  k: "y" | "w" | "t";
  id: string;
  /** Second where it starts. */
  de?: number;
  /** A long one: it starts anywhere. */
  zap?: true;
  /** Taller than wide. */
  haut?: true;
}
/** Astérion first, by popular demand. Then a few animals who had it coming. */
export const ASTERION: Clip[] = [
  { k: "y", id: "CCWJUv420QM" }, { k: "y", id: "p7S-Dm1aLgc" }, { k: "y", id: "lWcU4_NHv5U", haut: true }, { k: "y", id: "Rw8Hs6MX3og", haut: true }, { k: "y", id: "k2YuzT5Lr-4" }, { k: "y", id: "nM_94DL6gRc", zap: true }, { k: "y", id: "2OkbwJ4Tdkc", zap: true },
  { k: "w", id: "CrunchyEnticingGalagoBCouch-MRJcJ7fIbmGOlcTa" }, { k: "t", id: "7099954253929712901", haut: true },
];
export const BETES: Clip[] = [{ k: "y", id: "8EURR7bxyro" }, { k: "y", id: "EBTDIertZ28" }, { k: "y", id: "hzwZeoJGQ_4" }, { k: "y", id: "rZP7kWOMPzI" }, { k: "y", id: "lQf1DtHy7sY" }, { k: "y", id: "Kj4H2-wYiOs" }, { k: "y", id: "dWLZQ_jmZvg" }];
const cle = (c: Clip) => `${c.k}:${c.id}`;
/** What was pasted, understood; or why it was not. */
export function lisLien(text: string): Clip | string {
  let u: URL;
  try {
    u = new URL((text.match(/https?:\/\/\S+/) ?? [`https://${text.trim()}`])[0]);
  } catch {
    return "Ce n’est pas un lien.";
  }
  const h = u.hostname.replace(/^(www|m|music)\./, ""), p = u.pathname.split("/").filter(Boolean), y = (id: string | null | undefined, haut?: true): Clip | string => {
    if (!id || !/^[\w-]{11}$/.test(id)) return "Je ne trouve pas la vidéo dans ce lien.";
    const m = (u.searchParams.get("t") ?? u.searchParams.get("start") ?? "").match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/), de = m ? Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0) : 0;
    return { k: "y", id, ...(de && { de }), ...(haut && { haut }) };
  };
  if (h === "youtu.be") return y(p[0]);
  if (h === "youtube.com" || h === "youtube-nocookie.com") return p[0] === "shorts" ? y(p[1], true) : p[0] === "live" || p[0] === "embed" ? y(p[1]) : y(u.searchParams.get("v"));
  if (h === "clips.twitch.tv" || h === "twitch.tv") {
    const id = h[0] === "c" ? p[0] : p[0] === "clip" ? p[1] : p[1] === "clip" ? p[2] : "";
    return id && /^[\w-]{4,120}$/.test(id) ? { k: "w", id } : "Il me faut un clip Twitch, pas toute la chaîne.";
  }
  if (h === "vm.tiktok.com" || h === "vt.tiktok.com" || (h === "tiktok.com" && p[0] === "t")) return "Lien TikTok raccourci : ouvrez-le, puis copiez l’adresse complète.";
  if (h === "tiktok.com") return /^\d{12,22}$/.test(p[2] ?? "") && p[1] === "video" ? { k: "t", id: p[2], haut: true } : "Je ne trouve pas la vidéo dans ce lien.";
  return "Je sais lire YouTube, Twitch et TikTok.";
}
export const MAX_CLIPS = 20;
export function mesClips(): Clip[] {
  try {
    const l: unknown = JSON.parse(kept("soiree.clips") ?? "[]");
    return Array.isArray(l) ? l.filter((c): c is Clip => !!c && "ywt".includes(c.k) && /^[\w-]{4,120}$/.test(c.id)).slice(0, MAX_CLIPS) : [];
  } catch {
    return [];
  }
}
export const gardeClips = (l: Clip[]) => keep("soiree.clips", JSON.stringify(l.slice(0, MAX_CLIPS)));
/** Yours before his, those not seen yet before the others. */
export function programme(n: number, miens = mesClips()): Clip[] {
  let vus: string[] = [];
  try {
    vus = JSON.parse(kept("soiree.clips-vus") ?? "[]");
  } catch {
    // Seen or not, they are still funny.
  }
  // Yours open the evening, and there is always room for one of ours.
  const neuf = (l: Clip[]) => shuffle(l).sort((a, b) => vus.indexOf(cle(a)) - vus.indexOf(cle(b))), a = neuf(ASTERION), b = neuf(BETES), mieux = neuf(miens).slice(0, n - 1), out: Clip[] = [];
  for (let i = 0; mieux.length + out.length < n; i++) out.push(i % 3 === 2 || !a.length ? b.shift()! : a.shift()!);
  const l = [...mieux, ...shuffle(out)];
  keep("soiree.clips-vus", JSON.stringify([...vus.filter((v) => !l.some((c) => cle(c) === v)), ...l.map(cle)].slice(-80)));
  return l;
}
export function adresse(c: Clip): string {
  const o = encodeURIComponent(location.origin);
  if (c.k === "y") return `https://www.youtube-nocookie.com/embed/${c.id}?autoplay=1&enablejsapi=1&controls=0&rel=0&playsinline=1&iv_load_policy=3&fs=0&disablekb=1&origin=${o}${c.de ? `&start=${c.de}` : ""}`;
  if (c.k === "w") return `https://clips.twitch.tv/embed?clip=${c.id}&parent=${location.hostname}&autoplay=true&muted=false`;
  return `https://www.tiktok.com/player/v1/${c.id}?autoplay=1&controls=0&progress_bar=0&play_button=0&volume_control=0&fullscreen_button=0&timestamp=0&music_info=0&description=0&rel=0`;
}
