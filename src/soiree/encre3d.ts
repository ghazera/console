// Ink, in three dimensions: flat colours, shadows made of strokes, and a line round everything that is drawn again eight times a second.
import { PI, TAU, abs, clamp, cos, floor, lerp, max, min, sin, sqrt } from "./pinceau";
import type { Os } from "./vice3d";
import formesUrl from "./minute/minute.bin?url";

export type T3 = readonly [number, number, number];
/** What can open in a thing: how, and around where. `g` left, `d` right, `t` drawer, `h` lid, `H` big lid, `b` down, `r` curtain. */
export interface Charniere { s: string; x: number; y: number; z: number }
export interface Forme { nom: string; /** One run of corners for what stays, then one for each part that moves. */ m: [number, number][]; b: number; v: number; lo: T3; hi: T3; c: Charniere[]; os?: Os[] }
export interface Chose3 { m: string; x: number; y: number; z: number; a: number; s?: number; penche?: number; roule?: number; ton?: T3; /** How far each moving part is open. */ ouvre?: readonly number[]; feu?: number; page?: number; /** In which room: whose lamps light it. */ p?: number; /** Only this moving part (from 1), or only what stays (0). */ bout?: number; vu?: number; /** Its own place, already worked out. */ M?: Float32Array }
export interface Etre3 { m: string; corps: { readonly m: Float32Array }; x: number; y: number; z: number; a: number; s?: number; roule?: number; ton?: T3; p?: number; feu?: number; /** Its head is a drawing: the page of the face, then the one of the back. */ tete?: readonly [number, number, number?]; ombre?: number; tient?: readonly { os: number; c: Omit<Chose3, "x" | "y" | "z" | "a"> & { x?: number; y?: number; z?: number; a?: number } }[]; vu?: number }
export interface Feu { x: number; y: number; z: number; r: number; c: T3 }
/** A picture hung in the world. `l`, `h`: metres. */
export interface Carte3 { x: number; y: number; z: number; a: number; l: number; h: number; page: number; ton?: T3; feu?: number; penche?: number; roule?: number; p?: number; /** Always towards whoever looks. */ face?: boolean; vu?: number }
export interface Lampe3 { x: number; y: number; z: number; a: number; tangue: number; f: number }
export interface Vue3 { x: number; y: number; z: number; a: number; tangue: number; roule: number; champ: number; /** Where on the picture: left, top, width, height, from 0 to 1. */ ou: readonly [number, number, number, number]; /** Which batches are in sight. */ lots: string[]; choses?: Chose3[]; etres?: Etre3[]; cartes?: Carte3[]; /** Held in front of the eyes, in the axes of the eyes: right, up, forward. */ mains?: Chose3[]; lampes?: Lampe3[]; noir?: number; /** Colour laid over that view, and how much. */ voile?: readonly [number, number, number, number]; ici?: number }
export interface Scene3 { t: number; choses: Chose3[]; etres: Etre3[]; cartes: Carte3[]; feux: Map<number, Feu[]>; ambiance: T3; /** Colour, then from where to where. */ brume: readonly [number, number, number, number, number]; /** Balls of gas: where, how large. */ gaz: readonly (readonly [number, number, number, number])[]; gazTon: T3; /** How hard the ink shakes. */ tremble?: number; /** Strokes in the shadows: 0 none, 1 as usual. */ traits?: number }

