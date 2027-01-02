// The West, printed: flat inks, a brown line around everything, dots in the shadows, a sun that is always a little too low. WebGL2; the bodies are those of glaise.py, like in the Oubliettes.
import { clamp, max, min } from "../pinceau";
import { croix, MAT, mul, norme, persp, place, regarde, VS, VSC, VSX, type M4, type Maconne, type Modele, type V3 } from "../oubliettes/grave3d";

const NL = 8;
const FS = `#version 300 es
precision highp float;precision highp int;precision mediump sampler2DShadow;
in vec3 P,N,B,O;in vec4 T,S;in vec2 X;flat in int K;out vec4 o;
uniform sampler2D tn;uniform sampler2DShadow so;uniform vec3 e,sd,sc,bas,haut,fc,ton,choc,lueur;uniform vec4 lp[${NL}];uniform vec3 lc[${NL}];uniform int nl;uniform vec2 fd,ec;uniform float temps,ombre,leger,nuit,neige;uniform vec2 tun;
float hz(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
 vec3 n=normalize(N),v=e-P;float d=length(v);v/=d;vec3 a=T.rgb;a*=a*.35+.65;float ao=T.a,ar=X.x,em=X.y,br=0.,rg=24.,jo=0.;vec3 g=texture(tn,B.xy*.55+B.z*.43).rgb;vec3 an=abs(O);
 if(K==18){vec2 c=an.y>.6?vec2(B.z,B.x):vec2(an.x>an.z?B.z:B.x,B.y);float w=an.y>.6?.21:.19,r=floor(c.x/w),f=fract(c.x/w),dj=min(f,1.-f)*w,q=fwidth(c.x);jo=(1.-smoothstep(.007+q*.3,.013+q,dj))*clamp(.06/max(q,.001)-.6,0.,1.);float hb=hz(vec2(r,5.));a*=.90+.18*hb;float ve=texture(tn,vec2(c.x*1.3+hb*3.,c.y*.10)).g;a*=.86+.26*smoothstep(.40,.60,ve);}
 else if(K==6){float ve=texture(tn,vec2((B.x+B.z)*1.1,B.y*.13)).g;a*=.88+.24*smoothstep(.42,.58,ve);}
 else if(K==4){br=.55;rg=30.;}
 else if(K==21){br=1.;rg=20.;a*=1.06;}
 else if(K==20||K==14){br=1.3;rg=80.;}
 else if(K==3){br=.16;rg=12.;a*=.93+.14*g.g;}
 else if(K==2)a*=.95+.10*g.r;
 else if(K==7||K==15)a*=.84+.32*smoothstep(.38,.62,g.r);
 else if(K==12)a*=.90+.2*g.g;
 a*=ton*(1.-.55*jo);
 // Snow settles on whatever looks up.
 if(neige>0.)a=mix(a,vec3(.93,.95,1.),neige*smoothstep(.55,.72,n.y+(g.r-.5)*.35)*smoothstep(.35,.7,ao));
 float w=(g.g-.5)*.16,nd=dot(n,sd),s=1.;if(ombre>0.){vec3 z=S.xyz;z.z-=.0012;if(all(greaterThan(z.xy,vec2(0.)))&&all(lessThan(z.xy,vec2(1.)))){float t=ombre;s=leger>.5?texture(so,z):(texture(so,z+vec3(-t,-t,0.))+texture(so,z+vec3(t,-t,0.))+texture(so,z+vec3(-t,t,0.))+texture(so,z+vec3(t,t,0.)))*.25;}}
 // Three tones, and the edge between two of them drawn by hand.
 float l=.62*smoothstep(-.02,.05,nd+w)+.38*smoothstep(.40,.47,nd+w);l*=smoothstep(.3,.6,s);float cr=smoothstep(.28,.62,ao+w*.6);
 float ob=smoothstep(tun.x-.6,tun.x+.8,P.x)*smoothstep(tun.y+.6,tun.y-.8,P.x);vec3 L=mix(mix(bas,haut,smoothstep(-.6,.7,n.y+w))*(.40+.60*cr)+sc*l*(.72+.28*cr),vec3(.13,.12,.20)*(.5+.5*cr),ob);float Q=0.;
 vec3 h=normalize(sd+v);Q+=smoothstep(.55,.62,pow(max(0.,dot(n,h)),rg))*l*(1.-ob);
 int m=leger>.5?min(nl,5):nl;for(int i=0;i<${NL};i++){if(i>=m)break;vec3 q=lp[i].xyz-P;float r=length(q);if(r>lp[i].w)continue;q/=r;float f=1.-r/lp[i].w;f*=f;float k=dot(n,q);L+=lc[i]*f*(.30+.45*smoothstep(-.05,.05,k+w)+.35*smoothstep(.45,.52,k+w))*(.45+.55*cr);Q+=smoothstep(.55,.62,pow(max(0.,dot(n,normalize(q+v))),rg))*f*max(nuit,ob);}
 float lum=dot(L,vec3(.33,.5,.17));
 // The screen of the printer: dots where it is dark, always the same size.
 vec2 u=gl_FragCoord.xy*mat2(.80,-.60,.60,.80)/(ec.y/720.)/4.6;float pt=length(fract(u)-.5);float da=clamp(.95-lum,0.,.62);a=mix(a,a*a*vec3(.92,.80,.95),smoothstep(da*.86+.03,da*.86-.07,pt)*.42*(1.-.6*nuit));
 vec3 z=a*L;z+=Q*br*mix(vec3(1.,.95,.82),a*1.7,K==21?.55:.15)*.62;
 float fr=pow(1.-max(0.,dot(n,v)),3.);z+=smoothstep(.42,.55,fr)*(sc*.16+haut*.10)*(.4+.6*s)*(a+.25)*(1.-.8*ob);
 if(K==13)z=a*(.95+em*1.05)*(.95+.05*sin(temps*9.+P.x*7.+P.y*5.));else z+=a*em*.6;
 z+=lueur*(.10+.9*smoothstep(.35,.6,fr))+choc*(.35+.65*max(0.,dot(n,v)));
 z=z*1.24/(1.+z*.42);z=mix(z,fc*(1.-.9*ob),1.-exp(-max(0.,d-fd.y)*fd.x));
 vec2 q=gl_FragCoord.xy/ec-.5;z*=1.-.34*smoothstep(.20,.62,dot(q,q)*1.35);z*=.965+.07*texture(tn,gl_FragCoord.xy/256.).a;o=vec4(z,1.);}`;
