// Somebody's living room, rebuilt on the wall: its corners, and the pictures taken from the middle of it laid back where they came from.
import { croix, dedans, dot, norme, type Piece, type Pose, type V3, vers } from "./logis";
import { abs, cos, max, min, PI, sin, type G } from "./pinceau";

const HAUT = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;
const V_SOL = `attribute vec3 p;attribute vec4 b;uniform mat4 vp;varying vec3 P;varying vec4 B;void main(){P=p;B=b;gl_Position=vp*vec4(p,1.);}`;
/** The room itself. `rv`: how much of it has been seen yet; under that, squared paper. */
const F_SOL = `${HAUT}varying vec3 P;varying vec4 B;uniform samplerCube t,q;uniform vec3 am,l0,l1,c0,c1;uniform vec2 a0,a1;uniform float rv,sol,ht,pe,tp;
float lig(float x){x=abs(fract(x*2.+.5)-.5);return 1.-smoothstep(.0,.045,x);}
void main(){vec3 d=normalize(P);vec3 a=textureCube(t,d).rgb;a*=a;vec4 k=vec4(0.);float br=0.;
if(pe>0.){k=textureCube(q,d);if(k.a>.02){vec3 x=normalize(cross(d,vec3(.03,1.,.02))),y=cross(d,x);float e=.006,h=k.a+dot(k.rgb,vec3(.1)),hx=textureCube(q,d+x*e).a,hy=textureCube(q,d+y*e).a;vec3 n=normalize(vec3((k.a-hx)*1.6,(k.a-hy)*1.6,1.));br=pow(max(0.,dot(n,normalize(vec3(-.45,.6,1.)))),24.)*.5;vec3 c=k.rgb/max(k.a,.01);c*=c;a=mix(a,c*(.82+.3*n.y+.2*n.x),smoothstep(.25,.6,k.a));br*=smoothstep(.3,.7,k.a);}}
float o=min(min(B.x,B.y),min(B.z,B.w));vec3 l=am*(.62+.38*smoothstep(0.,.55,o));
l+=c0*smoothstep(a0.x,a0.y,dot(d,l0))+c1*smoothstep(a1.x,a1.y,dot(d,l1));
vec3 z=a*l+br*(am+.2);float u=(P.y-sol)/ht,f=smoothstep(rv-.02,rv+.02,u*.92+.04*sin(P.x*9.+tp)+.04*sin(P.z*7.));
if(rv<1.05){float g=max(max(lig(P.x),lig(P.z)),lig(P.y-sol));vec3 m=mix(vec3(.012,.03,.06),vec3(.1,.55,.8),g*.8);z=mix(z,m,f);z+=vec3(.5,1.6,2.)*exp(-abs(u-rv)*38.);}
gl_FragColor=vec4(sqrt(z/(1.+z*.25)),1.);}`;
const V_IMG = `attribute vec3 p;attribute vec2 u;attribute vec4 c;uniform mat4 vp;varying vec2 U;varying vec4 C;void main(){U=u;C=c;gl_Position=vp*vec4(p,1.);}`;
const F_IMG = `${HAUT}varying vec2 U;varying vec4 C;uniform sampler2D t;void main(){vec4 s=texture2D(t,U);gl_FragColor=vec4(s.rgb*C.rgb,s.a)*C.a;}`;
/** One picture, thrown back at one side of the cube. */
const V_CUIT = `attribute vec2 p;uniform vec3 r,h,f;varying vec3 D;void main(){D=f+r*p.x+h*p.y;gl_Position=vec4(p,0.,1.);}`;
const F_CUIT = `${HAUT}varying vec3 D;uniform sampler2D t;uniform vec3 x,y,z;uniform vec2 m;uniform float k,mode;void main(){
if(mode>.5){vec3 d=normalize(D);vec2 e=vec2(atan(d.x,-d.z)/6.2831853+.5,.5-asin(clamp(d.y,-1.,1.))/3.1415927);gl_FragColor=vec4(texture2D(t,e).rgb,1.);return;}
float q=dot(D,z);if(q<=.01)discard;vec2 v=vec2(dot(D,x),dot(D,y))/q/m;vec2 o=1.-abs(v);if(o.x<=0.||o.y<=0.)discard;float a=smoothstep(0.,.3,o.x)*smoothstep(0.,.16,o.y);gl_FragColor=vec4(min(vec3(1.),texture2D(t,v*vec2(.5,-.5)+.5).rgb*k)*a,a);}`;
const FACES: [V3, V3][] = [[[1, 0, 0], [0, -1, 0]], [[-1, 0, 0], [0, -1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, -1, 0], [0, 0, -1]], [[0, 0, 1], [0, -1, 0]], [[0, 0, -1], [0, -1, 0]]];
export interface Photo360 { img: HTMLCanvasElement | HTMLImageElement; pose: Pose }
/** Stuck on a wall, or standing in the air. `x`, `y`: half its width and half its height, as arrows. */
export interface Feuille { image: string; p: V3; x: V3; y: V3; c?: readonly [number, number, number]; a?: number }
export interface Oeil3 { p: V3; pose: Pose; champ: number }
export interface Lueur { v: V3; c: readonly [number, number, number]; /** Degrees, from the middle to the edge. */ large?: number }
/** From somewhere, looking at something. */
export const oeil3 = (p: V3, but: V3, champ = 0.8, roulis = 0): Oeil3 => { const f = norme([but[0] - p[0], but[1] - p[1], but[2] - p[2]]), r0 = norme(abs(f[1]) > 0.995 ? [1, 0, 0] : croix(f, [0, 1, 0])), u0 = croix(r0, f), c = cos(roulis), s = sin(roulis); return { p, champ, pose: [[0, 1, 2].map((i) => r0[i] * c + u0[i] * s) as V3, [0, 1, 2].map((i) => u0[i] * c - r0[i] * s) as V3, f] }; };
const matrice = ({ p, pose: [r, u, f], champ }: Oeil3, as: number, n = 0.05, z = 40) => { const k = 1 / Math.tan(champ / 2), kx = k / as, A = (z + n) / (n - z), B = (2 * z * n) / (n - z); return new Float32Array([kx * r[0], k * u[0], -A * f[0], f[0], kx * r[1], k * u[1], -A * f[1], f[1], kx * r[2], k * u[2], -A * f[2], f[2], -kx * dot(r, p), -k * dot(u, p), A * dot(f, p) + B, -dot(f, p)]); };