const { ceil, tan } = Math, OCT = 24, NL = 5, NG = 5;
export const COTE = 256;
const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 p;layout(location=1) in vec2 pi;layout(location=2) in vec4 n;layout(location=3) in vec4 c;layout(location=4) in vec2 u;layout(location=5) in vec4 b;
uniform mat4 vp,m;uniform vec4 os[66];uniform int peau;uniform float page,ident;uniform vec3 ton;uniform vec4 uvx;
out vec3 W;out vec3 N;out vec4 C;out vec3 U;flat out vec2 I;
vec3 par(int k,vec4 h){return vec3(dot(os[k],h),dot(os[k+1],h),dot(os[k+2],h));}
void main(){vec4 q=vec4(p*.001,1.),k=vec4(n.xyz,0.);if(peau>0){int A=int(b.x+.5)*3,B=int(b.y+.5)*3;float w=b.z/255.;q.xyz=par(A,q)*w+par(B,q)*(1.-w);k.xyz=par(A,k)*w+par(B,k)*(1.-w);}
 vec4 w=m*q;W=w.xyz;N=mat3(m)*k.xyz;C=vec4(c.rgb*ton,c.a);U=vec3(u/2048.*uvx.xy+uvx.zw,page>=0.?page+1.:pi.x);I=vec2(mod(pi.y+ident,255.)/255.,n.w);gl_Position=vp*w;}`;
const FS = `#version 300 es
precision highp float;precision mediump sampler2DArray;
in vec3 W;in vec3 N;in vec4 C;in vec3 U;flat in vec2 I;layout(location=0) out vec4 o;layout(location=1) out vec4 k;
uniform sampler2DArray tx;uniform vec4 lp[${NL}],tp[2],td[2],gaz[${NG}],brume;uniform vec3 lc[${NL}],amb,oeil,bc,gt;uniform int nl,nt,ng;uniform float feu,traits,vu,t;uniform mat3 rot;
float trame(vec2 p,float g){float a=log2(g*9.5),e=floor(a),f=a-e,z=exp2(-e);vec2 s=vec2(p.x+p.y*.9)*z*vec2(1.,.5);s+=sin(p.yx*vec2(3.1,2.3))*.12;vec2 d=abs(fract(s)-.5)*2.;return mix(d.x,d.y,smoothstep(.55,1.,f));}
void main(){vec4 x=vec4(1.);if(U.z>.5){x=texture(tx,vec3(U.xy,U.z-1.));if(x.a<.45)discard;}
 if(vu<1.){vec2 q=floor(gl_FragCoord.xy/2.);if(fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5)>vu)discard;}
 vec3 n=normalize(N+vec3(1e-6));if(!gl_FrontFacing)n=-n;vec3 V=oeil-W;float r=length(V);vec3 l=amb*(.8+.2*n.y);
 for(int i=0;i<${NL};i++){if(i>=nl)break;vec3 d=lp[i].xyz-W;float s=length(d),f=max(0.,1.-s/lp[i].w);l+=lc[i]*f*f*(.3+.7*max(0.,dot(n,d/max(s,.01))));}
 for(int i=0;i<2;i++){if(i>=nt)break;vec3 d=W-tp[i].xyz;float s=length(d),c=dot(d/max(s,.01),td[i].xyz),f=smoothstep(.8,.9,c)*.75+smoothstep(.955,.965,c)*.5;l+=vec3(1.35,1.22,.92)*f*tp[i].w*max(0.,1.-s/13.)*(.35+.65*max(0.,-dot(n,d/max(s,.01))));}
 l*=mix(.3,1.05,C.a);float L=max(l.r,max(l.g,l.b));vec3 q=l/max(L,.001),b=x.rgb*C.rgb,c;float em=max(I.y,feu);
 if(em>.5)c=b*mix(1.,1.25,I.y);else{
  float b1=smoothstep(.12,.14,L),b2=smoothstep(.33,.36,L),b3=smoothstep(.74,.78,L);vec3 T=mix(vec3(1.),q,.62);
  c=b*mix(vec3(.2,.17,.31),mix(vec3(.5,.43,.64),mix(vec3(.9),vec3(1.2),b3)*T,b2),b1);
  vec3 A=abs(n);vec2 p=A.y>.7?W.xz:A.x>A.z?W.zy:W.xy;float g=length(fwidth(p))*.72,h=trame(p,g),h2=trame(vec2(-p.x,p.y)+3.7,g);
  float w=clamp((.46-L)*1.5,0.,.55),w2=clamp((.2-L)*3.2,0.,.5);float e=max(smoothstep(w+.12,w-.06,h)*step(.02,w),smoothstep(w2+.1,w2-.06,h2)*step(.02,w2));c=mix(c,b*vec3(.1,.085,.16),e*.62*traits);
  c+=b*feu*.9;}
 float z=clamp((r-brume.x)/(brume.y-brume.x),0.,1.);z=mix(floor(z*5.+.5)/5.,z,.55);float v=1.;
 if(ng>0){vec3 d=-V/max(r,.001);float s=0.;for(int i=0;i<${NG};i++){if(i>=ng)break;vec3 e=oeil-gaz[i].xyz;float R=gaz[i].w*(1.+.07*sin(W.x*2.7+W.y*3.1+t*1.7+float(i)*2.)+.05*sin(W.z*4.3-t*2.3)),h=dot(e,d),D=h*h-dot(e,e)+R*R;if(D>0.){D=sqrt(D);float a=max(0.,-h-D),y=min(r,-h+D);s+=max(0.,y-a)/(1.+.3*R);}}
  float a=smoothstep(.02,.1,s)*.34+smoothstep(.5,.62,s)*.3+smoothstep(1.2,1.4,s)*.32;c=mix(c,gt*(1.-.28*smoothstep(.5,1.6,s)),a);v*=1.-a*.92;}
 c=mix(c,bc,z*brume.z);v*=1.-z*brume.z;o=vec4(c,1.);k=vec4((rot*n).xy*.5+.5,I.x,v*(em>.5?.8:1.));}`;
const VQ = `#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}`;
const FQ = `#version 300 es
precision highp float;uniform sampler2D ca,nb;uniform highp sampler2D pr;uniform vec2 res;uniform float ech,boue,tremble,t;uniform vec4 voile[4],zone[4];uniform float noir[4];uniform int nz;out vec4 o;
float ha(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float br(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+vec2(1,1)),f.x),f.y);}
float iz(vec2 p){return 1.0001-texture(pr,p/res).r;}
void main(){vec2 p=gl_FragCoord.xy,q=p/ech;vec2 w=(vec2(br(q*.055+boue),br(q*.055+boue+31.))-.5)*2.6*ech*tremble;vec2 s=p+w;int z=0;for(int i=0;i<4;i++){if(i>=nz)break;vec4 a=zone[i];if(p.x>=a.x&&p.y>=a.y&&p.x<a.z&&p.y<a.w){z=i;s=clamp(s,a.xy+1.5,a.zw-1.5);}}
 vec4 Z=zone[z];float g=(.75+.8*br(q*.023+boue*.7+9.))*ech,G=g*1.35;vec4 n=texture(nb,s/res);float d=iz(s);
 vec2 e[4]=vec2[4](vec2(1.,1.),vec2(-1.,-1.),vec2(1.,-1.),vec2(-1.,1.));float f[4];float D=0.,M=0.,Y=0.,v=n.w;
 for(int i=0;i<4;i++){f[i]=iz(clamp(s+e[i]*G*.72,Z.xy+.5,Z.zw-.5));vec4 m=texture(nb,clamp(s+e[i]*g*.62,Z.xy+.5,Z.zw-.5)/res);vec2 y=m.xy-n.xy;M=max(M,dot(y,y));Y=max(Y,step(.002,abs(m.z-n.z)));v=max(v,m.w);}
 D=max(abs(f[0]+f[1]-2.*d),abs(f[2]+f[3]-2.*d))/max(d,.0005);float E=max(smoothstep(.05,.13,D),max(smoothstep(.05,.13,M)*.9,Y*.95));E*=smoothstep(0.,.35,v);
 vec3 c=texture(ca,s/res).rgb;c=mix(c,vec3(.075,.055,.1),clamp(E,0.,1.));
 vec2 u=(p-Z.xy)/(Z.zw-Z.xy);float V=u.x*(1.-u.x)*u.y*(1.-u.y)*16.;c*=mix(.52,1.,smoothstep(0.,.5,V));c*=.95+.1*br(q*.9)+.035*(ha(floor(q))-.5);
 c=mix(c,voile[z].rgb,voile[z].a);c*=1.-noir[z];o=vec4(c,1.);}`;