export const FSE = `#version 300 es
precision mediump float;uniform vec4 encre;uniform vec3 fc,e;uniform vec2 fd;in vec3 P;out vec4 o;void main(){float d=distance(e,P);o=vec4(mix(encre.rgb,fc,1.-exp(-max(0.,d-fd.y)*fd.x)),1.);}`;
export const FSO = `#version 300 es
precision lowp float;out vec4 o;void main(){o=vec4(1.);}`;
/** The ground: sand, gravel, sleepers, rails; it runs backwards under the train, and the train casts its shadow on it. */
const VSS = `#version 300 es
layout(location=0) in vec2 c;uniform mat4 vp,lm;uniform float cx;out vec3 P;out vec4 S;void main(){P=vec3(cx+c.x*170.,0.,c.y>0.?26.:-150.);S=lm*vec4(P,1.);gl_Position=vp*vec4(P,1.);}`;
const FSS = `#version 300 es
precision highp float;precision mediump sampler2DShadow;in vec3 P;in vec4 S;out vec4 o;uniform sampler2D tn;uniform sampler2DShadow so;uniform vec3 e,sc,haut,fc,s0,s1,voie;uniform vec2 fd,ec;uniform float df,vit,ombre,nuit,neige,quai;uniform vec2 tun;
void main(){float d=distance(e,P);vec2 p=vec2(P.x+df,P.z);vec2 q=fwidth(p);float an=texture(tn,p*vec2(.021,.055)).r,b=texture(tn,p*vec2(.09,.21)).g,c=texture(tn,p*.62).b;
 float r=an*.55+b*.45;vec3 a=mix(s0,s1,smoothstep(.44,.47,r+(c-.5)*.06));a=mix(a,s1*.86,smoothstep(.60,.62,r)*.7);
 // Tufts, pebbles: small dark signs, never the same place twice.
 float t=texture(tn,p*vec2(.127,.27)).r*.45+texture(tn,p*vec2(.9,1.5)).g*.35+texture(tn,p*vec2(.031,.043)).b*.32;a=mix(a,s0*.66,smoothstep(.665,.685,t)*(1.-neige)*clamp(1.2-d*.02,0.,1.));
 float z=abs(P.z+.0);float bl=smoothstep(2.05,1.75,z+(b-.5)*.7);a=mix(a,voie*(.80+.4*smoothstep(.4,.6,c)),bl);
 float fl=clamp(vit*.055,0.,.82),sx=abs(fract(p.x/.78)-.5)*.78,qx=max(q.x,.004);float tr=(1.-smoothstep(.13,.13+qx*1.5,sx))*step(z,1.42)*(1.-fl);a=mix(a,vec3(.36,.22,.15)*(.85+.3*b),max(tr,.33*fl*step(z,1.42)));
 float ra=abs(z-.86),qz=q.y;float rl=1.-smoothstep(.055,.055+qz*1.2,ra);a=mix(a,vec3(.70,.66,.66),rl);a=mix(a,vec3(.20,.13,.12),(1.-smoothstep(.02,.03+qz,abs(ra-.075)))*.8);
 // The platform of a station.
 if(quai>0.){float k=step(P.z,-2.1)*step(-5.4,P.z);float pl=min(fract(p.x/.34),1.-fract(p.x/.34))*.34;vec3 bo=vec3(.62,.42,.27)*(.9+.2*fract(sin(floor(p.x/.34)*91.7)*437.));bo*=1.-.45*(1.-smoothstep(.008,.02+q.x,pl));a=mix(a,bo,k*quai);}
 float s=1.;vec3 y=S.xyz;y.z-=.0010;if(ombre>0.&&all(greaterThan(y.xy,vec2(0.)))&&all(lessThan(y.xy,vec2(1.))))s=smoothstep(.3,.6,texture(so,y));
 // Clouds pass, slowly.
 float nu=smoothstep(.52,.56,texture(tn,p*vec2(.006,.012)+3.).r)*.35;float ob=smoothstep(tun.x-.6,tun.x+.8,P.x)*smoothstep(tun.y+.6,tun.y-.8,P.x);vec3 L=mix(haut*.95+sc*.92*s*(1.-nu),vec3(.16,.13,.18),ob);
 float da=clamp(.95-dot(L,vec3(.33,.5,.17)),0.,.6);vec2 u=gl_FragCoord.xy*mat2(.80,-.60,.60,.80)/(ec.y/720.)/4.6;a=mix(a,a*a*vec3(.92,.80,.95),smoothstep(da*.86+.03,da*.86-.07,length(fract(u)-.5))*.42*(1.-.6*nuit));
 vec3 x=a*L;x=x*1.24/(1.+x*.42);x=mix(x,fc*(1.-.9*ob),1.-exp(-max(0.,d-fd.y)*fd.x));vec2 w=gl_FragCoord.xy/ec-.5;x*=1.-.34*smoothstep(.20,.62,dot(w,w)*1.35);x*=.965+.07*texture(tn,gl_FragCoord.xy/256.).a;o=vec4(x,1.);}`;