export class Logis3D {
  readonly canvas = document.createElement("canvas");
  piece: Piece;
  /** 0: squared paper; 1: everything has been seen. */
  vu = 1.1;
  mort = false;
  private gl: WebGLRenderingContext;
  private progs: { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> }[] = [];
  private cube: WebGLTexture;
  private peint: WebGLTexture | null = null;
  private cadre: WebGLFramebuffer;
  private murs: WebGLBuffer;
  private n = 0;
  private vif: WebGLBuffer;
  private plein: WebGLBuffer;
  private images = new Map<string, WebGLTexture>();
  private cote: number;
  private vp = new Float32Array(16);
  constructor(piece: Piece, leger = false) {
    const gl = this.canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" });
    if (!gl) throw new Error("webgl");
    (this.gl = gl), (this.piece = piece), (this.cote = min(leger ? 512 : 1024, gl.getParameter(gl.MAX_CUBE_MAP_TEXTURE_SIZE) as number)), this.canvas.addEventListener("webglcontextlost", () => (this.mort = true));
    const sh = (k: number, s: string) => { const x = gl.createShader(k)!; gl.shaderSource(x, s), gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) ?? "shader"); return x; };
    for (const [v, f, attrs] of [[V_SOL, F_SOL, "p b"], [V_IMG, F_IMG, "p u c"], [V_CUIT, F_CUIT, "p"]] as const) {
      const p = gl.createProgram()!; gl.attachShader(p, sh(gl.VERTEX_SHADER, v)), gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)), attrs.split(" ").forEach((a, i) => gl.bindAttribLocation(p, i, a)), gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link");
      const u: Record<string, WebGLUniformLocation | null> = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number; i--; ) { const n = gl.getActiveUniform(p, i)!.name; u[n] = gl.getUniformLocation(p, n); } this.progs.push({ p, u });
    }
    (this.cadre = gl.createFramebuffer()!), (this.murs = gl.createBuffer()!), (this.vif = gl.createBuffer()!), (this.plein = gl.createBuffer()!), gl.bindBuffer(gl.ARRAY_BUFFER, this.plein), gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.cube = this.creux(this.cote), this.image("blanc", ((c) => ((c.width = c.height = 4), (c.getContext("2d")!.fillStyle = "#fff"), c.getContext("2d")!.fillRect(0, 0, 4, 4), c))(document.createElement("canvas")));
    this.taille(leger), this.monte(piece);
  }
  taille(leger: boolean) { const w = leger ? 640 : 1120, h = (w * 9) / 16; if (this.canvas.width !== w) (this.canvas.width = w), (this.canvas.height = h); }
  private creux(c: number) { const { gl } = this, t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_CUBE_MAP, t); for (let i = 0; i < 6; i++) gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, 0, gl.RGBA, c, c, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_CUBE_MAP, k, v); return t; }
  image(n: string, src: HTMLCanvasElement | HTMLImageElement) {
    const { gl } = this, t = this.images.get(n) ?? gl.createTexture()!; this.images.set(n, t), gl.bindTexture(gl.TEXTURE_2D, t), gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1), gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  }
  a(n: string) { return this.images.has(n); }
  /** The corners have moved, or there is one more. */
  monte(p: Piece) {
    this.piece = p; const { gl } = this, s = -p.oeil, h = p.haut - p.oeil, l: number[] = [], n = p.coins.length, L: number[] = [];
    // Turning the same way as seen from inside, so that a wall between the eye and the room goes away by itself.
    const tri = (a: V3, b: V3, c: V3, N: V3, ba: number[], bb: number[], bc: number[]) => { const x = croix([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]); dot(x, N) > 0 ? l.push(...a, ...ba, ...b, ...bb, ...c, ...bc) : l.push(...a, ...ba, ...c, ...bc, ...b, ...bb); };
    p.coins.forEach((a, i) => { const b = p.coins[(i + 1) % n], N = dedans(p, i), d = Math.hypot(b[0] - a[0], b[1] - a[1]), H = p.haut, A: V3 = [a[0], s, a[1]], B: V3 = [b[0], s, b[1]], C: V3 = [b[0], h, b[1]], D: V3 = [a[0], h, a[1]]; L.push(d), tri(A, B, C, N, [0, 0, d, H], [d, 0, 0, H], [d, H, 0, 0]), tri(A, C, D, N, [0, 0, d, H], [d, H, 0, 0], [0, H, d, 0]); });
    for (const [y, N] of [[s, [0, 1, 0]], [h, [0, -1, 0]]] as [number, V3][]) p.coins.forEach((a, i) => { const b = p.coins[(i + 1) % n]; tri([0, y, 0], [a[0], y, a[1]], [b[0], y, b[1]], N, [9, 9, 9, 1], [9, 9, 9, 0], [9, 9, 9, 0]); });
    gl.bindBuffer(gl.ARRAY_BUFFER, this.murs), gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(l), gl.STATIC_DRAW), (this.n = l.length / 7);
  }
  private face(t: WebGLTexture, i: number, c: number, f: (r: V3, u: V3, d: V3) => void) { const { gl } = this, [d, u] = FACES[i]; gl.bindFramebuffer(gl.FRAMEBUFFER, this.cadre), gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, t, 0), gl.viewport(0, 0, c, c), f(croix(d, u), u, d); }
  private attrs(l: number[], pas: number) { const { gl } = this; let o = 0; for (let i = 0; i < 3; i++) if (i < l.length) gl.enableVertexAttribArray(i), gl.vertexAttribPointer(i, l[i], gl.FLOAT, false, pas * 4, o * 4), (o += l[i]); else gl.disableVertexAttribArray(i); }
  /** What was never seen: the colours that are nearest to it, very blurred. */
  fond(bandes: HTMLCanvasElement) { this.cuit([], 1, 1, bandes); }
  /** Lays pictures on the inside of a cube, one over the other, soft at the edges. */
  cuit(l: Photo360[], demi: number, k: number | number[] = 1, bandes?: HTMLCanvasElement) {
    const { gl } = this, { p, u } = this.progs[2]; if (this.mort) return;
    gl.useProgram(p), gl.disable(gl.CULL_FACE), gl.disable(gl.DEPTH_TEST), gl.enable(gl.BLEND), gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA), gl.activeTexture(gl.TEXTURE0), gl.uniform1i(u.t, 0);
    if (bandes) this.image("bandes", bandes); l.forEach((c, i) => this.image(`p${i}`, c.img));
    for (let i = 0; i < 6; i++) this.face(this.cube, i, this.cote, (r, h, f) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.plein), this.attrs([2], 2), gl.uniform3fv(u.r, r), gl.uniform3fv(u.h, h), gl.uniform3fv(u.f, f);
      if (bandes) gl.uniform1f(u.mode, 1), gl.bindTexture(gl.TEXTURE_2D, this.images.get("bandes")!), gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.uniform1f(u.mode, 0);
      l.forEach((c, n) => { const { width: w, height: ht } = c.img; gl.uniform1f(u.k, typeof k === "number" ? k : k[n]), gl.bindTexture(gl.TEXTURE_2D, this.images.get(`p${n}`)!), gl.uniform3fv(u.x, c.pose[0]), gl.uniform3fv(u.y, c.pose[1]), gl.uniform3fv(u.z, c.pose[2]), gl.uniform2f(u.m, (demi * w) / ht, demi), gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null), l.forEach((_, i) => { gl.deleteTexture(this.images.get(`p${i}`)!), this.images.delete(`p${i}`); }), this.lisse();
  }
  private lisse() { const { gl } = this; gl.bindTexture(gl.TEXTURE_CUBE_MAP, this.cube), (this.cote & (this.cote - 1)) || (gl.generateMipmap(gl.TEXTURE_CUBE_MAP), gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)); }
  /** A room that is drawn, not filmed: one sheet for each wall, then the floor and the ceiling. */
  tapisse(l: HTMLCanvasElement[]) {
    const { gl, piece: p } = this, s = -p.oeil, h = p.haut - p.oeil, n = p.coins.length, X = p.coins.map((c) => c[0]), Z = p.coins.map((c) => c[1]), a = min(...X), b = max(...X), c = min(...Z), d = max(...Z); l.forEach((x, i) => this.image(`m${i}`, x));
    const q: [string, V3, V3, V3, V3][] = p.coins.map((A, i) => { const B = p.coins[(i + 1) % n]; return [`m${i}`, [A[0], s, A[1]], [B[0], s, B[1]], [B[0], h, B[1]], [A[0], h, A[1]]]; }); q.push([`m${n}`, [a, s, d], [b, s, d], [b, s, c], [a, s, c]], [`m${n + 1}`, [a, h, c], [b, h, c], [b, h, d], [a, h, d]]);
    for (let i = 0; i < 6; i++) this.face(this.cube, i, this.cote, (r, u, f) => { gl.disable(gl.CULL_FACE), gl.disable(gl.DEPTH_TEST), this.lot(q.map(([t, A, B, C, D]) => [t, [...A, 0, 1, 1, 1, 1, 1, ...B, 1, 1, 1, 1, 1, 1, ...C, 1, 0, 1, 1, 1, 1, ...A, 0, 1, 1, 1, 1, 1, ...C, 1, 0, 1, 1, 1, 1, ...D, 0, 0, 1, 1, 1, 1]]), matrice({ p: [0, 0, 0], pose: [r, u, f], champ: PI / 2 }, 1, 0.02)); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null), this.lisse();
  }
  private lot(l: [string, number[]][], vp: Float32Array) { const { gl } = this, { p, u } = this.progs[1]; gl.useProgram(p), gl.uniformMatrix4fv(u.vp, false, vp), gl.uniform1i(u.t, 0), gl.activeTexture(gl.TEXTURE0), gl.bindBuffer(gl.ARRAY_BUFFER, this.vif); for (const [t, v] of l) { const x = this.images.get(t); if (!x) continue; gl.bindTexture(gl.TEXTURE_2D, x), gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.DYNAMIC_DRAW), this.attrs([3, 2, 4], 9), gl.drawArrays(gl.TRIANGLES, 0, v.length / 9); } }
  private feuille({ p, x, y, c = [1, 1, 1], a = 1 }: Feuille): number[] { const at = (i: number, j: number) => [p[0] + x[0] * i + y[0] * j, p[1] + x[1] * i + y[1] * j, p[2] + x[2] * i + y[2] * j, (i + 1) / 2, (1 - j) / 2, ...c, a]; return [...at(-1, -1), ...at(1, -1), ...at(1, 1), ...at(-1, -1), ...at(1, 1), ...at(-1, 1)]; }
  /** Thrown from the middle, stays on whatever it met. `r`: how wide, in radians; `tache`: a white shape on nothing. */
  eclabousse(v: V3, r: number, tache: string, c: readonly [number, number, number], angle = 0) {
    const { gl } = this, C = 512; if (this.mort) return;
    if (!this.peint) this.propre();
    const f = norme(v), e = norme(croix(f, abs(f[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), h = croix(e, f), k = Math.tan(r), ca = cos(angle) * k, sa = sin(angle) * k, F = this.feuille({ image: tache, p: f, x: [0, 1, 2].map((i) => e[i] * ca + h[i] * sa) as V3, y: [0, 1, 2].map((i) => h[i] * ca - e[i] * sa) as V3, c });
    gl.disable(gl.CULL_FACE), gl.disable(gl.DEPTH_TEST), gl.enable(gl.BLEND), gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    for (let i = 0; i < 6; i++) if (dot(f, FACES[i][0]) > 0.5 - k) this.face(this.peint!, i, C, (a, u, d) => this.lot([[tache, F]], matrice({ p: [0, 0, 0], pose: [a, u, d], champ: PI / 2 }, 1, 0.02)));
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  /** White walls again. */
  propre() { const { gl } = this; this.peint ??= this.creux(512), gl.clearColor(0, 0, 0, 0); for (let i = 0; i < 6; i++) this.face(this.peint, i, 512, () => gl.clear(gl.COLOR_BUFFER_BIT)); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  lave() { if (this.peint) this.gl.deleteTexture(this.peint), (this.peint = null); }
  private oeil: Oeil3 = oeil3([0, 5, 5], [0, 0, 0]);
  /** One picture. `jour`: the light of the room; `l`: at most two torches, from the middle. */
  rend(o: Oeil3, t: number, { jour = [1, 1, 1] as readonly [number, number, number], lampes = [] as Lueur[], feuilles = [] as Feuille[], tranche = true } = {}) {
    const { gl, canvas: { width: w, height: h } } = this, { p, u } = this.progs[0], P = this.piece; if (this.mort) return;
    (this.oeil = o), (this.vp = matrice(o, w / h)), gl.viewport(0, 0, w, h), gl.clearColor(0, 0, 0, 0), gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT), gl.enable(gl.DEPTH_TEST), gl.enable(gl.CULL_FACE), gl.cullFace(gl.BACK), gl.disable(gl.BLEND);
    gl.useProgram(p), gl.uniformMatrix4fv(u.vp, false, this.vp), gl.activeTexture(gl.TEXTURE1), gl.bindTexture(gl.TEXTURE_CUBE_MAP, this.peint ?? this.cube), gl.activeTexture(gl.TEXTURE0), gl.bindTexture(gl.TEXTURE_CUBE_MAP, this.cube), gl.uniform1i(u.t, 0), gl.uniform1i(u.q, 1), gl.uniform1f(u.pe, this.peint ? 1 : 0), gl.uniform1f(u.rv, this.vu), gl.uniform1f(u.sol, -P.oeil), gl.uniform1f(u.ht, P.haut), gl.uniform1f(u.tp, t), gl.uniform3fv(u.am, jour as unknown as number[]);
    for (const i of [0, 1]) { const x = lampes[i], a = ((x?.large ?? 14) * PI) / 180; gl.uniform3fv(u[`l${i}`], x ? norme(x.v) : [0, 1, 0]), gl.uniform3fv(u[`c${i}`], x ? (x.c as unknown as number[]) : [0, 0, 0]), gl.uniform2f(u[`a${i}`], cos(a), cos(a * 0.35)); }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.murs), this.attrs([3, 4], 7), gl.drawArrays(gl.TRIANGLES, 0, this.n);
    // Cut like a cake: the thickness of the walls, seen from above.
    gl.disable(gl.CULL_FACE); if (tranche) this.lot([["blanc", this.bord(jour)]], this.vp);
    if (feuilles.length) gl.enable(gl.BLEND), gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA), gl.depthMask(false), this.lot(feuilles.map((f) => [f.image, this.feuille(f)]), this.vp), gl.depthMask(true);
  }
  private bord(j: readonly [number, number, number]) { const { coins, haut, oeil } = this.piece, n = coins.length, h = haut - oeil, E = 0.1, l: number[] = [], c = [0.94 * j[0] + 0.05, 0.9 * j[1] + 0.05, 0.86 * j[2] + 0.05, 1], out = coins.map((p, i): [number, number] => { const a = dedans(this.piece, (i + n - 1) % n), b = dedans(this.piece, i), k = E / max(0.35, 1 + dot(a, b)); return [p[0] - (a[0] + b[0]) * k, p[1] - (a[2] + b[2]) * k]; }); coins.forEach((a, i) => { const b = coins[(i + 1) % n], A = out[i], B = out[(i + 1) % n], q = (x: number[]) => [x[0], h, x[1], 0.5, 0.5, ...c]; l.push(...q(a), ...q(b), ...q(B), ...q(a), ...q(B), ...q(A)); }); return l; }
  /** Only looks: for what is drawn before there are walls. */
  regarde(o: Oeil3) { this.oeil = o; }
  /** Where something is on a sheet of 1600 by 900, and how many points a metre makes there. */
  ecran(v: V3): { x: number; y: number; k: number; z: number } | null { const { p, pose: [r, u, f], champ } = this.oeil, d: V3 = [v[0] - p[0], v[1] - p[1], v[2] - p[2]], z = dot(f, d), k = 450 / Math.tan(champ / 2) / z; return z < 0.08 ? null : { x: 800 + dot(r, d) * k, y: 450 - dot(u, d) * k, k, z }; }
  pose(g: G, x = 0, y = 0, w = 1600, h = 900) { g.drawImage(this.canvas, x, y, w, h); }
  /** What it looks like from the middle, in six small pictures: enough to come back to it after a page that was closed. */
  garde(c = 384): string[] { const { gl } = this, o = document.createElement("canvas"), g = o.getContext("2d")!, k = new Uint8Array(this.cote * this.cote * 4), im = g.createImageData(this.cote, this.cote), out: string[] = []; for (let i = 0; i < 6; i++) this.face(this.cube, i, this.cote, () => { gl.readPixels(0, 0, this.cote, this.cote, gl.RGBA, gl.UNSIGNED_BYTE, k), im.data.set(k); const a = document.createElement("canvas"); (a.width = a.height = this.cote), a.getContext("2d")!.putImageData(im, 0, 0), (o.width = o.height = c), g.drawImage(a, 0, 0, c, c), out.push(o.toDataURL("image/jpeg", 0.72)); }); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return out; }
  async rends(l: string[]) { const { gl } = this, im = await Promise.all(l.map((s) => new Promise<HTMLImageElement>((ok, non) => { const x = new Image(); (x.onload = () => ok(x)), (x.onerror = non), (x.src = s); }))), c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = c.height = this.cote; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0), im.forEach((x, i) => { g.drawImage(x, 0, 0, this.cote, this.cote), gl.bindTexture(gl.TEXTURE_CUBE_MAP, this.cube), gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); }), this.lisse(); }
  fin() { this.gl.getExtension("WEBGL_lose_context")?.loseContext(); }
}
/** Around the room, from above, never still. */
export const survol = (p: Piece, a: number, h = 0.72, loin = 1): Oeil3 => { const X = p.coins.map((c) => c[0]), Z = p.coins.map((c) => c[1]), cx = (min(...X) + max(...X)) / 2, cz = (min(...Z) + max(...Z)) / 2, R = max(max(...X) - min(...X), max(...Z) - min(...Z), 3.2), m: V3 = [cx, -p.oeil + 0.55, cz], v = vers(a, -h), d = R * 2.05 * loin; return oeil3([m[0] - v[0] * d, m[1] - v[1] * d, m[2] - v[2] * d], m, 0.62); };
