// The house on the wall. Two pictures of it, one lit by the candles and one by the moon, are mixed here with its relief:
// each room breathes, a square lights up under a chair, and somebody who walks behind a wall is behind it.
import { PORTES, L, xy, estSalle, SALLE, sallesDe, type Case } from "./plan.ts";
import { c45, cosE, IH, IW, LARGE, LOIN, pose, sinE, CX, CY, Z0 } from "./regard.ts";
import { contourne, PLACES, type Point } from "./pas.ts";
import { image } from "./images.ts";
import { GENS } from "./noms.ts";

/** A little larger than life: they are looked for from a sofa. */
const HAUT = 1.28, TONS = GENS.map((g) => [1, 3, 5].map((i) => (parseInt(g.ton.slice(i, i + 2), 16) / 255) ** 1.6));

const COMMUN = `#version 300 es
precision highp float;`;
const FOND_V = `${COMMUN}
out vec2 v; uniform vec3 cam; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); gl_Position=vec4(p,0,1); v=vec2(cam.x+p.x*.5/cam.z,cam.y-p.y*.5/cam.z); }`;
const FOND_F = `${COMMUN}
in vec2 v; out vec4 o; uniform sampler2D bougies,nuit,relief,plan; uniform float g[10]; uniform float lune,t,noir; uniform vec3 cam;
const float C=${c45},S=${sinE},K=${cosE};
void main(){
  vec2 q=clamp(v,vec2(0),vec2(1)); vec3 b=texture(bougies,q).rgb,n=texture(nuit,q).rgb; b*=b; n*=n;
  vec2 r=texture(relief,q).rg; float d=50.+(r.x*4080.+r.y*15.9375)*40./4095.,su=(q.x-.5)*${LARGE.toFixed(1)},sv=(.5-q.y)*${((LARGE * IH) / IW).toFixed(4)},w=${LOIN.toFixed(1)}-d;
  float x=${CX}+su*C-sv*S*C+w*K*C,y=${CY}-su*C-sv*S*C+w*K*C,z=${Z0}+sv*K+w*S; bool dans=x>0.&&y>0.&&x<26.&&y<16.;
  vec4 c=dans?texelFetch(plan,ivec2(x,y),0):vec4(0); float f=g[int(c.r*255.+.5)];
  vec3 l=b*2.9*f+n*(1.7*lune);
  // Mist over the lawn, that goes nowhere.
  if(!dans&&z<.6){ float m=.5+.25*sin(x*.31+t*.11+sin(y*.23-t*.07)*2.)+.25*sin(y*.41-t*.13+sin(x*.19)*2.); l+=vec3(.012,.02,.045)*m*m*lune*smoothstep(.6,-.4,z); }
  if(c.g>0.&&z<.09&&z>-.2){ vec2 h=abs(fract(vec2(x,y))-.5); float e=max(max(h.x,h.y),(h.x+h.y)*.78),p=.75+.25*sin(t*3.2-(x+y)*.7); l+=vec3(1.,.62,.2)*c.g*p*(smoothstep(.46,.44,e)*.3+smoothstep(.46,.43,e)*smoothstep(.34,.41,e)*1.25); }
  l=1.-exp(-l*1.25); l=sqrt(l); vec2 a=(gl_FragCoord.xy/vec2(textureSize(bougies,0)));
  vec2 k=(v-cam.xy)*cam.z; l*=1.-.42*dot(k,k)*1.6; o=vec4(l*(1.-noir),1); }`;
const PION_V = `${COMMUN}
layout(location=0) in vec2 q; out vec2 v; out vec2 s; out float d; out vec2 u; uniform vec3 cam,centre,A,B; uniform vec4 bout;
void main(){ vec3 p=centre+A*q.x+B*q.y; float a=p.x-${CX},b=p.y-${CY},h=p.z-${Z0};
  s=vec2(.5+(a-b)*${c45 / LARGE},.5+((a+b)*${c45 * sinE}-h*${cosE})*${IW / (LARGE * IH)}); d=${LOIN.toFixed(1)}-(a+b)*${c45 * cosE}-h*${sinE};
  v=vec2(mix(bout.x,bout.z,q.x*.5+.5),mix(bout.w,bout.y,q.y*.5+.5)); u=q; vec2 e=(s-cam.xy)*cam.z*2.; gl_Position=vec4(e.x,-e.y,0,1); }`;