/** Sky, sun, and three rows of whatever this country has on its horizon: tables of stone, peaks, or fir trees. */
const FSC = `#version 300 es
precision highp float;in vec2 U;out vec4 o;uniform sampler2D tn;uniform vec3 e,f,d,h,c0,c1,c2,m0,m1,sol,solc;uniform float temps,kx,df,forme,nuit,rs,neige,eclair;uniform vec2 ec;
float crete(float x,float i){if(forme<.5){float a=texture(tn,vec2(x*.0021+i*.37,.31+i*.2)).r,b=texture(tn,vec2(x*.0105+i*.13,.7)).g;float t=smoothstep(.40,.43,a+(b-.5)*.12)*.55+smoothstep(.50,.525,a+(b-.5)*.09)*.45;return t*(13.+9.*a)+1.6*b+texture(tn,vec2(x*.05,.2)).b*1.0;}
 if(forme<1.5){float s=0.,am=1.,k=.0075;for(int j=0;j<4;j++){float y=x*k+i*3.7+float(j)*1.3,c=floor(y),g=fract(y);float A=texture(tn,vec2((c+.5)/61.,.13+i*.1)).r,B=texture(tn,vec2((c+1.5)/61.,.13+i*.1)).r;s+=am*mix(A,B,g)*(1.-.35*abs(g-.5));am*=.46;k*=2.3;}return max(0.,s-.62)*46.;}
 float b=texture(tn,vec2(x*.004+i*.21,.52)).r*13.;float g=x*(.30-.05*i),c=floor(g);float A=fract(sin(c*12.9+i*7.)*437.5),t=1.-abs(fract(g)-.5)*2.;float zz=abs(fract(t*4.5)-.5);return b+t*(4.+4.5*A)-zz*1.4;}
void main(){vec3 v=normalize(f+d*U.x*kx*ec.x/ec.y+h*U.y*kx);float y=v.y;
 // Bands, like on a cheap poster.
 float g=texture(tn,vec2(v.x*.8,y*2.4)).r-.5;float t=clamp(y*2.05+g*.05,0.,1.);float b=floor(t*7.)/7.+smoothstep(.80,1.,fract(t*7.))/7.;t=mix(t,b,.75);vec3 z=t<.45?mix(c0,c1,t/.45):mix(c1,c2,(t-.45)/.55);
 vec3 s=normalize(sol);float k=dot(v,s),an=acos(clamp(k,-1.,1.));vec3 X=normalize(cross(vec3(0.,1.,0.),s)),Y=cross(s,X);float ph=atan(dot(v,Y),dot(v,X));
 if(nuit<.5){float ra=smoothstep(.48,.52,abs(fract(ph*2.865+temps*.006)-.5)*2.);z=mix(z,solc,ra*.20*smoothstep(1.15,.1,an));z=mix(z,solc,.35*smoothstep(.42,.0,an));z=mix(z,mix(solc,vec3(1.,.97,.86),.55),smoothstep(rs+.004,rs-.002,an));}
 else{vec2 q=v.xy/max(.2,-v.z)*46.;vec2 c=floor(q);float r=fract(sin(dot(c,vec2(12.98,78.2)))*43758.5);vec2 w=fract(q)-.5-vec2(fract(r*17.)-.5,fract(r*31.)-.5)*.6;z+=step(.90,r)*smoothstep(.10,.03,length(w))*(.55+.45*sin(temps*2.+r*90.))*vec3(1.,.95,.8);float ml=smoothstep(rs+.003,rs-.002,an);z=mix(z,vec3(.98,.94,.80)*(1.-.10*smoothstep(.5,.6,texture(tn,vec2(ph*.1,an*8.)).r)),ml);z+=solc*.35*smoothstep(.35,.0,an);}
 // Clouds: flat bellies, round backs.
 {vec2 p=vec2(v.x/max(.25,-v.z)*.9+temps*.0016+df*.00035,y*3.1);float q=texture(tn,p*vec2(.24,.55)).r*.62+texture(tn,p*vec2(.62,1.5)).g*.30+texture(tn,p*vec2(1.9,3.)).b*.08;float nb=smoothstep(.60,.612,q)*smoothstep(.02,.12,y)*smoothstep(.62,.32,y);vec3 cl=mix(mix(c0,vec3(1.),.35),c1*.86,smoothstep(.62,.56,q));z=mix(z,cl,nb*.85*(1.-.55*nuit));}
 z+=eclair*vec3(.5,.55,.7);
 if(v.z<-.02)for(int i=2;i>=0;i--){float D=i==2?230.:i==1?135.:80.,q=D/-v.z;float x=e.x+v.x*q+df*(i==2?.55:i==1?.75:1.),Hh=e.y+v.y*q,c=crete(x,float(i))*(i==2?1.55:i==1?1.12:.62);float w=fwidth(Hh)+.02;float a=smoothstep(w,-w,Hh-c);if(a>0.){vec3 m=mix(m0,m1,float(i)*.5);float st=texture(tn,vec2(x*.006,Hh*.11)).r;m*=forme<.5?.90+.22*smoothstep(.48,.52,st):1.;m=mix(m,m*1.18+solc*.05,smoothstep(.50,.53,texture(tn,vec2(x*.018+Hh*.01,Hh*.03+.4)).g)*.8);if(neige>0.)m=mix(m,vec3(.94,.96,1.)*mix(1.,.72,nuit),neige*smoothstep(.35,.42,Hh/max(c,.1)+(st-.5)*.7));m=mix(m,m0*.42,smoothstep(w*2.6,w*1.2,abs(Hh-c))*.75);m=mix(m,c0,smoothstep(7.,-1.,Hh)*.45);z=mix(z,m,a);}}
 vec2 q=U*.5;z*=1.-.34*smoothstep(.20,.62,dot(q,q)*1.35);z*=.965+.07*texture(tn,gl_FragCoord.xy/256.).a;o=vec4(z,1.);}`;
