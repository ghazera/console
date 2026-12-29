// A console from the nineties, in WebGL: corners that jump from dot to dot, pictures that slide on the walls, light counted at the corners, thirty-two shades of each colour. It asks almost nothing of a projector, and nobody trusts it.
import { PI, clamp, cos, floor, max, min, sin, sqrt } from "./pinceau";
import type { Pantin } from "./pension-corps";
import formesUrl from "./pension/pension.bin?url";
import imagesUrl from "./pension/pension.webp?url";
import { HP, LARGE, percees, type Meuble, type Mur, type Piece, type Porte } from "./pension-plan";
import type { Os } from "./vice3d";

/** The order of the first pictures: the one of pension_murs.py. */
export const MURS: readonly Mur[] = ["sang", "rideau", "kaki", "moquette", "parquet", "damier", "platre", "bois", "planches", "lino", "faience", "pierre", "enfant", "dechire", "chair", "piscine", "eau", "dort", "veille", "mains", "brique", "combles", "velours", "moquette2", "cheveux", "dents", "visages", "caissons", "drap", "noir"];
const METRES: Partial<Record<Mur, number>> = { platre: 3.4, bois: 1.7, planches: 2, combles: 2.6, chair: 2.6, piscine: 1.9, enfant: 2.2, mains: 2.7, dort: 2.4, veille: 2.4, dents: 2, visages: 2.7, caissons: 2.4, cheveux: 2.6, damier: 2.2, eau: 3, faience: 1.8, velours: 1.6 };
export type Nom = Meuble | "porte" | "cadre" | "clef" | "pile" | "pancarte" | "fiole" | "sou" | "note" | "groom" | "chef" | "dame" | "petit" | "baigneuse" | "veuf" | "mannequin" | "mariee" | "concierge" | "voyageur";
export interface Forme { nom: string; de: number; k: number; lo: [number, number, number]; hi: [number, number, number]; os?: Os[] }
export interface Objet3 { m: Nom; x: number; y: number; z: number; a: number; s?: number; penche?: number; roule?: number; ton?: readonly [number, number, number]; /** Lit from inside. */ feu?: number }
export interface Etre3 { m: Nom; corps: Pantin; x: number; y: number; z: number; a: number; s?: number; roule?: number; ton?: readonly [number, number, number]; vu?: number; /** Which dynamic picture is its face. */ tete?: number; feu?: number }
export interface Feu { x: number; y: number; z: number; r: number; c: readonly [number, number, number] }
/** A picture hung in the air or on a wall: `page` is one of those drawn during the night; `mur`, one of the first ones. */
export interface Panneau { x: number; y: number; z: number; a: number; l: number; h: number; page?: number; mur?: Mur; feu?: number; penche?: number }
/** An arm that comes out of there, this far. */
export interface Bras { x: number; y: number; z: number; a: number; penche: number; roule: number; s: number; u: number; g: 0 | 1 }
export interface Scene3 { bras?: Bras[]; panneaux?: Panneau[]; /** Which picture holds the ten figures. */ chiffres?: number; t: number; pieces: Piece[]; portes: Porte[]; /** Where each door is, for whoever draws a number on it. */ feux: Map<number, Feu[]>; objets: Objet3[]; brume: readonly [number, number, number, number, number]; ambiance: readonly [number, number, number]; /** Walls that breathe. */ souffle: number; yeux: number; eau: number; linge?: { x: number; y: number; z: number; a: number; l: number; h: number } | null }
export interface Oeil3 { x: number; y: number; z: number; a: number; tangue: number; roule: number; champ: number; torche: number; /** The other one's torch. */ autre?: { x: number; y: number; z: number; a: number; f: number } | null; etres: Etre3[]; objets?: Objet3[]; panneaux?: Panneau[]; bras?: Bras[]; /** What is held up in front of one. */ main?: Objet3 | null; ici: number; noir?: number }