const PION_F = `${COMMUN}
in vec2 v,s,u; in float d; out vec4 o; uniform sampler2D tex,relief; uniform vec4 teinte; uniform float genre,marge,noir,t;
void main(){ vec2 r=texture(relief,s).rg; float z=50.+(r.x*4080.+r.y*15.9375)*40./4095.; if(z<d-marge) discard;
  if(genre>1.5){ float e=length(u),a=smoothstep(1.,.86,e)*smoothstep(.62,.84,e)*(.7+.3*sin(t*3.))+smoothstep(1.,.2,e)*.22; o=vec4(teinte.rgb*a*teinte.a*(1.-noir),0); return; }
  if(genre>.5){ float a=smoothstep(1.,.25,length(u))*teinte.a; o=vec4(0,0,0,a); return; }
  vec4 c=texture(tex,v); o=vec4(c.rgb*teinte.rgb*(1.-noir),c.a)*teinte.a; }`;
export type Geste = "attente" | "marche" | "suppose";
export interface Pion { s: number; x: number; y: number; z: number; /** 0..3: down, right, up, left on the plan. */ dir: number; geste: Geste; t: number; a: number; va: { l: Point[]; v: number; fin: () => void; pas?: () => void } | null; coupe: number }
interface Chose { x: number; y: number; a: number; z: number }
const DEBUT = { marche: 0, attente: 32, suppose: 56 }, COMBIEN = { marche: 8, attente: 6, suppose: 8 };
/** The trap doors, in the four corner rooms. */
export const TRAPPES: Record<number, Point> = { 0: PLACES[0][8], 3: PLACES[3][7], 6: PLACES[6][7], 8: PLACES[8][8] };
export class Vue {
  readonly canvas: HTMLCanvasElement; private gl: WebGL2RenderingContext; private fond!: WebGLProgram; private pion!: WebGLProgram; private u = new Map<string, WebGLUniformLocation | null>(); private tex: Record<string, WebGLTexture> = {};
  private plan = new Uint8Array(26 * 16 * 4); private planNeuf = true; private t = 0;
  cam = { x: 0.5, y: 0.5, z: 1 }; vise = { x: 0.5, y: 0.5, z: 1 }; /** How light each place is: the corridors, then the rooms. */ jour = Array(10).fill(1); veut = Array(10).fill(1); noir = 1; veutNoir = 0; eclair = 0;
  pions: Pion[] = []; armes: (Chose & { p: number })[] = []; actif = -1; portes = PORTES.map(() => ({ o: 0, veut: 0 })); trappes: Record<number, { o: number; veut: number }> = { 0: { o: 0, veut: 0 }, 3: { o: 0, veut: 0 }, 6: { o: 0, veut: 0 }, 8: { o: 0, veut: 0 } };
  /** What is heard: a step, a door. */ bruit: (b: "pas" | "porte" | "trappe") => void = () => 0;
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas; const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" }); if (!gl) throw new Error("WebGL2");
    this.gl = gl; for (let y = 0; y < 16; y++) for (let x = 0; x < 26; x++) this.plan[(y * 26 + x) * 4] = sallesDe(x, y) + 1;
    canvas.addEventListener("webglcontextlost", (e) => (e.preventDefault(), setTimeout(() => location.reload(), 800)));
    const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q), gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW), gl.enableVertexAttribArray(0), gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    (this.fond = this.prog(FOND_V, FOND_F)), (this.pion = this.prog(PION_V, PION_F)), gl.disable(gl.DEPTH_TEST), gl.enable(gl.BLEND), gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  private prog(v: string, f: string) {
    const { gl } = this, p = gl.createProgram()!; for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const x = gl.createShader(k)!; gl.shaderSource(x, s), gl.compileShader(x), gl.attachShader(p, x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) ?? "shader"); }
    gl.linkProgram(p); return p;
  }
  private ou(p: WebGLProgram, n: string) { const k = (p === this.fond ? "f" : "p") + n; if (!this.u.has(k)) this.u.set(k, this.gl.getUniformLocation(p, n)); return this.u.get(k)!; }
  /** Everything the board needs. `leger`: smaller pictures, for a wall with little memory. */
  async charge(leger: boolean, part: (p: number) => void = () => 0) {
    const noms = ["bougies", "nuit", "relief", "objets", ...[0, 1, 2, 3, 4, 5].map((i) => `pion-${i}`)]; let n = 0; const { gl } = this;
    await Promise.all(noms.map(async (nom) => {
      const b = await reprend(image(nom)), grand = nom === "bougies" || nom === "nuit", i = await createImageBitmap(b, { premultiplyAlpha: nom[0] === "p" || nom === "objets" ? "premultiply" : "none", colorSpaceConversion: "none", ...(grand && leger ? { resizeWidth: 1920, resizeHeight: 1080, resizeQuality: "medium" as const } : {}) });
      const t = gl.createTexture()!, f = nom === "relief" ? gl.NEAREST : gl.LINEAR; gl.bindTexture(gl.TEXTURE_2D, t), gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE), gl.texImage2D(gl.TEXTURE_2D, 0, grand ? gl.RGB8 : gl.RGBA8, grand ? gl.RGB : gl.RGBA, gl.UNSIGNED_BYTE, i);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); i.close(), (this.tex[nom] = t), part(++n / noms.length);
    }));
    const t = (this.tex.plan = gl.createTexture()!); gl.bindTexture(gl.TEXTURE_2D, t), gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 26, 16, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.plan); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  }
  // --- Who is where --------------------------------------------------------------------------------
  /** The first free place of a room, for somebody (from the front) or something (from the back). */
  private place(p: number, sauf: Pion | Chose | null, chose = false): Point {
    const pris = [...this.pions, ...this.armes].filter((q) => q !== sauf && q.a > 0).map((q) => { const v = "va" in q && q.va ? q.va.l[q.va.l.length - 1] : [q.x, q.y]; return v; }), l = chose ? [...PLACES[p]].reverse() : PLACES[p];
    return l.find(([x, y]) => pris.every(([a, b]) => Math.hypot(a - x, b - y) > 0.45)) ?? l[0];
  }
  pointDe(c: Case, q: Pion | null): Point { return estSalle(c) ? this.place(c - SALLE, q) : (xy(c).map((v) => v + 0.5) as Point); }
  /** Sets the board, at once. */
  installe(ou: Case[], armes: number[]) {
    this.pions = [], this.armes = []; ou.forEach((c, s) => { const p: Pion = { s, x: 0, y: 0, z: 0, dir: s % 2 ? 0 : 1, geste: "attente", t: s * 0.7, a: 1, va: null, coupe: 0 }; [p.x, p.y] = this.pointDe(c, p); this.pions.push(p); });
    armes.forEach((p) => { const q = { x: 0, y: 0, a: 1, z: 0, p }; [q.x, q.y] = this.place(p, q, true); this.armes.push(q); });
  }
  private vers(p: Pion, x: number, y: number) { const a = x - p.x, b = y - p.y; if (Math.abs(a) + Math.abs(b) > 0.01) p.dir = Math.abs(a) > Math.abs(b) ? (a > 0 ? 1 : 3) : b > 0 ? 0 : 2; }
  private marche = (p: Pion, l: Point[], v: number) => l.length ? new Promise<void>((fin) => { (p.geste = "marche"), (p.va = { l, v, fin }); }) : Promise.resolve();
  /** From square to square, through the doors. */
  async chemin(s: number, de: Case, l: Case[], v = 3.9) {
    const p = this.pions[s]; let ici = de;
    for (let i = 0; i < l.length; i++) {
      const c = l[i], salle = estSalle(c) ? c : estSalle(ici) ? ici : -1;
      if (salle < 0) { const q: Point[] = []; while (i < l.length && !estSalle(l[i])) q.push(xy(l[i]).map((k) => k + 0.5) as Point), (ici = l[i++]); i--; await this.marche(p, q, v); continue; }
      const dehors = estSalle(c) ? ici : c, k = PORTES.findIndex((d) => d.p === salle - SALLE && d.dehors[0] + d.dehors[1] * L === dehors), d = PORTES[k]; if (!d) break;
      const seuil: Point = [(d.dedans[0] + d.dehors[0]) / 2 + 0.5, (d.dedans[1] + d.dehors[1]) / 2 + 0.5], dans: Point = [d.dedans[0] + 0.5, d.dedans[1] + 0.5], hors: Point = [d.dehors[0] + 0.5, d.dehors[1] + 0.5];
      this.bruit("porte"), (this.portes[k].veut = 1);
      if (estSalle(c)) { await pause(260), await this.marche(p, [seuil, dans], v), (this.portes[k].veut = 0), await this.marche(p, contourne(dans, this.place(salle - SALLE, p)), v); }
      else { await this.marche(p, [...contourne([p.x, p.y], dans), seuil, hors], v), (this.portes[k].veut = 0); }
      ici = c;
    }
    (p.geste = "attente"), (p.dir = p.dir === 2 ? 1 : p.dir === 3 ? 0 : p.dir);
  }
  /** Down through the floor here, up through the floor there. */
  async passage(s: number, de: number, a: number) {
    const p = this.pions[s], A = TRAPPES[de], B = TRAPPES[a]; await this.marche(p, contourne([p.x, p.y], A), 3.6), (p.geste = "attente");
    this.bruit("trappe"), (this.trappes[de].veut = 1), await pause(520), await this.glisse(p, 0, -2, 520), (p.a = 0), (this.trappes[de].veut = 0), await pause(260), this.regarde(B[0], B[1], 1.9), await pause(700);
    this.bruit("trappe"), (this.trappes[a].veut = 1), ([p.x, p.y] = B), (p.z = -2), await pause(480), (p.a = 1), await this.glisse(p, -2, 0, 520), (this.trappes[a].veut = 0), await this.marche(p, contourne(B, this.place(a, p)), 3.6), (p.geste = "attente");
  }
  private async glisse(p: Pion, de: number, a: number, ms: number) { const t0 = performance.now(); for (;;) { const u = Math.min(1, (performance.now() - t0) / ms); p.z = de + (a - de) * u * u * (3 - 2 * u); if (u === 1) return; await pause(16); } }
  /** Gone from here, there: called by a name spoken aloud. */
  async tire(s: number, a: Case) { const p = this.pions[s]; await this.fond2(p, 0), ([p.x, p.y] = this.pointDe(a, p)), (p.dir = 0), await this.fond2(p, 1); }
  async arme(w: number, a: number) { const q = this.armes[w]; await this.fond2(q, 0), ([q.x, q.y] = this.place(a, q, true)), (q.p = a), await this.fond2(q, 1); }
  private async fond2(q: { a: number }, but: number) { const de = q.a, t0 = performance.now(); for (;;) { const u = Math.min(1, (performance.now() - t0) / 300); q.a = Math.max(0.001, de + (but - de) * u); if (u === 1) return; await pause(16); } }
  geste(s: number, g: Geste) { const p = this.pions[s]; (p.geste = g), (p.t = 0); }
  // --- The eye --------------------------------------------------------------------------------------
  regarde(x: number, y: number, z: number) { const [u, v] = pose(x, y, 0.4), m = 0.5 / z; this.vise = { x: Math.min(1 - m, Math.max(m, u)), y: Math.min(1 - m, Math.max(m, v)), z }; }
  large() { this.vise = { x: 0.5, y: 0.5, z: 1 }; }
  salle(p: number, z = 2.1) { const l = PLACES[p], a = l.map(([x]) => x), b = l.map(([, y]) => y); this.regarde((Math.min(...a) + Math.max(...a)) / 2, (Math.min(...b) + Math.max(...b)) / 2, z); }
  /** Where something is on the screen, 0..1. */
  ecran(x: number, y: number, z = 0): [number, number] { const [u, v] = pose(x, y, z); return [0.5 + (u - this.cam.x) * this.cam.z, 0.5 + (v - this.cam.y) * this.cam.z]; }
  /** Squares that light up, and rooms. The rest of the house goes a little darker. */
  montreCases(l: Case[]) { for (let i = 0; i < 416; i++) this.plan[i * 4 + 1] = 0; const s = l.filter(estSalle).map((c) => c - SALLE + 1); l.forEach((c) => { if (!estSalle(c)) this.plan[c * 4 + 1] = 255; }); this.planNeuf = true; this.veut = Array.from({ length: 10 }, (_, i) => (!l.length ? 1 : s.includes(i) ? 1.7 : i ? 0.5 : 0.75)); }
  eclaire(p: number) { this.veut = Array.from({ length: 10 }, (_, i) => (p < 0 ? 1 : i === p + 1 ? 1.6 : 0.35)); }
  // --- Each picture ---------------------------------------------------------------------------------
  tic(dt: number) {
    this.t += dt; const { gl, cam, vise } = this, k = 1 - Math.exp(-dt * 3.4); cam.x += (vise.x - cam.x) * k, cam.y += (vise.y - cam.y) * k, cam.z += (vise.z - cam.z) * k, (this.noir += (this.veutNoir - this.noir) * (1 - Math.exp(-dt * 3)));
    for (let i = 0; i < 10; i++) this.jour[i] += (this.veut[i] - this.jour[i]) * (1 - Math.exp(-dt * 4)); this.eclair = Math.max(0, this.eclair - dt * 2.4);
    for (const d of [...this.portes, ...Object.values(this.trappes)]) d.o += Math.max(-dt * 3.4, Math.min(dt * 3.4, d.veut - d.o));
    for (const p of this.pions) this.avance(p, dt);
    if (!this.tex.plan) return;
    const { width: w, height: h } = this.canvas; gl.viewport(0, 0, w, h), gl.useProgram(this.fond); const f = this.fond, T = ["bougies", "nuit", "relief", "plan"]; T.forEach((n, i) => (gl.activeTexture(gl.TEXTURE0 + i), gl.bindTexture(gl.TEXTURE_2D, this.tex[n]), gl.uniform1i(this.ou(f, n), i)));
    if (this.planNeuf) (this.planNeuf = false), gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 26, 16, gl.RGBA, gl.UNSIGNED_BYTE, this.plan);
    const t = this.t, vac = (i: number) => 1 + 0.035 * Math.sin(t * 7.3 + i * 2.1) + 0.03 * Math.sin(t * 11.7 + i * 4.7) + 0.03 * Math.sin(t * 2.3 + i);
    gl.uniform1fv(this.ou(f, "g[0]"), this.jour.map((j, i) => j * vac(i))), gl.uniform1f(this.ou(f, "lune"), 1 + this.eclair * 5), gl.uniform1f(this.ou(f, "t"), t % 3600), gl.uniform1f(this.ou(f, "noir"), this.noir), gl.uniform3f(this.ou(f, "cam"), cam.x, cam.y, cam.z), gl.drawArrays(gl.TRIANGLES, 0, 3);
    const p = this.pion; gl.useProgram(p), gl.activeTexture(gl.TEXTURE1), gl.bindTexture(gl.TEXTURE_2D, this.tex.relief), gl.uniform1i(this.ou(p, "relief"), 1), gl.uniform1i(this.ou(p, "tex"), 0), gl.activeTexture(gl.TEXTURE0), gl.uniform3f(this.ou(p, "cam"), cam.x, cam.y, cam.z), gl.uniform1f(this.ou(p, "noir"), this.noir), gl.uniform1f(this.ou(p, "t"), t % 3600);
    // Trap doors lie flat; then rings and shadows; then all that stands, the farthest first.
    for (const n of [0, 3, 6, 8]) { const q = this.trappes[n], [x, y] = TRAPPES[n], i = Math.min(6, Math.round(q.o * 6)); this.dresse("objets", x, y, 0.3, 200 / 90, 200 / 90, [(i * 200) / 1400, 400 / 728, ((i + 1) * 200) / 1400, 600 / 728], this.lueur(x, y), 1, 0.4); }
    if (this.actif >= 0 && this.pions[this.actif]?.a > 0.5) { const q = this.pions[this.actif]; this.couche(q.x, q.y, 0.95, [1, 0.78, 0.4, 1.3], 2); }
    for (const q of this.pions) if (q.z > -0.2) this.couche(q.x, q.y, 0.56, [...TONS[q.s], 1.25 * q.a], 2);
    for (const q of this.pions) if (q.z > -0.4) this.couche(q.x, q.y, 0.4, [0, 0, 0, 0.6 * q.a], 1);
    const debout: [number, () => void][] = [];
    PORTES.forEach((d, i) => { const x = (d.dedans[0] + d.dehors[0]) / 2 + 0.5, y = (d.dedans[1] + d.dehors[1]) / 2 + 0.5, v = d.dedans[0] === d.dehors[0] ? 0 : 1, o = this.portes[i].o, k = Math.min(6, Math.round(o * o * (3 - 2 * o) * 6)); debout.push([x + y, () => this.dresse("objets", x, y, 0.8, 240 / 90, 240 / 90, [(k * 200) / 1400, (v * 200) / 728, ((k + 1) * 200) / 1400, ((v + 1) * 200) / 728], this.lueur(x, y), 1, 0.5)]); });
    this.armes.forEach((q, i) => debout.push([q.x + q.y, () => this.dresse("objets", q.x, q.y, 0.52, 166 / 90, 166 / 90, [(i * 128) / 1400, 600 / 728, ((i + 1) * 128) / 1400, 1], this.lueur(q.x, q.y), q.a, 0.35)]));
    for (const q of this.pions) if (q.a > 0.01) debout.push([q.x + q.y, () => {
      const g = q.geste, n = COMBIEN[g], i = Math.floor(g === "marche" ? (q.t * 1.35 % 1) * 8 : g === "attente" ? (q.t * 0.42 % 1) * 6 : Math.min(n - 1, q.t * 11)), k = DEBUT[g] + (g === "suppose" ? 0 : (g === "attente" ? [0, 1, 2, 3][q.dir] : q.dir) * n) + i, X = k % 16, Y = k >> 4;
      this.dresse(`pion-${q.s}`, q.x, q.y, 0.72 * HAUT + q.z, 1.6 * HAUT, (192 / 90) * HAUT, [X / 16, Y / 4, (X + 1) / 16, (Y + 1) / 4], this.lueur(q.x, q.y), q.a, q.z < -0.05 ? 0.02 : 0.42);
    }]);
    debout.sort((a, b) => a[0] - b[0]).forEach(([, f2]) => f2());
  }
  private lueur(x: number, y: number): number { return 0.62 + 0.42 * Math.min(1.5, this.jour[sallesDe(Math.floor(x), Math.floor(y)) + 1] ?? 1) + this.eclair * 0.5; }
  private dresse(tex: string, x: number, y: number, z: number, w: number, h: number, bout: number[], l: number, a: number, marge: number) {
    const { gl } = this, p = this.pion; gl.bindTexture(gl.TEXTURE_2D, this.tex[tex]), gl.uniform3f(this.ou(p, "centre"), x, y, z), gl.uniform3f(this.ou(p, "A"), (w / 2) * c45, (-w / 2) * c45, 0), gl.uniform3f(this.ou(p, "B"), 0, 0, h / 2 / cosE), gl.uniform4f(this.ou(p, "bout"), bout[0], bout[1], bout[2], bout[3]), gl.uniform4f(this.ou(p, "teinte"), l, l * 0.97, l * 0.92, a), gl.uniform1f(this.ou(p, "genre"), 0), gl.uniform1f(this.ou(p, "marge"), marge), gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  private couche(x: number, y: number, r: number, c: number[], genre: number) { const { gl } = this, p = this.pion; gl.uniform3f(this.ou(p, "centre"), x, y, 0.02), gl.uniform3f(this.ou(p, "A"), r, 0, 0), gl.uniform3f(this.ou(p, "B"), 0, r, 0), gl.uniform4f(this.ou(p, "teinte"), c[0], c[1], c[2], c[3]), gl.uniform1f(this.ou(p, "genre"), genre), gl.uniform1f(this.ou(p, "marge"), 0.3), gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  private avance(p: Pion, dt: number) {
    const avant = p.t; p.t += dt; const { va } = p; if (!va) return;
    if (Math.floor(avant * 2.7) !== Math.floor(p.t * 2.7)) this.bruit("pas");
    let reste = va.v * dt; while (reste > 0 && va.l.length) { const [x, y] = va.l[0], d = Math.hypot(x - p.x, y - p.y); this.vers(p, x, y); if (d <= reste) (p.x = x), (p.y = y), va.l.shift(), (reste -= d); else (p.x += ((x - p.x) / d) * reste), (p.y += ((y - p.y) / d) * reste), (reste = 0); }
    if (!va.l.length) (p.va = null), va.fin();
  }
}
export const pause = (ms: number) => new Promise<void>((y) => setTimeout(y, ms));
/** A picture that did not come is asked for again. */
export async function reprend(url: string): Promise<Blob> { for (let k = 0; ; k++) try { const r = await fetch(url); if (!r.ok) throw new Error(String(r.status)); return await r.blob(); } catch (e) { if (k > 6) throw e; await pause(400 * 2 ** k); } }
