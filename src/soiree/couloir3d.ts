// A corridor in three dimensions, with very little: walls, doors, lamps, people. One metre is one metre.
import { D, H, L, W, type Contenu, type Porte } from "./couloir-plan";
import { image } from "./maison-dessin";
import { abs, cos, floor, max, min, PI, random, sin, TAU, type G } from "./pinceau";

type V3 = readonly [number, number, number];
const N = 17, W2 = W / 2, LAMPES = 8;
const VS = `attribute vec3 p,n;attribute vec2 u;attribute vec4 c;attribute vec2 b;attribute vec3 m;uniform mat4 vp;uniform vec3 o;varying vec3 P,Q;varying vec2 U,B;varying vec4 C;varying vec3 M;
void main(){P=p+o;Q=n;U=u;C=c;B=b;M=m;gl_Position=vp*vec4(P,1.);}`;
const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 P,Q;varying vec2 U,B;varying vec4 C;varying vec3 M;uniform sampler2D t;uniform vec3 e,fc;uniform vec4 lp[${LAMPES}];uniform vec3 lc[${LAMPES}];uniform float fd,am,ex,nl;
float y(vec2 u){return dot(texture2D(t,u).rgb,vec3(.33));}
void main(){vec4 s=texture2D(t,U);if(s.a<.02)discard;vec3 a=s.rgb/s.a;a*=a*C.rgb;vec3 n=normalize(Q);
if(M.x>0.){vec3 T=abs(n.y)>.5?vec3(1.,0.,0.):normalize(vec3(n.z,0.,-n.x)),K=cross(n,T);float h=y(U);n=normalize(n+M.x*((h-y(U+vec2(.0016,0.)))*T+(h-y(U+vec2(0.,.0016)))*K));}
vec3 v=e-P;float d=length(v);v/=d;vec3 l=vec3(am),r=vec3(0.);
for(int i=0;i<${LAMPES};i++){if(float(i)>=nl)break;vec3 k=lp[i].xyz-P;float q=length(k);k/=q;float f=max(0.,1.-q*q*lp[i].w);f=f*f/(q*q+.14);float g=M.z>0.?.3:max(0.,dot(n,k)*.92+.08);l+=lc[i]*f*g;if(M.y>0.)r+=lc[i]*f*M.y*pow(max(0.,dot(n,normalize(k+v))),48.);}
float o=.34+.66*smoothstep(0.,.5,B.x)*(.5+.5*smoothstep(0.,.42,B.y));
vec3 z=a*l*o*(1.-C.a)+r*o+a*C.a*2.6;z=mix(fc,z,exp(-d*fd));z*=ex;z=z*(1.+z*.08)/(1.+z);gl_FragColor=vec4(sqrt(z)*s.a,s.a);}`;
/** What a face is made of: colour, light of its own, relief, shine; `plat`: a picture, lit the same from everywhere. */
interface Matiere { col?: V3; lum?: number; bosse?: number; brille?: number; plat?: boolean }
type Lots = Map<string, number[]>;
export interface Corps { image: string; x: number; z: number; h: number; y?: number; ombre?: number; col?: number }
export interface Vue3 { x: number; y: number; z: number; cap: number; pente: number; roulis: number; /** Vertical, radians. */ champ: number }
const POT = (n: number) => 2 ** Math.round(Math.log2(n));
const toile = (w: number, h: number, peins: (g: G) => void) => { const c = document.createElement("canvas"); (c.width = w), (c.height = h), peins(c.getContext("2d")!); return c; };
const police = (g: G, k: number, s = "'Archivo Variable', sans-serif", p = 700) => ((g.font = `${p} ${k}px ${s}`), (g.textAlign = "center"), (g.textBaseline = "middle"));

export class Couloir3D {
  readonly canvas = document.createElement("canvas");
  private gl: WebGLRenderingContext;
  private prog: WebGLProgram;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private tex = new Map<string, { t: WebGLTexture; w: number; h: number }>();
  private fixes: { tex: string; buf: WebGLBuffer; n: number }[][] = [[], []];
  private vif: WebGLBuffer;
  private aniso = 0;
  mort = false;
  private c: Contenu;
  private ref: Contenu;
  etage = 5;
  /** The last corridor: light at the end. */
  sortie = false;
  /** How strong each lamp is, now: 0..1. */
  force: number[] = [];
  jour = 1;
  constructor(ref: Contenu) {
    const gl = this.canvas.getContext("webgl", { alpha: false, antialias: true, powerPreference: "high-performance" });
    if (!gl) throw new Error("webgl");
    (this.gl = gl), (this.c = this.ref = ref);
    this.canvas.addEventListener("webglcontextlost", () => (this.mort = true));
    const sh = (k: number, s: string) => { const x = gl.createShader(k)!; gl.shaderSource(x, s), gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) ?? "shader"); return x; };
    const p = (this.prog = gl.createProgram()!);
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)), gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS));
    ["p", "n", "u", "c", "b", "m"].forEach((a, i) => gl.bindAttribLocation(p, i, a));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link");
    for (const n of ["vp", "o", "t", "e", "fc", "lp", "lc", "fd", "am", "ex", "nl"]) this.u[n] = gl.getUniformLocation(p, n);
    this.vif = gl.createBuffer()!;
    const an = gl.getExtension("EXT_texture_filter_anisotropic");
    if (an) (this.aniso = an.TEXTURE_MAX_ANISOTROPY_EXT), gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
    this.taille(false);
  }
  /** Fewer points for a wall that is out of breath. */
  taille(leger: boolean) {
    const w = leger ? 640 : 1120, h = (w * 9) / 16;
    if (this.canvas.width !== w) (this.canvas.width = w), (this.canvas.height = h);
  }
  // --- Pictures --------------------------------------------------------------------------------
  private pose(n: string, src: TexImageSource & { width: number; height: number }, repete = false) {
    const { gl } = this, old = this.tex.get(n), t = old?.t ?? gl.createTexture()!, w = min(1024, POT(src.width)), h = min(1024, POT(src.height));
    const s = src.width === w && src.height === h ? src : toile(w, h, (g) => g.drawImage(src as CanvasImageSource, 0, 0, w, h));
    gl.bindTexture(gl.TEXTURE_2D, t), gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true), gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s), gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR), gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repete ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE), gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repete ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE);
    if (this.aniso) gl.texParameterf(gl.TEXTURE_2D, this.aniso, 8);
    this.tex.set(n, { t, w: src.width, h: src.height });
  }
  /** The texture of this name: a picture that was loaded, or something drawn the first time it is needed. */
  private prend(n: string): { t: WebGLTexture; w: number; h: number } {
    const deja = this.tex.get(n);
    if (deja) return deja;
    const [k, a = "", b = ""] = n.split(":");
    if (k === "blanc") this.pose(n, toile(4, 4, (g) => ((g.fillStyle = "#fff"), g.fillRect(0, 0, 4, 4))));
    else if (k === "plafond") this.pose(n, toile(512, 512, (g) => {
      (g.fillStyle = "#cfc8b6"), g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 90; i++) { const x = random() * 512, y = random() * 512, r = 20 + random() * 90, l = g.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, `rgba(70,56,36,${0.03 + random() * 0.05})`), l.addColorStop(1, "rgba(70,56,36,0)"), (g.fillStyle = l), g.fillRect(x - r, y - r, 2 * r, 2 * r); }
      for (let i = 0; i < 2600; i++) (g.fillStyle = random() < 0.5 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.05)"), g.fillRect(random() * 512, random() * 512, 2, 2);
    }), true);
    else if (k === "ombre" || k === "halo") this.pose(n, toile(128, 128, (g) => { const l = g.createRadialGradient(64, 64, 2, 64, 64, 63), q = k === "halo" ? "255,255,255" : "0,0,0"; l.addColorStop(0, `rgba(${q},${k === "halo" ? 0.5 : 0.8})`), l.addColorStop(0.4, `rgba(${q},${k === "halo" ? 0.14 : 0.45})`), l.addColorStop(1, `rgba(${q},0)`), (g.fillStyle = l), g.fillRect(0, 0, 128, 128); }));
    else if (k === "numero") this.pose(n, toile(128, 64, (g) => { const l = g.createLinearGradient(0, 0, 0, 64); l.addColorStop(0, "#d9bd78"), l.addColorStop(1, "#8f7236"), (g.fillStyle = l), g.fillRect(0, 0, 128, 64), (g.strokeStyle = "rgba(40,24,6,.6)"), (g.lineWidth = 3), g.strokeRect(5, 5, 118, 54), (g.fillStyle = "#1c1206"), police(g, 46, "Georgia, serif", 700), g.fillText(a, 64, 34); }));
    else if (k === "mot") this.pose(n, toile(128, 256, (g) => {
      (g.fillStyle = "#c9bfa4"), g.fillRect(0, 0, 128, 256), (g.fillStyle = "#1a140c"), g.beginPath(), g.arc(64, 34, 20, 0, TAU), g.fill(), (g.fillStyle = a === "AIDEZ-MOI" ? "#5a1410" : "#1d1812");
      if (a === "AIDEZ-MOI") police(g, 38, "'Comic Neue', cursive, serif", 700), g.save(), g.translate(64, 150), g.rotate(-0.1), g.fillText("AIDEZ", 0, -24), g.fillText("MOI", 0, 26), g.restore();
      else police(g, 25, "Georgia, serif", 600), ["Ne pas", "déranger"].forEach((x, i) => g.fillText(x, 64, 128 + i * 34)), g.fillRect(24, 196, 80, 2);
    }));
    else if (k === "sortie") this.pose(n, toile(512, 160, (g) => {
      (g.fillStyle = "#0c4a30"), g.fillRect(0, 0, 512, 160), (g.strokeStyle = "#cfeedd"), (g.lineWidth = 6), g.strokeRect(10, 10, 492, 140), (g.fillStyle = "#e9fff2"), police(g, 84), g.fillText(a, 206, 86, 330);
      g.translate(430, 80), b === "1" && g.rotate(PI / 2), g.beginPath(), g.moveTo(-44, -13), g.lineTo(6, -13), g.lineTo(6, -36), g.lineTo(46, 0), g.lineTo(6, 36), g.lineTo(6, 13), g.lineTo(-44, 13), g.fill();
    }));
    else if (k === "etage") this.pose(n, toile(512, 512, (g) => {
      const l = g.createLinearGradient(0, 0, 512, 512); l.addColorStop(0, "#2b231a"), l.addColorStop(1, "#15110c"), (g.fillStyle = l), g.fillRect(0, 0, 512, 512), (g.strokeStyle = "#b08d4a"), (g.lineWidth = 12), g.strokeRect(22, 22, 468, 468), (g.lineWidth = 3), g.strokeRect(40, 40, 432, 432), (g.fillStyle = "#e2c98c");
      police(g, 46, "Georgia, serif", 400), g.fillText(a === "0" ? "REZ-DE-CHAUSSÉE" : "ÉTAGE", 256, 98, 400), police(g, a === "0" ? 210 : 300, "Georgia, serif", 700), g.fillText(a === "0" ? "RDC" : a, 256, 286, 400);
    }));
    else if (k === "cadre") this.pose(n, toile(256, 340, (g) => {
      const l = g.createRadialGradient(128, 140, 20, 128, 170, 240); l.addColorStop(0, "#94866c"), l.addColorStop(1, "#2a231a"), (g.fillStyle = l), g.fillRect(0, 0, 256, 340);
      if (b !== "vide") { const i = image(`${a}-${b}`); if (i) { const h = 330, w = (h * i.width) / i.height; g.filter = "sepia(.45) saturate(.7)", g.drawImage(i, 128 - w / 2, 340 - h, w, h), (g.filter = "none"); } }
      (g.fillStyle = "rgba(60,40,10,.16)"), g.fillRect(0, 0, 256, 340); const v = g.createRadialGradient(128, 150, 90, 128, 170, 230); v.addColorStop(0, "rgba(10,6,2,0)"), v.addColorStop(1, "rgba(10,6,2,.75)"), (g.fillStyle = v), g.fillRect(0, 0, 256, 340);
    }));
    else if (k === "pied") this.pose(n, toile(64, 128, (g) => { (g.fillStyle = "rgba(4,6,8,.78)"), g.beginPath(), g.ellipse(32, 100, 13, 17, 0, 0, TAU), g.ellipse(34, 58, 11, 26, 0.12, 0, TAU), g.ellipse(33, 38, 18, 15, 0, 0, TAU), g.fill(); for (let i = 0; i < 5; i++) g.beginPath(), g.ellipse(15 + i * 8.4, 17 + (i - 1.2) ** 2 * 1.6, 4.6 - i * 0.4, 6 - i * 0.5, 0, 0, TAU), g.fill(); }));
    else if (k === "tache") this.pose(n, toile(256, 256, (g) => { for (let i = 0; i < 40; i++) { const q = random() * TAU, d = random() ** 1.6 * 78, r = 18 + random() * 38, x = 128 + d * cos(q), y = 128 + d * sin(q), l = g.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, "rgba(38,8,4,.34)"), l.addColorStop(0.75, "rgba(46,12,6,.22)"), l.addColorStop(1, "rgba(38,8,4,0)"), (g.fillStyle = l), g.fillRect(0, 0, 256, 256); } }));
    else if (k === "pendule") this.heure(n, a, 0);
    else { const i = image(k); if (!i) return this.prend("blanc"); this.pose(n, i, k.startsWith("mur") || k.startsWith("sol") || k.startsWith("moquette")); }
    return this.tex.get(n)!;
  }
  private heure(n: string, quoi: string, t: number) {
    const s = quoi === "envers" ? -t : t, S = floor(s), m = 137 + S / 60;
    this.pose(n, toile(256, 256, (g) => {
      g.translate(128, 128), (g.fillStyle = "#2a1c10"), g.beginPath(), g.arc(0, 0, 126, 0, TAU), g.fill(), (g.fillStyle = "#b8923e"), g.beginPath(), g.arc(0, 0, 116, 0, TAU), g.fill(), (g.fillStyle = "#e9e0c8"), g.beginPath(), g.arc(0, 0, 106, 0, TAU), g.fill(), (g.fillStyle = g.strokeStyle = "#1c140a"), police(g, 26, "Georgia, serif", 700);
      for (let i = 1; i < 13; i++) g.fillText(String(i), 84 * sin((i * TAU) / 12), -84 * cos((i * TAU) / 12));
      if (quoi !== "sans") for (const [a, l, w] of [[(m / 720) * TAU, 52, 9], [(m / 60) * TAU, 80, 6], [(S / 60) * TAU, 90, 2.5]]) (g.lineWidth = w), (g.lineCap = "round"), g.beginPath(), g.moveTo(-10 * sin(a), 10 * cos(a)), g.lineTo(l * sin(a), -l * cos(a)), g.stroke();
      g.beginPath(), g.arc(0, 0, 7, 0, TAU), g.fill();
    }));
  }
  // --- Shapes ----------------------------------------------------------------------------------
  private lot(l: Lots, n: string) { let x = l.get(n); if (!x) l.set(n, (x = [])); return x; }
  /** Four corners: bottom left, bottom right, top right, top left, as one looks at it. */
  private face(l: Lots, tex: string, P: readonly [V3, V3, V3, V3], n: V3, uv: readonly [number, number, number, number], m: Matiere = {}, b?: readonly [number, number][]) {
    const v = this.lot(l, tex), c = m.col ?? [1, 1, 1], U = [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]];
    for (const i of [0, 1, 2, 0, 2, 3]) v.push(...P[i], ...n, U[i][0], U[i][1], ...c, m.lum ?? 0, ...(b ? b[i] : [9, 9]), m.bosse ?? 0, m.brille ?? 0, m.plat ? 1 : 0);
  }
  /** A piece of wall, from its left to its right as seen from inside. */
  private mur(l: Lots, tex: string, a: readonly [number, number], b: readonly [number, number], y0: number, y1: number, h: number, m: Matiere) {
    const dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz), n: V3 = [-dz / d, 0, dx / d], q = abs(dx) > abs(dz) ? a[0] : a[1], k = abs(dx) > abs(dz) ? dx : dz;
    this.face(l, tex, [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], n, [q / H, y0 / H, (q + k) / H, min(1, y1 / H)], m, [[y0, h - y0], [y0, h - y0], [y1, h - y1], [y1, h - y1]].map(([p, q2]) => [min(p + 0.06, 9), q2 + 0.05]) as [number, number][]);
  }
  private boite(l: Lots, tex: string, a: V3, b: V3, m: Matiere, uv: readonly [number, number, number, number] = [0.01, 0, 0.07, 1]) {
    const [x0, y0, z0] = [min(a[0], b[0]), min(a[1], b[1]), min(a[2], b[2])], [x1, y1, z1] = [max(a[0], b[0]), max(a[1], b[1]), max(a[2], b[2])], f = (P: [V3, V3, V3, V3], n: V3) => this.face(l, tex, P, n, uv, m);
    f([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1]), f([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1]);
    f([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0]), f([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0]);
    f([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0]), f([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0]);
  }
  /** Something turned on a lathe: [radius, height] from bottom to top. */
  private tour(l: Lots, tex: string, c: V3, prof: readonly (readonly [number, number])[], m: Matiere, n = 14, axe?: V3) {
    const p = (r: number, h: number, a: number): V3 => { const x = r * cos(a), z = r * sin(a); if (!axe) return [c[0] + x, c[1] + h, c[2] + z]; const t: V3 = [-axe[2], 0, axe[0]]; return [c[0] + axe[0] * h + t[0] * x, c[1] + z, c[2] + axe[2] * h + t[2] * x]; };
    for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, b = ((i + 1) / n) * TAU, [r0, h0] = prof[j], [r1, h1] = prof[j + 1], A = p(r0, h0, b), B = p(r0, h0, a), C = p(r1, h1, a), E = p(r1, h1, b), o = p(0, (h0 + h1) / 2, 0), k = (a + b) / 2, q = p((r0 + r1) / 2 || 0.01, (h0 + h1) / 2, k), d = r1 - r0, e = h1 - h0;
      let nx: V3 = [q[0] - o[0], q[1] - o[1], q[2] - o[2]]; const u = Math.hypot(...nx) || 1, up: V3 = axe ?? [0, 1, 0], s = Math.hypot(d, e) || 1; nx = [0, 1, 2].map((w) => ((nx[w] / u) * e - up[w] * d) / s) as unknown as V3;
      const P: [V3, V3, V3, V3] = axe ? [B, A, E, C] : [A, B, C, E]; this.face(l, tex, P, nx, [0.02, 0.1, 0.06, 0.2], m);
    }
  }
  /** Where a door and its handle are, once it has turned on its hinges. */
  private porte(l: Lots, c: Contenu, p: Porte, X: number) {
    const t = c.decor === "hotel" ? "porte" : "porte-bains", x0 = p.s * X, h = 2.1, w = 0.94, z = p.z, bois: Matiere = c.decor === "hotel" ? { brille: 0.16 } : { col: [0.55, 0.62, 0.58], brille: 0.2 }, cad = c.decor === "hotel" ? "porte" : "blanc", F = 0.1, a = x0 - p.s * 0.035, b = x0 + p.s * 0.13;
    if (c.decor === "bains") bois.col = [0.09, 0.15, 0.13];
    this.boite(l, cad, [a, 0, z - w / 2 - F], [b, h + F, z - w / 2], bois), this.boite(l, cad, [a, 0, z + w / 2], [b, h + F, z + w / 2 + F], bois), this.boite(l, cad, [a, h, z - w / 2], [b, h + F, z + w / 2], bois);
    const g = p.poignee || (p.s > 0 ? -1 : 1), hx = x0 + p.s * 0.09, hz = z - (g * w) / 2, e: V3 = [p.s * sin(p.ouverte), 0, g * cos(p.ouverte)], n: V3 = [-p.s * cos(p.ouverte), 0, g * sin(p.ouverte)];
    /** On the door: how far from the hinge, how high, how far out. */
    const at = (u: number, y: number, o = 0): V3 => [hx + e[0] * u + n[0] * o, y, hz + e[2] * u + n[2] * o], sens = e[0] * n[2] - e[2] * n[0] > 0 ? 1 : -1;
    const pl = (tex: string, u: number, y: number, W_: number, H_: number, o: number, m: Matiere) => { const k = (sens * W_) / 2; this.face(l, tex, [at(u - k, y - H_ / 2, o), at(u + k, y - H_ / 2, o), at(u + k, y + H_ / 2, o), at(u - k, y + H_ / 2, o)], n, [0.004, 0.003, 0.996, 0.997], m); };
    const sx = [min(x0, x0 + p.s * 0.14), max(x0, x0 + p.s * 0.14)]; this.face(l, cad, [[sx[0], 0.004, z + w / 2], [sx[1], 0.004, z + w / 2], [sx[1], 0.004, z - w / 2], [sx[0], 0.004, z - w / 2]], [0, 1, 0], [0.01, 0, 0.07, 0.6], { col: [0.5, 0.5, 0.5] });
    pl(t, w / 2, h / 2, w, h, 0, { bosse: 0.5, brille: 0.22 });
    if (p.ouverte) {
      const q = x0 + p.s * 1.05, nq: V3 = [-p.s, 0, 0]; this.face(l, "blanc", p.s > 0 ? [[q, 0, z - 1.8], [q, 0, z + 1.8], [q, 2.4, z + 1.8], [q, 2.4, z - 1.8]] : [[q, 0, z + 1.8], [q, 0, z - 1.8], [q, 2.4, z - 1.8], [q, 2.4, z + 1.8]], nq, [0, 0, 1, 1], { col: [0, 0, 0] });
      const E1 = at(w, 0), E2 = at(w, h), k = p.s * 0.045; this.face(l, cad, g * p.s > 0 ? [[E1[0] + k, 0, E1[2]], E1, E2, [E2[0] + k, h, E2[2]]] : [E1, [E1[0] + k, 0, E1[2]], [E2[0] + k, h, E2[2]], E2], [e[0], 0, e[2]], [0.01, 0, 0.07, 1], bois);
    }
    const lai: Matiere = { col: [0.72, 0.5, 0.2], brille: 1.6 };
    pl(`numero:${p.n}`, w / 2, c.decor === "hotel" ? 1.72 : 1.36, 0.2, 0.1, 0.03, { brille: 0.7 });
    if (p.poignee) this.tour(l, "blanc", at(w - 0.09, 1.02, 0), [[0.001, 0.002], [0.034, 0.004], [0.034, 0.012], [0.012, 0.016], [0.012, 0.04], [0.026, 0.048], [0.034, 0.066], [0.026, 0.084], [0.001, 0.092]], lai, 12, n);
    if (p.mot) pl(`mot:${p.mot}`, w - 0.09, 0.9, 0.12, 0.25, 0.05, { plat: true });
    if (p.main) for (let i = 0; i < 4; i++) { const y = 1.36 - i * 0.034 + (i === 0 || i === 3 ? 0 : 0.004); this.tour(l, "blanc", at(w - 0.075 - (i === 3 ? -0.02 : i === 0 ? -0.008 : 0), y, 0.012), [[0.001, 0], [0.012, 0.006], [0.013, 0.04], [0.014, 0.085], [0.001, 0.1]], { col: [0.46, 0.4, 0.34] }, 9, e); }
  }
  private lampe(l: Lots, c: Contenu, i: number): V3 {
    const a = c.lampes[i], X = W2 * c.large;
    if (c.decor === "bains") return [0, H * c.haut - 0.16, -1.4 - i * 2.46];
    void l; return [a.s * (X - 0.17), 1.98, a.z];
  }
  private module(c: Contenu, moi: boolean): Lots {
    const l: Lots = new Map(), hot = c.decor === "hotel", tm = hot ? `mur${c.papier}` : "mur-bains", ts = hot ? `moquette${c.sol}` : "sol-bains", X = W2 * c.large, h = H * c.haut, mm: Matiere = hot ? { bosse: 0.55, brille: 0.1 } : { bosse: 0.5, brille: 0.55 }, ms: Matiere = hot ? { bosse: 0.7 } : { bosse: 0.4, brille: 0.7 }, mp: Matiere = { bosse: 0.2, col: hot ? [0.75, 0.7, 0.6] : [0.7, 0.72, 0.66] }, ref = hot ? "mur" : "mur-bains";
    // The corridor itself: walls with holes for the doors.
    for (const s of [-1, 1] as const) {
      const d = c.portes.filter((p) => p.s === s).sort((a, b) => b.z - a.z), P = (z: number) => [s * X, z] as const; let z = 0;
      const pan = (a: number, b: number, y0: number, y1: number) => (s < 0 ? this.mur(l, tm, P(a), P(b), y0, y1, h, mm) : this.mur(l, tm, P(b), P(a), y0, y1, h, mm));
      for (const p of d) pan(z, p.z + 0.47, 0, h), pan(p.z + 0.47, p.z - 0.47, 2.1, h), (z = p.z - 0.47);
      pan(z, -L, 0, h);
    }
    const sol = (x0: number, x1: number, y: number, tex: string, m: Matiere) => {
      for (const [a, b] of [[0, 0.5], [0.5, W - 0.5], [W - 0.5, W]]) {
        const z0 = -L - a, z1 = -L - b, Q: V3[] = y ? [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]] : [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], v = this.lot(l, tex), k = m.col ?? [1, 1, 1];
        for (const i of [0, 1, 2, 0, 2, 3]) { const [x, , z] = Q[i], d = -L - z; v.push(...Q[i], 0, y ? -1 : 1, 0, y ? x / 2 : d / W, y ? z / 2 : x / W, ...k, 0, 9, max(0.12, min(d, W - d)), m.bosse ?? 0, m.brille ?? 0, 0); }
      }
    };
    // Floor and ceiling in three strips, so that the corners are darker.
    for (const [x0, x1] of [[-X, -X + 0.5], [-X + 0.5, X - 0.5], [X - 0.5, X]]) for (const y of [0, h]) {
      const v = this.lot(l, y ? "plafond" : ts), m = y ? mp : ms, k = m.col ?? [1, 1, 1], Q: V3[] = y ? [[x0, y, -L], [x1, y, -L], [x1, y, 0], [x0, y, 0]] : [[x0, y, 0], [x1, y, 0], [x1, y, -L], [x0, y, -L]];
      for (const i of [0, 1, 2, 0, 2, 3]) { const [x, , z] = Q[i], bd = min(x + X, X - x); v.push(...Q[i], 0, y ? -1 : 1, 0, y ? x / 2 : (x / X + 1) / 2, y ? z / 2 : -z / W, ...k, 0, 9, max(0, bd), m.bosse ?? 0, m.brille ?? 0, 0); }
    }
    if (X < W2) for (const s of [-1, 1]) { const a = s * X, b = s * W2; this.mur(l, ref, [min(a, b), 0], [max(a, b), 0], 0, H, H, mm), this.mur(l, ref, [max(a, b), -L], [min(a, b), -L], 0, H, H, mm); }
    if (h < H) this.mur(l, ref, [-W2, 0], [W2, 0], h, H, H, mm), this.mur(l, ref, [W2, -L], [-W2, -L], h, H, H, mm);
    // Around the corner.
    const zf = -L - W, xe = -D - W2;
    this.mur(l, ref, [-D + W2, zf], [W2, zf], 0, H, H, mm), this.mur(l, ref, [-W2, -L], [xe, -L], 0, H, H, mm), this.mur(l, ref, [W2, zf], [W2, -L], 0, H, H, mm), this.mur(l, ref, [xe, -L], [xe, zf], 0, H, H, mm);
    sol(xe, W2, 0, hot ? "moquette" : "sol-bains", ms), sol(xe, W2, H, "plafond", mp);
    this.tour(l, "blanc", [-D / 2, H - 0.1, -L - W2], [[0.001, 0], [0.13, 0.02], [0.17, 0.06], [0.17, 0.1]], { col: [1, 0.86, 0.6], lum: 0.8 }, 18);
    for (const p of c.portes) this.porte(l, c, p, X);
    // Pictures, lamps, and what a corridor has.
    for (const p of c.cadres) {
      const x = p.s * X, w = 0.56, k = 0.74, y = 1.62, o = -p.s, b: Matiere = hot ? { brille: 0.5, col: [1.5, 1.2, 0.7] } : { col: [0.12, 0.13, 0.12], brille: 0.4 }, e = 0.055, tx = hot ? "porte" : "blanc";
      for (const [z0, z1, y0, y1] of [[-w / 2 - e, w / 2 + e, y - k / 2 - e, y - k / 2], [-w / 2 - e, w / 2 + e, y + k / 2, y + k / 2 + e], [-w / 2 - e, -w / 2, y - k / 2, y + k / 2], [w / 2, w / 2 + e, y - k / 2, y + k / 2]]) this.boite(l, tx, [x, y0, p.z + z0], [x + o * 0.04, y1, p.z + z1], b);
      const X1 = x + o * 0.012, a = p.z + (p.s * w) / -2, z2 = p.z + (p.s * w) / 2, Q: [V3, V3, V3, V3] = [[X1, y - k / 2, a], [X1, y - k / 2, z2], [X1, y + k / 2, z2], [X1, y + k / 2, a]];
      this.face(l, `cadre:${p.qui}:${p.mine}`, Q, [o, 0, 0], p.envers ? [1, 1, 0, 0] : [0, 0, 1, 1], { brille: 0.25 });
    }
    c.lampes.forEach((a, i) => {
      const [lx, y, z] = this.lampe(l, c, i), on = a.on ? 1 : 0, k: V3 = c.rouge ? [1, 0.1, 0.05] : hot ? [1, 0.7, 0.36] : [0.82, 1, 0.9];
      if (hot) {
        const m = a.s * X, o = -a.s, lai: Matiere = { col: [0.6, 0.42, 0.18], brille: 1.4 };
        this.boite(l, "blanc", [m, y - 0.2, z - 0.035], [m + o * 0.018, y + 0.04, z + 0.035], lai), this.boite(l, "blanc", [m, y - 0.13, z - 0.01], [lx, y - 0.11, z + 0.01], lai), this.tour(l, "blanc", [lx, y - 0.13, z], [[0.001, 0], [0.03, 0.005], [0.022, 0.03]], lai, 10);
        this.tour(l, "blanc", [lx, y - 0.1, z], [[0.001, 0], [0.05, 0.004], [0.075, 0.09], [0.105, 0.2]], { col: on ? k : [0.3, 0.27, 0.22], lum: on ? 0.72 : 0 }, 16);
      } else this.boite(l, "blanc", [-0.09, y + 0.06, z - 0.66], [0.09, y + 0.16, z + 0.66], { col: [0.4, 0.42, 0.4] }), this.boite(l, "blanc", [-0.035, y + 0.01, z - 0.6], [0.035, y + 0.065, z + 0.6], { col: on ? k : [0.35, 0.36, 0.34], lum: on ? 0.95 : 0 });
    });
    const zs = -15.6, yS = h - 0.3, S = `sortie:${c.sortie}:${c.fleche}`, vert: Matiere = { lum: 0.42 };
    this.face(l, S, [[-0.36, yS - 0.11, zs], [0.36, yS - 0.11, zs], [0.36, yS + 0.11, zs], [-0.36, yS + 0.11, zs]], [0, 0, 1], [0, 0, 1, 1], vert), this.face(l, S, [[0.36, yS - 0.11, zs - 0.06], [-0.36, yS - 0.11, zs - 0.06], [-0.36, yS + 0.11, zs - 0.06], [0.36, yS + 0.11, zs - 0.06]], [0, 0, -1], [0, 0, 1, 1], vert);
    for (const x of [-0.28, 0.28]) this.boite(l, "blanc", [x - 0.006, yS + 0.11, zs - 0.035], [x + 0.006, h, zs - 0.025], { col: [0.1, 0.1, 0.1] });
    this.boite(l, "blanc", [-0.37, yS - 0.12, zs - 0.058], [0.37, yS + 0.12, zs - 0.002], { col: [0.05, 0.05, 0.05] });
    if (c.extincteur) {
      const s = c.portes[0].s, x = s * (X - 0.1), z = -8.6, r: Matiere = { col: [0.5, 0.02, 0.015], brille: 1.1 }, n: Matiere = { col: [0.02, 0.02, 0.02], brille: 0.6 };
      this.tour(l, "blanc", [x, 0.62, z], [[0.001, 0], [0.07, 0.004], [0.076, 0.03], [0.076, 0.38], [0.055, 0.44], [0.026, 0.47], [0.026, 0.5]], r, 18), this.tour(l, "blanc", [x, 1.12, z], [[0.028, 0], [0.028, 0.05], [0.001, 0.055]], n, 10), this.boite(l, "blanc", [x - 0.012, 1.17, z - 0.012], [x + 0.012, 1.2, z + 0.13], n), this.tour(l, "blanc", [x - s * 0.05, 0.72, z + 0.07], [[0.012, 0], [0.012, 0.42]], n, 8);
      this.face(l, "blanc", s > 0 ? [[X - 0.004, 1.32, z - 0.09], [X - 0.004, 1.32, z + 0.09], [X - 0.004, 1.5, z + 0.09], [X - 0.004, 1.5, z - 0.09]] : [[0.004 - X, 1.32, z + 0.09], [0.004 - X, 1.32, z - 0.09], [0.004 - X, 1.5, z - 0.09], [0.004 - X, 1.5, z + 0.09]], [-s, 0, 0], [0, 0, 1, 1], { col: [0.45, 0.03, 0.02] });
    }
    // The end: a clock; the number of the floor, once one has turned.
    if (!(moi && this.sortie)) this.face(l, `pendule:${c.pendule}`, [[-0.27, 1.7, zf + 0.03], [0.27, 1.7, zf + 0.03], [0.27, 2.24, zf + 0.03], [-0.27, 2.24, zf + 0.03]], [0, 0, 1], [0, 0, 1, 1], { brille: 0.3 });
    else this.face(l, "blanc", [[-0.8, 0, zf + 0.02], [0.8, 0, zf + 0.02], [0.8, 2.2, zf + 0.02], [-0.8, 2.2, zf + 0.02]], [0, 0, 1], [0, 0, 1, 1], { col: [1, 0.96, 0.86], lum: 1 });
    this.boite(l, "blanc", [xe, 1.2, -L - 2.02], [xe + 0.03, 2.12, -L - 0.98], { col: [0.3, 0.2, 0.08], brille: 1 }), this.face(l, `etage:${this.etage}`, [[xe + 0.034, 1.24, -L - 1.08], [xe + 0.034, 1.24, -L - 1.92], [xe + 0.034, 2.08, -L - 1.92], [xe + 0.034, 2.08, -L - 1.08]], [1, 0, 0], [0, 0, 1, 1], { brille: 0.25, lum: 0.12 });
    if (c.tache) this.face(l, "tache:", [[-1, h - 0.004, -10.4], [1, h - 0.004, -10.4], [1, h - 0.004, -8.2], [-1, h - 0.004, -8.2]], [0, -1, 0], [0, 0, 1, 1]);
    if (c.traces) for (let i = 0; i < 15; i++) { const p = c.portes[2], u = i / 14, x = p.s * X * (1 - min(1, u * 2.4)) * 0.92 + (i % 2 ? 0.12 : -0.12), z = p.z - max(0, i - 3) * 0.55 - 0.2, a = i < 5 ? -p.s * 1.2 * (1 - i / 5) : 0.1 * (i % 2 ? -1 : 1), q = (dx: number, dz: number): V3 => [x + dx * cos(a) + dz * sin(a), 0.006, z - dx * sin(a) * -1 * -1 + dz * cos(a)], f = i % 2 ? 1 : 0; this.face(l, "pied:", [q(-0.06, 0.13), q(0.06, 0.13), q(0.06, -0.13), q(-0.06, -0.13)], [0, 1, 0], [f, 0, 1 - f, 1], { brille: 0.9 }); }
    return l;
  }
  /** What does not move, for this corridor and for the ones around it. */
  monte(c: Contenu, ref: Contenu) {
    (this.c = c), (this.ref = ref);
    const { gl } = this;
    [this.module(c, true), this.module(ref, false)].forEach((l, i) => {
      for (const b of this.fixes[i]) gl.deleteBuffer(b.buf);
      this.fixes[i] = [...l].map(([tex, v]) => { const buf = gl.createBuffer()!; this.prend(tex), gl.bindBuffer(gl.ARRAY_BUFFER, buf), gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); return { tex, buf, n: v.length / N }; }).sort((a, b) => +/^(pied|tache|pendule)/.test(a.tex) - +/^(pied|tache|pendule)/.test(b.tex));
    });
    this.force = c.lampes.map(() => 1);
  }
  private temps = -1;
  // --- One picture -----------------------------------------------------------------------------
  rend(v: Vue3, corps: Corps[], t: number, brume = 0.05) {
    const { gl, c } = this;
    if (this.mort) return;
    const { x: ex, y: ey, z: ez } = v, cp = cos(v.pente), f: V3 = [-sin(v.cap) * cp, sin(v.pente), -cos(v.cap) * cp], r0: V3 = [cos(v.cap), 0, -sin(v.cap)], u0: V3 = [r0[1] * f[2] - r0[2] * f[1], r0[2] * f[0] - r0[0] * f[2], r0[0] * f[1] - r0[1] * f[0]], cr = cos(v.roulis), sr = sin(v.roulis);
    const r = r0.map((a, i) => a * cr + u0[i] * sr), u = u0.map((a, i) => a * cr - r0[i] * sr), k = 1 / Math.tan(v.champ / 2), as = 16 / 9, n = 0.05, z = 60, A = (z + n) / (n - z), B = (2 * z * n) / (n - z), dot = (a: readonly number[]) => a[0] * ex + a[1] * ey + a[2] * ez;
    const kx = k / as, m = new Float32Array([kx * r[0], k * u[0], -A * f[0], f[0], kx * r[1], k * u[1], -A * f[1], f[1], kx * r[2], k * u[2], -A * f[2], f[2], -kx * dot(r), -k * dot(u), A * dot(f) + B, -dot(f)]);
    // The lamps that matter most, from where one stands.
    const hot = c.decor === "hotel", P: { p: V3; k: number; c: V3; r: number }[] = [], chaud: V3 = c.rouge ? [1, 0.05, 0.02] : hot ? [1, 0.6, 0.27] : [0.78, 1, 0.88], I = hot ? 1.55 : 1.7;
    c.lampes.forEach((a, i) => { const p = this.lampe(new Map(), c, i); a.on && P.push({ p: [p[0] - (hot ? a.s * 0.06 : 0), p[1] + (hot ? 0.06 : -0.1), p[2]], k: I * (this.force[i] ?? 1) * this.jour, c: chaud, r: 6.4 }); });
    for (const o of [0, 1]) P.push({ p: [-D / 2 + o * D, H - 0.32, -L - W2 + o * (L + W)], k: 3.2 * this.jour, c: [1, 0.74, 0.42], r: 7.5 });
    for (const [i, o] of [[7, 1], [0, -1]] as const) { const a = this.lampe(new Map(), this.ref, i); P.push({ p: [a[0] + o * D, a[1], a[2] + o * (L + W)], k: I * 0.8, c: hot ? [1, 0.6, 0.27] : [0.78, 1, 0.88], r: 6 }); }
    if (this.sortie) P.push({ p: [0, 1.4, -L - W + 0.7], k: 16, c: [1, 0.95, 0.85], r: 16 });
    const but: V3 = [ex + f[0] * 3.2, ey, ez + f[2] * 3.2], L8 = P.filter((q) => q.k > 0.002).map((q) => [Math.hypot(q.p[0] - but[0], q.p[2] - but[2]) - q.r * 0.3 - (q.k > 5 ? 20 : 0), q] as const).sort((a, b) => a[0] - b[0]).slice(0, this.canvas.width < 1000 ? 5 : LAMPES), lp = new Float32Array(LAMPES * 4), lc = new Float32Array(LAMPES * 3);
    L8.forEach(([, q], i) => { lp.set([...q.p, 1 / q.r ** 2], i * 4), lc.set(q.c.map((w) => w * q.k), i * 3); });
    for (let i = L8.length; i < LAMPES; i++) lp.set([0, -99, 0, 1], i * 4);
    if (c.pendule !== "sans" && floor(t * 2) !== this.temps) (this.temps = floor(t * 2)), this.tex.has(`pendule:${c.pendule}`) && this.heure(`pendule:${c.pendule}`, c.pendule, c.pendule === "folle" ? t * 400 : t);
    const U = this.u, fc: V3 = c.rouge ? [0.012, 0, 0] : hot ? [0.006, 0.005, 0.004] : [0.006, 0.01, 0.009];
    gl.viewport(0, 0, this.canvas.width, this.canvas.height), gl.clearColor(0, 0, 0, 1), gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.prog), gl.enable(gl.DEPTH_TEST), gl.enable(gl.CULL_FACE), gl.enable(gl.BLEND), gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA), gl.depthMask(true);
    gl.uniformMatrix4fv(U.vp, false, m), gl.uniform3f(U.e, ex, ey, ez), gl.uniform3f(U.fc, ...fc), gl.uniform4fv(U.lp, lp), gl.uniform3fv(U.lc, lc), gl.uniform1f(U.fd, brume), gl.uniform1f(U.am, 0.018 * this.jour + 0.002), gl.uniform1f(U.ex, hot ? 1.9 : 1.5), gl.uniform1i(U.t, 0), gl.uniform1f(U.nl, L8.length), gl.activeTexture(gl.TEXTURE0);
    const lie = () => { const S = N * 4; [[3, 0], [3, 12], [2, 24], [4, 32], [2, 48], [3, 56]].forEach(([q, o], i) => (gl.enableVertexAttribArray(i), gl.vertexAttribPointer(i, q, gl.FLOAT, false, S, o))); };
    for (const o of [0, 1, -1]) { gl.uniform3f(U.o, -D * o, 0, -(L + W) * o); for (const b of this.fixes[o ? 1 : 0]) gl.bindTexture(gl.TEXTURE_2D, this.prend(b.tex).t), gl.bindBuffer(gl.ARRAY_BUFFER, b.buf), lie(), gl.drawArrays(gl.TRIANGLES, 0, b.n); }
    // People and things that always face you; the far ones first.
    gl.uniform3f(U.o, 0, 0, 0), gl.depthMask(false);
    const objets: Corps[] = [...corps], X = W2 * c.large, sou = c.chaussures > 5 ? [0, 1, 2, 3, 4] : c.chaussures > 1 ? [1, 3] : [1];
    if (c.plante !== "absente") objets.push({ image: `plante${c.plante}`, x: 0.95, z: -L - W + 0.42, h: 1.36, ombre: 0.55 });
    if (hot || c.chaussures > 5) for (const i of sou) { const p = c.portes[i]; p && objets.push({ image: "chaussures", x: p.s * (X - 0.24), z: p.z + 0.1, h: 0.27, ombre: 0.3 }); }
    if (hot && c.portes[4]) objets.push({ image: "plateau", x: c.portes[4].s * (X - 0.36), z: c.portes[4].z + 0.05, h: 0.3, ombre: 0.42 });
    const l: [string, number[]][] = [], ordre = objets.map((o) => [Math.hypot(o.x - ex, o.z - ez), o] as const).sort((a, b) => b[0] - a[0]);
    for (const [, o] of ordre) if (o.ombre && !o.y) { const q = o.ombre, b: Lots = new Map(); this.face(b, "ombre:", [[o.x - q, 0.004, o.z + q * 0.7], [o.x + q, 0.004, o.z + q * 0.7], [o.x + q, 0.004, o.z - q * 0.7], [o.x - q, 0.004, o.z - q * 0.7]], [0, 1, 0], [0, 0, 1, 1], { col: [0, 0, 0] }), l.push(...b); }
    for (const [d, o] of ordre) {
      if (d < 0.25) continue;
      const x = this.prend(o.image), w = (o.h * x.w) / x.h / 2, y = o.y ?? 0, a = Math.atan2(ex - o.x, ez - o.z), rx = cos(a) * w, rz = -sin(a) * w, q = o.col ?? 1, b: Lots = new Map();
      this.face(b, o.image, [[o.x - rx, y, o.z - rz], [o.x + rx, y, o.z + rz], [o.x + rx, y + o.h, o.z + rz], [o.x - rx, y + o.h, o.z - rz]], [sin(a), 0, cos(a)], [0.002, 0.002, 0.998, 0.998], { plat: true, col: [q, q, q] }), l.push(...b);
    }
    // A little glow around what shines.
    c.lampes.forEach((a, i) => { const p = this.lampe(new Map(), c, i), e = (this.force[i] ?? 1) * this.jour; if (!a.on || e < 0.05) return; const g = Math.atan2(ex - p[0], ez - p[2]), w = hot ? 0.5 : 0.7, b: Lots = new Map(), o = 0.12; this.face(b, "halo:", [[p[0] - cos(g) * w + sin(g) * o, p[1] - w, p[2] + sin(g) * w + cos(g) * o], [p[0] + cos(g) * w + sin(g) * o, p[1] - w, p[2] - sin(g) * w + cos(g) * o], [p[0] + cos(g) * w + sin(g) * o, p[1] + w, p[2] - sin(g) * w + cos(g) * o], [p[0] - cos(g) * w + sin(g) * o, p[1] + w, p[2] + sin(g) * w + cos(g) * o]], [0, 0, 1], [0, 0, 1, 1], { col: chaud.map((q) => q * 0.24 * e) as unknown as V3, lum: 1 }), l.push(...b); });
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vif);
    const tout = new Float32Array(l.reduce((s, [, x]) => s + x.length, 0)); let at = 0;
    for (const [, x] of l) tout.set(x, at), (at += x.length);
    gl.bufferData(gl.ARRAY_BUFFER, tout, gl.DYNAMIC_DRAW), lie(), (at = 0);
    for (const [n2, x] of l) { gl.blendFunc(gl.ONE, n2 === "halo:" ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA), gl.bindTexture(gl.TEXTURE_2D, this.prend(n2).t), gl.drawArrays(gl.TRIANGLES, at, x.length / N), (at += x.length / N); }
    gl.depthMask(true);
  }
  ferme() {
    const { gl } = this;
    for (const l of this.fixes) for (const b of l) gl.deleteBuffer(b.buf);
    for (const x of this.tex.values()) gl.deleteTexture(x.t);
    this.tex.clear(), gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
/** The pictures it needs, by name. */
export const imagesDe = (c: Contenu): string[] => [
  ...(c.decor === "hotel" ? ["mur", "mur-yeux", "porte", "moquette", "moquette-bleue", "chaussures", "plateau"] : ["mur-bains", "sol-bains", "porte-bains", "chaussures"]), "plante", "plante-morte",
  ...c.cadres.flatMap((x) => [`${x.qui}-jour`, `${x.qui}-vrai`, `${x.qui}-clair-ferme`]),
];