const { ceil, tan } = Math;
const FORMAT = 16, NL = 5, PAGES_VIVES = 6, T = 128;
const VS = `#version 300 es
precision highp float;precision highp int;
layout(location=0) in vec3 p;layout(location=1) in vec2 b;layout(location=2) in vec4 n;layout(location=3) in vec2 u;
uniform mat4 vp,m;uniform vec4 os[66];uniform int peau,nl,page,mode;uniform vec4 lp[${NL}];uniform vec3 lc[${NL}],amb,oeil,ton,ax,ad;uniform vec2 res,brume,flot;uniform float af,temps,souffle,plie;
out vec3 U;out vec3 L;out vec2 D;flat out int C;
void main(){vec3 q=p*.001,k=n.xyz;if(peau>0){int j=int(b.x+.5)*3;vec4 h=vec4(q,1.);q=vec3(dot(os[j],h),dot(os[j+1],h),dot(os[j+2],h));k=vec3(dot(os[j].xyz,n.xyz),dot(os[j+1].xyz,n.xyz),dot(os[j+2].xyz,n.xyz));}
 vec4 w=m*vec4(q,1.);vec3 N=normalize(mat3(m)*k+vec3(1e-5));
 if(souffle>0.){float s=sin(w.x*2.1+temps*1.3)+sin(w.z*1.7-temps*1.1)+sin(w.y*2.6+temps*1.9);w.xyz+=vec3(s,sin(w.y*2.3+w.x*1.1-temps*1.5)*1.4,sin(w.z*2.7+w.y*1.9+temps*1.2)*1.6)*souffle*step(.02,w.y);}
 if(mode==3){float s=sin(w.x*3.1+w.y*2.+temps*7.)*.12+sin(w.y*5.-temps*9.+w.z*2.)*.1+sin(w.x*7.+temps*5.)*.05;w.xyz+=N*s*b.y/255.;}
 if(mode==4)w.y+=sin(w.x*2.3+temps*1.7)*.025+sin(w.z*3.1-temps*1.3)*.025;
 vec3 l=amb;for(int i=0;i<${NL};i++){if(i>=nl)break;vec3 d=lp[i].xyz-w.xyz;float r=length(d),f=max(0.,1.-r/lp[i].w);l+=lc[i]*f*f*(.45+.55*max(0.,dot(N,d/r)));}
 {vec3 d=w.xyz-ax;float r=length(d),c=dot(d/r,ad);l+=vec3(1.5,1.4,1.15)*plie*smoothstep(.8,.96,c)*max(0.,1.-r/9.)*(.35+.65*max(0.,-dot(N,d/r)));}
 vec3 e=oeil-w.xyz;float r=length(e);D=vec2(r,mode==1?1.:.38+.62*abs(dot(N,e/r)));L=l*b.y/255.*ton;
 vec4 c=vp*w;if(c.w>.05){vec2 g=res*.5;c.xy=floor(c.xy/c.w*g+.5)/g*c.w;}float h=pow(max(c.w,.03),af);U=vec3((u/256.+flot)*h,h);C=int(n.w*127.+.5)+page;gl_Position=c;}`;
const FS = `#version 300 es
precision highp float;precision highp int;precision mediump sampler2DArray;
in vec3 U;in vec3 L;in vec2 D;flat in int C;out vec4 o;
uniform sampler2DArray tx;uniform vec3 bc;uniform vec2 brume,centre;uniform float ht,torche,feu,noir,vu;uniform int mode,dort,veille;uniform float yeux;
const float B[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
void main(){ivec2 q=ivec2(gl_FragCoord.xy)&3;float b=(B[q.y*4+q.x]+.5)/16.;
 if(mode==1){float r=length(U.xy/U.z/64.-1.);if(b>(1.-r)*1.15||r>1.)discard;o=vec4(0.,0.,0.,1.);return;}
 if(b>vu)discard;int k=C;vec2 u=U.xy/U.z/${T}.;if(k==dort&&yeux>b)k=veille;vec4 t=texture(tx,vec3(u,float(k)));if(t.a<.5)discard;
 vec3 l=L;vec2 s=(gl_FragCoord.xy-centre)/ht;float d=length(s*vec2(1.,1.08)),f=(smoothstep(.47,.3,d)*.45+smoothstep(.3,.12,d)*.75)*torche/(1.+.10*D.x+.028*D.x*D.x);l=min(l+vec3(1.75,1.6,1.25)*f*D.y,vec3(1.75));
 vec3 c=t.rgb*l+t.rgb*feu;float z=clamp((D.x-brume.x)/(brume.y-brume.x),0.,1.);c=mix(c,bc,z*z*(3.-2.*z));if(mode==4){if(b>.72)discard;}c=pow(c,vec3(.8))*1.16;c*=1.-noir;
 o=vec4(floor(clamp(c,0.,1.)*31.+b)/31.,1.);}`;

type M4 = Float32Array;
const persp = (ch: number, as: number, n: number, f: number): M4 => { const t = 1 / tan(ch / 2); return new Float32Array([t / as, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); };
const regard = (x: number, y: number, z: number, a: number, ta: number, ro: number): M4 => { const f = [sin(a) * cos(ta), sin(ta), cos(a) * cos(ta)], d = [-cos(a), 0, sin(a)], h = [d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]], c = cos(ro), s = sin(ro), D = d.map((q, i) => q * c + h[i] * s), H = h.map((q, i) => q * c - d[i] * s); return new Float32Array([D[0], H[0], -f[0], 0, D[1], H[1], -f[1], 0, D[2], H[2], -f[2], 0, -(D[0] * x + D[1] * y + D[2] * z), -(H[0] * x + H[1] * y + H[2] * z), f[0] * x + f[1] * y + f[2] * z, 1]); };
const mul = (a: M4, b: M4): M4 => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
/** Placed, turned, then tipped and rolled. */
export const pose = (x: number, y: number, z: number, a: number, s = 1, penche = 0, roule = 0): M4 => { const c = cos(a), i = sin(a), cp = cos(penche), sp = sin(penche), cr = cos(roule), sr = sin(roule); /* Ry·Rx·Rz */ const X = [cr, cp * sr, sp * sr], Y = [-sr, cp * cr, sp * cr], Z = [0, -sp, cp], t = ([p, q, r]: number[]) => [s * (c * p + i * r), s * q, s * (-i * p + c * r)]; const A = t(X), B = t(Y), C = t(Z); return new Float32Array([A[0], A[1], A[2], 0, B[0], B[1], B[2], 0, C[0], C[1], C[2], 0, x, y, z, 1]); };

