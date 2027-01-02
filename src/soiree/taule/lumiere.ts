// Morne-Butte under glass: a prison without a roof, one sun that turns, one map of lamps that walls stop, and the eyes of the guards drawn on the floor. WebGL2; the bodies are those of glaise.py.
import { clamp, max, min } from "../pinceau";
import { croix, mul, norme, persp, regarde, VS, VSX, type M4, type Maconne, type Modele, type V3 } from "../oubliettes/grave3d";
import { FSE, FSO, FSX, type Bouffee, type Corps3, type Lampe } from "../heist/soleil";

const NL = 6;
/** What the lamps of the house light: one point every quarter of a square, from X0, Z0. */
export const CARTE = { X0: -6, Z0: -6, L: 50, P: 36, N: 4 } as const;
const COMMUN = `
float ombr(vec3 z){if(ombre<=0.||any(lessThan(z.xy,vec2(0.)))||any(greaterThan(z.xy,vec2(1.))))return 1.;z.z-=.0011;float t=ombre;return leger>.5?texture(so,z):(texture(so,z+vec3(-t,-t*.4,0.))+texture(so,z+vec3(t*.4,-t,0.))+texture(so,z+vec3(-t*.4,t,0.))+texture(so,z+vec3(t,t*.4,0.)))*.25;}
vec3 fini(vec3 z,float d){z=z*1.22/(1.+z*.40);z=mix(z,fc,1.-exp(-max(0.,d-fd.y)*fd.x));vec2 q=gl_FragCoord.xy/ec-.5;z*=1.-.50*smoothstep(.16,.62,dot(q,q)*1.35);return z*(.965+.07*texture(tn,gl_FragCoord.xy/256.).a);}`;
const FS = `#version 300 es
precision highp float;precision highp int;precision mediump sampler2DShadow;
in vec3 P,N,B,O;in vec4 T,S;in vec2 X;flat in int K;out vec4 o;
uniform sampler2D tn,tl;uniform sampler2DShadow so;uniform vec3 e,sd,sc,bas,haut,fc,ton,choc,lueur;uniform vec4 lp[${NL}],ca;uniform vec3 lc[${NL}];uniform int nl;uniform vec2 fd,ec;uniform float temps,ombre,leger,nuit,neige,mouille;
float hz(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}${COMMUN}
float FW;float dj(vec2 c,vec2 t,float g){vec2 f=fract(c),b=min(f,1.-f)*t;float w=FW;return (1.-smoothstep(g,g+.012+w,min(b.x,b.y)))*clamp(.05/max(w,.001)-.5,0.,1.);}
void main(){
 vec3 n=normalize(N),v=e-P;float d=length(v);v/=d;vec3 a=T.rgb;a*=a*.30+.70;float ao=T.a,em=X.y,br=0.,rg=24.,j=0.;vec3 g=texture(tn,B.xy*.55+B.z*.43).rgb,an=abs(n);vec2 q=an.y>.6?P.xz:an.x>an.z?P.zy:P.xy;FW=max(fwidth(q.x),fwidth(q.y));
 if(K==16){vec2 c=vec2(q.x/.52,q.y/.26);float r=floor(c.y);c.x+=.5*mod(r,2.);j=dj(c,vec2(.52,.26),.006);a*=.93+.14*hz(floor(c));a*=.90+.20*smoothstep(.35,.65,texture(tn,q*.23).r);}
 else if(K==17){vec2 c=q/.5;j=dj(c,vec2(.5),.007)*.8;a*=.93+.13*hz(floor(c));a*=.88+.24*smoothstep(.36,.62,texture(tn,q*.19).g);br=.35;rg=40.;}
 else if(K==18){vec2 c=vec2(q.x/.16,q.y/1.7+hz(vec2(floor(q.x/.16),2.)));j=dj(c,vec2(.16,1.7),.004);a*=.84+.30*hz(floor(c));a*=.90+.2*smoothstep(.40,.60,texture(tn,vec2(q.x*1.1,q.y*.10)).g);br=.25;rg=30.;}
 else if(K==22){vec2 c=vec2(q.x/.25,q.y/.10);float r=floor(c.y);c.x+=.5*mod(r,2.);j=dj(c,vec2(.25,.10),.004);a*=.80+.36*hz(floor(c));}
 else if(K==15){float b=texture(tn,q*.11).r*.6+texture(tn,q*.37).g*.4;a*=.80+.40*smoothstep(.36,.64,b);a*=1.-.22*smoothstep(.60,.63,texture(tn,q*.9).b)*clamp(1.3-d*.03,0.,1.);}
 else if(K==12)a*=.86+.28*g.g;
 else if(K==6)a*=.88+.24*smoothstep(.42,.58,texture(tn,vec2((B.x+B.z)*1.1,B.y*.13)).g);
 else if(K==4){br=.6;rg=30.;a*=.92+.16*g.b;}
 else if(K==21){br=1.;rg=20.;}
 else if(K==20||K==14){br=1.3;rg=80.;}
 else if(K==3){br=.2;rg=14.;}
 else if(K==2)a*=.95+.10*g.r;
 else if(K==7)a*=.88+.24*smoothstep(.38,.62,g.r);
 a*=ton*(1.-.42*j);
 // Out of doors: rain makes the ground shine, snow sits on whatever looks up.
 vec2 lu=(P.xz-ca.xy)*ca.zw;vec4 M=texture(tl,lu);float de=M.a;if(neige>0.)a=mix(a,vec3(.90,.93,1.),neige*de*smoothstep(.55,.75,n.y+(g.r-.5)*.4)*smoothstep(.30,.60,ao));if(mouille>0.&&n.y>.7){float f=mouille*de*smoothstep(.44,.56,texture(tn,P.xz*.13).r);a*=1.-.30*mouille*de;br+=1.2*f;rg=mix(rg,60.,f);}
 float w=(g.g-.5)*.12,nd=dot(n,sd),s=ombr(S.xyz);
 float l=.66*smoothstep(-.04,.10,nd+w)+.34*smoothstep(.34,.50,nd+w);l*=smoothstep(.25,.65,s);float cr=smoothstep(.20,.70,ao+w*.5);
 vec3 L=mix(bas,haut,smoothstep(-.6,.8,n.y))*(.42+.58*cr)+sc*l*(.75+.25*cr);float Q=0.;vec3 h=normalize(sd+v);Q+=smoothstep(.45,.70,pow(max(0.,dot(n,h)),rg))*l;
 // The lamps of the house: brighter on what looks up, and lower down.
 vec3 J=M.rgb*3.;L+=J*(.50+.35*max(0.,n.y)+.25*max(0.,dot(n,normalize(vec3(.1,.5,.7)))))*(.5+.5*cr)*clamp(1.15-P.y*.14,.3,1.);Q+=dot(J,vec3(.2))*pow(max(0.,dot(n,normalize(vec3(0.,1.,.15)+v))),rg);
 for(int i=0;i<${NL};i++){if(i>=nl)break;vec3 y=lp[i].xyz-P;float r=length(y);if(r>lp[i].w)continue;y/=r;float f=1.-r/lp[i].w;f*=f;float k=dot(n,y);L+=lc[i]*f*(.35+.65*smoothstep(-.1,.6,k+w))*(.5+.5*cr);}
 vec3 z=a*L;z+=Q*br*mix(vec3(1.,.96,.86),a*1.7,K==21?.55:.12)*.55*(.4+sc);
 float fr=pow(1.-max(0.,dot(n,v)),3.);z+=smoothstep(.40,.60,fr)*(sc*.14+haut*.12+J*.10)*(.4+.6*s)*(a+.2);
 if(K==13)z=a*(.55+em*(.9+.9*nuit));else z+=a*em*.6;
 z+=lueur*(.12+.9*smoothstep(.30,.6,fr))+choc*(.35+.65*max(0.,dot(n,v)));o=vec4(fini(z,d),1.);}`;