export type M4 = Float32Array;
const persp = (ch: number, as: number, n: number, f: number): M4 => { const t = 1 / tan(ch / 2); return new Float32Array([t / as, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]); };
const axes = (a: number, ta: number, ro: number) => { const f = [sin(a) * cos(ta), sin(ta), cos(a) * cos(ta)], d = [-cos(a), 0, sin(a)], h = [d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]], c = cos(ro), s = sin(ro); return { f, D: d.map((q, i) => q * c + h[i] * s), H: h.map((q, i) => q * c - d[i] * s) }; };
const regard = (x: number, y: number, z: number, a: number, ta: number, ro: number): M4 => { const { f, D, H } = axes(a, ta, ro); return new Float32Array([D[0], H[0], -f[0], 0, D[1], H[1], -f[1], 0, D[2], H[2], -f[2], 0, -(D[0] * x + D[1] * y + D[2] * z), -(H[0] * x + H[1] * y + H[2] * z), f[0] * x + f[1] * y + f[2] * z, 1]); };
export const mul = (a: M4, b: M4): M4 => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
/** Placed, turned, then tipped and rolled. */
export const pose = (x: number, y: number, z: number, a: number, s = 1, penche = 0, roule = 0): M4 => { const c = cos(a), i = sin(a), cp = cos(penche), sp = sin(penche), cr = cos(roule), sr = sin(roule), t = (p: number, q: number, r: number) => [s * (c * p + i * r), s * q, s * (-i * p + c * r)], A = t(cr, cp * sr, sp * sr), B = t(-sr, cp * cr, sp * cr), C = t(0, -sp, cp); return new Float32Array([A[0], A[1], A[2], 0, B[0], B[1], B[2], 0, C[0], C[1], C[2], 0, x, y, z, 1]); };
/** How a part stands when it is this far open. */
export function ouverture(c: Charniere, u: number): M4 {
  if (c.s === "t") return pose(0, 0, 0.4 * u, 0); if (c.s === "r") { const k = 1 - 0.8 * u; return new Float32Array([k, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1 + 0.6 * u, 0, c.x * (1 - k), 0, -c.z * 0.6 * u, 1]); }
  const au = pose(c.x, c.y, c.z, 0), ici = pose(-c.x, -c.y, -c.z, 0), r = c.s === "g" ? pose(0, 0, 0, -1.9 * u) : c.s === "d" ? pose(0, 0, 0, 1.9 * u) : c.s === "b" ? pose(0, 0, 0, 0, 1, 1.45 * u) : pose(0, 0, 0, 0, 1, (c.s === "H" ? -1.2 : -1.45) * u); return mul(mul(au, r), ici);
}