/** Corners, one after the other, sixteen bytes each. */
class Boue {
  private b = new ArrayBuffer(FORMAT * 3 * 4000); private i16 = new Int16Array(this.b); private u16 = new Uint16Array(this.b); private i8 = new Int8Array(this.b); private u8 = new Uint8Array(this.b); n = 0;
  private place(k: number) { if ((this.n + k) * FORMAT <= this.b.byteLength) return; const v = new ArrayBuffer(this.b.byteLength * 2); new Uint8Array(v).set(this.u8), (this.b = v), (this.i16 = new Int16Array(v)), (this.u16 = new Uint16Array(v)), (this.i8 = new Int8Array(v)), (this.u8 = new Uint8Array(v)); }
  som(x: number, y: number, z: number, nx: number, ny: number, nz: number, page: number, u: number, v: number, clair: number) { this.place(1); const o = this.n++ * FORMAT, h = o >> 1; (this.i16[h] = x * 1000), (this.i16[h + 1] = y * 1000), (this.i16[h + 2] = z * 1000), (this.u8[o + 6] = 0), (this.u8[o + 7] = clamp(clair) * 255), (this.i8[o + 8] = nx * 127), (this.i8[o + 9] = ny * 127), (this.i8[o + 10] = nz * 127), (this.u8[o + 11] = page), (this.u16[h + 6] = u * 256), (this.u16[h + 7] = v * 256); }
  /** A sheet of squares: corner, two directions, two lengths. */
  nappe(o: readonly number[], du: readonly number[], dv: readonly number[], L: number, H: number, page: number, me: number, u0: number, v0: number, clair: (u: number, v: number) => number, pas = 0.8) {
    if (L < 0.004 || H < 0.004) return; const nx = du[1] * dv[2] - du[2] * dv[1], ny = du[2] * dv[0] - du[0] * dv[2], nz = du[0] * dv[1] - du[1] * dv[0], a = max(1, ceil(L / pas)), b = max(1, ceil(H / pas)), k = T / me;
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const x0 = (L * i) / a, x1 = (L * (i + 1)) / a, y0 = (H * j) / b, y1 = (H * (j + 1)) / b, U0 = ((((u0 + x0) * k) % T) + T) % T, V0 = ((((v0 + y0) * k) % T) + T) % T, U1 = U0 + (x1 - x0) * k, V1 = V0 + (y1 - y0) * k, s = (x: number, y: number, u: number, v: number) => this.som(o[0] + du[0] * x + dv[0] * y, o[1] + du[1] * x + dv[1] * y, o[2] + du[2] * x + dv[2] * y, nx, ny, nz, page, u, v, clair(x, y)); if ((i + j) % 2) s(x0, y0, U0, V0), s(x1, y0, U1, V0), s(x1, y1, U1, V1), s(x0, y0, U0, V0), s(x1, y1, U1, V1), s(x0, y1, U0, V1); else s(x0, y0, U0, V0), s(x1, y0, U1, V0), s(x0, y1, U0, V1), s(x1, y0, U1, V0), s(x1, y1, U1, V1), s(x0, y1, U0, V1); }
  }
  forme(d: DataView, f: Forme, M: M4, clair: (y: number) => number) { for (let i = 0; i < f.k; i++) { const o = (f.de + i) * FORMAT, x = d.getInt16(o, true) / 1000, y = d.getInt16(o + 2, true) / 1000, z = d.getInt16(o + 4, true) / 1000, a = d.getInt8(o + 8) / 127, b = d.getInt8(o + 9) / 127, c = d.getInt8(o + 10) / 127, s = 1 / (sqrt(M[0] * M[0] + M[1] * M[1] + M[2] * M[2]) || 1); this.som(M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14], (M[0] * a + M[4] * b + M[8] * c) * s, (M[1] * a + M[5] * b + M[9] * c) * s, (M[2] * a + M[6] * b + M[10] * c) * s, d.getUint8(o + 11), d.getUint16(o + 12, true) / 256, d.getUint16(o + 14, true) / 256, clair(y)); } }
  rend() { return new Uint8Array(this.b, 0, this.n * FORMAT); }
}
interface Lot { vao: WebGLVertexArrayObject; vbo: WebGLBuffer; n: number }
export interface Fonds { d: DataView; octets: Uint8Array; formes: Map<string, Forme>; murs: number; pages: number; image: HTMLImageElement }
let fonds: Promise<Fonds> | null = null;
export const charge = (): Promise<Fonds> => (fonds ??= (async () => {
  const [r, image] = await Promise.all([fetch(formesUrl).then((x) => (x.ok ? x.arrayBuffer() : Promise.reject(new Error(`${x.status}`)))), new Promise<HTMLImageElement>((oui, non) => { const i = new Image(); (i.onload = () => oui(i)), (i.onerror = () => non(new Error("images"))), (i.src = imagesUrl); })]), t = new DataView(r).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(r, 4, t))) as { murs: number; pages: number; m: { n: string; at: number; k: number; lo: [number, number, number]; hi: [number, number, number]; os?: [string, number, number, number, number][] }[] }, octets = new Uint8Array(r, 4 + t).slice(); for (let i = 7; i < octets.length; i += FORMAT) octets[i] = 255;
  return { d: new DataView(octets.buffer), octets, murs: h.murs, pages: h.pages, image, formes: new Map(h.m.map((m) => [m.n, { nom: m.n, de: m.at, k: m.k, lo: m.lo, hi: m.hi, os: m.os?.map(([nom, pere, x, y, z]) => ({ nom, pere, x, y, z })) }])) };
})().catch((e) => { fonds = null; throw e; }));