/** What lies around: wet grass, a road, and then nothing worth seeing. */
const VSS = `#version 300 es
layout(location=0) in vec2 c;uniform mat4 vp,lm;out vec3 P;out vec4 S;void main(){P=vec3(19.+c.x*140.,-.02,12.+c.y*120.);S=lm*vec4(P,1.);gl_Position=vp*vec4(P,1.);}`;
const FSS = `#version 300 es
precision highp float;precision mediump sampler2DShadow;in vec3 P;in vec4 S;out vec4 o;uniform sampler2D tn,tl;uniform sampler2DShadow so;uniform vec3 e,sc,haut,fc;uniform vec4 ca;uniform vec2 fd,ec;uniform float temps,ombre,leger,nuit,neige,mouille;${COMMUN}
void main(){float d=distance(e,P);vec2 p=P.xz;float an=texture(tn,p*.017).r,b=texture(tn,p*.071).g,c=texture(tn,p*.43).b;float r=an*.55+b*.45;vec3 a=mix(vec3(.27,.31,.22),vec3(.36,.37,.25),smoothstep(.42,.50,r+(c-.5)*.10));a=mix(a,vec3(.43,.38,.29),smoothstep(.57,.62,r+(c-.5)*.08)*.8);a*=.90+.2*c;
 // The road goes round to the gate, and its white line with it.
 float x=abs(p.x-44.6),z=abs(p.y-33.4);float rt=p.y<33.4?x:min(x,z);if(p.x<44.6)rt=min(rt,z);float bo=smoothstep(2.25,2.05,rt+(c-.5)*.25);a=mix(a,vec3(.235,.24,.26)*(.88+.24*b),bo);float lg=p.y<32.?fract(p.y/2.4):fract(p.x/2.4);a=mix(a,vec3(.72,.70,.62),bo*smoothstep(.07,.05,rt)*step(.45,lg)*.8);
 if(neige>0.)a=mix(a,vec3(.88,.91,.98),neige*(1.-.55*bo)*smoothstep(.2,.5,b+.25));a*=1.-.28*mouille;float s=smoothstep(.25,.65,ombr(S.xyz));vec3 L=haut*.95+sc*.9*s;vec4 M=texture(tl,clamp((p-ca.xy)*ca.zw,0.,1.));L+=M.rgb*3.*.85;vec3 y=a*L;y+=mouille*bo*smoothstep(.5,.62,b)*(haut*.25+M.rgb);o=vec4(fini(y,d),1.);}`;
