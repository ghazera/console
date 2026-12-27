// Patrick. He was in a garden. He is not any more.
import { abs, back, clamp, cos, floor, max, PI, random, sin, smooth, TAU, type G } from "./pinceau";
import { forme, INK, pave, rond, trait } from "./traits";

/** What he does between two blinks: he never says why. */
export const POSES = ["droit", "tasse", "chaussette", "telephone", "slip", "saucisson", "plumes", "couche", "envers", "deux", "voile", "pancarte", "danse", "geant"] as const;
export type Pose = (typeof POSES)[number];
/** On the ground at (x, y), `h` tall with his hat. `peur`: he has seen something worse than himself; `bouche`: 0..1, wide open. */
export function nain(g: G, x: number, y: number, h: number, t: number, o: { pose?: Pose; oeil?: number; peur?: number; bouche?: number; dort?: boolean; mot?: string } = {}) {
  const p = o.pose ?? "droit", s = h / 300;
  g.save(), g.translate(x, y);
  if (p === "deux") {
    nain(g, -h * 0.24, 0, h, t, { ...o, pose: "droit" }), nain(g, h * 0.24, 0, h * 0.96, t + 2, { ...o, pose: "droit", oeil: -(o.oeil ?? 0) });
    return g.restore();
  }
  g.fillStyle = "rgba(0,0,0,.4)", g.beginPath(), g.ellipse(0, 0, h * 0.24, h * 0.045, 0, 0, TAU), g.fill();
  if (p === "geant") g.scale(1.5, 1.5);
  if (p === "couche") g.translate(-h * 0.42, -h * 0.13), g.rotate(PI / 2 - 0.05), g.translate(0, 0);
  if (p === "envers") g.translate(0, -h), g.rotate(PI);
  g.scale(s, s);
  if (p === "danse") g.rotate(0.14 * sin(t * 6));
  g.lineCap = g.lineJoin = "round";
  // Boots, trousers, coat.
  for (const k of [-1, 1]) pave(g, "#2a1c22", k * 30 - 26, -26, 52, 26, 12), pave(g, "#4b3a2a", k * 26 - 20, -62, 40, 42, 10);
  forme(g, "#1d4f8a", -58, -54, 58, -54, 48, -152, -48, -152), forme(g, "#2a68b0", -58, -54, -8, -54, -10, -152, -48, -152);
  pave(g, "#2a1c22", -60, -88, 120, 17, 5), pave(g, "#ffcf3f", -14, -92, 28, 25, 5), pave(g, "#2a1c22", -7, -86, 14, 13, 3);
  // The arms: at his sides, unless he holds something.
  const bras = (k: number, mx: number, my: number) => (trait(g, "#184274", 27, k * 45, -138, k * 66, -110, mx, my), rond(g, "#f2b592", mx, my, 15));
  const tient = p === "tasse" || p === "chaussette" || p === "telephone" || p === "saucisson" || p === "pancarte";
  bras(-1, -62, -76);
  if (p === "danse") bras(1, 78, -196 + 12 * sin(t * 12));
  else if (!tient) bras(1, 62, -76);
  // The face: a smile painted once and for all.
  rond(g, "#f2b592", 0, -176, 46, 42);
  if (p === "plumes") for (let i = -4; i < 5; i++) g.save(), g.translate(i * 14, -138), g.rotate(i * 0.24 + 0.05 * sin(t * 3 + i)), rond(g, i % 2 ? "#ff5480" : "#ff8fb0", 0, 24, 13, 34), g.restore();
  else {
    g.fillStyle = "#f4efe6", g.beginPath(), g.moveTo(-48, -182), g.bezierCurveTo(-62, -118, -30, -84, 0, -66 + 3 * sin(t * 1.3)), g.bezierCurveTo(30, -84, 62, -118, 48, -182), g.bezierCurveTo(30, -160, -30, -160, -48, -182), g.fill();
    g.strokeStyle = "#d8d0c2", (g.lineWidth = 3);
    for (const [a, b] of [[-24, 30], [0, 44], [24, 30]]) g.beginPath(), g.moveTo(a, -140), g.quadraticCurveTo(a * 0.9 + 4, -120, a * 0.6, -140 + b), g.stroke();
  }
  const b = o.bouche ?? 0, e = (o.oeil ?? 0) * 6, q = o.peur ?? 0;
  if (b > 0.05) rond(g, "#4a0f1c", 0, -152 + b * 12, 13 + b * 9, 5 + b * 26), forme(g, "#fffaf0", -10, -158, 10, -158, 7, -150, -7, -150);
  else if (q) trait(g, "#8a2f3a", 5, -14, -150, -7, -155, 0, -150, 7, -155, 14, -150);
  else (g.strokeStyle = "#8a2f3a"), (g.lineWidth = 5), g.beginPath(), g.arc(0, -167, 20, 0.35, PI - 0.35), g.stroke();
  rond(g, "#e88f78", 0, -172, 13, 11), rond(g, "rgba(230,90,90,.4)", -30, -168, 11, 8), rond(g, "rgba(230,90,90,.4)", 30, -168, 11, 8);
  for (const k of [-1, 1]) {
    if (o.dort) (g.strokeStyle = INK), (g.lineWidth = 4), g.beginPath(), g.arc(k * 19, -192, 9, 0.2, PI - 0.2), g.stroke();
    // They shine, and they never close.
    else rond(g, "#fffdf6", k * 19, -192, 12 + q * 5, 13 + q * 6), rond(g, "#22506e", k * 19 + e, -191, 7 - q * 3), rond(g, INK, k * 19 + e, -191, 4 - q), rond(g, "#fff", k * 19 + e - 2.5, -194, 2.2);
    trait(g, "#e6dfd2", 7, k * 8, -209 - q * 8, k * 30, -207 - q * 14);
  }
  // The hat, or what replaces it.
  if (p === "slip") {
    forme(g, "#fffaf0", -62, -232, 62, -232, 54, -204, 24, -202, 0, -178, -24, -202, -54, -204), pave(g, "#ff5d8f", -63, -240, 126, 13, 5);
    for (const [a, c] of [[-26, -218], [6, -212], [34, -220]]) rond(g, "#ff8fb0", a, c, 5);
  } else {
    g.fillStyle = p === "plumes" ? "#ff5d8f" : "#c92a3a", g.beginPath(), g.moveTo(-54, -204), g.quadraticCurveTo(-30, -262, 8 + 3 * sin(t * 1.7), -300), g.quadraticCurveTo(30, -250, 54, -204), g.quadraticCurveTo(0, -222, -54, -204), g.fill();
    g.fillStyle = "rgba(255,255,255,.16)", g.beginPath(), g.moveTo(-40, -210), g.quadraticCurveTo(-20, -258, 6, -292), g.quadraticCurveTo(-8, -250, -14, -214), g.fill();
  }
  if (p === "voile") g.globalAlpha *= 0.82, forme(g, "#fffaf0", -52, -226, 4, -308, 52, -226, 74, -60, 52, -92, 50, -190, -50, -190, -52, -92, -74, -60), (g.globalAlpha /= 0.82), [-20, 4, 28].forEach((a) => rond(g, "#ffd7e2", a, -244 - (28 - abs(a)) * 0.6, 9));
  if (tient) bras(1, p === "telephone" ? 48 : 74, p === "telephone" ? -172 : -132);
  if (p === "tasse") pave(g, "#fffaf0", 58, -168, 40, 32, 7), trait(g, "#fffaf0", 6, 98, -160, 110, -154, 98, -144), rond(g, "rgba(255,255,255,.3)", 78, -188 - 6 * sin(t * 2), 8, 14);
  if (p === "chaussette") forme(g, "#ff9f1c", 64, -146, 88, -146, 88, -92, 122, -80, 118, -58, 66, -66), forme(g, "#fffaf0", 64, -146, 88, -146, 88, -134, 64, -134), forme(g, "#2ec4a6", 64, -116, 88, -116, 88, -104, 64, -104);
  if (p === "telephone") pave(g, "#2b2b36", 38, -212, 19, 48, 5), pave(g, "#9fe8ff", 41, -207, 13, 36, 3);
  if (p === "saucisson") g.save(), g.translate(78, -142), g.rotate(-0.7), pave(g, "#8a3a30", -14, -56, 28, 74, 14), rond(g, "#c9695a", 0, -54, 13, 8), [[-5, -30], [5, -14], [-3, 2]].forEach(([a, c]) => rond(g, "#e8b0a0", a, c, 3.4)), g.restore();
  if (p === "pancarte") trait(g, "#8a5a2a", 9, 74, -40, 74, -210), pave(g, "#fff1c9", 16, -286, 128, 82, 8), (g.fillStyle = INK), (g.font = "26px Shrikhand, serif"), (g.textAlign = "center"), (g.textBaseline = "middle"), g.fillText(o.mot ?? "Coucou", 80, -244, 114);
  g.restore();
}
/** Those who come up behind: seen from the shoulders up, centred on the face. */
export const SPECTRES = 6;
export function spectre(g: G, qui: number, x: number, y: number, r: number, t: number, bouche = 0) {
  g.save(), g.translate(x, y);
  const k = r / 100;
  if (qui === 0) return nain(g, 0, r * 1.75, r * 3, t, { bouche }), g.restore();
  g.scale(k, k), g.lineCap = g.lineJoin = "round";
  if (qui === 1) {
    // A sheet, and the sunglasses he died in.
    g.fillStyle = "#f3f1ff", g.beginPath(), g.moveTo(-96, 170), g.bezierCurveTo(-110, -20, -92, -112, 0, -112), g.bezierCurveTo(92, -112, 110, -20, 96, 170);
    for (let i = 0; i < 5; i++) g.quadraticCurveTo(77 - i * 38, 196 + 8 * sin(t * 3 + i), 58 - i * 38, 168);
    g.fill(), pave(g, INK, -62, -46, 54, 34, 12), pave(g, INK, 8, -46, 54, 34, 12), trait(g, INK, 7, -10, -34, 10, -34), rond(g, "rgba(255,255,255,.5)", -46, -38, 8, 5), rond(g, "rgba(255,255,255,.5)", 24, -38, 8, 5), rond(g, "#3a2a52", 0, 24 + bouche * 14, 17 + bouche * 14, 11 + bouche * 40);
  } else if (qui === 2) {
    // A hand, much too long, that only wants to tidy your hair.
    trait(g, "#8fae8a", 54, 0, 190, 6 + 8 * sin(t * 2), 40);
    for (let i = 0; i < 5; i++) { const a = -1.15 + i * 0.52 + 0.08 * sin(t * 5 + i), l = (i === 0 || i === 4 ? 84 : 118) * (1 + 0.12 * bouche); trait(g, "#8fae8a", 25, sin(a) * 26, 26 - cos(a) * 20, sin(a) * l * 0.62, 20 - cos(a) * l * 0.66, sin(a * 0.75) * l, 12 - cos(a * 0.75) * l), rond(g, "#e2343f", sin(a * 0.75) * l, 8 - cos(a * 0.75) * l, 10, 15, a * 0.75); }
    rond(g, "#9dbd97", 2, 22, 46, 42);
  } else if (qui === 3) {
    // The bat has hung itself the wrong way up.
    for (const s of [-1, 1]) g.save(), g.scale(s, 1), g.rotate(0.2 * sin(t * 9)), forme(g, "#4a3560", 24, -20, 150, -70, 128, -14, 150, 34, 104, 20, 92, 62, 58, 30, 26, 44), g.restore();
    rond(g, "#6a4a86", 0, 0, 56, 62), forme(g, "#6a4a86", -48, -34, -36, -96, -8, -56), forme(g, "#6a4a86", 48, -34, 36, -96, 8, -56), rond(g, "#fff", -20, -12, 17), rond(g, "#fff", 20, -12, 17), rond(g, INK, -16, -10, 7), rond(g, INK, 16, -10, 7), rond(g, "#2a1430", 0, 28, 20, 8 + 22 * bouche), forme(g, "#fff", -13, 22, -5, 22, -9, 37), forme(g, "#fff", 13, 22, 5, 22, 9, 37);
  } else if (qui === 4) {
    // Somebody's grandmother, from the portrait upstairs.
    rond(g, "#d7d3e6", 0, -92, 42, 36), rond(g, "#e4e0f2", 0, -30, 78, 82), rond(g, "#cfcade", 0, 0, 62, 70), rond(g, "#f0d9cf", 0, -4, 55, 64);
    for (const s of [-1, 1]) (g.strokeStyle = "#7a5a2a"), (g.lineWidth = 6), g.beginPath(), g.arc(s * 24, -14, 19, 0, TAU), g.stroke(), rond(g, "#fffdf6", s * 24, -14, 16), rond(g, INK, s * 24, -12, 5);
    trait(g, "#7a5a2a", 5, -6, -16, 6, -16), rond(g, "#7a2a3a", 0, 32, 16 + 6 * bouche, 5 + 30 * bouche), pave(g, "#5a3f7a", -96, 78, 192, 110, 40), rond(g, "#ffcf3f", 0, 88, 11);
  } else {
    // The one from the cellar, all teeth and good will.
    rond(g, "#33523f", 0, 20, 92, 104), forme(g, "#fff1c9", -58, -62, -84, -122, -26, -80), forme(g, "#fff1c9", 58, -62, 84, -122, 26, -80);
    [[-34, -20, 20], [30, -26, 26], [0, -58, 13]].forEach(([a, b, c], i) => (rond(g, "#ffe36b", a, b, c), rond(g, INK, a + 3 * sin(t * 2 + i), b, c * 0.42)));
    rond(g, "#1a0a14", 0, 46, 54, 20 + 34 * bouche);
    for (let i = 0; i < 6; i++) forme(g, "#fffaf0", -46 + i * 16, 34 - 12 * bouche, -34 + i * 16, 34 - 12 * bouche, -40 + i * 16, 52 - 10 * bouche);
  }
  g.restore();
}
/** Straight at the eyes, then a joke. `u`: seconds since. */
export function surgit(g: G, qui: number, u: number, t: number) {
  const k = back(clamp(u * 5)), s = u < 0.5 ? (random() - 0.5) * 60 * (1 - u * 2) : 0;
  g.fillStyle = floor(u * 22) % 2 && u < 0.35 ? "#fff" : "#12040f", g.fillRect(0, 0, 1600, 900);
  g.fillStyle = `rgba(200,20,40,${0.5 * (1 - smooth(u))})`, g.fillRect(0, 0, 1600, 900);
  spectre(g, qui, 800 + s, 470 + s * 0.6, max(1, 330 * k + 40 * smooth(u)), t, clamp(u * 6) * (0.75 + 0.25 * sin(t * 40)));
}