/** Corners and triangles, one after the other. */
export class Boue {
  private b = new ArrayBuffer(OCT * 4096); private i16 = new Int16Array(this.b); private u16 = new Uint16Array(this.b); private i8 = new Int8Array(this.b); private u8 = new Uint8Array(this.b); n = 0; ix: number[] = []; private f: Fonds;
  constructor(f: Fonds) { this.f = f; }
  private place(k: number) { let l = this.b.byteLength; while ((this.n + k) * OCT > l) l *= 2; if (l === this.b.byteLength) return; const v = new ArrayBuffer(l); new Uint8Array(v).set(this.u8), (this.b = v), (this.i16 = new Int16Array(v)), (this.u16 = new Uint16Array(v)), (this.i8 = new Int8Array(v)), (this.u8 = new Uint8Array(v)); }
  som(x: number, y: number, z: number, nx: number, ny: number, nz: number, page: number, id: number, c: T3, clair: number, u: number, v: number, feu = 0) { this.place(1); const o = this.n * OCT, h = o >> 1; (this.i16[h] = x * 1000), (this.i16[h + 1] = y * 1000), (this.i16[h + 2] = z * 1000), (this.u8[o + 6] = page + 1), (this.u8[o + 7] = id), (this.i8[o + 8] = nx * 127), (this.i8[o + 9] = ny * 127), (this.i8[o + 10] = nz * 127), (this.i8[o + 11] = feu * 127), (this.u8[o + 12] = clamp(c[0]) * 255), (this.u8[o + 13] = clamp(c[1]) * 255), (this.u8[o + 14] = clamp(c[2]) * 255), (this.u8[o + 15] = clamp(clair) * 255), (this.u16[h + 8] = u * 2048), (this.u16[h + 9] = v * 2048); return this.n++; }
  /** A sheet: a corner, two directions, two lengths. `me`: metres for one picture. */
  nappe(o: readonly number[], du: readonly number[], dv: readonly number[], L: number, H: number, page: number, me: number, u0: number, v0: number, id: number, c: T3, clair: (u: number, v: number) => number, pas = 0.9, feu = 0) {
    if (L < 0.004 || H < 0.004) return; const nx = du[1] * dv[2] - du[2] * dv[1], ny = du[2] * dv[0] - du[0] * dv[2], nz = du[0] * dv[1] - du[1] * dv[0], a = max(1, ceil(L / pas)), b = max(1, ceil(H / pas)), U0 = ((u0 / me) % 1) + 1, V0 = ceil(H / me) + 2 - ((v0 / me) % 1), d = this.n;
    for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const x = (L * i) / a, y = (H * j) / b; this.som(o[0] + du[0] * x + dv[0] * y, o[1] + du[1] * x + dv[1] * y, o[2] + du[2] * x + dv[2] * y, nx, ny, nz, page, id, c, clair(x, y), U0 + x / me, V0 - y / me, feu); }
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const k = d + j * (a + 1) + i, l = k + a + 1; this.ix.push(k, k + 1, l + 1, k, l + 1, l); }
  }
  /** Something from the workshop, stood there for good. `bouts`: which of its parts. */
  forme(m: string, M: M4, ton: T3 = [1, 1, 1], bouts: readonly number[] = [0], id = 0, clair: (y: number) => number = () => 1) {
    const f = this.f.formes.get(m); if (!f) return; const { octets: O, d: D, tri } = this.f, s = 1 / (sqrt(M[0] * M[0] + M[1] * M[1] + M[2] * M[2]) || 1), de = this.n, vu = new Int32Array(f.v).fill(-1); this.place(f.v);
    for (const q of bouts) { const r = f.m[q]; if (!r) continue; for (let i = r[0]; i < r[0] + r[1]; i++) { const j = tri[i] - f.b; if (vu[j] < 0) { const e = (f.b + j) * OCT, x = D.getInt16(e, true) / 1000, y = D.getInt16(e + 2, true) / 1000, z = D.getInt16(e + 4, true) / 1000, a = D.getInt8(e + 8) / 127, b = D.getInt8(e + 9) / 127, c = D.getInt8(e + 10) / 127; vu[j] = this.som(M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14], (M[0] * a + M[4] * b + M[8] * c) * s, (M[1] * a + M[5] * b + M[9] * c) * s, (M[2] * a + M[6] * b + M[10] * c) * s, -1, ((O[e + 7] + id) % 253) + 1, [(O[e + 12] / 255) * ton[0], (O[e + 13] / 255) * ton[1], (O[e + 14] / 255) * ton[2]], (O[e + 15] / 255) * clair(y), 0, 0, D.getInt8(e + 11) / 127); } this.ix.push(vu[j]); } } void de;
  }
  rend() { return { v: new Uint8Array(this.b, 0, this.n * OCT), i: new Uint32Array(this.ix) }; }
}
export interface Fonds { d: DataView; octets: Uint8Array; tri: Uint32Array; formes: Map<string, Forme> }
let fonds: Promise<Fonds> | null = null;
export const charge = (): Promise<Fonds> => (fonds ??= (async () => {
  const r = await fetch(formesUrl).then((x) => (x.ok ? x.arrayBuffer() : Promise.reject(new Error(`${x.status}`)))), t = new DataView(r).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(r, 4, t))) as { sommets: number; coins: number; m: { n: string; b: number; v: number; m: [number, number][]; lo: T3; hi: T3; c?: [string, number, number, number][]; os?: [string, number, number, number, number][] }[] };
  const octets = new Uint8Array(r, 4 + t, h.sommets * OCT).slice(), petit = new Uint16Array(r.slice(4 + t + h.sommets * OCT, 4 + t + h.sommets * OCT + h.coins * 2)), tri = new Uint32Array(h.coins), formes = new Map<string, Forme>();
  for (const m of h.m) { for (const [de, k] of m.m) for (let i = de; i < de + k; i++) tri[i] = petit[i] + m.b; formes.set(m.n, { nom: m.n, m: m.m, b: m.b, v: m.v, lo: m.lo, hi: m.hi, c: (m.c ?? []).map(([s, x, y, z]) => ({ s, x, y, z })), os: m.os?.map(([nom, pere, x, y, z]) => ({ nom, pere, x, y, z })) }); }
  return { d: new DataView(octets.buffer), octets, tri, formes };
})().catch((e) => { fonds = null; throw e; }));