/** The eyes of the guards, and whatever else is laid on the ground. */
const VSF = `#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec4 c;layout(location=2) in vec2 u;uniform mat4 vp;out vec4 C;out vec2 U;out vec3 P;void main(){C=c;U=u;P=p;gl_Position=vp*vec4(p,1.);}`;
const FSF = `#version 300 es
precision highp float;in vec4 C;in vec2 U;in vec3 P;out vec4 o;uniform float temps;void main(){float r=U.x,a=C.a*(.55+.45*(1.-r));a*=mix(1.,.72+.28*step(.5,fract((P.x+P.z)*2.2-temps*.35)),U.y);a+=C.a*.9*smoothstep(.06,.0,abs(r-.965))*U.y;a=min(a,1.);o=vec4(C.rgb*a,a*.72);}`;

type Lieux = Record<string, WebGLUniformLocation | null>;
interface Prog { p: WebGLProgram; u: Lieux }
interface Lot { vao: WebGLVertexArrayObject; k: number; type: number; m?: Modele }
/** One hour of the day. */
export interface Heure { soleil: V3; sc: V3; haut: V3; bas: V3; brume: V3; fd: readonly [number, number]; nuit: number; encre: V3 }
export interface VueT3 { t: number; oeil: V3; vise: V3; champ: number; roule?: number; heure: Heure; neige: number; mouille: number; foyer: V3; large: number; lampes: readonly Lampe[]; corps: readonly Corps3[]; bouffees: readonly Bouffee[]; /** Nothing around: for a portrait. */ nu?: boolean; /** Triangles on the ground: x, y, z, r, g, b, a, how far from the middle, striped or not. */ sols: Float32Array; ns: number }
const MAXB = 700;