/** Smoke in two tones, stars of a blow, the flash of a gun, coins, dust, snow. */
export const FSX = `#version 300 es
precision highp float;in vec2 U;in vec4 C;flat in vec2 G;out vec4 o;uniform sampler2D tn;uniform float temps;uniform vec3 lum;
void main(){int k=int(G.x+.5);float g=G.y,r=length(U),a=0.,add=0.;vec3 c=C.rgb;float an=atan(U.y,U.x);
 if(k==0){a=max(0.,1.-r);a=a*a;add=1.;}
 else if(k==1){float n=texture(tn,U*.22+g*9.).r*.7+texture(tn,U*.55-g*4.).g*.3;float R=.80+(n-.5)*.62;a=smoothstep(R,R-.05,r);float s=smoothstep(.02,.10,dot(U,vec2(-.45,.72))+(n-.5)*.9);c=mix(c*.70,c,s)*lum;c=mix(c,c*.62,smoothstep(R-.12,R-.06,r)*.5);}
 else if(k==2){float p=8.+floor(g*5.),q=abs(fract(an/6.28318*p+g)-.5)*2.,R=mix(.34,.97,pow(q,1.4)*(.75+.25*sin(floor(an/6.28318*p+g)*7.)));a=smoothstep(R,R-.04,r);c=mix(vec3(1.,.97,.80),c,smoothstep(R*.42,R*.52,r));c=mix(c,vec3(.24,.10,.07),smoothstep(R-.13,R-.08,r));}
 else if(k==3){float p=6.,q=abs(fract(an/6.28318*p+g)-.5)*2.,R=mix(.22,1.,pow(q,2.2));a=smoothstep(R,R-.06,r);c=mix(vec3(1.,.98,.86),c,smoothstep(R*.4,R*.6,r));add=.25;}
 else if(k==4){a=smoothstep(1.,.96,r);float s=smoothstep(.70,.66,r);c=mix(c*.72,c*1.12,s);c=mix(c,vec3(.30,.16,.08),smoothstep(.88,.93,r));c+=.35*smoothstep(.12,.0,abs(U.x-U.y*.4+.35))*s;}
 else if(k==5){float n=texture(tn,U*.3+g*7.).r;a=smoothstep(.95,.35,r+(n-.5)*.8)*.75;c*=lum;}
 else if(k==6){a=smoothstep(.07,.0,abs(r-.88));}
 else if(k==7){a=smoothstep(1.,.2,abs(U.x))*smoothstep(1.,.9,abs(U.y));add=.5;}
 else if(k==8){a=smoothstep(1.,.75,r);}
 else if(k==9){float q=abs(fract(an/6.28318*5.+.05)-.5)*2.,R=mix(.40,1.,q);a=smoothstep(R,R-.05,r);c=mix(c,vec3(.35,.18,.06),smoothstep(R-.16,R-.10,r));}
 else if(k==10){float y=U.y*.5+.5,w=(1.-y)*.55*smoothstep(0.,.2,y)*(1.+.25*sin(y*9.-temps*13.+g*20.));a=smoothstep(w,w*.75,abs(U.x+.10*sin(y*7.-temps*11.+g*30.)));c=mix(c,vec3(1.,.95,.62),smoothstep(w*.55,w*.35,abs(U.x)));add=.3;}
 else if(k==11){a=smoothstep(1.,.0,abs(U.x))*smoothstep(1.,.3,abs(U.y))*.8;}
 else if(k==12){vec2 q=U;q.y+=.18;float w=abs(q.x);a=smoothstep(.04,-.02,max(abs(q.y)-.48,w-.82))*step(.0,1.);c=mix(c,c*.75,step(.0,sin(q.y*18.))*.3);}
 a*=C.a;if(a<.004)discard;o=vec4(c*a,a*(1.-add));}`;