type U = Record<string, WebGLUniformLocation | null>;
export class Console3 {
  readonly toile = document.createElement("canvas"); readonly f: Fonds; W = 0; H = 0; triangles = 0; private g: WebGL2RenderingContext; private u: U = {}; private tx: WebGLTexture; private tout: Lot; private pieces = new Map<string, { sec: Lot; eau: Lot | null; p: Piece }>(); private carre: Lot; private teteL: Lot; private lingeL: Lot; private plaqueL: Lot; private feuilleL: Lot; private brasL: [Lot, Lot];
  get perdu() { return this.g.isContextLost(); }
  constructor(f: Fonds, W = 536, H = 300) {
    const g = this.toile.getContext("webgl2", { alpha: false, antialias: false, depth: true, powerPreference: "high-performance", preserveDrawingBuffer: true }); if (!g) throw new Error("webgl2"); (this.g = g), (this.f = f);
    const p = g.createProgram()!, un = (t: number, s: string) => { const h = g.createShader(t)!; g.shaderSource(h, s), g.compileShader(h), g.attachShader(p, h); return h; }, a = un(g.VERTEX_SHADER, VS), b = un(g.FRAGMENT_SHADER, FS); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error(`${g.getProgramInfoLog(p)} ${g.getShaderInfoLog(a)} ${g.getShaderInfoLog(b)}`); const n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) as number; for (let i = 0; i < n; i++) { const q = g.getActiveUniform(p, i)!.name; this.u[q.replace("[0]", "")] = g.getUniformLocation(p, q); } g.useProgram(p), g.uniform1i(this.u.tx, 0);
    // Every picture, one above the other, then a few that will be drawn during the night.
    const N = f.pages + PAGES_VIVES; (this.tx = g.createTexture()!), g.activeTexture(g.TEXTURE0), g.bindTexture(g.TEXTURE_2D_ARRAY, this.tx), g.texStorage3D(g.TEXTURE_2D_ARRAY, 3, g.RGBA8, T, T, N); const c = document.createElement("canvas"); (c.width = T), (c.height = T); const x = c.getContext("2d", { willReadFrequently: true })!; for (let i = 0; i < f.pages; i++) x.clearRect(0, 0, T, T), x.drawImage(f.image, 0, -i * T), g.texSubImage3D(g.TEXTURE_2D_ARRAY, 0, 0, 0, i, T, T, 1, g.RGBA, g.UNSIGNED_BYTE, c); g.generateMipmap(g.TEXTURE_2D_ARRAY); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.NEAREST_MIPMAP_NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.REPEAT], [g.TEXTURE_WRAP_T, g.REPEAT]]) g.texParameteri(g.TEXTURE_2D_ARRAY, k, v);
    this.tout = this.lot(f.octets); const s = new Boue(); s.nappe([-0.5, 0, 0.5], [1, 0, 0], [0, 0, -1], 1, 1, 0, 1, 0, 0, () => 1, 1), (this.carre = this.lot(s.rend())), (this.teteL = this.lot(crane(f.pages).rend())), (this.lingeL = this.lot(linge().rend())), (this.plaqueL = this.lot(plaque().rend())), (this.feuilleL = this.lot(feuille().rend())), (this.brasL = [this.lot(bras(f, "L").rend()), this.lot(bras(f, "R").rend())]); this.taille(W, H);
  }
  /** A picture drawn during the night: a face, a number, what is on the television. */
  image(k: number, c: HTMLCanvasElement) { const { g } = this; g.bindTexture(g.TEXTURE_2D_ARRAY, this.tx), g.texSubImage3D(g.TEXTURE_2D_ARRAY, 0, 0, 0, this.f.pages + k, T, T, 1, g.RGBA, g.UNSIGNED_BYTE, c); const m = document.createElement("canvas"); for (const [l, w] of [[1, 64], [2, 32]]) (m.width = m.height = w), m.getContext("2d")!.drawImage(c, 0, 0, w, w), g.texSubImage3D(g.TEXTURE_2D_ARRAY, l, 0, 0, this.f.pages + k, w, w, 1, g.RGBA, g.UNSIGNED_BYTE, m); }
  taille(W: number, H: number) { (this.W = W), (this.H = H), (this.toile.width = W), (this.toile.height = H); }
  squelette(m: Nom): Os[] { return this.f.formes.get(m)!.os!; }
  private lot(v: Uint8Array): Lot { const { g } = this, vao = g.createVertexArray()!, vbo = g.createBuffer()!; g.bindVertexArray(vao), g.bindBuffer(g.ARRAY_BUFFER, vbo), g.bufferData(g.ARRAY_BUFFER, v, g.STATIC_DRAW); for (const [q, n, t, nn, o] of [[0, 3, g.SHORT, false, 0], [1, 2, g.UNSIGNED_BYTE, false, 6], [2, 4, g.BYTE, true, 8], [3, 2, g.UNSIGNED_SHORT, false, 12]] as const) g.enableVertexAttribArray(q), g.vertexAttribPointer(q, n, t, nn, FORMAT, o); g.bindVertexArray(null); return { vao, vbo, n: v.length / FORMAT }; }
  private jette(l: Lot | null) { if (l) this.g.deleteVertexArray(l.vao), this.g.deleteBuffer(l.vbo); }
  oublie(garde: Piece[]) { for (const [k, v] of this.pieces) if (!garde.includes(v.p)) this.jette(v.sec), this.jette(v.eau), this.pieces.delete(k); }
  /** One room: walls, floor, ceiling, and all that does not move. */
  private batit(p: Piece) {
    const c = `${p.i}.${p.ox.toFixed(2)}.${p.oz.toFixed(2)}`, v = this.pieces.get(c); if (v?.p === p) return v; if (v) this.jette(v.sec), this.jette(v.eau); const b = new Boue(), e = new Boue(), { d, formes } = this.f, H = p.habit, ox = p.ox, oz = p.oz, page = (m: Mur) => MURS.indexOf(m), me = (m: Mur) => METRES[m] ?? 2.4, coin = (u: number, L: number) => 0.55 + 0.45 * min(1, min(u, L - u) / 0.7);
    for (const s of p.cases) {
      const x0 = s.x0 - ox, x1 = s.x1 - ox, z0 = s.z0 - oz, z1 = s.z1 - oz, w = x1 - x0, q = z1 - z0, h = s.h, om = (u: number, v: number) => coin(u, w) * coin(v, q), sol = s.sol ?? H.sol, pl = s.plafond ?? H.plafond; b.nappe([x0, 0, z1], [1, 0, 0], [0, 0, -1], w, q, page(sol), me(sol), s.x0, -s.z1, om), b.nappe([x0, h, z0], [1, 0, 0], [0, 0, 1], w, q, page(pl), me(pl), s.x0, s.z0, (u, v) => 0.8 * om(u, v), 1.2);
      if (s.eau) e.nappe([x0, s.eau, z1], [1, 0, 0], [0, 0, -1], w, q, page("eau"), me("eau"), s.x0, -s.z1, () => 1, 0.6);
      for (const [axe, c0, dir, o, L] of [[0, s.z0, 1, s.x0, w], [0, s.z1, -1, s.x1, w], [1, s.x0, -1, s.z1, q], [1, s.x1, 1, s.z0, q]] as const) {
        const P = (u: number, y: number) => (axe ? [c0 - ox, y, o + dir * u - oz] : [o + dir * u - ox, y, c0 - oz]), du = axe ? [0, 0, dir] : [dir, 0, 0], bas = s.bas === null ? undefined : (s.bas ?? H.bas), mur = s.mur ?? H.mur, BAS = 1.02;
        const bande = (u0: number, u1: number, y0: number, y1: number) => { if (u1 - u0 < 0.01 || y1 - y0 < 0.01) return; const cl = (Y: number) => (u: number, y: number) => coin(u0 + u, L) * (0.62 + 0.38 * min(1, (Y + y) / 0.6)) * (0.6 + 0.4 * min(1, (h - Y - y) / 0.6 + 0.05)), f = (a: number, z: number, m: Mur) => z - a > 0.01 && b.nappe(P(u0, z), du, [0, -1, 0], u1 - u0, z - a, page(m), me(m), o + dir * u0, h - z, (u, y) => cl(z)(u, -y)); void f; if (bas && y0 < BAS) feuille(P(u0, y0), du, u1 - u0, min(y1, BAS) - y0, bas, o + dir * u0, y0, cl(y0)), y1 > BAS && feuille(P(u0, BAS), du, u1 - u0, y1 - BAS, mur, o + dir * u0, BAS, cl(BAS)); else feuille(P(u0, y0), du, u1 - u0, y1 - y0, mur, o + dir * u0, y0, cl(y0)); };
        const feuille = (O: number[], D: number[], l: number, H2: number, m: Mur, u0: number, y0: number, cl: (u: number, v: number) => number) => b.nappe(O, D, [0, 1, 0], l, H2, page(m), me(m), u0, -y0 - H2, (u, v) => cl(u, v), 0.8);
        let de = 0; const tr = percees(p, axe, c0, axe ? s.z0 : s.x0, axe ? s.z1 : s.x1).map(([a, z, hh]) => (dir > 0 ? [a - o, z - o, hh] : [o - z, o - a, hh])).sort((a, z) => a[0] - z[0]); for (const [a, z, hh] of tr) bande(de, a, 0, h), bande(a, z, hh, h), (de = z); bande(de, L, 0, h);
      }
    }
    const L = p.lampes, F = (m: string, x: number, y: number, z: number, a: number, s = 1) => { const f = formes.get(m); f && b.forme(d, f, pose(x - ox, y, z - oz, a, s), (v) => (y < 0.3 ? 0.6 + 0.4 * min(1, v / 0.5) : 1)); }; void L; for (const o of p.poses) F(o.m, o.x, o.y, o.z, o.a, o.s);
    // Frames, where there is a door or a way through.
    for (const o of [p.entree, ...p.sorties]) F("cadre", o.x, 0, o.z, o.a, 0.93); for (const t of p.trous) if (t.b - t.a < 1.4 && t.h <= HP) F("cadre", t.axe ? t.c : (t.a + t.b) / 2, 0, t.axe ? (t.a + t.b) / 2 : t.c, t.axe ? PI / 2 : 0, 0.93 * min(1, (t.b - t.a) / LARGE + 0.02));
    const r = { sec: this.lot(b.rend().slice()), eau: e.n ? this.lot(e.rend().slice()) : null, p }; this.pieces.set(c, r); return r;
  }
  prepare(p: Piece) { this.batit(p); }
  /** The rooms seen from there: through open doors only. */
  visibles(S: Scene3, v: { x: number; z: number; a: number; ici: number }): Piece[] { const l = S.pieces, ici = l.find((p) => p.i === v.ici) ?? l[0]; if (!ici) return []; const vus = new Set([ici]); for (const p of l) { if (p === ici) continue; const d = S.portes.find((q) => q.ouverte > 0.02 && ((ici.sorties.includes(q) && p.entree === q) || (p.sorties.includes(q) && ici.entree === q))); if (d) vus.add(p); } return [...vus]; }
  /** Both halves, one after the other. */
  peint(S: Scene3, yeux: Oeil3[]) {
    if (this.perdu) return; const { g, u, W, H, f } = this, l = floor(W / yeux.length); this.triangles = 0; g.enable(g.DEPTH_TEST), g.depthFunc(g.LEQUAL), g.enable(g.SCISSOR_TEST), g.activeTexture(g.TEXTURE0), g.bindTexture(g.TEXTURE_2D_ARRAY, this.tx); const [r0, v0, b0, bd, bf] = S.brume; g.uniform3f(u.bc, r0, v0, b0), g.uniform2f(u.brume, bd, bf), g.uniform1f(u.temps, S.t % 1000), g.uniform1f(u.af, 0.62), g.uniform3f(u.amb, ...S.ambiance), g.uniform1i(u.dort, MURS.indexOf("dort")), g.uniform1i(u.veille, MURS.indexOf("veille")), g.uniform1f(u.yeux, S.yeux), g.uniform2f(u.flot, 0, 0), g.uniform1f(u.ht, H);
    yeux.forEach((v, k) => {
      const X = W - (yeux.length - k) * l; g.viewport(X, 0, l, H), g.scissor(X, 0, l, H), g.clearColor(r0 * (1 - (v.noir ?? 0)), v0 * (1 - (v.noir ?? 0)), b0 * (1 - (v.noir ?? 0)), 1), g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); if ((v.noir ?? 0) >= 1) return;
      const VP = mul(persp(v.champ, l / H, 0.06, 40), regard(v.x, v.y, v.z, v.a, v.tangue, v.roule)), au = v.autre; g.uniformMatrix4fv(u.vp, false, VP), g.uniform3f(u.oeil, v.x, v.y, v.z), g.uniform2f(u.res, l, H), g.uniform2f(u.centre, X + l * 0.52, H * 0.47), g.uniform1f(u.torche, v.torche), g.uniform1f(u.noir, v.noir ?? 0), g.uniform3f(u.ax, au?.x ?? 0, au?.y ?? -9, au?.z ?? 0), g.uniform3f(u.ad, au ? sin(au.a) : 0, au ? -0.12 : -1, au ? cos(au.a) : 0), g.uniform1f(u.plie, au?.f ?? 0);
      const mode = (m: number, page = 0, souffle = 0) => (g.uniform1i(u.mode, m), g.uniform1i(u.page, page), g.uniform1f(u.souffle, souffle)), ton = (q?: readonly [number, number, number]) => (q ? g.uniform3f(u.ton, q[0], q[1], q[2]) : g.uniform3f(u.ton, 1, 1, 1)), trace = (o: Lot, de = 0, n = o.n) => { g.bindVertexArray(o.vao), g.drawArrays(g.TRIANGLES, de, n), (this.triangles += n / 3); }, feux = (i: number) => { const q = (S.feux.get(i) ?? []).slice(0, NL), a = new Float32Array(NL * 4), c = new Float32Array(NL * 3); q.forEach((o, j) => (a.set([o.x, o.y, o.z, o.r], j * 4), c.set(o.c, j * 3))), g.uniform1i(u.nl, q.length), g.uniform4fv(u.lp, a), g.uniform3fv(u.lc, c); }, ou = (x: number, z: number, d: number) => S.pieces.find((p) => p.cases.some((c) => x >= c.x0 && x <= c.x1 && z >= c.z0 && z <= c.z1))?.i ?? d;
      g.uniform1f(u.vu, 1), g.uniform1f(u.feu, 0), g.uniform1i(u.peau, 0), g.enable(g.CULL_FACE); const vus = this.visibles(S, v);
      for (const p of vus) { const q = this.batit(p); feux(p.i), mode(0, 0, S.souffle), ton(p.habit.ton), g.uniformMatrix4fv(u.m, false, pose(p.ox, 0, p.oz, 0)), trace(q.sec); }
      g.disable(g.CULL_FACE); let der = -1; const forme = (o: Objet3) => { const q = f.formes.get(o.m); if (!q) return; const i = ou(o.x, o.z, v.ici); if (i !== der) feux((der = i)); mode(0), ton(o.ton), g.uniform1f(u.feu, o.feu ?? 0), g.uniformMatrix4fv(u.m, false, pose(o.x, o.y, o.z, o.a, o.s ?? 1, o.penche, o.roule)), trace(this.tout, q.de, q.k); };
      // Doors turn on their hinges, away from whoever pushes.
      for (const d of S.portes) { if (!vus.some((p) => p.entree === d || p.sorties.includes(d))) continue; const q = f.formes.get("porte")!, a = d.a + PI, w = LARGE / 2, hx = d.x - cos(d.a) * w, hz = d.z + sin(d.a) * w, th = a - d.ouverte * 1.75, i = vus.find((p) => p.sorties.includes(d))?.i ?? vus[0].i; if (i !== der) feux((der = i)); mode(0), ton(), g.uniform1f(u.feu, 0), g.uniformMatrix4fv(u.m, false, mul(pose(hx, 0, hz, th, LARGE / 1.21), pose(-q.hi[0] + 0.02, 0, 0, 0))), trace(this.tout, q.de, q.k);
        if (S.chiffres !== undefined) { const N = `${((d.n % 100) + 100) % 100}`.padStart(2, "0"), B = mul(pose(hx, 0, hz, th, LARGE / 1.21), pose(-q.hi[0] / 2 + 0.02, 1.62, 0.052, 0)); mode(0, f.pages + S.chiffres), g.uniform1f(u.feu, 0.2), g.uniformMatrix4fv(u.m, false, B), trace(this.plaqueL, 0, 6), g.uniformMatrix4fv(u.m, false, mul(B, pose(-0.062, 0, 0.012, 0))), trace(this.plaqueL, 6 + 6 * +N[0], 6), g.uniformMatrix4fv(u.m, false, mul(B, pose(0.062, 0, 0.012, 0))), trace(this.plaqueL, 6 + 6 * +N[1], 6), g.uniform1f(u.feu, 0); } }
      for (const o of S.objets) forme(o); for (const o of v.objets ?? []) forme(o); g.uniform1f(u.feu, 0);
      for (const o of [...(S.bras ?? []), ...(v.bras ?? [])]) { if (o.u <= 0) continue; const i = ou(o.x, o.z, v.ici); if (i !== der) feux((der = i)); mode(0), ton([1, 0.92, 0.9]), g.uniformMatrix4fv(u.m, false, mul(pose(o.x, o.y, o.z, o.a, o.s, o.penche, o.roule), pose(0, 0, -0.78 * (1 - o.u), 0))), trace(this.brasL[o.g]); }
      for (const o of [...(S.panneaux ?? []), ...(v.panneaux ?? [])]) { const i = ou(o.x, o.z, v.ici); if (i !== der) feux((der = i)); mode(0, o.mur ? MURS.indexOf(o.mur) : f.pages + (o.page ?? 0)), ton(), g.uniform1f(u.feu, o.feu ?? 0), g.uniformMatrix4fv(u.m, false, mul(pose(o.x, o.y, o.z, o.a, 1, o.penche ?? 0), new Float32Array([o.l, 0, 0, 0, 0, o.h, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]))), trace(this.feuilleL), g.uniform1f(u.feu, 0); }
      if (S.linge) { const o = S.linge; feux(ou(o.x, o.z, v.ici)), (der = -1), mode(3), ton([1.05, 0.98, 0.9]), g.uniformMatrix4fv(u.m, false, mul(pose(o.x, o.y, o.z, o.a), new Float32Array([o.l, 0, 0, 0, 0, o.h, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]))), trace(this.lingeL); }
      // Whoever else is there, and the dark under their feet.
      for (const e of v.etres) { if ((e.vu ?? 1) <= 0) continue; const q = f.formes.get(e.m)!, s = e.s ?? 1, i = ou(e.x, e.z, v.ici), M = pose(e.x, e.y, e.z, e.a, s, 0, e.roule ?? 0); if (i !== der) feux((der = i)); mode(0), ton(e.ton), g.uniform1f(u.vu, e.vu ?? 1), g.uniform1f(u.feu, e.feu ?? 0), g.uniform1i(u.peau, 1), g.uniform4fv(u.os, e.corps.m), g.uniformMatrix4fv(u.m, false, M), trace(this.tout, q.de, q.k); g.uniform1i(u.peau, 0); if (e.tete !== undefined) { const o = q.os![4], b = e.corps.m, B = new Float32Array([b[48], b[52], b[56], 0, b[49], b[53], b[57], 0, b[50], b[54], b[58], 0, b[51], b[55], b[59], 1]); ton(), g.uniform1i(u.page, f.pages + e.tete), g.uniformMatrix4fv(u.m, false, mul(mul(M, B), pose(o.x, o.y - 0.04, o.z - 0.02, 0, 1.12))), trace(this.teteL); } g.uniform1f(u.feu, 0), g.uniform1f(u.vu, 1); if (!e.roule) mode(1), g.uniformMatrix4fv(u.m, false, pose(e.x, 0.012, e.z, 0, 0.95 * s)), trace(this.carre); }
      for (const p of vus) { const q = this.batit(p); if (!q.eau) continue; feux(p.i), (der = -1), mode(4), ton([1.3, 1.3, 1.3]), g.uniform2f(u.flot, (S.t * 5) % T, (S.t * 3) % T), g.uniformMatrix4fv(u.m, false, pose(p.ox, S.eau, p.oz, 0)), trace(q.eau), g.uniform2f(u.flot, 0, 0); }
      if (v.main) { g.clear(g.DEPTH_BUFFER_BIT), forme({ ...v.main, feu: v.main.feu ?? 0.25 }); g.uniform1f(u.feu, 0); }
    }); g.disable(g.SCISSOR_TEST), g.bindVertexArray(null);
  }
  ferme() { this.g.getExtension("WEBGL_lose_context")?.loseContext(); }
}
/** A head with eight sides; the face is a drawing, stuck on it. It hangs from the neck of the traveller. */
/** Standing, one metre by one, seen from the side it looks at. */
const droit = (b: Boue, x0: number, y0: number, x1: number, y1: number, u0: number, v0: number, u1: number, v1: number) => { for (const [x, y, u, v] of [[x0, y0, u0, v1], [x1, y0, u1, v1], [x1, y1, u1, v0], [x0, y0, u0, v1], [x1, y1, u1, v0], [x0, y1, u0, v0]]) b.som(x, y, 0, 0, 0, 1, 0, u, v, 1); };
function feuille(): Boue { const b = new Boue(), K = 4; for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) droit(b, i / K - 0.5, j / K - 0.5, (i + 1) / K - 0.5, (j + 1) / K - 0.5, (i / K) * 127.5 + 0.2, (1 - (j + 1) / K) * 127.5 + 0.2, ((i + 1) / K) * 127.5 + 0.2, (1 - j / K) * 127.5 + 0.2); return b; }
/** A brass plate, then the ten figures: where they are in their picture. */
function plaque(): Boue { const b = new Boue(); droit(b, -0.16, -0.105, 0.16, 0.105, 1, 97, 63, 127); for (let i = 0; i < 10; i++) { const x = (i % 5) * 25, y = floor(i / 5) * 48; droit(b, -0.052, -0.08, 0.052, 0.08, x + 1, y + 1, x + 24, y + 47); } return b; }
/** Somebody's arm, from the shoulder to the nails, laid along z. */
function bras(f: Fonds, c: "L" | "R"): Boue {
  const q = f.formes.get("baigneuse")!, os = q.os!, i0 = os.findIndex((o) => o.nom === `bras${c}`), S = os[i0], D = os[i0 + 3], b = new Boue(), { d } = f; let z = [D.x - S.x, D.y - S.y, D.z - S.z]; const L = sqrt(z[0] ** 2 + z[1] ** 2 + z[2] ** 2); z = z.map((v) => v / L); let x = [z[2], 0, -z[0]]; const lx = sqrt(x[0] ** 2 + x[2] ** 2) || 1; x = x.map((v) => v / lx); const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], p = (a: number[], v: number[]) => a[0] * v[0] + a[1] * v[1] + a[2] * v[2];
  for (let t = 0; t < q.k; t += 3) { const o = [0, 1, 2].map((k) => (q.de + t + k) * FORMAT); if (o.some((k) => { const n = d.getUint8(k + 6); return n < i0 || n > i0 + 3; })) continue; for (const k of o) { const v = [d.getInt16(k, true) / 1000 - S.x, d.getInt16(k + 2, true) / 1000 - S.y, d.getInt16(k + 4, true) / 1000 - S.z], n = [d.getInt8(k + 8) / 127, d.getInt8(k + 9) / 127, d.getInt8(k + 10) / 127]; b.som(p(x, v), p(y, v), p(z, v), p(x, n), p(y, n), p(z, n), d.getUint8(k + 11), d.getUint16(k + 12, true) / 256, d.getUint16(k + 14, true) / 256, 1); } }
  return b;
}
function crane(page: number): Boue {
  const b = new Boue(), K = 10, R: [number, number][] = [[0.055, -0.03], [0.1, 0.02], [0.122, 0.1], [0.124, 0.18], [0.1, 0.25], [0.05, 0.285], [0, 0.29]], P = (r: number, k: number) => { const a = (k / K) * 2 * PI, [q, y] = R[r]; return [sin(a) * q * 0.94, y, cos(a) * q * 1.04 + 0.012] as const; }; void page;
  for (let r = 0; r + 1 < R.length; r++) for (let k = 0; k < K; k++) { const q = [P(r, k), P(r, k + 1), P(r + 1, k + 1), P(r + 1, k)], a = ((k + 0.5) / K) * 2 * PI, dev = cos(a) > 0.1, uv = (p: readonly [number, number, number]) => [(dev ? 64 + (p[0] / 0.125) * 60 : 64 + (p[0] / 0.125) * 60), clamp(1 - (p[1] + 0.03) / 0.32) * 62 + (dev ? 0 : 65)]; for (const i of [0, 1, 2, 0, 2, 3]) { const p = q[i], [x, y] = uv(p); b.som(p[0], p[1], p[2], sin(a), 0.2, cos(a), 0, x, y, 1); } }
  return b;
}
/** The washing: as wide and as high as the corridor, and people in it. */
function linge(): Boue {
  const b = new Boue(), A = 12, B = 9, pg = MURS.indexOf("visages"), P = (i: number, j: number) => { const x = i / A - 0.5, y = j / B, k = (1 - (2 * x) ** 4) * (1 - (2 * y - 1) ** 4); return [x, y, 1.1 * k + 0.35 * sin(i * 2.1 + j * 1.3) * k - 0.15] as const; }; for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], u = (x: number) => (x / A) * T * 1.45, v = (y: number) => (1 - y / B) * T * 1.3; for (const [k, x, y] of [[0, i, j], [1, i + 1, j], [2, i + 1, j + 1], [0, i, j], [2, i + 1, j + 1], [3, i, j + 1]]) { const p = q[k], bord = x === 0 || x === A || y === 0 ? 0.35 : 1; b.som(p[0], p[1], p[2], p[0] * 0.8, (p[1] - 0.5) * 0.6, 0.75, pg, u(x), v(y), bord); } } return b;
}
