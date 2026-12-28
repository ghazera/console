// What a telephone sees: a face, hands, or somebody from head to toe, measured on the spot. Not one picture leaves it.
import type { FaceLandmarker, HandLandmarker, PoseLandmarker } from "@mediapipe/tasks-vision";
import moteur from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
import corpsUrl from "./oeil/corps.bin?url";
import mainsUrl from "./oeil/mains.bin?url";
import visageUrl from "./oeil/visage.bin?url";
import visionUrl from "./oeil/vision.bin?url";
import { clamp, hypot } from "./pinceau";
import { lisMains, type Point, type Vu } from "./signes";

export type Quoi = "visage" | "mains" | "corps";
/** What was measured in a face: where it is, seen in a mirror; mouth, eyelids, smile, 0..1. */
export interface Face {
  x: number;
  y: number;
  o: number;
  c: number;
  s: number;
  /** Turned, -1..1: to the right of the mirror; eyebrows up; eyes wide. */
  l: number;
  b: number;
  w: number;
  /** For the beak: the nose, the width of the face, how it leans. In the picture, not in the mirror. */
  nez: Point;
  large: number;
  penche: number;
}
const POIDS: Record<string, number> = { [visionUrl]: 3.82e6, [visageUrl]: 3.76e6, [mainsUrl]: 7.82e6, [corpsUrl]: 5.78e6 }, MODELE: Record<Quoi, string> = { visage: visageUrl, mains: mainsUrl, corps: corpsUrl };
async function apporte(url: string, pas: (octets: number) => void): Promise<Uint8Array> {
  const r = await fetch(url);
  if (!r.ok || !r.body) throw new Error(url);
  const reader = r.body.getReader(), parts: Uint8Array[] = [];
  let n = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    pas((n += value.length));
  }
  const all = new Uint8Array(n);
  parts.reduce((at, p) => (all.set(p, at), at + p.length), 0);
  return all;
}
/** Fetched ahead of time, one after the other, while they talk: the browser keeps it. */
export async function prepare(quoi: Quoi[]) {
  try {
    for (const url of [visionUrl, ...quoi.map((q) => MODELE[q])]) await (await fetch(url)).arrayBuffer();
    await import("@mediapipe/tasks-vision");
  } catch {
    // It will be fetched when it is needed.
  }
}
type Lecteur = FaceLandmarker | HandLandmarker | PoseLandmarker;
let wasm = "", vif: { quoi: Quoi; l: Lecteur } | null = null;
/** Reads faces, or hands. `pas`: how far the loading is, 0..1. */
async function lecteur(quoi: Quoi, pas: (u: number) => void) {
  if (vif?.quoi === quoi) return vif.l;
  const urls = wasm ? [MODELE[quoi]] : [visionUrl, MODELE[quoi]], got = urls.map(() => 0), all = urls.reduce((n, u) => n + POIDS[u], 0);
  const [parts, { FaceLandmarker, HandLandmarker, PoseLandmarker }] = await Promise.all([Promise.all(urls.map((u, i) => apporte(u, (n) => ((got[i] = n), pas(clamp(got.reduce((a, b) => a + b, 0) / all)))))), import("@mediapipe/tasks-vision")]);
  if (!wasm) {
    const clair = new Response(new Blob([parts[0] as BlobPart]).stream().pipeThrough(new DecompressionStream("gzip")));
    wasm = URL.createObjectURL(new Blob([await clair.arrayBuffer()], { type: "application/wasm" }));
  }
  // One at a time: a telephone has other things to remember.
  vif?.l.close();
  vif = null;
  const fil = { wasmLoaderPath: moteur, wasmBinaryPath: wasm }, base = { baseOptions: { modelAssetBuffer: parts[parts.length - 1], delegate: "CPU" as const }, runningMode: "VIDEO" as const };
  const l: Lecteur = quoi === "corps" ? await PoseLandmarker.createFromOptions(fil, { ...base, numPoses: 1 }) : quoi === "visage" ? await FaceLandmarker.createFromOptions(fil, { ...base, numFaces: 1, outputFaceBlendshapes: true }) : await HandLandmarker.createFromOptions(fil, { ...base, numHands: 2, minHandDetectionConfidence: 0.45, minTrackingConfidence: 0.45 });
  vif = { quoi, l };
  return l;
}
export interface Regard {
  face: Face | null;
  mains: Point[][];
  signes: Vu[];
  /** Thirty-three points, in heights of the picture: x to the right, y down; `v`: how sure. */
  corps?: Os[] | null;
}
export interface Os extends Point {
  v: number;
}
/** The camera of the page, and what is read in it, some fifteen times a second. */
export class Oeil {
  private flux: MediaStream | null = null;
  private fini = false;
  private film: HTMLVideoElement;
  /** Which eye: the one that looks at whoever holds it, or the one that looks at the other. */
  private dos: boolean;
  constructor(film: HTMLVideoElement, dos = false) {
    this.film = film;
    this.dos = dos;
  }
  /** Rejects when it may not look, or cannot read. */
  async ouvre(quoi: Quoi, pas: (u: number) => void, voit: (r: Regard) => void) {
    if (!(navigator.mediaDevices as MediaDevices | undefined)?.getUserMedia || typeof DecompressionStream === "undefined") throw new Error("no camera");
    const { film } = this;
    await this.branche();
    if (this.fini) return;
    document.addEventListener("visibilitychange", this.retour);
    const l = await lecteur(quoi, pas);
    if (this.fini) return;
    let vu = -1, dernier = 0;
    const lit = () => {
      if (this.fini) return;
      requestAnimationFrame(lit);
      const t = performance.now();
      if (t < dernier || film.readyState < 2 || film.currentTime === vu || !film.videoWidth) return;
      vu = film.currentTime;
      const r = lire(l, film, t);
      // Leaves as much time as it took: the page must stay alive.
      const d = performance.now() - t;
      dernier = t + Math.max(58, d * 1.7);
      voit(r);
    };
    lit();
  }
  private async branche() {
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: this.dos ? { ideal: "environment" } : "user", width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } }, audio: false });
    if (this.fini) return s.getTracks().forEach((t) => t.stop());
    this.flux?.getTracks().forEach((t) => t.stop());
    this.flux = s;
    this.film.srcObject = s;
    await this.film.play().catch(() => 0);
  }
  /** A telephone that slept comes back blind, or with a picture that stands still. */
  private retour = () => {
    if (document.hidden || this.fini) return;
    if (this.flux?.getTracks().every((t) => t.readyState === "live" && !t.muted)) void this.film.play().catch(() => 0);
    else void this.branche().catch(() => 0);
  };
  ferme() {
    this.fini = true;
    document.removeEventListener("visibilitychange", this.retour);
    this.flux?.getTracks().forEach((t) => t.stop());
    this.film.srcObject = null;
  }
}
/** What a face is doing, once, in a picture that is still. Null if nobody can be read. */
export interface Mine {
  /** Mouth open, smile, pout, eyebrows up, eyebrows down, eyes wide, eyes shut, crooked, leaning: 0..1 each. */
  v: number[];
  /** Where the face is in the picture: its middle, half its width, half its height, in widths and heights of the picture; the mouth, 0..1 from top to chin; how it leans. */
  o: number[];
}
export const mesure = {
  /** Fetched while they pose. */
  chauffe: () => lecteur("visage", () => 0).then(() => true, () => false),
  lit(c: HTMLCanvasElement): Mine | null {
    if (vif?.quoi !== "visage") return null;
    try {
      const r = (vif.l as FaceLandmarker).detectForVideo(c, performance.now()), p = r.faceLandmarks[0], b = r.faceBlendshapes[0]?.categories;
      if (!p || !b) return null;
      const n = (k: string) => b.find((x) => x.categoryName === k)?.score ?? 0, deux = (k: string) => (n(`${k}Left`) + n(`${k}Right`)) / 2, ecart = (k: string) => Math.abs(n(`${k}Left`) - n(`${k}Right`)), w = c.width / c.height, a = Math.atan2(p[454].y - p[234].y, Math.abs(p[454].x - p[234].x) * w);
      const haut = hypot((p[10].x - p[152].x) * w, p[10].y - p[152].y) || 1, levres = hypot((p[13].x - p[14].x) * w, p[13].y - p[14].y) / haut;
      return { v: [Math.max(n("jawOpen") * 1.3, (levres - 0.04) * 4), deux("mouthSmile"), Math.max(n("mouthPucker"), n("mouthFunnel"), n("mouthShrugLower") * 0.8, deux("mouthFrown")), Math.max(n("browInnerUp"), deux("browOuterUp")), deux("browDown"), deux("eyeWide") * 1.6, Math.min(n("eyeBlinkLeft"), n("eyeBlinkRight")), Math.max(ecart("eyeBlink"), ecart("mouthSmile") * 1.4, ecart("browDown"), n("jawLeft") * 2, n("jawRight") * 2, n("mouthLeft"), n("mouthRight")), Math.abs(a) * 2.2].map((x) => Math.round(clamp(x) * 100) / 100), o: [(p[10].x + p[152].x) / 2, (p[10].y + p[152].y) / 2, hypot((p[454].x - p[234].x) * w, p[454].y - p[234].y) / 2 / w, haut / 2, hypot(((p[13].x + p[14].x) / 2 - p[10].x) * w, (p[13].y + p[14].y) / 2 - p[10].y) / haut, a].map((x) => Math.round(x * 1000) / 1000) };
    } catch {
      return null;
    }
  },
};
function lire(l: Lecteur, film: HTMLVideoElement, t: number): Regard {
  if (vif?.quoi === "corps") {
    const w = film.videoWidth / film.videoHeight, p = (l as PoseLandmarker).detectForVideo(film, t).landmarks[0];
    return { face: null, mains: [], signes: [], corps: p ? p.map((q) => ({ x: q.x * w, y: q.y, v: q.visibility ?? 1 })) : null };
  }
  if (vif?.quoi === "mains") {
    const w = film.videoWidth / film.videoHeight, mains = (l as HandLandmarker).detectForVideo(film, t).landmarks;
    return { face: null, mains, signes: lisMains(mains.map((h) => h.map((p) => ({ x: p.x * w, y: p.y })))) };
  }
  const r = (l as FaceLandmarker).detectForVideo(film, t), p = r.faceLandmarks[0], b = r.faceBlendshapes[0]?.categories;
  if (!p || !b) return { face: null, mains: [], signes: [] };
  const w = film.videoWidth / film.videoHeight, v = (n: string) => b.find((c) => c.categoryName === n)?.score ?? 0, [a, z] = [p[234], p[454]], haut = hypot((p[10].x - p[152].x) * w, p[10].y - p[152].y) || 1;
  // The lips themselves: a mouth held wide open is not always so for the machine. Teeth alone do not count.
  const levres = hypot((p[13].x - p[14].x) * w, p[13].y - p[14].y) / haut;
  return { mains: [], signes: [], face: { x: 1 - p[1].x, y: p[1].y, o: clamp(Math.max(v("jawOpen") * 1.3, (levres - 0.05) * 4.2)), c: Math.min(v("eyeBlinkLeft"), v("eyeBlinkRight")), s: (v("mouthSmileLeft") + v("mouthSmileRight")) / 2, l: clamp((z.x + a.x - 2 * p[1].x) / (z.x - a.x || 1), -1, 1), b: Math.max(v("browInnerUp"), (v("browOuterUpLeft") + v("browOuterUpRight")) / 2), w: clamp((v("eyeWideLeft") + v("eyeWideRight")) * 0.8), nez: { x: p[1].x, y: p[1].y }, large: hypot((a.x - z.x) * w, a.y - z.y), penche: Math.atan2(z.y - a.y, (z.x - a.x) * w) } };
}
