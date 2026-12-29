// The house, in three dimensions: one torch that casts shadows, lamps that stay in their rooms and leak through doors, the moon through windows. WebGL2, nothing else.
import { type Corps } from "./vice-corps";
import { EP, HAUT, HP, LARGE, TAILLES, type Meuble, type Plan, type Porte } from "./vice-plan";
import { PI, abs, clamp, cos, floor, max, min, sin, sqrt } from "./pinceau";
import grainUrl from "./vice/grain.webp?url";
import gensUrl from "./vice/gens.bin?url";
import maisonUrl from "./vice/maison.bin?url";
import mursUrl from "./vice/murs.webp?url";
import reliefsUrl from "./vice/reliefs.webp?url";
import type { Espece } from "./vice";
const PEAUX = import.meta.glob("./vice/*.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>;

export interface Os { nom: string; pere: number; x: number; y: number; z: number }
interface Modele { n: number; k: number; pos: Float32Array; nor: Int8Array; uv: Float32Array; tint: Uint8Array; fx: Uint8Array; ix: Uint16Array | Uint32Array; os?: Os[]; bi?: Uint8Array; bw?: Uint8Array; lo: number[]; sp: number[] }
interface Entete { name: string; at: number; n: number; k: number; lo: number[]; span: number[]; wide?: 1; bones?: [string, number, number, number, number][] }
const lis = async (url: string): Promise<Map<string, Modele>> => {
  const r = await fetch(url); if (!r.ok) throw new Error(`${url} : ${r.status}`); const b = await r.arrayBuffer(), t = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, t))) as Entete[], m = new Map<string, Modele>();
  for (const e of h) {
    let at = 4 + t + e.at; const prend = <A>(F: new (b: ArrayBuffer, o: number, n: number) => A, n: number, o: number) => { const a = new F(b, at, n); at += n * o; return a; };
    const p = prend(Uint16Array, e.n * 4, 2), nor = prend(Int8Array, e.n * 4, 1), u = prend(Int16Array, e.n * 2, 2), tint = prend(Uint8Array, e.n * 4, 1), fx = prend(Uint8Array, e.n * 4, 1), bi = e.bones && prend(Uint8Array, e.n * 4, 1), bw = e.bones && prend(Uint8Array, e.n * 4, 1), ix = e.wide ? prend(Uint32Array, e.k, 4) : prend(Uint16Array, e.k, 2);
    const pos = new Float32Array(e.n * 3), uv = new Float32Array(e.n * 2); for (let i = 0; i < e.n; i++) { for (let c = 0; c < 3; c++) pos[i * 3 + c] = e.lo[c] + (p[i * 4 + c] / 65535) * e.span[c]; (uv[i * 2] = (u[i * 2] / 32767) * 8), (uv[i * 2 + 1] = (u[i * 2 + 1] / 32767) * 8); }
    m.set(e.name, { n: e.n, k: e.k, pos, nor, uv, tint, fx, ix, os: e.bones?.map(([nom, pere, x, y, z]) => ({ nom, pere, x, y, z })), bi, bw, lo: e.lo, sp: e.span });
  }
  return m;
};
const photo = (url: string) => new Promise<HTMLImageElement>((oui, non) => { const i = new Image(); i.onload = () => oui(i); i.onerror = () => non(new Error(url)); i.src = url; });