type U = Record<string, WebGLUniformLocation | null>;
interface Lot { vao: WebGLVertexArrayObject; vbo: WebGLBuffer; ibo: WebGLBuffer; n: number }
const IDENT = pose(0, 0, 0, 0);
export class Encre3 {
  readonly toile = document.createElement("canvas"); readonly f: Fonds; W = 0; H = 0; triangles = 0; appels = 0; private g: WebGL2RenderingContext; private p: WebGLProgram; private q: WebGLProgram; private u: U = {}; private w: U = {}; private tx: WebGLTexture; private tout: Lot; private feuille: Lot; private lots = new Map<string, Lot>(); private fbo: WebGLFramebuffer; private ca: WebGLTexture; private nb: WebGLTexture; private pr: WebGLTexture; readonly pages: number; private vide: WebGLVertexArrayObject;
  get perdu() { return this.g.isContextLost(); }
  constructor(f: Fonds, pages: number, W = 960, H = 540) {
    const g = this.toile.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance", preserveDrawingBuffer: true }); if (!g) throw new Error("webgl2"); (this.g = g), (this.f = f), (this.pages = pages);
    const prog = (vs: string, fs: string, u: U) => { const p = g.createProgram()!, un = (t: number, s: string) => { const h = g.createShader(t)!; g.shaderSource(h, s), g.compileShader(h), g.attachShader(p, h); return h; }, a = un(g.VERTEX_SHADER, vs), b = un(g.FRAGMENT_SHADER, fs); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error(`${g.getProgramInfoLog(p)} ${g.getShaderInfoLog(a)} ${g.getShaderInfoLog(b)}`); const n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) as number; for (let i = 0; i < n; i++) { const q = g.getActiveUniform(p, i)!.name; u[q.replace("[0]", "")] = g.getUniformLocation(p, q); } return p; };
    (this.p = prog(VS, FS, this.u)), (this.q = prog(VQ, FQ, this.w)), g.useProgram(this.p), g.uniform1i(this.u.tx, 0), g.useProgram(this.q), g.uniform1i(this.w.ca, 1), g.uniform1i(this.w.nb, 2), g.uniform1i(this.w.pr, 3);
    (this.tx = g.createTexture()!), g.activeTexture(g.TEXTURE0), g.bindTexture(g.TEXTURE_2D_ARRAY, this.tx), g.texStorage3D(g.TEXTURE_2D_ARRAY, 6, g.RGBA8, COTE, COTE, pages); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.REPEAT], [g.TEXTURE_WRAP_T, g.REPEAT]]) g.texParameteri(g.TEXTURE_2D_ARRAY, k, v);
    this.tout = this.lot(f.octets, f.tri); const b = new Boue(f); b.nappe([-0.5, -0.5, 0], [1, 0, 0], [0, 1, 0], 1, 1, 0, 1, 0, 0, 250, [1, 1, 1], () => 1, 1); const r = b.rend(), v = r.v.slice(), h = new Uint16Array(v.buffer); [[0, 1], [1, 1], [0, 0], [1, 0]].forEach(([x, y], i) => ((h[i * 12 + 8] = x * 2048), (h[i * 12 + 9] = y * 2048))); this.feuille = this.lot(v, r.i); this.vide = g.createVertexArray()!;
    const tex = () => { const t = g.createTexture()!; return t; }; (this.ca = tex()), (this.nb = tex()), (this.pr = tex()), (this.fbo = g.createFramebuffer()!), this.taille(W, H);
  }
  /** A picture for the walls, a face, a window. */
  image(k: number, c: HTMLCanvasElement) { const { g } = this; if (k >= this.pages) return; g.activeTexture(g.TEXTURE0), g.bindTexture(g.TEXTURE_2D_ARRAY, this.tx); let s = c; if (c.width !== COTE || c.height !== COTE) { s = document.createElement("canvas"); (s.width = s.height = COTE), s.getContext("2d")!.drawImage(c, 0, 0, COTE, COTE); } g.texSubImage3D(g.TEXTURE_2D_ARRAY, 0, 0, 0, k, COTE, COTE, 1, g.RGBA, g.UNSIGNED_BYTE, s); let av = s; for (let l = 1, w = COTE / 2; l < 6; l++, w /= 2) { const m = document.createElement("canvas"); (m.width = m.height = w), m.getContext("2d")!.drawImage(av, 0, 0, w, w), g.texSubImage3D(g.TEXTURE_2D_ARRAY, l, 0, 0, k, w, w, 1, g.RGBA, g.UNSIGNED_BYTE, m), (av = m); } }
  taille(W: number, H: number) {
    if (W === this.W && H === this.H) return; const { g } = this; (this.W = W), (this.H = H), (this.toile.width = W), (this.toile.height = H); const t = (k: number, x: WebGLTexture, i: number, f: number, y: number) => { g.activeTexture(g.TEXTURE0 + k), g.bindTexture(g.TEXTURE_2D, x), g.texImage2D(g.TEXTURE_2D, 0, i, W, H, 0, f, y, null); const m = k === 1 ? g.LINEAR : g.NEAREST; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, m), g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, m), g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE), g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); };
    t(1, this.ca, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE), t(2, this.nb, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE), t(3, this.pr, g.DEPTH_COMPONENT24, g.DEPTH_COMPONENT, g.UNSIGNED_INT); g.bindFramebuffer(g.FRAMEBUFFER, this.fbo), g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.ca, 0), g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT1, g.TEXTURE_2D, this.nb, 0), g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, this.pr, 0), g.drawBuffers([g.COLOR_ATTACHMENT0, g.COLOR_ATTACHMENT1]);
  }
  squelette(m: string): Os[] { return this.f.formes.get(m)!.os!; }
  private lot(v: Uint8Array, i: Uint32Array): Lot { const { g } = this, vao = g.createVertexArray()!, vbo = g.createBuffer()!, ibo = g.createBuffer()!; g.bindVertexArray(vao), g.bindBuffer(g.ARRAY_BUFFER, vbo), g.bufferData(g.ARRAY_BUFFER, v, g.STATIC_DRAW), g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ibo), g.bufferData(g.ELEMENT_ARRAY_BUFFER, i, g.STATIC_DRAW); for (const [q, n, t, nn, o] of [[0, 3, g.SHORT, false, 0], [1, 2, g.UNSIGNED_BYTE, false, 6], [2, 4, g.BYTE, true, 8], [3, 4, g.UNSIGNED_BYTE, true, 12], [4, 2, g.UNSIGNED_SHORT, false, 16], [5, 4, g.UNSIGNED_BYTE, false, 20]] as const) g.enableVertexAttribArray(q), g.vertexAttribPointer(q, n, t, nn, OCT, o); g.bindVertexArray(null); return { vao, vbo, ibo, n: i.length }; }
  /** One batch that does not move. Built once. */
  batit(cle: string, fait: (b: Boue) => void) { if (this.lots.has(cle)) return; const b = new Boue(this.f); fait(b); const r = b.rend(); this.lots.set(cle, this.lot(r.v, r.i)); }
  oublie(garde: (cle: string) => boolean = () => false) { for (const [k, l] of this.lots) if (!garde(k)) this.g.deleteVertexArray(l.vao), this.g.deleteBuffer(l.vbo), this.g.deleteBuffer(l.ibo), this.lots.delete(k); }
  peint(S: Scene3, vues: Vue3[]) {
    if (this.perdu) return; const { g, u, w, W, H, f } = this; (this.triangles = 0), (this.appels = 0); g.bindFramebuffer(g.FRAMEBUFFER, this.fbo), g.useProgram(this.p), g.enable(g.DEPTH_TEST), g.depthFunc(g.LEQUAL), g.depthMask(true), g.enable(g.SCISSOR_TEST), g.disable(g.BLEND), g.activeTexture(g.TEXTURE0), g.bindTexture(g.TEXTURE_2D_ARRAY, this.tx);
    const [br, bv, bb, bd, bf] = S.brume; g.uniform3f(u.bc, br, bv, bb), g.uniform4f(u.brume, bd, bf, 1, 0), g.uniform3f(u.gt, ...S.gazTon), g.uniform1f(u.t, S.t % 1000), g.uniform1f(u.traits, S.traits ?? 1); { const a = new Float32Array(NG * 4); S.gaz.slice(0, NG).forEach((q, i) => a.set(q, i * 4)), g.uniform4fv(u.gaz, a), g.uniform1i(u.ng, min(NG, S.gaz.length)); }
    const zones = new Float32Array(16), voiles = new Float32Array(16), noirs = new Float32Array(4);
    vues.slice(0, 4).forEach((v, k) => {
      const X = floor(v.ou[0] * W), Y = floor((1 - v.ou[1] - v.ou[3]) * H), L = floor((v.ou[0] + v.ou[2]) * W) - X, Q = floor((1 - v.ou[1]) * H) - Y; zones.set([X, Y, X + L, Y + Q], k * 4), v.voile && voiles.set(v.voile, k * 4), (noirs[k] = v.noir ?? 0); g.viewport(X, Y, L, Q), g.scissor(X, Y, L, Q), g.clearBufferfv(g.COLOR, 0, [br, bv, bb, 1]), g.clearBufferfv(g.COLOR, 1, [0.5, 0.5, 0, 0]), g.clearBufferfv(g.DEPTH, 0, [1]); if ((v.noir ?? 0) >= 1) return;
      const VUE = regard(v.x, v.y, v.z, v.a, v.tangue, v.roule), PJ = persp(v.champ, L / Q, 0.05, 60), VP = mul(PJ, VUE), ax = axes(v.a, v.tangue, v.roule); g.uniformMatrix4fv(u.vp, false, VP), g.uniform3f(u.oeil, v.x, v.y, v.z), g.uniformMatrix3fv(u.rot, false, [VUE[0], VUE[1], VUE[2], VUE[4], VUE[5], VUE[6], VUE[8], VUE[9], VUE[10]]); const la = (v.lampes ?? []).slice(0, 2), tp = new Float32Array(8), td = new Float32Array(8); la.forEach((q, i) => (tp.set([q.x, q.y, q.z, q.f], i * 4), td.set([sin(q.a) * cos(q.tangue), sin(q.tangue), cos(q.a) * cos(q.tangue), 0], i * 4))), g.uniform4fv(u.tp, tp), g.uniform4fv(u.td, td), g.uniform1i(u.nt, la.length);
      let der = -99; const feux = (i: number) => { if (i === der) return; der = i; const q = (S.feux.get(i) ?? []).slice(0, NL), a = new Float32Array(NL * 4), c = new Float32Array(NL * 3); q.forEach((o, j) => (a.set([o.x, o.y, o.z, o.r], j * 4), c.set(o.c, j * 3))), g.uniform1i(u.nl, q.length), g.uniform4fv(u.lp, a), g.uniform3fv(u.lc, c), g.uniform3f(u.amb, ...S.ambiance); };
      let vao: Lot | null = null; const trace = (o: Lot, M: M4, de = 0, n = o.n) => { if (n <= 0) return; if (vao !== o) g.bindVertexArray(o.vao), (vao = o); g.uniformMatrix4fv(u.m, false, M), g.drawElements(g.TRIANGLES, n, g.UNSIGNED_INT, de * 4), (this.triangles += n / 3), this.appels++; }, reste = () => (g.uniform1f(u.feu, 0), g.uniform1f(u.page, -1), g.uniform1f(u.ident, 0), g.uniform3f(u.ton, 1, 1, 1), g.uniform1f(u.vu, 1), g.uniform1i(u.peau, 0), g.uniform4f(u.uvx, 1, 1, 0, 0)), ici = v.ici ?? 0; reste();
      // Out of sight, behind the shoulder: not worth the ink.
      const dedans = (x: number, y: number, z: number, r: number) => { const dx = x - v.x, dy = y - v.y, dz = z - v.z, p = dx * ax.f[0] + dy * ax.f[1] + dz * ax.f[2]; if (p < -r) return false; const t = tan(v.champ / 2), q = abs(dx * ax.D[0] + dy * ax.D[1] + dz * ax.D[2]), e = t * (L / Q); return q <= max(0, p) * e + r * sqrt(1 + e * e); };
      g.enable(g.CULL_FACE); for (const c of v.lots) { const l = this.lots.get(c); if (l) feux(+c.split(":")[1] || 0), trace(l, IDENT); } g.disable(g.CULL_FACE);
      const chose = (o: Chose3, base?: M4) => { const q = f.formes.get(o.m); if (!q || (o.vu ?? 1) <= 0) return; const s = o.s ?? 1; if (!base && !o.M && !dedans(o.x, o.y + ((q.lo[1] + q.hi[1]) / 2) * s, o.z, max(q.hi[0], q.hi[1], q.hi[2], -q.lo[0], -q.lo[2]) * s * 1.2)) return; feux(o.p ?? ici); const M0 = o.M ?? pose(o.x, o.y, o.z, o.a, s, o.penche, o.roule), M = base ? mul(base, M0) : M0; o.ton && g.uniform3f(u.ton, ...o.ton), o.feu && g.uniform1f(u.feu, o.feu), o.vu !== undefined && g.uniform1f(u.vu, o.vu), g.uniform1f(u.ident, abs(floor(o.x * 97 + o.z * 57 + o.y * 31)) % 200); q.m.forEach(([de, n], i) => { if (o.bout !== undefined && o.bout !== i) return; const c = q.c[i - 1], k = o.ouvre?.[i - 1] ?? 0; trace(this.tout, c && k ? mul(M, ouverture(c, k)) : M, de, n); }); if (o.ton || o.feu || o.vu !== undefined) g.uniform3f(u.ton, 1, 1, 1), g.uniform1f(u.feu, 0), g.uniform1f(u.vu, 1); g.uniform1f(u.ident, 0); };
      const carte = (o: Carte3, M0?: M4) => { if ((o.vu ?? 1) <= 0) return; feux(o.p ?? ici), g.uniform1f(u.page, o.page), g.uniform1f(u.feu, o.feu ?? 0), o.ton && g.uniform3f(u.ton, ...o.ton), o.vu !== undefined && g.uniform1f(u.vu, o.vu); const a = o.face ? Math.atan2(v.x - o.x, v.z - o.z) : o.a; trace(this.feuille, mul(M0 ?? pose(o.x, o.y, o.z, a, 1, o.penche ?? 0, o.roule ?? 0), new Float32Array([o.l, 0, 0, 0, 0, o.h, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]))); reste(); };
      for (const o of S.choses) chose(o); for (const o of v.choses ?? []) chose(o); for (const o of S.cartes) carte(o); for (const o of v.cartes ?? []) carte(o);
      for (const e of [...S.etres, ...(v.etres ?? [])]) {
        if ((e.vu ?? 1) <= 0) continue; const q = f.formes.get(e.m), s = e.s ?? 1; if (!q || !dedans(e.x, e.y + 0.9 * s, e.z, 1.3 * s)) continue; feux(e.p ?? ici); const M = pose(e.x, e.y, e.z, e.a, s, 0, e.roule ?? 0), B = e.corps.m; e.ton && g.uniform3f(u.ton, ...e.ton), g.uniform1f(u.feu, e.feu ?? 0), g.uniform1f(u.vu, e.vu ?? 1), g.uniform1i(u.peau, 1), g.uniform4fv(u.os, B), g.uniform1f(u.ident, abs(floor(e.x * 13 + e.z * 7)) % 90); for (const [de, n] of q.m) trace(this.tout, M, de, n); reste();
        const os = (i: number): M4 => new Float32Array([B[i * 12], B[i * 12 + 4], B[i * 12 + 8], 0, B[i * 12 + 1], B[i * 12 + 5], B[i * 12 + 9], 0, B[i * 12 + 2], B[i * 12 + 6], B[i * 12 + 10], 0, B[i * 12 + 3], B[i * 12 + 7], B[i * 12 + 11], 1]);
        // The head is cut out of paper: it turns towards whoever looks, or shows the back of its hair.
        if (e.tete) { const o = q.os![4], T = mul(mul(M, os(4)), pose(o.x, o.y + 0.13, o.z, 0)), dx = v.x - T[12], dz = v.z - T[14], c = Math.atan2(dx, dz), fa = Math.atan2(T[8], T[10]); let d = c - fa; while (d > PI) d -= TAU; while (d < -PI) d += TAU; const av = abs(d) < 1.75, ro = Math.atan2(-T[1], T[5]) * (av ? 1 : -1), l = (e.tete[2] ?? 0.46) * s; carte({ x: T[12], y: T[13], z: T[14], a: lerp(0, c, 1), l: l * (av ? 1 - 0.12 * clamp(abs(d) - 0.7) : 1), h: l, page: av ? e.tete[0] : e.tete[1], roule: ro, penche: 0, feu: e.feu, ton: e.ton && !av ? undefined : undefined, vu: e.vu }); }
        for (const h of e.tient ?? []) { const o = q.os![h.os]; if (o) chose({ ...h.c, x: 0, y: 0, z: 0, a: 0, M: mul(mul(mul(M, os(h.os)), pose(o.x, o.y, o.z, 0)), pose(h.c.x ?? 0, h.c.y ?? 0, h.c.z ?? 0, h.c.a ?? 0, h.c.s, h.c.penche, h.c.roule)) }); }
      }
      if (v.mains?.length) { g.clearBufferfv(g.DEPTH, 0, [1]); const { f: F, D, H: h } = ax, OE = new Float32Array([-D[0], -D[1], -D[2], 0, h[0], h[1], h[2], 0, F[0], F[1], F[2], 0, v.x, v.y, v.z, 1]); for (const o of v.mains) chose({ ...o, x: 0, y: 0, z: 0, a: 0, M: mul(OE, pose(-o.x, o.y, o.z, o.a, o.s ?? 1, o.penche, o.roule)) }); }
    });
    g.bindFramebuffer(g.FRAMEBUFFER, null), g.disable(g.SCISSOR_TEST), g.disable(g.DEPTH_TEST), g.viewport(0, 0, W, H), g.useProgram(this.q); for (const [k, x] of [[1, this.ca], [2, this.nb], [3, this.pr]] as const) g.activeTexture(g.TEXTURE0 + k), g.bindTexture(g.TEXTURE_2D, x);
    g.uniform2f(w.res, W, H), g.uniform1f(w.ech, H / 540), g.uniform1f(w.boue, (floor(S.t * 8) * 7.31) % 97), g.uniform1f(w.tremble, S.tremble ?? 1), g.uniform1f(w.t, S.t % 1000), g.uniform4fv(w.zone, zones), g.uniform4fv(w.voile, voiles), g.uniform1fv(w.noir, noirs), g.uniform1i(w.nz, min(4, vues.length)), g.bindVertexArray(this.vide), g.drawArrays(g.TRIANGLES, 0, 3), g.bindVertexArray(null);
  }
  ferme() { this.g.getExtension("WEBGL_lose_context")?.loseContext(); }
}
