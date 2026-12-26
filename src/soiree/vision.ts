// What a telephone sees: a face, or hands, measured on the spot. Not one picture leaves it.
import type { FaceLandmarker, HandLandmarker } from "@mediapipe/tasks-vision";
import moteur from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
import mainsUrl from "./oeil/mains.bin?url";
import visageUrl from "./oeil/visage.bin?url";
import visionUrl from "./oeil/vision.bin?url";
import { clamp, hypot } from "./pinceau";
import { lisMains, type Point, type Vu } from "./signes";

export type Quoi = "visage" | "mains";
/** What was measured in a face: where it is, seen in a mirror; mouth, eyelids, smile, 0..1. */
export interface Face {
  x: number;
  y: number;
  o: number;
  c: number;
  s: number;
  /** For the beak: the nose, the width of the face, how it leans. In the picture, not in the mirror. */
  nez: Point;
  large: number;
  penche: number;
}
const POIDS: Record<string, number> = { [visionUrl]: 3.82e6, [visageUrl]: 3.76e6, [mainsUrl]: 7.82e6 }, MODELE: Record<Quoi, string> = { visage: visageUrl, mains: mainsUrl };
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
let wasm = "", vif: { quoi: Quoi; l: FaceLandmarker | HandLandmarker } | null = null;
/** Reads faces, or hands. `pas`: how far the loading is, 0..1. */
async function lecteur(quoi: Quoi, pas: (u: number) => void) {
  if (vif?.quoi === quoi) return vif.l;
  const urls = wasm ? [MODELE[quoi]] : [visionUrl, MODELE[quoi]], got = urls.map(() => 0), all = urls.reduce((n, u) => n + POIDS[u], 0);
  const [parts, { FaceLandmarker, HandLandmarker }] = await Promise.all([Promise.all(urls.map((u, i) => apporte(u, (n) => ((got[i] = n), pas(clamp(got.reduce((a, b) => a + b, 0) / all)))))), import("@mediapipe/tasks-vision")]);
  if (!wasm) {
    const clair = new Response(new Blob([parts[0] as BlobPart]).stream().pipeThrough(new DecompressionStream("gzip")));
    wasm = URL.createObjectURL(new Blob([await clair.arrayBuffer()], { type: "application/wasm" }));
  }
  // One at a time: a telephone has other things to remember.
  vif?.l.close();
  vif = null;
  const fil = { wasmLoaderPath: moteur, wasmBinaryPath: wasm }, base = { baseOptions: { modelAssetBuffer: parts[parts.length - 1], delegate: "CPU" as const }, runningMode: "VIDEO" as const };
  const l = quoi === "visage" ? await FaceLandmarker.createFromOptions(fil, { ...base, numFaces: 1, outputFaceBlendshapes: true }) : await HandLandmarker.createFromOptions(fil, { ...base, numHands: 2, minHandDetectionConfidence: 0.45, minTrackingConfidence: 0.45 });
  vif = { quoi, l };
  return l;
}
export interface Regard {
  face: Face | null;
  mains: Point[][];
  signes: Vu[];
}
/** The camera of the page, and what is read in it, some fifteen times a second. */
export class Oeil {
  private flux: MediaStream | null = null;
  private fini = false;
  private film: HTMLVideoElement;
  constructor(film: HTMLVideoElement) {
    this.film = film;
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
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } }, audio: false });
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
function lire(l: FaceLandmarker | HandLandmarker, film: HTMLVideoElement, t: number): Regard {
  if (vif?.quoi === "mains") {
    const w = film.videoWidth / film.videoHeight, mains = (l as HandLandmarker).detectForVideo(film, t).landmarks;
    return { face: null, mains, signes: lisMains(mains.map((h) => h.map((p) => ({ x: p.x * w, y: p.y })))) };
  }
  const r = (l as FaceLandmarker).detectForVideo(film, t), p = r.faceLandmarks[0], b = r.faceBlendshapes[0]?.categories;
  if (!p || !b) return { face: null, mains: [], signes: [] };
  const w = film.videoWidth / film.videoHeight, v = (n: string) => b.find((c) => c.categoryName === n)?.score ?? 0, [a, z] = [p[234], p[454]], haut = hypot((p[10].x - p[152].x) * w, p[10].y - p[152].y) || 1;
  // The lips themselves: a mouth held wide open is not always so for the machine. Teeth alone do not count.
  const levres = hypot((p[13].x - p[14].x) * w, p[13].y - p[14].y) / haut;
  return { mains: [], signes: [], face: { x: 1 - p[1].x, y: p[1].y, o: clamp(Math.max(v("jawOpen") * 1.3, (levres - 0.05) * 4.2)), c: Math.min(v("eyeBlinkLeft"), v("eyeBlinkRight")), s: (v("mouthSmileLeft") + v("mouthSmileRight")) / 2, nez: { x: p[1].x, y: p[1].y }, large: hypot((a.x - z.x) * w, a.y - z.y), penche: Math.atan2(z.y - a.y, (z.x - a.x) * w) } };
}