export class Lumiere {
  readonly toile = document.createElement("canvas"); private g: WebGL2RenderingContext; private pr: Record<"chose" | "corps" | "traitS" | "traitC" | "ombreS" | "ombreC" | "sol" | "effets" | "nappe", Prog>; private lots = new Map<string, Lot>(); private vfx: WebGLVertexArrayObject; private bfx: WebGLBuffer; private vna: WebGLVertexArrayObject; private bna: WebGLBuffer; private carre: WebGLVertexArrayObject; private bruit: WebGLTexture; private carte: WebGLTexture; private so: WebGLTexture; private fo: WebGLFramebuffer; private donnees = new Float32Array(12 * MAXB); private leger = false; private L = 0; private H = 0; private TO = 0; tris = 0;
  constructor() {
    const g = (this.g = this.toile.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: true })!); if (!g) throw new Error("webgl2");
    const sh = (t: number, s: string) => { const q = g.createShader(t)!; g.shaderSource(q, s), g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(q) ?? "shader"); return q; };
    const prog = (v: string, f: string): Prog => { const p = g.createProgram()!; g.attachShader(p, sh(g.VERTEX_SHADER, v)), g.attachShader(p, sh(g.FRAGMENT_SHADER, f)), g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) ?? "programme"); const u: Lieux = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(p, i)!; u[a.name.replace("[0]", "")] = g.getUniformLocation(p, a.name); } return { p, u }; };
    this.pr = { chose: prog(VS(false), FS), corps: prog(VS(true), FS), traitS: prog(VS(false), FSE), traitC: prog(VS(true), FSE), ombreS: prog(VS(false), FSO), ombreC: prog(VS(true), FSO), sol: prog(VSS, FSS), effets: prog(VSX, FSX), nappe: prog(VSF, FSF) };
    const N = 256, px = new Uint8Array(N * N * 4), gr = (s: number) => { let h = s; return () => ((h = (h * 1103515245 + 12345) & 0x7fffffff), h / 0x7fffffff); };
    for (let c = 0; c < 4; c++) { const acc = new Float32Array(N * N), r = gr(41 + c * 97), oct = c === 3 ? [128, 256] : [4 + c * 2, 8 + c * 4, 16 + c * 8, 32 + c * 16, 64]; oct.forEach((q0, o) => { const q = min(N, q0), v = Array.from({ length: q * q }, r), am = c === 3 ? 0.5 : 0.52 ** o; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = (x / N) * q, Y = (y / N) * q, i = Math.floor(X), j = Math.floor(Y), a = X - i, b = Y - j, u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b), V = (m: number, n: number) => v[(n % q) * q + (m % q)]; acc[y * N + x] += am * ((V(i, j) * (1 - u) + V(i + 1, j) * u) * (1 - w) + (V(i, j + 1) * (1 - u) + V(i + 1, j + 1) * u) * w); } }); let lo = 1e9, hi = -1e9; for (const x of acc) (lo = min(lo, x)), (hi = max(hi, x)); for (let i = 0; i < acc.length; i++) px[i * 4 + c] = ((acc[i] - lo) / (hi - lo)) * 255; }
    this.bruit = g.createTexture()!; g.bindTexture(g.TEXTURE_2D, this.bruit), g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, N, N, 0, g.RGBA, g.UNSIGNED_BYTE, px), g.generateMipmap(g.TEXTURE_2D), g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    this.carte = g.createTexture()!; g.bindTexture(g.TEXTURE_2D, this.carte); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); this.eclaire(new Uint8Array(CARTE.L * CARTE.P * CARTE.N * CARTE.N * 4));
    this.so = g.createTexture()!; this.fo = g.createFramebuffer()!; this.ombres(1536);
    const b = g.createBuffer()!, coins = () => { g.bindBuffer(g.ARRAY_BUFFER, b), g.enableVertexAttribArray(0), g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); }; g.bindBuffer(g.ARRAY_BUFFER, b), g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    this.carre = g.createVertexArray()!; g.bindVertexArray(this.carre), coins(); this.vfx = g.createVertexArray()!; g.bindVertexArray(this.vfx), coins(); this.bfx = g.createBuffer()!; g.bindBuffer(g.ARRAY_BUFFER, this.bfx), g.bufferData(g.ARRAY_BUFFER, this.donnees.byteLength, g.DYNAMIC_DRAW); for (let i = 0; i < 3; i++) g.enableVertexAttribArray(1 + i), g.vertexAttribPointer(1 + i, 4, g.FLOAT, false, 48, i * 16), g.vertexAttribDivisor(1 + i, 1);
    this.vna = g.createVertexArray()!; g.bindVertexArray(this.vna), (this.bna = g.createBuffer()!), g.bindBuffer(g.ARRAY_BUFFER, this.bna); [[3, 0], [4, 12], [2, 28]].forEach(([n, o], i) => (g.enableVertexAttribArray(i), g.vertexAttribPointer(i, n, g.FLOAT, false, 36, o))); g.bindVertexArray(null); this.taille(false);
  }
  private ombres(n: number) { const g = this.g; (this.TO = n), g.bindTexture(g.TEXTURE_2D, this.so), g.texImage2D(g.TEXTURE_2D, 0, g.DEPTH_COMPONENT16, n, n, 0, g.DEPTH_COMPONENT, g.UNSIGNED_SHORT, null); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE], [g.TEXTURE_COMPARE_FUNC, g.LEQUAL]]) g.texParameteri(g.TEXTURE_2D, k, v); g.bindFramebuffer(g.FRAMEBUFFER, this.fo), g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, this.so, 0), g.drawBuffers([g.NONE]), g.readBuffer(g.NONE), g.bindFramebuffer(g.FRAMEBUFFER, null); }
  /** Smaller, when the projector suffers. */
  taille(leger: boolean, L = leger ? 960 : 1280, H = leger ? 540 : 720) { if (this.L !== L || this.H !== H) (this.L = this.toile.width = L), (this.H = this.toile.height = H); if (leger !== this.leger) (this.leger = leger), this.ombres(leger ? 1024 : 1536); }
  /** The map of the lamps: a third of their light, and, in the last one, whether one is out of doors. */
  eclaire(px: Uint8Array) { const g = this.g; g.activeTexture(g.TEXTURE2), g.bindTexture(g.TEXTURE_2D, this.carte), g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, CARTE.L * CARTE.N, CARTE.P * CARTE.N, 0, g.RGBA, g.UNSIGNED_BYTE, px), g.activeTexture(g.TEXTURE0); }
  private pose(v: Uint8Array, ix: Uint16Array | Uint32Array, m?: Modele): Lot {
    const g = this.g, vao = g.createVertexArray()!, vb = g.createBuffer()!, ib = g.createBuffer()!, a = (l: number, n: number, t: number, o: number, norm = true) => (g.enableVertexAttribArray(l), g.vertexAttribPointer(l, n, t, norm, 24, o)); g.bindVertexArray(vao), g.bindBuffer(g.ARRAY_BUFFER, vb), g.bufferData(g.ARRAY_BUFFER, v, g.STATIC_DRAW), g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib), g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW);
    if (m) a(0, 3, g.UNSIGNED_SHORT, 0), a(1, 2, g.UNSIGNED_BYTE, 6, false), a(2, 3, g.BYTE, 8), a(3, 4, g.UNSIGNED_BYTE, 12), a(4, 1, g.UNSIGNED_BYTE, 11), a(5, 4, g.UNSIGNED_BYTE, 16, false), a(6, 4, g.UNSIGNED_BYTE, 20); else a(0, 3, g.FLOAT, 0, false), a(1, 2, g.UNSIGNED_BYTE, 12, false), a(2, 3, g.BYTE, 16), a(3, 4, g.UNSIGNED_BYTE, 20), a(4, 1, g.UNSIGNED_BYTE, 19); g.bindVertexArray(null); return { vao, k: ix.length, type: ix instanceof Uint32Array ? g.UNSIGNED_INT : g.UNSIGNED_SHORT, m };
  }
  ajoute(m: Modele) { if (!this.lots.has(m.nom)) this.lots.set(m.nom, this.pose(m.v, m.ix, m)); }
  bati(nom: string, q: Maconne) { const r = q.rend(); this.lots.set(nom, this.pose(r.v.slice(), r.i.slice())); }
  a(nom: string) { return this.lots.has(nom); }
  detruit() { this.g.getExtension("WEBGL_lose_context")?.loseContext(); }
  private camera(v: VueT3) { return mul(persp(v.champ, this.L / this.H, v.nu ? 0.2 : 2, 220), regarde(v.oeil, v.vise, v.roule ?? 0)); }
  /** Where a point of the world falls, on a picture of W by H. */
  ecran(v: VueT3, p: V3, W = 1600, H = 900): [number, number, number] { const m = this.camera(v), w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w / 2 + 0.5) * W, (0.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w / 2) * H, w]; }
  rend(v: VueT3) {
    const g = this.g, { pr } = this, Y = v.heure, vp = this.camera(v), sd = norme(Y.soleil), R = v.large, F = v.foyer, W = 50, lv = mul(new Float32Array([1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -1 / W, 0, 0, 0, -1, 1]), regarde([F[0] + sd[0] * W, F[1] + sd[1] * W, F[2] + sd[2] * W], F)), lm = mul(new Float32Array([0.5, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, 0.5, 0, 0.5, 0.5, 0.5, 1]), lv);
    const fw = norme([v.vise[0] - v.oeil[0], v.vise[1] - v.oeil[1], v.vise[2] - v.oeil[2]]), dr = norme(croix(fw, [0, 1, 0])), ht = croix(dr, fw), ty = Math.tan(v.champ / 2), tx = (ty * this.L) / this.H; this.tris = 0;
    const dedans = (a: Corps3) => { const r = a.r ?? 2, x = a.M[12] - v.oeil[0], y = a.M[13] - v.oeil[1], z = a.M[14] - v.oeil[2], d = x * fw[0] + y * fw[1] + z * fw[2], D = max(0.1, d) + r; return d > -r && Math.abs(x * dr[0] + y * dr[1] + z * dr[2]) < D * tx + r * 1.2 && Math.abs(x * ht[0] + y * ht[1] + z * ht[2]) < D * ty + r * 1.2; };
    const tous = v.corps.filter((a) => this.lots.has(a.m)), ordre = tous.filter(dedans), /* So many pixels a metre: under this, the lighter carving. */ loin = (a: Corps3) => this.H / (2 * ty * max(1, Math.hypot(a.M[12] - v.oeil[0], a.M[13] - v.oeil[1], a.M[14] - v.oeil[2]))) < (this.leger ? 90 : 62), un = (P: Prog, a: Corps3, ombre = false) => { const l = ((ombre || (a.os && loin(a))) && this.lots.get(a.m + "~")) || this.lots.get(a.m)!, q = l.m; g.uniformMatrix4fv(P.u.m, false, a.M), g.uniform3f(P.u.lo, ...(q?.lo ?? [0, 0, 0])), g.uniform3f(P.u.sp, ...(q?.sp ?? [1, 1, 1])), a.os && P.u.os && g.uniform4fv(P.u.os, a.os), g.bindVertexArray(l.vao), g.drawElements(g.TRIANGLES, l.k, l.type, 0), (this.tris += l.k / 3); };
    g.disable(g.BLEND), g.enable(g.DEPTH_TEST), g.enable(g.CULL_FACE), g.depthMask(true);
    g.bindFramebuffer(g.FRAMEBUFFER, this.fo), g.viewport(0, 0, this.TO, this.TO), g.clear(g.DEPTH_BUFFER_BIT), g.cullFace(g.BACK), g.enable(g.POLYGON_OFFSET_FILL), g.polygonOffset(1.6, 3);
    for (const os of [false, true]) { const P = os ? pr.ombreC : pr.ombreS; g.useProgram(P.p), g.uniformMatrix4fv(P.u.vp, false, lv), g.uniform1f(P.u.gros, 0); for (const a of tous) if (!!a.os === os && a.ombre && Math.hypot(a.M[12] - F[0], a.M[14] - F[2]) < R * 1.5 + (a.r ?? 2)) un(P, a, true); }
    g.disable(g.POLYGON_OFFSET_FILL), g.bindFramebuffer(g.FRAMEBUFFER, null), g.viewport(0, 0, this.L, this.H), g.clearColor(Y.brume[0], Y.brume[1], Y.brume[2], 1), g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); const tex = (i: number, t: WebGLTexture) => (g.activeTexture(g.TEXTURE0 + i), g.bindTexture(g.TEXTURE_2D, t)); tex(0, this.bruit), tex(1, this.so), tex(2, this.carte);
    const commun = (P: Prog) => { const u = P.u; g.useProgram(P.p), g.uniformMatrix4fv(u.vp, false, vp), g.uniformMatrix4fv(u.lm, false, lm), g.uniform1i(u.tn, 0), g.uniform1i(u.so, 1), g.uniform1i(u.tl, 2), g.uniform4f(u.ca, CARTE.X0, CARTE.Z0, 1 / CARTE.L, 1 / CARTE.P), g.uniform3f(u.e, ...v.oeil), g.uniform3f(u.sd, ...sd), g.uniform3f(u.sc, ...Y.sc), g.uniform3f(u.haut, ...Y.haut), g.uniform3f(u.bas, ...Y.bas), g.uniform3f(u.fc, ...Y.brume), g.uniform2f(u.fd, Y.fd[0], Y.fd[1]), g.uniform2f(u.ec, this.L, this.H), g.uniform1f(u.temps, v.t), g.uniform1f(u.ombre, 1.1 / this.TO), g.uniform1f(u.leger, +this.leger), g.uniform1f(u.nuit, Y.nuit), g.uniform1f(u.neige, v.neige), g.uniform1f(u.mouille, v.mouille), g.uniform1f(u.gros, 0); };
    const lampe = (P: Prog) => { const l = v.lampes.slice(0, NL), a = new Float32Array(NL * 4), b = new Float32Array(NL * 3); l.forEach((q, i) => (a.set([...q.p, q.r], i * 4), b.set(q.c, i * 3))), g.uniform4fv(P.u.lp, a), g.uniform3fv(P.u.lc, b), g.uniform1i(P.u.nl, l.length), g.uniform1f(P.u.ici, 1); }, teint = (P: Prog, a: Corps3) => { const u = P.u; g.uniform3f(u.ton, ...(a.ton ?? [1, 1, 1])), g.uniform3f(u.choc, ...(a.choc ?? [0, 0, 0])), g.uniform3f(u.lueur, ...(a.lueur ?? [0, 0, 0])); };
    commun(pr.corps), lampe(pr.corps); for (const a of ordre) if (a.os) teint(pr.corps, a), un(pr.corps, a);
    commun(pr.chose), lampe(pr.chose); for (const a of ordre) if (!a.os) teint(pr.chose, a), un(pr.chose, a);
    if (!v.nu) { const P = pr.sol; commun(P), g.disable(g.CULL_FACE), g.bindVertexArray(this.carre), g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
    if (v.ns) { const P = pr.nappe; g.disable(g.CULL_FACE), g.useProgram(P.p), g.uniformMatrix4fv(P.u.vp, false, vp), g.uniform1f(P.u.temps, v.t), g.enable(g.BLEND), g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA), g.depthMask(false), g.bindVertexArray(this.vna), g.bindBuffer(g.ARRAY_BUFFER, this.bna), g.bufferData(g.ARRAY_BUFFER, v.sols.subarray(0, v.ns * 9), g.STREAM_DRAW), g.drawArrays(g.TRIANGLES, 0, v.ns), g.depthMask(true), g.disable(g.BLEND); }
    g.enable(g.CULL_FACE), g.cullFace(g.FRONT); for (const os of [false, true]) { const P = os ? pr.traitC : pr.traitS; g.useProgram(P.p), g.uniformMatrix4fv(P.u.vp, false, vp), g.uniform3f(P.u.fc, ...Y.brume), g.uniform2f(P.u.fd, Y.fd[0], Y.fd[1]), g.uniform3f(P.u.e, ...v.oeil), g.uniform1f(P.u.ici, 1); for (const a of ordre) if (!!a.os === os && a.trait !== false && (!this.leger || os || a.trait)) { const q = typeof a.trait === "object" ? a.trait : null; g.uniform1f(P.u.gros, ((q ? 5.5 : 1.9) / this.H) * (this.leger ? 0.8 : 1)), g.uniform4f(P.u.encre, ...(q ?? Y.encre), 1), un(P, a); } } g.cullFace(g.BACK);
    const l = v.bouffees.slice(0, MAXB).map((e) => ({ e, z: (e.x - v.oeil[0]) * fw[0] + (e.y - v.oeil[1]) * fw[1] + (e.z - v.oeil[2]) * fw[2] })).filter((q) => q.z > 0.3 && q.e.c[3] > 0.004).sort((a, b) => b.z - a.z), D = this.donnees;
    if (l.length) { l.forEach(({ e }, i) => D.set([e.x, e.y, e.z, e.s, e.h ?? 1, e.a ?? 0, e.k + clamp(e.g ?? 0.5, 0.01, 0.98), e.plat ? 1 : 0, ...e.c], i * 12)); const P = pr.effets; g.useProgram(P.p), g.enable(g.BLEND), g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA), g.depthMask(false), g.disable(g.CULL_FACE), g.uniformMatrix4fv(P.u.vp, false, vp), g.uniform3f(P.u.dr, ...dr), g.uniform3f(P.u.ht, ...ht), g.uniform1i(P.u.tn, 0), g.uniform1f(P.u.temps, v.t), g.uniform3f(P.u.lum, ...([0, 1, 2].map((i) => min(1.1, Y.haut[i] * 0.85 + Y.sc[i] * 0.55)) as unknown as V3)), g.bindVertexArray(this.vfx), g.bindBuffer(g.ARRAY_BUFFER, this.bfx), g.bufferSubData(g.ARRAY_BUFFER, 0, D.subarray(0, l.length * 12)), g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, l.length), g.depthMask(true), g.disable(g.BLEND); }
    g.bindVertexArray(null);
  }
}
export type { M4 };