type Lieux = Record<string, WebGLUniformLocation | null>;
interface Prog { p: WebGLProgram; u: Lieux }
interface Lot { vao: WebGLVertexArrayObject; k: number; type: number; m?: Modele }
export interface Lampe { p: V3; r: number; c: V3 }
export interface Corps3 { m: string; M: M4; os?: Float32Array; ton?: V3; choc?: V3; /** A glow from behind: this one may be chosen. */ lueur?: V3; ombre?: boolean; trait?: boolean | V3; /** Metres around it, to know when it is out of the picture. */ r?: number }
export interface Bouffee { k: number; x: number; y: number; z: number; s: number; h?: number; a?: number; c: readonly [number, number, number, number]; g?: number; plat?: boolean }
export const FX = { halo: 0, fumee: 1, choc: 2, feu: 3, piece: 4, poudre: 5, onde: 6, balle: 7, flocon: 8, etoile: 9, flamme: 10, vent: 11, carte: 12 } as const;
/** One country, one hour. forme: 0 tables of stone, 1 peaks, 2 fir trees. */
export interface Pays { soleil: V3; sc: V3; haut: V3; bas: V3; brume: V3; fd: readonly [number, number]; ciel: readonly [V3, V3, V3]; mont: readonly [V3, V3]; solc: V3; astre: V3; rs: number; forme: number; nuit: number; neige: number; sable: readonly [V3, V3]; voie: V3; encre: V3 }
export interface Vue3 { t: number; oeil: V3; vise: V3; champ: number; roule?: number; pays: Pays; /** Metres the train has run, and its speed. */ df: number; vit: number; quai?: number; /** In the dark, from here to there. */ tunnel?: readonly [number, number]; noirci?: number; eclair?: number; /** What the shadows are drawn around, and how wide. */ foyer: V3; large: number; lampes: readonly Lampe[]; corps: readonly Corps3[]; bouffees: readonly Bouffee[] }
const MAXB = 700;