// --- Shaders ------------------------------------------------------------------------------------------------------------------
/** wallA wallB wallC carpet parquet tiles plaster wood planks lino ward stone: the order of murs.webp. */
export const COUCHES = { rideau: 0, sang: 1, kaki: 2, moquette: 3, parquet: 4, damier: 5, platre: 6, bois: 7, planches: 8, lino: 9, faience: 10, pierre: 11 } as const;
type Couche = keyof typeof COUCHES;
const METRES = [2.4, 2.4, 2.4, 2.2, 3.2, 2.4, 4, 1.6, 1.8, 2.6, 1.8, 3.4], NL = 4, NP = 8, NF = 4;
const VS = (os: boolean) => `#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec4 n;layout(location=2) in vec2 u;layout(location=3) in vec4 c;layout(location=4) in vec4 f;${os ? "layout(location=5) in vec4 bi;layout(location=6) in vec4 bw;uniform vec4 os[66];" : ""}
uniform mat4 vp,m,lm;out vec3 P,Q;out vec2 U;out vec4 C,S;flat out vec4 F;
void main(){vec3 q=p,k=n.xyz;${os ? "vec4 a=vec4(0.),b=a,d=a;for(int i=0;i<4;i++){int j=int(bi[i]+.5)*3;a+=os[j]*bw[i];b+=os[j+1]*bw[i];d+=os[j+2]*bw[i];}vec4 h=vec4(p,1.);q=vec3(dot(a,h),dot(b,h),dot(d,h));k=vec3(dot(a.xyz,n.xyz),dot(b.xyz,n.xyz),dot(d.xyz,n.xyz));" : ""}
vec4 w=m*vec4(q,1.);P=w.xyz;Q=mat3(m)*k;U=u;C=c;F=f;S=lm*(w+vec4(normalize(Q)*.018,0.));gl_Position=vp*w;}`;
const FS = `#version 300 es
precision highp float;precision highp int;precision mediump sampler2DArray;precision mediump sampler2DShadow;
in vec3 P,Q;in vec2 U;in vec4 C,S;flat in vec4 F;out vec4 o;
uniform sampler2DArray tc,tr;uniform sampler2D tg,ts;uniform sampler2DShadow so;
uniform vec3 e,tp,td,tl,lune,amb,fc;uniform vec4 lp[${NL}],la[${NL}],pp[${NP}],fp[${NF}],fa[${NF}];uniform vec3 lc[${NL}];uniform vec3 pq[${NP}];uniform int nl,np,nf;uniform float temps,uvl,vu,eclat,fd,fant,mouille;
const float rel[12]=float[12](0.,0.,0.,1.,2.,3.,4.,5.,6.,7.,8.,9.);
float gr(vec3 k,vec3 n,float r,vec3 v,out float sp){float d=max(0.,dot(n,k));vec3 h=normalize(k+v);float s=mix(90.,6.,r);sp=d*pow(max(0.,dot(n,h)),s)*(1.-r)*(s*.02+.2);return d;}
float hz(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
 int k=int(F.w*8.+.5),cou=int(C.a*255.+.5)-1;vec3 v=e-P;float d=length(v);v/=d;vec3 n=normalize(Q);if(!gl_FrontFacing&&k>1&&k!=5)n=-n;vec3 a=C.rgb*C.rgb,em=vec3(0.);float r=F.x,me=F.y,al=1.,gl=F.z;
 if(cou>=0){vec3 t=texture(tc,vec3(U,float(cou))).rgb;a*=t*t;vec3 b=texture(tr,vec3(U,rel[cou])).rgb;vec3 T=abs(n.y)>.5?vec3(1.,0.,0.):normalize(vec3(n.z,0.,-n.x)),K=cross(n,T);n=normalize(n+(b.x-.5)*1.7*T+(b.y-.5)*1.7*K);r=clamp(b.z*1.05,.18,1.);}
 else if(k==5){vec3 t=texture(ts,vec2(U.x,1.-U.y)).rgb;a*=t*t;float l=dot(t,vec3(.4));vec3 px=dFdx(P),py=dFdy(P);float bx=dFdx(l),by=dFdy(l);vec3 g1=cross(py,n),g2=cross(n,px);float dt=dot(px,g1);n=normalize(abs(dt)*n-sign(dt)*(bx*g1+by*g2)*.007);r=mix(.5,.16,mouille);}
 else if(k==6){float q=length(U),ir=F.z,pu=F.y;me=0.;gl=0.;if(q<3.){a=mix(a,vec3(ir)*(.55+.45*sin(atan(U.y,U.x)*31.)),smoothstep(.5,.46,q)*step(.001,ir));a*=1.-.8*smoothstep(.40,.47,q)*smoothstep(.54,.48,q);a*=ir>0.?smoothstep(pu-.02,pu+.03,q):1.;a=mix(a,vec3(.25,.02,.015),.35*smoothstep(.55,.95,q)*step(.001,ir));}r=.06;}
 else if(k==7){float x=fract(U.x),s=hz(vec2(floor(U.x*9.),3.)),w=1.-U.y*.55;if(abs(x-.5)>.5*w-.12*s*U.y)discard;a*=.55+.9*hz(vec2(floor(U.x*14.),7.));r=mix(.78,.5,mouille);n=normalize(n+(x-.5)*.9*normalize(cross(n,vec3(0.,1.,.01))));}
 else if(k==8){vec4 t=texture(ts,U);if(gl>.5){gl=0.;al=t.a*uvl;em=vec3(.10,.9,.75)*C.rgb*(.7+.3*sin(temps*3.+U.x*9.));a=vec3(0.);}else{al=t.a*C.r;a=vec3(.012,.008,.008);r=.5;}if(al<.01)discard;}
 else if(k>0){float g=k==1?texture(tg,U*vec2(1.7,.8)).r:k==2?texture(tg,U*3.).g:k==3?texture(tg,U*1.3).b:texture(tg,U*.9).b;a*=k==4?.75+.5*g:.62+.76*g;float bx=dFdx(g),by=dFdy(g);vec3 px=dFdx(P),py=dFdy(P),g1=cross(py,n),g2=cross(n,px);float dt=dot(px,g1);n=normalize(abs(dt)*n-sign(dt)*(bx*g1+by*g2)*(k==2?.012:.004));r=clamp(r+(g-.5)*.3,.05,1.);}
 vec3 L=amb,R=vec3(0.);float sp;
 for(int i=0;i<${NL};i++){if(i>=nl)break;vec4 b=la[i];float dd=max(max(b.x-P.x,P.x-b.z),max(b.y-P.z,P.z-b.w)),ici=1.-smoothstep(-.02,.06,dd);vec3 w=lp[i].xyz-P;float q=length(w);w/=q;float f=max(0.,1.-q/lp[i].w);f=f*f/(.5+q*q*.5);
  if(ici<.99){float por=0.;for(int j=0;j<${NP};j++){if(j>=np)break;if(int(pq[j].x+.5)!=i)continue;vec4 z=pp[j];vec3 A=lp[i].xyz;float s0=z.z>.5?A.x-z.x:A.z-z.y,s1=z.z>.5?P.x-z.x:P.z-z.y;if(s0*s1>0.)continue;float t=s0/(s0-s1);vec3 h=mix(A,P,t);float lat=(z.z>.5?h.z-z.y:h.x-z.x),fl=.03+.05*q*(1.-t);por=max(por,smoothstep(z.w+fl,z.w-fl,abs(lat))*smoothstep(${HP.toFixed(2)}+fl,${HP.toFixed(2)}-fl,h.y)*pq[j].y);}f*=max(ici,por);}
  if(f>.0004){float g=gr(w,n,r,v,sp);L+=lc[i]*f*(g*.85+.15*ici);R+=lc[i]*f*sp;}}
 for(int i=0;i<${NF};i++){if(i>=nf)break;vec4 b=fa[i];if(P.x<b.x||P.x>b.z||P.z<b.y||P.z>b.w)continue;vec4 z=fp[i];vec3 w=z.z>.5?vec3(z.w*.72,.62,.31):vec3(.31,.62,z.w*.72);w=normalize(w);float s=z.z>.5?(z.x-P.x)/w.x:(z.y-P.z)/w.z;if(s<.03)continue;vec3 h=P+w*s;float lat=z.z>.5?h.z-z.y:h.x-z.x,y=h.y;float f=smoothstep(.53,.47,abs(lat))*smoothstep(.9,.96,y)*smoothstep(2.12,2.05,y)*smoothstep(.02,.05,abs(lat))*smoothstep(.01,.035,abs(y-1.32))*smoothstep(.01,.035,abs(y-1.74));if(f<=0.)continue;f*=.75+.25*sin(y*40.+lat*9.+temps*2.2+sin(lat*50.));float g=gr(w,n,r,v,sp);L+=lune*f*g;R+=lune*f*sp;}
 {vec3 w=tp-P;float q=length(w);w/=q;float c=dot(-w,td),sq=smoothstep(.70,.90,c)*.17+smoothstep(.87,.955,c)*.5+smoothstep(.945,.992,c)*.75;sq*=1.+.13*sin((1.-c)*190.);if(sq>.002){vec3 z=S.xyz/S.w;float s=0.;if(S.w>0.){float w2=.0013;s=(texture(so,z+vec3(-w2,-w2,0.))+texture(so,z+vec3(w2,-w2,0.))+texture(so,z+vec3(-w2,w2,0.))+texture(so,z+vec3(w2,w2,0.)))*.25;}float f=sq*s/(1.+.22*q+.075*q*q);float g=gr(w,n,r,v,sp);L+=tl*f*g;R+=tl*f*sp;}}
 if(eclat>0.){float f=eclat/(.5+.22*d*d);L+=vec3(f*max(0.,dot(n,v)));}
 vec3 z=a*(1.-me*.55)*L+R*mix(vec3(.3),a*2.2,me)+a*gl*gl*(cou>=0?1.:3.)*float(k!=6)+em;
 if(fant>0.){float f=pow(1.-max(0.,dot(n,v)),3.);z+=vec3(.10,.13,.15)*f*fant*(L+.03);}
 z=mix(fc,z,exp(-d*fd));z*=2.5;z=z*(1.+z*.055)/(1.+z);
 if(vu<1.){float h=hz(floor(gl_FragCoord.xy*.5)+floor(temps*14.));if(h>vu)discard;}
 o=vec4(sqrt(z),al);}`;