export class Soleil {
  readonly toile = document.createElement("canvas"); private g: WebGL2RenderingContext; private pr: Record<"chose" | "corps" | "traitS" | "traitC" | "ombreS" | "ombreC" | "sol" | "effets" | "ciel", Prog>; private lots = new Map<string, Lot>(); private vfx: WebGLVertexArrayObject; private bfx: WebGLBuffer; private carre: WebGLVertexArrayObject; private bruit: WebGLTexture; private so: WebGLTexture; private fo: WebGLFramebuffer; private donnees = new Float32Array(12 * MAXB); private leger = false; private L = 0; private H = 0; private TO = 0; /** Triangles of the last picture. */ tris = 0;
  constructor() {
    const g = (this.g = this.toile.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: true })!); if (!g) throw new Error("webgl2");
    const sh = (t: number, s: string) => { const q = g.createShader(t)!; g.shaderSource(q, s), g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(q) ?? "shader"); return q; };
    const prog = (v: string, f: string): Prog => { const p = g.createProgram()!; g.attachShader(p, sh(g.VERTEX_SHADER, v)), g.attachShader(p, sh(g.FRAGMENT_SHADER, f)), g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) ?? "programme"); const u: Lieux = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(p, i)!; u[a.name.replace("[0]", "")] = g.getUniformLocation(p, a.name); } return { p, u }; };
    this.pr = { chose: prog(VS(false), FS), corps: prog(VS(true), FS), traitS: prog(VS(false), FSE), traitC: prog(VS(true), FSE), ombreS: prog(VS(false), FSO), ombreC: prog(VS(true), FSO), sol: prog(VSS, FSS), effets: prog(VSX, FSX), ciel: prog(VSC, FSC) };
    // Soft noise, four different ones, that can be laid side by side.
    const N = 256, px = new Uint8Array(N * N * 4), gr = (s: number) => { let h = s; return () => ((h = (h * 1103515245 + 12345) & 0x7fffffff), h / 0x7fffffff); };
    for (let c = 0; c < 4; c++) { const acc = new Float32Array(N * N), r = gr(41 + c * 97), oct = c === 3 ? [128, 256] : [4 + c * 2, 8 + c * 4, 16 + c * 8, 32 + c * 16, 64]; oct.forEach((q0, o) => { const q = min(N, q0), v = Array.from({ length: q * q }, r), am = c === 3 ? 0.5 : 0.52 ** o; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = (x / N) * q, Y = (y / N) * q, i = Math.floor(X), j = Math.floor(Y), a = X - i, b = Y - j, u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b), V = (m: number, n: number) => v[(n % q) * q + (m % q)]; acc[y * N + x] += am * ((V(i, j) * (1 - u) + V(i + 1, j) * u) * (1 - w) + (V(i, j + 1) * (1 - u) + V(i + 1, j + 1) * u) * w); } }); let lo = 1e9, hi = -1e9; for (const x of acc) (lo = min(lo, x)), (hi = max(hi, x)); for (let i = 0; i < acc.length; i++) px[i * 4 + c] = ((acc[i] - lo) / (hi - lo)) * 255; }
    this.bruit = g.createTexture()!; g.bindTexture(g.TEXTURE_2D, this.bruit), g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, N, N, 0, g.RGBA, g.UNSIGNED_BYTE, px), g.generateMipmap(g.TEXTURE_2D), g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    this.so = g.createTexture()!; this.fo = g.createFramebuffer()!; this.ombres(1536);
    const b = g.createBuffer()!, coins = () => { g.bindBuffer(g.ARRAY_BUFFER, b), g.enableVertexAttribArray(0), g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); }; g.bindBuffer(g.ARRAY_BUFFER, b), g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    this.carre = g.createVertexArray()!; g.bindVertexArray(this.carre), coins(); this.vfx = g.createVertexArray()!; g.bindVertexArray(this.vfx), coins(); this.bfx = g.createBuffer()!; g.bindBuffer(g.ARRAY_BUFFER, this.bfx), g.bufferData(g.ARRAY_BUFFER, this.donnees.byteLength, g.DYNAMIC_DRAW); for (let i = 0; i < 3; i++) g.enableVertexAttribArray(1 + i), g.vertexAttribPointer(1 + i, 4, g.FLOAT, false, 48, i * 16), g.vertexAttribDivisor(1 + i, 1); g.bindVertexArray(null); this.taille(false);
  }
  private ombres(n: number) { const g = this.g; (this.TO = n), g.bindTexture(g.TEXTURE_2D, this.so), g.texImage2D(g.TEXTURE_2D, 0, g.DEPTH_COMPONENT16, n, n, 0, g.DEPTH_COMPONENT, g.UNSIGNED_SHORT, null); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE], [g.TEXTURE_COMPARE_FUNC, g.LEQUAL]]) g.texParameteri(g.TEXTURE_2D, k, v); g.bindFramebuffer(g.FRAMEBUFFER, this.fo), g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, this.so, 0), g.drawBuffers([g.NONE]), g.readBuffer(g.NONE), g.bindFramebuffer(g.FRAMEBUFFER, null); }
  /** Smaller, when the projector suffers. */
  taille(leger: boolean, L = leger ? 960 : 1280, H = leger ? 540 : 720) { if (this.L !== L || this.H !== H) (this.L = this.toile.width = L), (this.H = this.toile.height = H); if (leger !== this.leger) (this.leger = leger), this.ombres(leger ? 768 : 1536); }
  private pose(v: Uint8Array, ix: Uint16Array | Uint32Array, m?: Modele): Lot {
    const g = this.g, vao = g.createVertexArray()!, vb = g.createBuffer()!, ib = g.createBuffer()!, a = (l: number, n: number, t: number, o: number, norm = true) => (g.enableVertexAttribArray(l), g.vertexAttribPointer(l, n, t, norm, 24, o)); g.bindVertexArray(vao), g.bindBuffer(g.ARRAY_BUFFER, vb), g.bufferData(g.ARRAY_BUFFER, v, g.STATIC_DRAW), g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib), g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW);
    if (m) a(0, 3, g.UNSIGNED_SHORT, 0), a(1, 2, g.UNSIGNED_BYTE, 6, false), a(2, 3, g.BYTE, 8), a(3, 4, g.UNSIGNED_BYTE, 12), a(4, 1, g.UNSIGNED_BYTE, 11), a(5, 4, g.UNSIGNED_BYTE, 16, false), a(6, 4, g.UNSIGNED_BYTE, 20); else a(0, 3, g.FLOAT, 0, false), a(1, 2, g.UNSIGNED_BYTE, 12, false), a(2, 3, g.BYTE, 16), a(3, 4, g.UNSIGNED_BYTE, 20), a(4, 1, g.UNSIGNED_BYTE, 19); g.bindVertexArray(null); return { vao, k: ix.length, type: ix instanceof Uint32Array ? g.UNSIGNED_INT : g.UNSIGNED_SHORT, m };
  }
  ajoute(m: Modele) { if (!this.lots.has(m.nom)) this.lots.set(m.nom, this.pose(m.v, m.ix, m)); }
  /** Something built here, plank by plank. */
  bati(nom: string, q: Maconne) { const r = q.rend(); this.lots.set(nom, this.pose(r.v.slice(), r.i.slice())); }
  a(nom: string) { return this.lots.has(nom); }
  modele(nom: string) { return this.lots.get(nom)?.m; }
  detruit() { this.g.getExtension("WEBGL_lose_context")?.loseContext(); }
  private camera(v: Vue3) { return mul(persp(v.champ, this.L / this.H, 0.25, 420), regarde(v.oeil, v.vise, v.roule ?? 0)); }
  /** Where a point of the world falls, on a picture of W by H. */
  ecran(v: Vue3, p: V3, W = 1600, H = 900): [number, number, number] { const m = this.camera(v), w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w / 2 + 0.5) * W, (0.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w / 2) * H, w]; }
  rend(v: Vue3) {
    const g = this.g, { pr } = this, Y = v.pays, vp = this.camera(v), sd = norme(Y.soleil), R = v.large, F = v.foyer, W = 40, lv = mul(new Float32Array([1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -1 / W, 0, 0, 0, -1, 1]), regarde([F[0] + sd[0] * W, F[1] + sd[1] * W, F[2] + sd[2] * W], F)), lm = mul(new Float32Array([0.5, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, 0.5, 0, 0.5, 0.5, 0.5, 1]), lv);
    const fw = norme([v.vise[0] - v.oeil[0], v.vise[1] - v.oeil[1], v.vise[2] - v.oeil[2]]), dr = norme(croix(fw, [0, 1, 0])), ht = croix(dr, fw), ty = Math.tan(v.champ / 2), tx = (ty * this.L) / this.H; this.tris = 0;
    const dedans = (a: Corps3) => { const r = a.r ?? 2, x = a.M[12] - v.oeil[0], y = a.M[13] - v.oeil[1], z = a.M[14] - v.oeil[2], d = x * fw[0] + y * fw[1] + z * fw[2]; if (d < -r) return false; const D = max(0.1, d) + r * 1.3; return Math.abs(x * dr[0] + y * dr[1] + z * dr[2]) < D * tx + r * 1.4 && Math.abs(x * ht[0] + y * ht[1] + z * ht[2]) < D * ty + r * 1.4; };
    const tous = v.corps.filter((a) => this.lots.has(a.m)), ordre = tous.filter(dedans), /* Far away, and in the shadows, the lighter carving will do. */ seuil = this.leger ? 7 : 13, un = (P: Prog, a: Corps3, ombre = false) => { const l = ((ombre || Math.hypot(a.M[12] - v.oeil[0], a.M[13] - v.oeil[1], a.M[14] - v.oeil[2]) > seuil) && this.lots.get(a.m + "~")) || this.lots.get(a.m)!, q = l.m; g.uniformMatrix4fv(P.u.m, false, a.M), g.uniform3f(P.u.lo, ...(q?.lo ?? [0, 0, 0])), g.uniform3f(P.u.sp, ...(q?.sp ?? [1, 1, 1])), a.os && P.u.os && g.uniform4fv(P.u.os, a.os), g.bindVertexArray(l.vao), g.drawElements(g.TRIANGLES, l.k, l.type, 0), (this.tris += l.k / 3); };
    g.disable(g.BLEND), g.enable(g.DEPTH_TEST), g.enable(g.CULL_FACE), g.depthMask(true);
    g.bindFramebuffer(g.FRAMEBUFFER, this.fo), g.viewport(0, 0, this.TO, this.TO), g.clear(g.DEPTH_BUFFER_BIT), g.cullFace(g.BACK), g.enable(g.POLYGON_OFFSET_FILL), g.polygonOffset(1.5, 3);
    for (const os of [false, true]) { const P = os ? pr.ombreC : pr.ombreS; g.useProgram(P.p), g.uniformMatrix4fv(P.u.vp, false, lv), g.uniform1f(P.u.gros, 0); for (const a of tous) if (!!a.os === os && a.ombre && Math.abs(a.M[12] - F[0]) < R * 1.35 + 3) un(P, a, true); }
    g.disable(g.POLYGON_OFFSET_FILL), g.bindFramebuffer(g.FRAMEBUFFER, null), g.viewport(0, 0, this.L, this.H), g.clearColor(Y.brume[0], Y.brume[1], Y.brume[2], 1), g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); const tex = (i: number, t: WebGLTexture) => (g.activeTexture(g.TEXTURE0 + i), g.bindTexture(g.TEXTURE_2D, t)); tex(0, this.bruit), tex(1, this.so);
    const n3 = v.noirci ?? 0, k3 = (c: V3): V3 => [c[0] * (1 - n3), c[1] * (1 - n3), c[2] * (1 - n3)], sc = k3(Y.sc), /* A tunnel on a projector: dark blue, never black. */ nuit = (c: V3): V3 => { const q = k3(c); return [q[0] + 0.30 * n3, q[1] + 0.27 * n3, q[2] + 0.40 * n3]; }, haut = nuit(Y.haut), fc = k3(Y.brume);
    const commun = (P: Prog) => { const u = P.u; g.useProgram(P.p), g.uniformMatrix4fv(u.vp, false, vp), g.uniformMatrix4fv(u.lm, false, lm), g.uniform1i(u.tn, 0), g.uniform1i(u.so, 1), g.uniform3f(u.e, ...v.oeil), g.uniform3f(u.sd, ...sd), g.uniform3f(u.sc, ...sc), g.uniform3f(u.haut, ...haut), g.uniform3f(u.bas, ...nuit(Y.bas)), g.uniform3f(u.fc, ...fc), g.uniform2f(u.fd, Y.fd[0], Y.fd[1]), g.uniform2f(u.ec, this.L, this.H), g.uniform1f(u.temps, v.t), g.uniform1f(u.ombre, 0.9 / this.TO), g.uniform1f(u.leger, +this.leger), g.uniform1f(u.nuit, max(Y.nuit, n3)), g.uniform1f(u.neige, Y.neige), g.uniform1f(u.gros, 0), g.uniform2f(u.tun, ...(v.tunnel ?? ([9999, 9999] as const))); };
    const lampe = (P: Prog) => { const l = v.lampes.slice(0, NL), a = new Float32Array(NL * 4), b = new Float32Array(NL * 3); l.forEach((q, i) => (a.set([...q.p, q.r], i * 4), b.set(q.c, i * 3))), g.uniform4fv(P.u.lp, a), g.uniform3fv(P.u.lc, b), g.uniform1i(P.u.nl, l.length), g.uniform1f(P.u.ici, 1); }, teint = (P: Prog, a: Corps3) => { const u = P.u; g.uniform3f(u.ton, ...(a.ton ?? [1, 1, 1])), g.uniform3f(u.choc, ...(a.choc ?? [0, 0, 0])), g.uniform3f(u.lueur, ...(a.lueur ?? [0, 0, 0])); };
    commun(pr.chose), lampe(pr.chose); for (const a of ordre) if (!a.os) teint(pr.chose, a), un(pr.chose, a);
    commun(pr.corps), lampe(pr.corps); for (const a of ordre) if (a.os) teint(pr.corps, a), un(pr.corps, a);
    { const P = pr.sol; commun(P), g.disable(g.CULL_FACE), g.uniform1f(P.u.cx, v.vise[0]), g.uniform3f(P.u.s0, ...Y.sable[0]), g.uniform3f(P.u.s1, ...Y.sable[1]), g.uniform3f(P.u.voie, ...Y.voie), g.uniform1f(P.u.df, v.df), g.uniform1f(P.u.vit, v.vit), g.uniform1f(P.u.quai, v.quai ?? 0), g.bindVertexArray(this.carre), g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
    { const P = pr.ciel; g.useProgram(P.p), g.depthFunc(g.LEQUAL), g.uniform1i(P.u.tn, 0), g.uniform3f(P.u.e, ...v.oeil), g.uniform3f(P.u.f, ...fw), g.uniform3f(P.u.d, ...dr), g.uniform3f(P.u.h, ...ht), g.uniform3f(P.u.c0, ...k3(Y.ciel[0])), g.uniform3f(P.u.c1, ...k3(Y.ciel[1])), g.uniform3f(P.u.c2, ...k3(Y.ciel[2])), g.uniform3f(P.u.m0, ...k3(Y.mont[0])), g.uniform3f(P.u.m1, ...k3(Y.mont[1])), g.uniform3f(P.u.sol, ...Y.astre), g.uniform3f(P.u.solc, ...k3(Y.solc)), g.uniform1f(P.u.rs, Y.rs), g.uniform1f(P.u.temps, v.t), g.uniform1f(P.u.kx, ty), g.uniform1f(P.u.df, v.df), g.uniform1f(P.u.forme, Y.forme), g.uniform1f(P.u.nuit, Y.nuit), g.uniform1f(P.u.neige, Y.neige), g.uniform1f(P.u.eclair, v.eclair ?? 0), g.uniform2f(P.u.ec, this.L, this.H), g.bindVertexArray(this.carre), g.drawArrays(g.TRIANGLE_STRIP, 0, 4), g.depthFunc(g.LESS), g.enable(g.CULL_FACE); }
    // The line: the same body, a little larger, inside out.
    g.cullFace(g.FRONT); for (const os of [false, true]) { const P = os ? pr.traitC : pr.traitS; g.useProgram(P.p), g.uniformMatrix4fv(P.u.vp, false, vp), g.uniform3f(P.u.fc, ...fc), g.uniform2f(P.u.fd, Y.fd[0], Y.fd[1]), g.uniform3f(P.u.e, ...v.oeil), g.uniform1f(P.u.ici, 1); for (const a of ordre) if (!!a.os === os && a.trait !== false && (!this.leger || os || a.trait)) { const q = typeof a.trait === "object" ? a.trait : null; g.uniform1f(P.u.gros, ((q ? 8 : 2.6) / this.H) * (this.leger ? 0.8 : 1)), g.uniform4f(P.u.encre, ...(q ?? k3(Y.encre)), 1), un(P, a); } } g.cullFace(g.BACK);
    const l = v.bouffees.slice(0, MAXB).map((e) => ({ e, z: (e.x - v.oeil[0]) * fw[0] + (e.y - v.oeil[1]) * fw[1] + (e.z - v.oeil[2]) * fw[2] })).filter((q) => q.z > 0.3 && q.e.c[3] > 0.004).sort((a, b) => b.z - a.z), D = this.donnees;
    if (l.length) { l.forEach(({ e }, i) => D.set([e.x, e.y, e.z, e.s, e.h ?? 1, e.a ?? 0, e.k + clamp(e.g ?? 0.5, 0.01, 0.98), e.plat ? 1 : 0, ...e.c], i * 12)); const P = pr.effets; g.useProgram(P.p), g.enable(g.BLEND), g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA), g.depthMask(false), g.disable(g.CULL_FACE), g.uniformMatrix4fv(P.u.vp, false, vp), g.uniform3f(P.u.dr, ...dr), g.uniform3f(P.u.ht, ...ht), g.uniform1i(P.u.tn, 0), g.uniform1f(P.u.temps, v.t), g.uniform3f(P.u.lum, ...([0, 1, 2].map((i) => min(1.1, haut[i] * 0.85 + sc[i] * 0.55)) as unknown as V3)), g.bindVertexArray(this.vfx), g.bindBuffer(g.ARRAY_BUFFER, this.bfx), g.bufferSubData(g.ARRAY_BUFFER, 0, D.subarray(0, l.length * 12)), g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, l.length), g.depthMask(true), g.disable(g.BLEND); }
    g.bindVertexArray(null);
  }
}
export { MAT, place };