const VSO = (os: boolean) => `#version 300 es
layout(location=0) in vec3 p;${os ? "layout(location=5) in vec4 bi;layout(location=6) in vec4 bw;uniform vec4 os[66];" : ""}uniform mat4 vp,m;
void main(){vec3 q=p;${os ? "vec4 a=vec4(0.),b=a,d=a;for(int i=0;i<4;i++){int j=int(bi[i]+.5)*3;a+=os[j]*bw[i];b+=os[j+1]*bw[i];d+=os[j+2]*bw[i];}vec4 h=vec4(p,1.);q=vec3(dot(a,h),dot(b,h),dot(d,h));" : ""}gl_Position=vp*m*vec4(q,1.);}`;
const FSO = `#version 300 es
precision lowp float;out vec4 o;void main(){o=vec4(1.);}`;
/** Dust, only where the torch passes. */
const VSP = `#version 300 es
layout(location=0) in vec3 p;uniform mat4 vp;uniform vec3 e,tp,td,tl;uniform float temps,ht;out float A;
void main(){vec3 q=p+vec3(sin(temps*.21+p.y*9.)*.16,-temps*.035,cos(temps*.17+p.x*7.)*.16);q=e+(fract((q-e)/4.)-.5)*4.;q.y=clamp(q.y,.05,2.5);vec3 w=q-tp;float d=length(w),c=dot(w/d,td);A=smoothstep(.84,.97,c)/(.6+d*d*.7)*tl.g;gl_Position=vp*vec4(q,1.);gl_PointSize=clamp(ht*.0042/max(.3,gl_Position.w)*(.7+fract(p.x*7.)),1.,4.);}`;
const FSP = `#version 300 es
precision mediump float;in float A;out vec4 o;void main(){vec2 c=gl_PointCoord-.5;float f=max(0.,1.-length(c)*2.);o=vec4(vec3(1.,.95,.84)*A*f*.34,1.);}`;
/** What the camera on one's chest makes of it all. */
const VSI = `#version 300 es
layout(location=0) in vec2 p;out vec2 U;void main(){U=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FSI = `#version 300 es
precision highp float;in vec2 U;out vec4 o;uniform sampler2D s;uniform float temps,nerfs,casse,noir,rouge,uvl;uniform vec2 px;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 c=U-.5;float r2=dot(c,c);vec2 u=.5+c*(1.-.10*(.5-r2)+.03*nerfs*sin(temps*2.3)*r2);float li=floor(U.y*px.y*.5),b=0.;
 float tr=step(.985-.05*casse,h(vec2(floor(U.y*26.),floor(temps*17.))))*(casse+.12*nerfs);u.x+=tr*(h(vec2(li,floor(temps*23.)))-.5)*.16;u.x+=(h(vec2(li,floor(temps*30.)))-.5)*.0016*(1.+9.*casse);u.y+=casse*.05*(h(vec2(floor(temps*13.),2.))-.5);
 float ch=(.0014+.005*casse+.0024*nerfs*nerfs)*(1.+5.*r2);vec3 z=vec3(texture(s,u+vec2(ch,0.)).r,texture(s,u).g,texture(s,u-vec2(ch,0.)).b);
 vec3 fl=(texture(s,u+px.xx*0.+vec2(3./px.x,0.)).rgb+texture(s,u-vec2(3./px.x,0.)).rgb+texture(s,u+vec2(0.,3./px.y)).rgb+texture(s,u-vec2(0.,3./px.y)).rgb)*.25;z+=max(vec3(0.),fl-.62)*.55;
 float g=dot(z,vec3(.3,.59,.11));z=mix(z,vec3(g),.22+.2*nerfs);z=mix(z,z*vec3(.92,1.02,1.)+vec3(.0,.004,.007),.8);z*=mix(vec3(1.),vec3(.78,.62,1.3),uvl*.6);
 z*=1.-(.5+.45*nerfs)*smoothstep(.12,.52,r2*(1.+.18*nerfs*sin(temps*(2.+4.*nerfs))));z*=.955+.045*sin(U.y*px.y*3.14159);
 z+=(h(U*px+fract(temps)*91.)-.5)*(.055+.05*nerfs+.22*casse);z=mix(z,vec3(h(vec2(li,floor(temps*31.)))*.5),tr*.35*casse);z=mix(z,vec3(z.r*1.3+.06,z.g*.25,z.b*.22),rouge);z*=1.-noir;o=vec4(z,1.);}`;

type U = Record<string, WebGLUniformLocation | null>;
interface Prog { p: WebGLProgram; u: U }
interface Lot { vao: WebGLVertexArrayObject; n: number; type: number }
interface Piece { lot: Lot; x0: number; z0: number; x1: number; z1: number }
export interface Lampe { x: number; y: number; z: number; r: number; c: readonly [number, number, number]; salle: number }
export interface Marque { x: number; y: number; z: number; /** Normal of what it is on. */ n: "x+" | "x-" | "z+" | "z-" | "y"; a: number; t: number; k: number; uv: boolean }
export interface Etre { e: Espece; corps: Corps; x: number; y: number; z: number; a: number; roule?: number; taille?: number; vu?: number }
export interface Objet { m: string; x: number; y: number; z: number; a: number; s?: number; roule?: number; /** Tipped towards whoever holds it, and in front of everything. */ penche?: number }
export interface Vue3 {
  t: number; x: number; y: number; z: number; a: number; tangue: number; roule: number; champ?: number; salle: number;
  torche: { a: number; tangue: number; f: number; uv: number }; lampes: readonly Lampe[]; portes: readonly Porte[]; etres: readonly Etre[]; objets: readonly Objet[];
  nerfs: number; casse: number; noir: number; rouge: number; eclat: number; eclair: number; /** The dark that comes, metres of sight left. */ brume?: number;
}
const FORMAT = 32;
/** What the walls and the floor of a room are made of. */
export type Habit = { mur: Couche; bas?: Couche; sol: Couche; teinte?: readonly [number, number, number] };

const mul = (a: Float32Array, b: Float32Array) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) r[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3]; return r; };
const persp = (f: number, r: number, n: number, l: number) => { const t = 1 / Math.tan(f / 2); return new Float32Array([t / r, 0, 0, 0, 0, t, 0, 0, 0, 0, (l + n) / (n - l), -1, 0, 0, (2 * l * n) / (n - l), 0]); };
/** Looks along (a, tangue), leaning by `ro`. */
const oeil = (x: number, y: number, z: number, a: number, ta: number, ro: number) => { const f = [sin(a) * cos(ta), sin(ta), cos(a) * cos(ta)], d = [-cos(a), 0, sin(a)], h = [d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]], c = cos(ro), s = sin(ro), D = d.map((q, i) => q * c + h[i] * s), H = h.map((q, i) => q * c - d[i] * s); return new Float32Array([D[0], H[0], -f[0], 0, D[1], H[1], -f[1], 0, D[2], H[2], -f[2], 0, -(D[0] * x + D[1] * y + D[2] * z), -(H[0] * x + H[1] * y + H[2] * z), f[0] * x + f[1] * y + f[2] * z, 1]); };
const pose = (x: number, y: number, z: number, a: number, sx = 1, sy = 1, sz = 1, ro = 0) => { const c = cos(a), s = sin(a), C = cos(ro), S = sin(ro); return new Float32Array([c * C * sx, S * sx, -s * C * sx, 0, -c * S * sy, C * sy, s * S * sy, 0, s * sz, 0, c * sz, 0, x, y, z, 1]); };
const bascule = (a: number) => { const c = cos(a), s = sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };

/** Everything that is fetched, once for the evening. */
export interface Fonds { maison: Map<string, Modele>; gens: Map<string, Modele>; murs: HTMLImageElement; reliefs: HTMLImageElement; grain: HTMLImageElement; peau: (e: Espece) => Promise<HTMLImageElement> }
let fonds: Promise<Fonds> | null = null;
export const charge = (): Promise<Fonds> => (fonds ??= Promise.all([lis(maisonUrl), lis(gensUrl), photo(mursUrl), photo(reliefsUrl), photo(grainUrl)]).then(([maison, gens, murs, reliefs, grain]) => ({ maison, gens, murs, reliefs, grain, peau: (e: Espece) => photo(PEAUX[`./vice/${e}.webp`]) })).catch((e) => { fonds = null; throw e; }));

/** Writes vertices one after the other, in the only format there is. */
class Pate {
  private b = new ArrayBuffer(1 << 20); private f = new Float32Array(this.b); private i8 = new Int8Array(this.b); private u8 = new Uint8Array(this.b); n = 0; private ix = new Uint32Array(1 << 17); k = 0;
  private place(n: number, k: number) { while ((this.n + n) * FORMAT > this.b.byteLength) { const b = new ArrayBuffer(this.b.byteLength * 2); new Uint8Array(b).set(this.u8), (this.b = b), (this.f = new Float32Array(b)), (this.i8 = new Int8Array(b)), (this.u8 = new Uint8Array(b)); } if (this.k + k > this.ix.length) { const i = new Uint32Array(this.ix.length * 2); i.set(this.ix), (this.ix = i); } }
  som(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, r: number, g: number, b: number, couche: number, f0 = 210, f1 = 0, f2 = 0, f3 = 0) { this.place(1, 0); const o = this.n * FORMAT, f = o >> 2; (this.f[f] = x), (this.f[f + 1] = y), (this.f[f + 2] = z), (this.i8[o + 12] = nx * 127), (this.i8[o + 13] = ny * 127), (this.i8[o + 14] = nz * 127), (this.f[f + 4] = u), (this.f[f + 5] = v); const c = this.u8; (c[o + 24] = r * 255), (c[o + 25] = g * 255), (c[o + 26] = b * 255), (c[o + 27] = couche), (c[o + 28] = f0), (c[o + 29] = f1), (c[o + 30] = f2), (c[o + 31] = f3); return this.n++; }
  quad(a: number, b: number, c: number, d: number) { this.place(0, 6); this.ix.set([a, b, c, a, c, d], this.k), (this.k += 6); }
  modele(m: Modele, M: Float32Array) {
    this.place(m.n, m.k); const { f, i8, u8 } = this, d = this.n;
    for (let i = 0; i < m.n; i++) { const o = (d + i) * FORMAT, q = o >> 2, x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2]; for (let c = 0; c < 3; c++) f[q + c] = M[c] * x + M[4 + c] * y + M[8 + c] * z + M[12 + c]; const a = m.nor[i * 4], b = m.nor[i * 4 + 1], e = m.nor[i * 4 + 2]; let X = M[0] * a + M[4] * b + M[8] * e, Y = M[1] * a + M[5] * b + M[9] * e, Z = M[2] * a + M[6] * b + M[10] * e; const l = 127 / (sqrt(X * X + Y * Y + Z * Z) || 1); (X *= l), (Y *= l), (Z *= l), (i8[o + 12] = X), (i8[o + 13] = Y), (i8[o + 14] = Z), (f[q + 4] = m.uv[i * 2]), (f[q + 5] = m.uv[i * 2 + 1]); for (let c = 0; c < 3; c++) u8[o + 24 + c] = m.tint[i * 4 + c]; u8[o + 27] = 0; for (let c = 0; c < 4; c++) u8[o + 28 + c] = m.fx[i * 4 + c]; }
    for (let i = 0; i < m.k; i++) this.ix[this.k + i] = m.ix[i] + d; (this.k += m.k), (this.n += m.n);
  }
  rend() { return { v: new Uint8Array(this.b, 0, this.n * FORMAT), i: this.ix.subarray(0, this.k) }; }
}
/** What stands where, in which house: a wardrobe is as large as the plan says. */
const echelle = (m: Modele, q: Meuble): [number, number, number] => { const t = TAILLES[q], r = (a: number, b: number) => (a > b * 1.06 ? (b * 1.03) / a : 1); return [r(m.sp[0], t.l), r(m.sp[1] + max(0, m.lo[1]), t.h), r(m.sp[2], t.p)]; };

/** A line of salt, as wide as a door. */
let grains: Modele | null = null;
const sel = (): Modele => { if (grains) return grains; const N = 260, pos = new Float32Array(N * 9), nor = new Int8Array(N * 12), tint = new Uint8Array(N * 12), fx = new Uint8Array(N * 12), ix = new Uint16Array(N * 3); for (let i = 0; i < N; i++) { const h = (k: number) => { const x = sin(i * 91.7 + k * 37.3) * 43758.5; return x - floor(x); }, x = (h(1) - 0.5) * 0.92, z = (h(2) + h(3) + h(4) - 1.5) * 0.085, r = 0.009 + 0.016 * h(5); for (let c = 0; c < 3; c++) { const a = (c * 2 * PI) / 3 + h(6) * 6; pos.set([x + r * cos(a), 0.012 + 0.004 * h(7 + c), z - r * sin(a)], (i * 3 + c) * 3), nor.set([(h(8) - 0.5) * 60, 118, (h(9) - 0.5) * 60, 0], (i * 3 + c) * 4), tint.set([236, 238, 240, 255], (i * 3 + c) * 4), fx.set([150, 0, 0, 0], (i * 3 + c) * 4), (ix[i * 3 + c] = i * 3 + c); } } return (grains = { n: N * 3, k: N * 3, pos, nor, uv: new Float32Array(N * 6), tint, fx, ix, lo: [-0.5, 0, -0.1], sp: [1, 0.02, 0.2] }); };
export class Maison3 {
  readonly toile: HTMLCanvasElement; private g: WebGL2RenderingContext; private f: Fonds; private pr: Record<"sol" | "corps" | "ombre" | "ombreC" | "poudre" | "image", Prog>; private pieces: Piece[] = []; private plan!: Plan; private lots = new Map<string, Lot>(); private corps = new Map<Espece, { lot: Lot; peau: WebGLTexture }>(); private portesL!: Lot; private entreeL!: Lot; private marquesL: Lot | null = null;
  private W = 0; private H = 0; private scene!: WebGLFramebuffer; private sceneT!: WebGLTexture; private prof!: WebGLRenderbuffer; private ombre: WebGLFramebuffer; private ombreT: WebGLTexture; private carre: WebGLVertexArrayObject; private grains: WebGLVertexArrayObject; private tMurs: WebGLTexture; private tReliefs: WebGLTexture; private tGrain: WebGLTexture; private tMarques: WebGLTexture; private blanc: WebGLTexture; perdu = false; private cote: number;
  /** Rooms seen last time, for whoever wants to know. */ vues: number[] = []; triangles = 0;
  constructor(f: Fonds, W: number, H: number, cote = 512) {
    (this.f = f), (this.cote = cote), (this.toile = document.createElement("canvas")); const g = this.toile.getContext("webgl2", { antialias: false, alpha: false, depth: false, powerPreference: "high-performance", preserveDrawingBuffer: true }); if (!g) throw new Error("pas de webgl2"); this.g = g; this.toile.addEventListener("webglcontextlost", (e: Event) => { e.preventDefault(), (this.perdu = true); });
    this.pr = { sol: this.prog(VS(false), FS), corps: this.prog(VS(true), FS), ombre: this.prog(VSO(false), FSO), ombreC: this.prog(VSO(true), FSO), poudre: this.prog(VSP, FSP), image: this.prog(VSI, FSI) };
    this.tMurs = this.bandes(f.murs), (this.tReliefs = this.bandes(f.reliefs)), (this.tGrain = this.tex(f.grain, true)), (this.tMarques = this.tex(marques(), false)), (this.blanc = this.tex(null, false));
    this.ombreT = g.createTexture()!; g.bindTexture(g.TEXTURE_2D, this.ombreT), g.texImage2D(g.TEXTURE_2D, 0, g.DEPTH_COMPONENT24, cote, cote, 0, g.DEPTH_COMPONENT, g.UNSIGNED_INT, null); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE], [g.TEXTURE_COMPARE_FUNC, g.LEQUAL]]) g.texParameteri(g.TEXTURE_2D, k, v);
    (this.ombre = g.createFramebuffer()!), g.bindFramebuffer(g.FRAMEBUFFER, this.ombre), g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, this.ombreT, 0), g.drawBuffers([g.NONE]), g.readBuffer(g.NONE);
    const simple = (l: Float32Array, n: number) => { const v = g.createVertexArray()!; g.bindVertexArray(v), g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()), g.bufferData(g.ARRAY_BUFFER, l, g.STATIC_DRAW), g.enableVertexAttribArray(0), g.vertexAttribPointer(0, n, g.FLOAT, false, 0, 0), g.bindVertexArray(null); return v; };
    this.carre = simple(new Float32Array([-1, -1, 3, -1, -1, 3]), 2); const p = new Float32Array(130 * 3); for (let i = 0; i < p.length; i++) p[i] = ((i * 0.754877) % 1) * 4; this.grains = simple(p, 3);
    this.taille(W, H);
  }
  /** Fewer dots when the projector is out of breath. */
  taille(W: number, H: number) {
    if (W === this.W && H === this.H) return; const { g } = this; (this.W = W), (this.H = H), (this.toile.width = W), (this.toile.height = H); if (this.scene) g.deleteFramebuffer(this.scene), g.deleteTexture(this.sceneT), g.deleteRenderbuffer(this.prof);
    (this.sceneT = g.createTexture()!), g.bindTexture(g.TEXTURE_2D, this.sceneT), g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, W, H, 0, g.RGBA, g.UNSIGNED_BYTE, null); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    (this.prof = g.createRenderbuffer()!), g.bindRenderbuffer(g.RENDERBUFFER, this.prof), g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, W, H), (this.scene = g.createFramebuffer()!), g.bindFramebuffer(g.FRAMEBUFFER, this.scene), g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.sceneT, 0), g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, this.prof);
  }
  private prog(vs: string, fs: string): Prog {
    const { g } = this, p = g.createProgram()!, un = (t: number, s: string) => { const h = g.createShader(t)!; g.shaderSource(h, s), g.compileShader(h), g.attachShader(p, h); return h; }, a = un(g.VERTEX_SHADER, vs), b = un(g.FRAGMENT_SHADER, fs); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error(`${g.getProgramInfoLog(p)} ${g.getShaderInfoLog(a)} ${g.getShaderInfoLog(b)}`);
    const u: U = {}, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) as number; for (let i = 0; i < n; i++) { const q = g.getActiveUniform(p, i)!.name.replace("[0]", ""); u[q] = g.getUniformLocation(p, q); } g.useProgram(p); for (const [k, i] of [["tc", 0], ["tr", 1], ["tg", 2], ["ts", 3], ["so", 4], ["s", 5]] as const) u[k] && g.uniform1i(u[k], i); return { p, u };
  }
  private bandes(im: HTMLImageElement) { const { g } = this, T = im.naturalWidth, n = im.naturalHeight / T, t = g.createTexture()!, c = document.createElement("canvas"); (c.width = T), (c.height = T); const x = c.getContext("2d", { willReadFrequently: true })!, N = floor(Math.log2(T)) + 1; g.bindTexture(g.TEXTURE_2D_ARRAY, t), g.texStorage3D(g.TEXTURE_2D_ARRAY, N, g.RGBA8, T, T, n); for (let i = 0; i < n; i++) x.drawImage(im, 0, -i * T), g.texSubImage3D(g.TEXTURE_2D_ARRAY, 0, 0, 0, i, T, T, 1, g.RGBA, g.UNSIGNED_BYTE, c); g.generateMipmap(g.TEXTURE_2D_ARRAY), this.filtre(g.TEXTURE_2D_ARRAY, g.REPEAT); return t; }
  private filtre(q: number, w: number) { const { g } = this; g.texParameteri(q, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR), g.texParameteri(q, g.TEXTURE_MAG_FILTER, g.LINEAR), g.texParameteri(q, g.TEXTURE_WRAP_S, w), g.texParameteri(q, g.TEXTURE_WRAP_T, w); const x = g.getExtension("EXT_texture_filter_anisotropic"); if (x) g.texParameterf(q, x.TEXTURE_MAX_ANISOTROPY_EXT, min(4, g.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT) as number)); }
  private tex(im: TexImageSource | null, rep: boolean) { const { g } = this, t = g.createTexture()!; g.bindTexture(g.TEXTURE_2D, t); if (im) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255])); g.generateMipmap(g.TEXTURE_2D), this.filtre(g.TEXTURE_2D, rep ? g.REPEAT : g.CLAMP_TO_EDGE); return t; }
  private lot(v: Uint8Array, i: Uint16Array | Uint32Array, os?: [Uint8Array, Uint8Array]): Lot {
    const { g } = this, vao = g.createVertexArray()!; g.bindVertexArray(vao), g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()), g.bufferData(g.ARRAY_BUFFER, v, g.STATIC_DRAW); for (const [q, n, t, nn, o] of [[0, 3, g.FLOAT, false, 0], [1, 4, g.BYTE, true, 12], [2, 2, g.FLOAT, false, 16], [3, 4, g.UNSIGNED_BYTE, true, 24], [4, 4, g.UNSIGNED_BYTE, true, 28]] as const) g.enableVertexAttribArray(q), g.vertexAttribPointer(q, n, t, nn, FORMAT, o);
    os?.forEach((b, k) => { g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()), g.bufferData(g.ARRAY_BUFFER, b, g.STATIC_DRAW), g.enableVertexAttribArray(5 + k), g.vertexAttribPointer(5 + k, 4, g.UNSIGNED_BYTE, k === 1, 0, 0); });
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()), g.bufferData(g.ELEMENT_ARRAY_BUFFER, i, g.STATIC_DRAW), g.bindVertexArray(null); return { vao, n: i.length, type: i instanceof Uint32Array ? g.UNSIGNED_INT : g.UNSIGNED_SHORT };
  }
  private seul(nom: string, m: Modele) { let l = this.lots.get(nom); if (!l) { const p = new Pate(); p.modele(m, pose(0, 0, 0, 0)); const r = p.rend(); (l = this.lot(r.v, r.i.slice())), this.lots.set(nom, l); } return l; }
  /** Its body and its skin: before one meets it. */
  async invite(e: Espece): Promise<void> { if (this.corps.has(e)) return; const m = this.f.gens.get(e)!, p = new Pate(); p.modele(m, pose(0, 0, 0, 0)); const r = p.rend(), im = await this.f.peau(e); this.corps.set(e, { lot: this.lot(r.v, m.ix, [m.bi!, m.bw!]), peau: this.tex(im, true) }); }
  squelette(e: Espece): Os[] { return this.f.gens.get(e)!.os!; }
  /** Builds the whole house: one batch a room. */
  dresse(plan: Plan, habits: readonly Habit[], cartes: readonly Marque[] = []) {
    const { g, f } = this; for (const p of this.pieces) g.deleteVertexArray(p.lot.vao); (this.plan = plan), (this.pieces = []);
    for (const s of plan.salles) {
      const p = new Pate(), h = habits[s.id], T = h.teinte ?? [1, 1, 1];
      /** One face, cut along the edges so that corners are dark. */
      const face = (o: [number, number, number], du: [number, number, number], dv: [number, number, number], L: number, Hh: number, co: Couche, u0: number, v0: number, sombre: (u: number, v: number) => number, coupe: number[] = [], coupeV: number[] = []) => {
        const c = COUCHES[co], me = METRES[c], nx = du[1] * dv[2] - du[2] * dv[1], ny = du[2] * dv[0] - du[0] * dv[2], nz = du[0] * dv[1] - du[1] * dv[0], us = [...new Set([0, min(0.38, L / 2), max(L - 0.38, L / 2), L, ...coupe])].filter((x) => x >= 0 && x <= L).sort((a, b) => a - b), vs = [...new Set([0, min(0.38, Hh / 2), max(Hh - 0.38, Hh / 2), Hh, ...coupeV])].filter((x) => x >= 0 && x <= Hh).sort((a, b) => a - b), n: number[][] = [];
        for (const v of vs) n.push(us.map((u) => { const q = sombre(u, v); return p.som(o[0] + du[0] * u + dv[0] * v, o[1] + du[1] * u + dv[1] * v, o[2] + du[2] * u + dv[2] * v, nx, ny, nz, (u0 + u) / me, -(v0 + v) / me, q * T[0], q * T[1], q * T[2], c + 1); })); for (let j = 0; j + 1 < vs.length; j++) for (let i = 0; i + 1 < us.length; i++) p.quad(n[j][i], n[j][i + 1], n[j + 1][i + 1], n[j + 1][i]);
      };
      const x0 = s.x0 + EP, z0 = s.z0 + EP, x1 = s.x1 - EP, z1 = s.z1 - EP, w = x1 - x0, q = z1 - z0, coin = (u: number, v: number, L: number, M: number) => 0.52 + 0.48 * min(1, min(u, L - u) / 0.38) * min(1, min(v, M - v) / 0.38);
      face([x0, 0, z1], [1, 0, 0], [0, 0, -1], w, q, h.sol, x0, -z1, (u, v) => coin(u, v, w, q)), face([x0, HAUT, z0], [1, 0, 0], [0, 0, 1], w, q, "platre", x0, z0, (u, v) => 0.8 * coin(u, v, w, q));
      // Four walls, seen from inside; `d` runs to the right of whoever looks at them.
      for (const [axe, c, dir, o, L] of [[0, s.z0, 1, x0, w], [0, s.z1, -1, x1, w], [1, s.x0, -1, z1, q], [1, s.x1, 1, z0, q]] as const) {
        const face2 = c === s.z0 && !axe ? 1 : c === s.x0 && axe ? 1 : -1, fond = c + face2 * EP, P0 = (u: number, y: number): [number, number, number] => (axe ? [fond, y, o + dir * u] : [o + dir * u, y, fond]), du: [number, number, number] = axe ? [0, 0, dir] : [dir, 0, 0];
        const trous = [...plan.portes.filter((r) => r.axe === axe && abs((axe ? r.x : r.z) - c) < 0.01 && (axe ? r.z > s.z0 && r.z < s.z1 : r.x > s.x0 && r.x < s.x1)).map((r) => ({ u: ((axe ? r.z : r.x) - o) * dir, l: LARGE / 2, y0: 0, y1: HP })), ...plan.fenetres.filter((r) => r.salle === s.id && r.axe === axe && abs((axe ? r.x : r.z) - c) < 0.01).map((r) => ({ u: ((axe ? r.z : r.x) - o) * dir, l: 0.52, y0: 0.9, y1: 2.12 }))].sort((a, b) => a.u - b.u);
        const bande = (u0: number, u1: number, y0: number, y1: number) => { if (u1 - u0 < 0.005 || y1 - y0 < 0.005) return; const bas = h.bas ? 1.05 : 0, om = (u: number, v: number) => coin(u0 + u, y0 + v, L, HAUT); if (h.bas && y0 < bas && y1 > bas) face(P0(u0, y0), du, [0, 1, 0], u1 - u0, bas - y0, h.bas, axe ? o + dir * u0 : o + dir * u0, y0, om), face(P0(u0, bas), du, [0, 1, 0], u1 - u0, y1 - bas, h.mur, o + dir * u0, bas, (u, v) => coin(u0 + u, bas + v, L, HAUT)); else face(P0(u0, y0), du, [0, 1, 0], u1 - u0, y1 - y0, h.bas && y1 <= bas ? h.bas : h.mur, o + dir * u0, y0, om); };
        let de = 0; for (const t of trous) { bande(de, t.u - t.l, 0, HAUT), bande(t.u - t.l, t.u + t.l, 0, t.y0), bande(t.u - t.l, t.u + t.l, t.y1, HAUT), (de = t.u + t.l); /* The thickness of the wall. */ const nn: [number, number, number] = axe ? [-face2, 0, 0] : [0, 0, -face2], e = EP + 0.01, noir = () => 0.5, H2 = t.y1 - t.y0; const g0 = P0(t.u - t.l, t.y0), d0 = P0(t.u + t.l, t.y0); face([g0[0] + nn[0] * e, g0[1], g0[2] + nn[2] * e], [-nn[0], 0, -nn[2]], [0, 1, 0], e, H2, "bois", 0, 0, noir), face(d0, nn, [0, 1, 0], e, H2, "bois", 0, 0, noir); const k = P0(t.u - t.l, t.y1); face([k[0] + 0, k[1], k[2] + 0], du, nn, 2 * t.l, e, "bois", 0, 0, noir); } bande(de, L, 0, HAUT);
        // Skirting board, and the rail above the lower half.
        const lame = (y0: number, y1: number, ep: number, k: number) => { let a = 0; for (const t of [...trous.filter((r) => r.y0 < y1), { u: L + 1, l: 1, y0: 0, y1: 0 }]) { const b = min(L, t.u - t.l - 0.1); if (b - a > 0.05) { const n: [number, number, number] = axe ? [face2, 0, 0] : [0, 0, face2], A = P0(a, y0), R = (v: [number, number, number]): [number, number, number] => [v[0] + n[0] * ep, v[1], v[2] + n[2] * ep]; face(R(A), du, [0, 1, 0], b - a, y1 - y0, "bois", 0, 0, () => k), face(R(P0(a, y1)), du, [-n[0], 0, -n[2]], b - a, ep, "bois", 0, 0, () => k * 1.2); if (y0 > 0.2) { const c2 = P0(a, y0); face([c2[0], c2[1], c2[2]], du, n, b - a, ep, "bois", 0, 0, () => k * 0.4); } } a = t.u + t.l + 0.1; } };
        lame(0, 0.11, 0.018, 0.62); if (h.bas) lame(1.03, 1.08, 0.022, 0.75);
      }
      for (const o of plan.poses) { if (o.x < s.x0 || o.x > s.x1 || o.z < s.z0 || o.z > s.z1) continue; const m = f.maison.get(o.m); if (!m) continue; const e = echelle(m, o.m), tapis = o.m === "tapis", pend = o.y > 0.01 || TAILLES[o.m].plat, haut = o.m === "lustre" ? HAUT : o.m === "glace" || o.m === "tableau" ? o.y + TAILLES[o.m].h / 2 : tapis ? 0.004 : o.y, rec = pend && !tapis && o.m !== "lustre" ? 0.5 * TAILLES[o.m].p : 0; p.modele(m, pose(o.x - sin(o.a) * rec, haut, o.z - cos(o.a) * rec, o.a, e[0] * (tapis ? o.s : 1), e[1], e[2] * (tapis ? o.s : 1))); }
      // A bulb on its wire, where there is no chandelier.
      if (!plan.poses.some((o) => o.m === "lustre" && o.x > s.x0 && o.x < s.x1 && o.z > s.z0 && o.z < s.z1)) p.modele(f.maison.get("plafonnier")!, pose((s.x0 + s.x1) / 2, HAUT - 0.3, (s.z0 + s.z1) / 2, 0));
      for (const r of plan.portes) if (r.a === s.id || (r.b < 0 && r.a === s.id)) p.modele(f.maison.get("cadre")!, pose(r.x, 0, r.z, r.axe ? PI / 2 : 0, LARGE / 1.22, HP / 2.22, 1));
      for (const r of plan.fenetres) if (r.salle === s.id) {
        const a = r.axe ? (r.s > 0 ? -PI / 2 : PI / 2) : r.s > 0 ? PI : 0, k = 0.06; p.modele(f.maison.get("fenetre")!, pose(r.x - (r.axe ? r.s * k : 0), 0, r.z - (r.axe ? 0 : r.s * k), a));
        // The night, and what runs down the glass.
        const e = r.s * 0.09, A = (u: number, y: number) => (r.axe ? ([r.x + e, y, r.z + u] as const) : ([r.x + u, y, r.z + e] as const)), sg = r.axe ? -r.s : r.s, v = [[-0.55, 0.88], [0.55, 0.88], [0.55, 2.14], [-0.55, 2.14]].map(([u, y]) => { const [x, yy, z] = A(u * -sg, y), b = y > 1.5 ? 0.34 : 0.17; return p.som(x, yy, z, r.axe ? -r.s : 0, 0, r.axe ? 0 : -r.s, u, y, b * 0.62, b * 0.8, b, 0, 30, 0, 190, 0); }); p.quad(v[0], v[1], v[2], v[3]);
      }
      const r = p.rend(); this.pieces.push({ lot: this.lot(r.v, r.i.slice()), x0: s.x0, z0: s.z0, x1: s.x1, z1: s.z1 });
    }
    (this.portesL = this.seul("porte", f.maison.get("porte")!)), (this.entreeL = this.seul("entree", f.maison.get("entree")!));
    // Hands, feet, words.
    this.marquesL = null; if (cartes.length) { const p = new Pate(); for (const c of cartes) { const [N, D]: [[number, number, number], [number, number, number]] = c.n === "y" ? [[0, 1, 0], [cos(c.a), 0, -sin(c.a)]] : c.n === "x+" ? [[1, 0, 0], [0, 0, -1]] : c.n === "x-" ? [[-1, 0, 0], [0, 0, 1]] : c.n === "z+" ? [[0, 0, 1], [1, 0, 0]] : [[0, 0, -1], [-1, 0, 0]], H: [number, number, number] = [N[1] * D[2] - N[2] * D[1], N[2] * D[0] - N[0] * D[2], N[0] * D[1] - N[1] * D[0]], C = c.n === "y" ? 1 : cos(c.a), S = c.n === "y" ? 0 : sin(c.a), t = c.t / 2, v = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const u = (a * C - b * S) * t, w = (a * S + b * C) * t; return p.som(c.x + N[0] * 0.006 + D[0] * u + H[0] * w, c.y + N[1] * 0.006 + D[1] * u + H[1] * w, c.z + N[2] * 0.006 + D[2] * u + H[2] * w, N[0], N[1], N[2], ((c.k % 4) + (a + 1) / 2) / 4, (floor(c.k / 4) + (1 - b) / 2) / 4, 1, 1, 1, 0, 120, 0, 0, 255); }); p.quad(v[0], v[1], v[2], v[3]); } const r = p.rend(), u8 = r.v; for (let i = 0; i < p.n; i++) (u8[i * FORMAT + 30] = cartes[floor(i / 4)].uv ? 255 : 0), (u8[i * FORMAT + 31] = 255); this.marquesL = this.lot(u8, r.i.slice()); }
  }
  /** Which rooms may be seen from here: through open doors only. */
  private visibles(v: Vue3): number[] {
    const vus = new Set<number>([max(0, v.salle)]), pile: [number, number][] = [[max(0, v.salle), 0]], fx = sin(v.a), fz = cos(v.a); while (pile.length) { const [s, n] = pile.pop()!; if (n > 3) continue; for (const p of v.portes) { if (p.b < 0 || p.ouverte < 0.03 || (p.a !== s && p.b !== s)) continue; const o = p.a === s ? p.b : p.a, dx = p.x - v.x, dz = p.z - v.z, d = dx * fx + dz * fz; if (vus.has(o) || (d < -0.4 && dx * dx + dz * dz > 1.7) || abs(dx * fz - dz * fx) > max(0, d) * 1.2 + 0.85) continue; vus.add(o), pile.push([o, n + 1]); } } return [...vus];
  }
  peint(v: Vue3) {
    if (this.perdu) return; const { g, pr } = this, champ = v.champ ?? 1.12, P = persp(champ, this.W / this.H, 0.05, 40), VP = mul(P, oeil(v.x, v.y, v.z, v.a, v.tangue, v.roule)), vus = this.visibles(v); this.vues = vus; this.triangles = 0;
    // The torch is in the right hand, a little low.
    const ta = v.torche.a, tt = v.torche.tangue, tx = v.x - cos(v.a) * 0.17 + sin(v.a) * 0.08, ty = v.y - 0.2, tz = v.z + sin(v.a) * 0.17 + cos(v.a) * 0.08, dir = [sin(ta) * cos(tt), sin(tt), cos(ta) * cos(tt)], LP = mul(persp(1.42, 1, 0.07, 16), oeil(tx, ty, tz, ta, tt, 0)), biais = new Float32Array([0.5, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, 0.5, 0, 0.5, 0.5, 0.4988, 1]), LM = mul(biais, LP), un = pose(0, 0, 0, 0);
    const dessine = (l: Lot) => { g.bindVertexArray(l.vao), g.drawElements(g.TRIANGLES, l.n, l.type, 0), (this.triangles += l.n / 3); }, mPorte = (p: Porte) => { const q = this.plan.salles[p.b], a = p.ouverte * 1.62, b = p.axe ? -PI / 2 : 0, k = p.b < 0 ? 1 : p.axe ? (q.x0 + q.x1 > 2 * p.x ? 1 : -1) : q.z0 + q.z1 > 2 * p.z ? 1 : -1, hx = p.axe ? p.x : p.x - LARGE / 2, hz = p.axe ? p.z - LARGE / 2 : p.z; return pose(hx, 0, hz, b - a * k * (p.axe ? 1 : 1), LARGE / 1.21, HP / 2.21, 0.8); };
    const portes = v.portes.filter((p) => vus.includes(p.a) || vus.includes(p.b)), tout = (q: Prog, qc: Prog | null) => {
      g.useProgram(q.p), g.uniformMatrix4fv(q.u.m, false, un); for (const s of vus) dessine(this.pieces[s].lot);
      for (const p of portes) { if (p.b < 0) g.uniformMatrix4fv(q.u.m, false, pose(p.x, 0, p.z, p.axe ? (p.x < 1 ? PI / 2 : -PI / 2) : PI, 1.02, 1.01, 1)), dessine(this.entreeL); else g.uniformMatrix4fv(q.u.m, false, mPorte(p)), dessine(this.portesL); }
      for (const o of v.objets) { const m = o.m === "sel" ? sel() : this.f.maison.get(o.m); if (!m) continue; g.uniformMatrix4fv(q.u.m, false, o.penche ? mul(pose(o.x, o.y, o.z, o.a, o.s, o.s, o.s, o.roule), bascule(o.penche)) : pose(o.x, o.y, o.z, o.a, o.s, o.s, o.s, o.roule)); const devant = o.penche && qc === pr.corps; devant && g.depthRange(0, 0.08), dessine(this.seul(o.m, m)), devant && g.depthRange(0, 1); }
      if (!qc) return; g.useProgram(qc.p); for (const e of v.etres) { const c = this.corps.get(e.e); if (!c || (e.vu ?? 1) <= 0.02) continue; const s = e.taille ?? 1; g.uniformMatrix4fv(qc.u.m, false, pose(e.x, e.y, e.z, e.a, s, s, s, e.roule)), g.uniform4fv(qc.u.os, e.corps.m); if (qc.u.vu) g.uniform1f(qc.u.vu, e.vu ?? 1), g.uniform1f(qc.u.fant, 1), g.uniform1f(qc.u.mouille, e.e === "noyee" ? 1 : 0.15), g.activeTexture(g.TEXTURE3), g.bindTexture(g.TEXTURE_2D, c.peau); g.disable(g.CULL_FACE), dessine(c.lot), g.enable(g.CULL_FACE); }
    };
    g.enable(g.DEPTH_TEST), g.depthFunc(g.LEQUAL), g.enable(g.CULL_FACE), g.disable(g.BLEND);
    if (v.torche.f > 0.01) { g.bindFramebuffer(g.FRAMEBUFFER, this.ombre), g.viewport(0, 0, this.cote, this.cote), g.clear(g.DEPTH_BUFFER_BIT), g.enable(g.POLYGON_OFFSET_FILL), g.polygonOffset(1.6, 3); for (const q of [pr.ombre, pr.ombreC]) g.useProgram(q.p), g.uniformMatrix4fv(q.u.vp, false, LP); tout(pr.ombre, pr.ombreC), g.disable(g.POLYGON_OFFSET_FILL); }
    g.bindFramebuffer(g.FRAMEBUFFER, this.scene), g.viewport(0, 0, this.W, this.H); const b = v.brume ?? 9, noir = [0.0035, 0.0045, 0.006]; g.clearColor(0.03, 0.034, 0.04, 1), g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    [this.tMurs, this.tReliefs].forEach((t, i) => (g.activeTexture(g.TEXTURE0 + i), g.bindTexture(g.TEXTURE_2D_ARRAY, t))), g.activeTexture(g.TEXTURE2), g.bindTexture(g.TEXTURE_2D, this.tGrain), g.activeTexture(g.TEXTURE3), g.bindTexture(g.TEXTURE_2D, this.blanc), g.activeTexture(g.TEXTURE4), g.bindTexture(g.TEXTURE_2D, this.ombreT);
    // Lamps that matter, and the doors their light goes through.
    const S = this.plan.salles, la = [...v.lampes].sort((p, q) => (p.x - v.x) ** 2 + (p.z - v.z) ** 2 - (q.x - v.x) ** 2 - (q.z - v.z) ** 2).slice(0, NL), lp = new Float32Array(NL * 4), lb = new Float32Array(NL * 4), lc = new Float32Array(NL * 3), pp = new Float32Array(NP * 4), pq = new Float32Array(NP * 3); let np = 0; la.forEach((l, i) => { const s = S[l.salle]; lp.set([l.x, l.y, l.z, l.r], i * 4), lb.set(s ? [s.x0, s.z0, s.x1, s.z1] : [-9, -9, 99, 99], i * 4), lc.set(l.c, i * 3); for (const p of v.portes) if (np < NP && p.b >= 0 && p.ouverte > 0.04 && (p.a === l.salle || p.b === l.salle)) pp.set([p.x, p.z, p.axe, (LARGE / 2) * min(1, p.ouverte * 1.25)], np * 4), pq.set([i, min(1, p.ouverte * 1.6), 0], np * 3), np++; });
    const fe = this.plan.fenetres.filter((q) => vus.includes(q.salle)).sort((p, q) => (p.x - v.x) ** 2 + (p.z - v.z) ** 2 - (q.x - v.x) ** 2 - (q.z - v.z) ** 2).slice(0, NF), fp = new Float32Array(NF * 4), fa = new Float32Array(NF * 4); fe.forEach((q, i) => { const s = S[q.salle]; fp.set([q.x, q.z, q.axe, q.s], i * 4), fa.set([s.x0, s.z0, s.x1, s.z1], i * 4); });
    const lune = 0.34 + 9 * v.eclair, uvv = v.torche.uv, f = v.torche.f, tl = [f * (2.75 - 2.1 * uvv), f * (2.55 - 2.25 * uvv), f * (2.15 + 1.1 * uvv)];
    for (const q of [pr.sol, pr.corps]) { const u = q.u; g.useProgram(q.p), g.uniformMatrix4fv(u.vp, false, VP), g.uniformMatrix4fv(u.lm, false, LM), g.uniform3f(u.e, v.x, v.y, v.z), g.uniform3f(u.tp, tx, ty, tz), g.uniform3f(u.td, dir[0], dir[1], dir[2]), g.uniform3f(u.tl, tl[0], tl[1], tl[2]), g.uniform3f(u.lune, lune * 0.62, lune * 0.8, lune), g.uniform3f(u.amb, 0.011 + 0.25 * v.eclair, 0.013 + 0.27 * v.eclair, 0.018 + 0.33 * v.eclair), g.uniform3f(u.fc, noir[0], noir[1], noir[2]), g.uniform4fv(u.lp, lp), g.uniform4fv(u.la, lb), g.uniform3fv(u.lc, lc), g.uniform4fv(u.pp, pp), g.uniform3fv(u.pq, pq), g.uniform4fv(u.fp, fp), g.uniform4fv(u.fa, fa), g.uniform1i(u.nl, la.length), g.uniform1i(u.np, np), g.uniform1i(u.nf, fe.length), g.uniform1f(u.temps, v.t % 1000), g.uniform1f(u.uvl, uvv * f), g.uniform1f(u.vu, 1), g.uniform1f(u.eclat, v.eclat), g.uniform1f(u.fd, 0.62 / b), g.uniform1f(u.fant, 0), g.uniform1f(u.mouille, 0); }
    tout(pr.sol, pr.corps);
    if (this.marquesL) { g.useProgram(pr.sol.p), g.uniformMatrix4fv(pr.sol.u.m, false, un), g.activeTexture(g.TEXTURE3), g.bindTexture(g.TEXTURE_2D, this.tMarques), g.enable(g.BLEND), g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA), g.depthMask(false), dessine(this.marquesL), g.depthMask(true); }
    if (f > 0.05 && uvv < 0.5) { const u = pr.poudre.u; g.useProgram(pr.poudre.p), g.enable(g.BLEND), g.blendFunc(g.ONE, g.ONE), g.depthMask(false), g.uniformMatrix4fv(u.vp, false, VP), g.uniform3f(u.e, v.x, v.y, v.z), g.uniform3f(u.tp, tx, ty, tz), g.uniform3f(u.td, dir[0], dir[1], dir[2]), g.uniform3f(u.tl, f, f, f), g.uniform1f(u.temps, v.t % 1000), g.uniform1f(u.ht, this.H), g.bindVertexArray(this.grains), g.drawArrays(g.POINTS, 0, 130), g.depthMask(true); }
    g.disable(g.BLEND), g.disable(g.DEPTH_TEST), g.disable(g.CULL_FACE), g.bindFramebuffer(g.FRAMEBUFFER, null), g.viewport(0, 0, this.W, this.H); const u = pr.image.u; g.useProgram(pr.image.p), g.activeTexture(g.TEXTURE5), g.bindTexture(g.TEXTURE_2D, this.sceneT), g.uniform1f(u.temps, v.t % 1000), g.uniform1f(u.nerfs, clamp(v.nerfs)), g.uniform1f(u.casse, clamp(v.casse)), g.uniform1f(u.noir, clamp(v.noir)), g.uniform1f(u.rouge, clamp(v.rouge)), g.uniform1f(u.uvl, uvv * f), g.uniform2f(u.px, this.W, this.H), g.bindVertexArray(this.carre), g.drawArrays(g.TRIANGLES, 0, 3), g.bindVertexArray(null);
  }
  ferme() { this.g.getExtension("WEBGL_lose_context")?.loseContext(); }
}
/** Sixteen small drawings: four hands, two feet, words, scratches. */
export const MOTS_MARQUES = ["", "", "", "", "", "", "SORS", "ICI", "NON", "ENCORE", "MAMAN", "FERME", "", "", "", ""];
function marques(): HTMLCanvasElement {
  const T = 128, c = document.createElement("canvas"); c.width = c.height = T * 4; const g = c.getContext("2d")!; let gr = 7; const r = () => ((gr = (gr * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 16; k++) {
    g.save(), g.translate((k % 4) * T + T / 2, floor(k / 4) * T + T / 2), g.beginPath(), g.rect(-T / 2 + 2, -T / 2 + 2, T - 4, T - 4), g.clip(), (g.fillStyle = "#fff"), (g.strokeStyle = "#fff"), (g.lineCap = "round"), (g.lineJoin = "round");
    if (k < 4) { const s = k % 2 ? -1 : 1; g.scale(s, 1), g.beginPath(), g.ellipse(0, 18, 19, 22, 0, 0, 7), g.fill(); for (let f = 0; f < 5; f++) { const a = f ? -0.5 + f * 0.27 : -1.25, l = f ? [0, 30, 36, 34, 26][f] : 26, lg = l * (k > 1 ? 1.35 : 1); (g.lineWidth = f ? 8.5 : 10), g.beginPath(), g.moveTo(sin(a) * 15, 10 - cos(a) * 14), g.lineTo(sin(a) * (17 + lg), 8 - cos(a) * (17 + lg)), g.stroke(); } if (k > 1) for (let i = 0; i < 4; i++) (g.lineWidth = 6), (g.globalAlpha = 0.5), g.beginPath(), g.moveTo(-12 + i * 8, 34), g.lineTo(-12 + i * 8 + r() * 4, 50 + r() * 12), g.stroke(); }
    else if (k < 6) { const s = k % 2 ? -1 : 1; g.scale(s, 1), g.beginPath(), g.ellipse(2, 26, 13, 17, 0, 0, 7), g.fill(), g.beginPath(), g.ellipse(-3, -14, 18, 21, 0.2, 0, 7), g.fill(), (g.lineWidth = 13), g.beginPath(), g.moveTo(6, 20), g.lineTo(6, -6), g.stroke(); for (let i = 0; i < 5; i++) g.beginPath(), g.arc(-19 + i * 8.6, -42 + abs(i - 1) * 3.4, 6.6 - i * 0.7, 0, 7), g.fill(); }
    else if (MOTS_MARQUES[k]) { const m = MOTS_MARQUES[k], q = min(1, 5 / m.length); for (let i = 0; i < m.length; i++) g.save(), g.translate((i - (m.length - 1) / 2) * 25 * q, (r() - 0.5) * 12), g.rotate((r() - 0.5) * 0.3), (g.font = `${44 * q + 6}px Georgia, serif`), (g.textAlign = "center"), (g.textBaseline = "middle"), g.fillText(m[i], 0, 0), (g.lineWidth = 2), g.strokeText(m[i], 0, 0), g.restore(); for (let i = 0; i < 6; i++) (g.lineWidth = 1.5), g.beginPath(), g.moveTo(-40 + r() * 80, 14), g.lineTo(-40 + r() * 80, 24 + r() * 26), (g.globalAlpha = 0.5), g.stroke(); }
    else for (let i = 0; i < (k > 13 ? 3 : 5); i++) { (g.lineWidth = k > 13 ? 3 : 2.4), g.beginPath(); const x = -34 + i * 17; g.moveTo(x, -46 + r() * 12), g.quadraticCurveTo(x + 8 * r(), 0, x - 6 + 12 * r(), 40 + r() * 12), g.stroke(); }
    // Eaten by time.
    g.globalCompositeOperation = "destination-out"; for (let i = 0; i < 90; i++) (g.globalAlpha = r() * 0.8), g.beginPath(), g.arc((r() - 0.5) * T, (r() - 0.5) * T, r() * 3.4, 0, 7), g.fill(); g.restore();
  }
  return c;
}
