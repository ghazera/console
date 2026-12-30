// The castle, engraved in three dimensions. Everything is cut out of the black: light does not paint, it scratches lines, thicker where it is stronger. WebGL2, nothing else.
import { abs, clamp, cos, floor, max, min, sin, sqrt } from "../pinceau";

export type V3 = readonly [number, number, number];
export type M4 = Float32Array;
export interface Os { nom: string; pere: number; x: number; y: number; z: number }
export interface Modele { nom: string; n: number; k: number; lo: V3; sp: V3; os: Os[]; v: Uint8Array; ix: Uint16Array | Uint32Array }
interface Tete { nom: string; at: number; n: number; k: number; lo: V3; sp: V3; g?: 1; os: [string, number, number, number, number][] }
export const lisModeles = (b: ArrayBuffer): Modele[] => {
  const t = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, t))) as Tete[];
  return h.map((e) => { const at = 4 + t + e.at; return { nom: e.nom, n: e.n, k: e.k, lo: e.lo, sp: e.sp, os: e.os.map(([nom, pere, x, y, z]) => ({ nom, pere, x, y, z })), v: new Uint8Array(b, at, e.n * 24), ix: e.g ? new Uint32Array(b.slice(at + e.n * 24, at + e.n * 24 + e.k * 4)) : new Uint16Array(b, at + e.n * 24, e.k) }; });
};
/** What things are made of: the numbers of glaise.py. */
export const MAT = { peau: 1, tissu: 2, cuir: 3, metal: 4, os: 5, bois: 6, pierre: 7, poil: 8, ecaille: 9, chair: 10, plume: 11, feuille: 12, lueur: 13, eau: 14, terre: 15, blocs: 16, dalles: 17, planches: 18, papier: 19, verre: 20, or: 21, brique: 22, ciel: 23, de: 30 } as const;
export type Matiere = keyof typeof MAT;

// --- Matrices ---------------------------------------------------------------------------------------------------------------------
export const mul = (a: M4, b: M4): M4 => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) r[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3]; return r; };
export const persp = (f: number, r: number, n: number, l: number): M4 => { const t = 1 / Math.tan(f / 2); return new Float32Array([t / r, 0, 0, 0, 0, t, 0, 0, 0, 0, (l + n) / (n - l), -1, 0, 0, (2 * l * n) / (n - l), 0]); };
export const norme = (v: V3): V3 => { const l = sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
export const croix = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const regarde = (o: V3, c: V3, ro = 0): M4 => { const f = norme([c[0] - o[0], c[1] - o[1], c[2] - o[2]]), d0 = norme(croix(f, abs(f[1]) > 0.98 ? [0, 0, -1] : [0, 1, 0])), h0 = croix(d0, f), C = cos(ro), S = sin(ro), d = d0.map((q, i) => q * C + h0[i] * S), h = h0.map((q, i) => q * C - d0[i] * S), p = (v: readonly number[]) => -(v[0] * o[0] + v[1] * o[1] + v[2] * o[2]); return new Float32Array([d[0], h[0], -f[0], 0, d[1], h[1], -f[1], 0, d[2], h[2], -f[2], 0, p(d), p(h), -p(f), 1]); };
/** y, then x, then z; and a size. */
export const place = (x: number, y: number, z: number, a = 0, s = 1, tx = 0, tz = 0, sy = s): M4 => { const c = cos(a), S = sin(a), cx = cos(tx), sx = sin(tx), cz = cos(tz), sz = sin(tz), m = [c * cz + S * sx * sz, cx * sz, -S * cz + c * sx * sz, -c * sz + S * sx * cz, cx * cz, S * sz + c * sx * cz, S * cx, -sx, c * cx]; return new Float32Array([m[0] * s, m[1] * s, m[2] * s, 0, m[3] * sy, m[4] * sy, m[5] * sy, 0, m[6] * s, m[7] * s, m[8] * s, 0, x, y, z, 1]); };

// --- Shaders ----------------------------------------------------------------------------------------------------------------------
const NL = 5, OS = 34;
export const VS = (os: boolean) => `#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec2 me;layout(location=2) in vec3 n;layout(location=3) in vec4 t;layout(location=4) in float ao;${os ? `layout(location=5) in vec4 bi;layout(location=6) in vec4 bw;uniform vec4 os[${OS * 3}];` : ""}
uniform mat4 vp,m,lm;uniform vec3 lo,sp;uniform float gros,ici;out vec3 P,N,B,O;out vec4 T,S;out vec2 X;flat out int K;
void main(){vec3 b=lo+p*sp,q=b,k=n;${os ? "vec4 a=vec4(0.),c=a,d=a;for(int i=0;i<4;i++){int j=int(bi[i]+.5)*3;a+=os[j]*bw[i];c+=os[j+1]*bw[i];d+=os[j+2]*bw[i];}vec4 h=vec4(b,1.);q=vec3(dot(a,h),dot(c,h),dot(d,h));k=vec3(dot(a.xyz,n),dot(c.xyz,n),dot(d.xyz,n));" : ""}
vec4 w=m*vec4(q,1.);P=w.xyz;N=mat3(m)*k;B=mix(w.xyz,b*length(m[0].xyz),ici);O=n;T=vec4(t.rgb,ao);X=vec2(t.a,me.y/255.);K=int(me.x+.5);S=lm*vec4(w.xyz+normalize(N)*.05,1.);gl_Position=vp*w;
if(gros>0.){vec2 e=(vp*vec4(normalize(N),0.)).xy;gl_Position.xy+=normalize(e+1e-5)*gros*gl_Position.w;gl_Position.z+=.0006*gl_Position.w;}}`;
const FS = `#version 300 es
precision highp float;precision highp int;precision mediump sampler2DShadow;
in vec3 P,N,B,O;in vec4 T,S;in vec2 X;flat in int K;out vec4 o;
uniform sampler2D tn,ta;uniform sampler2DShadow so;uniform vec3 e,lk,kc,kd,bas,haut,fc,ton,choc,lune,lunec;uniform vec4 lp[${NL}];uniform vec3 lc[${NL}];uniform int nl,faces[6];uniform vec2 fd,ec;uniform float temps,vu,pxm,ombre,fant,mouille,trait,leger,terni;
float hz(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
/** Lines: how much ink, for a light of lv, along a ruler h. */
float raies(float h,float f,float lv){float x=h*f,a=min(1.,fwidth(x)*1.6),s=abs(fract(x)-.5)*2.;return mix(smoothstep(lv-a,lv+a,s),1.-lv,smoothstep(.55,1.,a));}
void main(){
 vec3 n=normalize(N),v=e-P;float d=length(v);v/=d;vec3 a=T.rgb;float ao=T.a,ar=X.x,brille=0.,rug=20.,em=X.y;vec3 g=texture(tn,B.xy*.9+B.z*.7).rgb,an=abs(n);vec2 q=an.y>.6?P.xz:an.x>an.z?P.zy:P.xy;float joint=0.,dh=.0;
 vec3 dir=vec3(.34,1.,.28);
 if(K==16){vec2 c=vec2(q.x,q.y/.46);float r=floor(c.y),l=.78+.5*hz(vec2(r,3.));c.x=q.x/l+hz(vec2(r,7.));vec2 i=vec2(floor(c.x),r),f=fract(c);float w=(g.r-.5)*.09;vec2 b=min(f,1.-f)*vec2(l,.46);float dj=min(b.x,b.y)+w*.35;joint=1.-smoothstep(.012,.045,dj);float hb=hz(i);a*=.72+.5*hb;ao*=mix(.62,1.,smoothstep(.0,.10,dj));ar+=.25*(1.-smoothstep(.03,.075,dj))*(1.-joint);vec2 t=sign(f-.5)*smoothstep(.09,.0,dj);if(an.x>an.z)n=normalize(n+vec3(0.,t.y*.5,t.x*.5));else n=normalize(n+vec3(t.x*.5,t.y*.5,0.));dh=hb*3.;dir=hb>.62?vec3(.9,.55,.9):hb>.3?vec3(.25,1.,.25):vec3(-.7,.8,-.7);a*=.86+.28*g.g;}
 else if(K==17){vec2 c=q/vec2(1.05,.92);float r=floor(c.y);c.x+=hz(vec2(r,1.));vec2 i=floor(c),f=fract(c),b=min(f,1.-f);float dj=min(b.x,b.y)+(g.r-.5)*.05;joint=1.-smoothstep(.010,.034,dj);float hb=hz(i+9.);a*=.7+.5*hb;ao*=mix(.6,1.,smoothstep(0.,.09,dj));n=normalize(n+vec3((hb-.5)*.12,0.,(hz(i+4.)-.5)*.12));dh=hb*2.;dir=hb>.5?vec3(1.,.4,.35):vec3(.7,.4,-.8);brille=mouille*.7*(1.-joint);rug=26.;a*=.86+.28*g.b;}
 else if(K==18){bool h=abs(O.y)>.6;vec2 c=an.y>.6?q.yx:q;float r=floor(c.x/.24),f=fract(c.x/.24),dj=min(f,1.-f)*.24;joint=1.-smoothstep(.006,.018,dj);float hb=hz(vec2(r,5.));a*=.74+.46*hb;float ve=texture(tn,vec2(c.x*1.6+hb,c.y*.12)).g;a*=.72+.56*ve;dh=ve*.5;dir=an.y>.6?vec3(.15,0.,1.):vec3(1.,.08,1.);}
 else if(K==22){vec2 c=vec2(q.x/.27,q.y/.105);float r=floor(c.y);c.x+=.5*mod(r,2.);vec2 i=vec2(floor(c.x),r),f=fract(c),b=min(f,1.-f)*vec2(.27,.105);float dj=min(b.x,b.y);joint=1.-smoothstep(.004,.014,dj);float hb=hz(i);a*=.68+.56*hb;dh=hb;}
 else if(K==6)a*=.72+.5*texture(tn,vec2(B.x+B.z,B.y*.16)*1.4).g;
 else if(K==4){brille=.85;rug=34.;a*=.8+.36*g.b;dir=vec3(.9,.35,.6);}
 else if(K==21){brille=1.1;rug=26.;dir=vec3(.9,.35,.6);}
 else if(K==9){float s=texture(tn,B.xy*2.6+B.zz*1.7).b;brille=.4;rug=18.;a*=.72+.6*s;}
 else if(K==20||K==14){brille=1.3;rug=70.;}
 else if(K==10||K==1){brille=K==10?.4:.12;rug=16.;a*=.9+.2*g.g;}
 else if(K==7||K==15||K==12)a*=.74+.52*g.r;
 else if(K==19){float l=abs(fract(B.y*34.)-.5);a*=.82+.2*g.r;joint=.5*smoothstep(.16,.10,l)*step(.35,texture(tn,vec2(B.x*3.,floor(B.y*34.)*.13)).r);}
 else if(K==2||K==3){a*=.82+.36*g.r;brille=K==3?.22:0.;rug=14.;}
 else if(K==30){vec3 x=B/max(max(abs(B.x),abs(B.y)),abs(B.z));vec3 y=abs(x);vec2 u;int i;if(y.x>=y.y&&y.x>=y.z){i=x.x>0.?0:1;u=vec2(x.x>0.?-x.z:x.z,x.y);}else if(y.y>=y.z){i=x.y>0.?2:3;u=vec2(x.x,x.y>0.?-x.z:x.z);}else{i=x.z>0.?4:5;u=vec2(x.z>0.?x.x:-x.x,x.y);}int c=faces[i];vec2 w=(vec2(float(c&3),float(c>>2))+vec2(.5+u.x*.5,.5-u.y*.5))*.25;vec4 s=texture(ta,w);a=mix(a*(.86+.24*g.r),s.rgb,s.a);em=s.a*.12;brille=.35;rug=30.;joint=0.;}
 a=mix(vec3(dot(a,vec3(.34,.5,.16)))*vec3(1.06,.98,.84),a,.78-.5*terni)*ton;a*=1.-.72*joint;
 // The light.
 vec3 L=mix(bas,haut,n.y*.5+.5)*ao,R=vec3(0.);
 {vec3 w=lk-P;float r=length(w);w/=r;float c=dot(-w,kd),f=smoothstep(.50,.78,c)/(1.+.07*r+.018*r*r),s=1.;if(ombre>0.&&f>.004){vec3 z=S.xyz/S.w;z.z-=.0016;float t=ombre;s=leger>.5?texture(so,z):(texture(so,z+vec3(-t,-t,0.))+texture(so,z+vec3(t,-t,0.))+texture(so,z+vec3(-t,t,0.))+texture(so,z+vec3(t,t,0.)))*.25;}f*=s*(.55+.45*ao);L+=kc*f*max(0.,(dot(n,w)+.12)/1.12);R+=kc*f*pow(max(0.,dot(n,normalize(w+v))),rug);}
 for(int i=0;i<${NL};i++){if(i>=nl)break;vec3 w=lp[i].xyz-P;float r=length(w);w/=r;float f=max(0.,1.-r/lp[i].w);f=f*f*2.4/(.7+r*r*.35)*(.4+.6*ao);if(f<.002)continue;L+=lc[i]*f*max(0.,(dot(n,w)+.22)/1.22);R+=lc[i]*f*pow(max(0.,dot(n,normalize(w+v))),rug);}
 L+=lunec*max(0.,dot(n,lune))*ao;L+=choc*(.25+.75*max(0.,dot(n,v)));
 float fr=pow(1.-max(0.,dot(n,v)),3.);float lum=dot(L,vec3(.36,.5,.14));vec3 lc_=L/max(lum,1e-3);
 float lv=clamp(1.-exp(-lum*1.55),0.,1.);lv=clamp(lv+(ar-.5)*.22*lv+(g.g-.5)*.10,0.,1.);
 // The burin: the same distance between two lines on the screen, wherever one stands.
 float fq=pxm/max(d,.3)/5.2,k=log2(fq),k0=exp2(floor(k)),kt=smoothstep(.35,.65,fract(k));float h=dot(B,dir)+dh+(g.b-.5)*.035+dot(n,vec3(.02,.03,.01));
 float lt=.06+lv*1.02;float ink=mix(raies(h,k0,lt),raies(h,k0*2.,lt),kt);if(leger<.5){float h2=dot(B,vec3(dir.x+.5,-dir.y*.8,dir.z-.4))+dh;float l2=.10+lv*2.3;if(l2<1.){float i2=mix(raies(h2,k0,l2),raies(h2,k0*2.,l2),kt);ink=max(ink,i2*.8);}}
 vec3 clair=a*mix(vec3(1.),lc_,.72)*(.30+1.28*lv),noir=a*mix(vec3(1.),lc_,.5)*(.035+.34*lv);vec3 z=mix(clair,noir,ink*trait*(K==30?.16:1.));z+=R*brille*mix(vec3(.55),a*1.5,K==21||K==4?.75:.2);
 z+=a*em*(1.25+.25*sin(temps*3.1+P.x*4.));if(K==13)z=a*(.55+em*1.5)*(.9+.1*sin(temps*7.+P.x*9.+P.y*5.));
 if(fant>0.){z=mix(z,z*.6+vec3(.42,.62,.68)*(fr*1.1+.10),fant);}
 z+=fr*lv*lc_*a*.35;
 // Mist, thicker near the ground.
 float bx=1.-exp(-d*fd.x);float my=exp(-max(0.,P.y)*2.1)*fd.y;if(my>.01){float m=texture(tn,P.xz*.075+vec2(temps*.012,temps*.004)).r*.6+texture(tn,P.xz*.19-vec2(temps*.017,0.)).g*.4;bx=min(1.,bx+my*smoothstep(.32,.8,m)*.85);}
 vec3 fl=fc*(1.+.9*min(1.5,lum));z=mix(z,fl,bx);
 float al=1.;if(vu<1.){float h=texture(tn,B.xy*1.3+B.zz).r*.8+.1;float w=smoothstep(vu-.07,vu,h);if(h>vu)discard;z+=vec3(1.5,.55,.16)*w*step(.001,vu);}
 vec2 u=gl_FragCoord.xy/ec;vec2 c=u-.5;z*=1.-.62*smoothstep(.16,.62,dot(c,c)*1.35);z*=.90+.20*texture(tn,gl_FragCoord.xy/256.).a;z=z*1.18/(1.+z*.34);o=vec4(z,al);}`;
const FSE = `#version 300 es
precision mediump float;uniform vec4 encre;uniform float vu;in vec3 B;uniform sampler2D tn;out vec4 o;void main(){if(vu<1.&&texture(tn,B.xy*1.3+B.zz).r*.8+.1>vu)discard;o=encre;}`;
const FSO = `#version 300 es
precision lowp float;out vec4 o;void main(){o=vec4(1.);}`;
/** Whatever has no body: flames, mist, blood, blows, rain. One square each. */
export const VSX = `#version 300 es
layout(location=0) in vec2 c;layout(location=1) in vec4 p;layout(location=2) in vec4 q;layout(location=3) in vec4 t;uniform mat4 vp;uniform vec3 dr,ht;out vec2 U;out vec4 C;flat out vec2 G;
void main(){float a=q.y,C0=cos(a),S0=sin(a);vec2 d=vec2(c.x*C0-c.y*S0*q.x,c.x*S0+c.y*C0*q.x)*p.w;vec3 w=q.w>.5?p.xyz+vec3(d.x,0.,d.y):p.xyz+dr*d.x+ht*d.y;U=c;C=t;G=vec2(floor(q.z),fract(q.z));gl_Position=vp*vec4(w,1.);}`;
const FSX = `#version 300 es
precision highp float;in vec2 U;in vec4 C;flat in vec2 G;out vec4 o;uniform sampler2D tn;uniform float temps;
void main(){int k=int(G.x+.5);float g=G.y,r=length(U),a=0.;vec3 c=C.rgb;float add=0.;
 if(k==0){a=max(0.,1.-r);a=a*a*(3.-2.*a)*.8;add=1.;}
 else if(k==1){vec2 u=U*vec2(1.,1.);float y=u.y*.5+.5;float n1=texture(tn,vec2(u.x*.32+g*7.,y*.36-temps*.62-g*3.)).r,n2=texture(tn,vec2(u.x*.7-g*5.,y*.7-temps*1.05)).g;float w=(1.-y)*.62*(smoothstep(0.,.16,y))*(1.05-.2*y)+.015;float x=abs(u.x+(n1-.5)*.62*y+(n2-.5)*.22*y);float f=smoothstep(w,w*.35,x)*smoothstep(1.,.62,y+(n1-.4)*.6);float co=smoothstep(w*.62,w*.1,x)*smoothstep(.72,.12,y);c=mix(C.rgb,vec3(1.35,1.15,.72),co);a=f;add=.75;}
 else if(k==2){float n1=texture(tn,U*.20+g*9.+vec2(temps*.008,0.)).r,n2=texture(tn,U*.46-g*4.-vec2(0.,temps*.012)).g;a=smoothstep(1.,.15,r)*smoothstep(.30,.86,n1*.62+n2*.46);add=0.;}
 else if(k==3){float an=atan(U.y,U.x),w=(an+3.14159)/6.28318;float q=smoothstep(.02,.10,w)*smoothstep(.62,.30,w);float e=abs(r-.80);a=smoothstep(.15*q+.004,0.,e)*q;float l=abs(fract(r*26.+w*3.)-.5)*2.;a*=.55+.45*step(.45,l);add=.6;}
 else if(k==4){float an=atan(U.y,U.x),i=floor(an*3.0+g*20.),h=fract(sin(i*12.99+g*78.)*43758.5);float x=abs(fract(an*3.0+g*20.)-.5)*2.;a=smoothstep(.95,.2,x+r*.75)*step(r,.35+.65*h)*step(.12,r);add=.55;}
 else if(k==5){float n1=texture(tn,U*.55+g*7.).r;a=smoothstep(.02,.09,.62-r+(n1-.5)*.9);add=0.;c*=.75+.5*step(.5,texture(tn,U*2.+g).g);}
 else if(k==6){a=smoothstep(.08,.0,abs(r-.86))*(.6+.4*step(.4,fract(atan(U.y,U.x)*9.)));add=.7;}
 else if(k==7){a=smoothstep(1.,.0,abs(U.x)*1.0)*smoothstep(1.,.6,abs(U.y));add=.8;}
 else if(k==8){a=smoothstep(1.,0.,abs(U.x))*(1.-abs(U.y))*.9;add=.35;}
 else if(k==9){float y=U.y*.5+.5,w=mix(1.,.34,y);a=smoothstep(w,w*.25,abs(U.x))*smoothstep(0.,.25,y)*smoothstep(1.,.86,y)*(.72+.28*texture(tn,vec2(U.x*.3+g,y*.12-temps*.01)).r);add=1.;}
 else if(k==10){vec2 u=vec2(U.x*2.2,U.y);a=step(length(u),.92)*(1.-.35*step(abs(U.x),.05));}
 else if(k==11){float n1=texture(tn,U*.22+vec2(temps*.05+g,g*3.)).r,n2=texture(tn,U*.5-vec2(temps*.08,g)).g;float x=abs(U.x+(n1-.5)*1.3*(1.-abs(U.y)));a=smoothstep(.10,.0,x)+.35*smoothstep(.42,0.,x);a*=1.-abs(U.y)*.4;add=1.;a*=.6+.8*n2;}
 a*=C.a;if(a<.004)discard;o=vec4(c*a,a*(1.-add));}`;
export const VSC = `#version 300 es
layout(location=0) in vec2 c;out vec2 U;void main(){U=c;gl_Position=vec4(c,.9999,1.);}`;
/** What there is behind the windows: a storm, most of the time. */
const FSC = `#version 300 es
precision highp float;in vec2 U;out vec4 o;uniform sampler2D tn;uniform vec3 f,d,h,c0,c1;uniform float temps,eclair,kx;uniform vec2 ec;
void main(){vec3 v=normalize(f+d*U.x*kx*ec.x/ec.y+h*U.y*kx);float y=v.y;vec2 p=v.xz/max(.12,y+.25);float n1=texture(tn,p*.09+vec2(temps*.006,temps*.002)).r,n2=texture(tn,p*.23+vec2(temps*.012,0.)).g,n=n1*.65+n2*.35;vec3 z=mix(c0,c1,smoothstep(-.05,.75,y))*4.6;float nu=smoothstep(.36,.66,n);z=mix(z,z*.22,nu);
 vec3 l=normalize(vec3(-.27,.30,-.9));float m=dot(v,l);z+=vec3(.80,.76,.62)*smoothstep(.9945,.9955,m)*(1.-nu*.8)+c1*pow(max(0.,m),22.)*.8;z+=vec3(.75,.80,1.)*eclair*(.25+1.2*(1.-nu))*smoothstep(-.1,.5,y);
 float s=abs(fract((U.y*ec.y+U.x*ec.x*.35)*.095)-.5)*2.;float lv=clamp(dot(z,vec3(.4))*1.5,0.,1.);z=mix(z*.42,z*1.15,smoothstep(1.-lv-.25,1.-lv+.25,s));vec2 q=U*.5;z*=1.-.62*smoothstep(.16,.62,dot(q,q)*1.35);z*=.90+.20*texture(tn,gl_FragCoord.xy/256.).a;o=vec4(z,1.);}`;

type Lieux = Record<string, WebGLUniformLocation | null>;
interface Prog { p: WebGLProgram; u: Lieux }
interface Lot { vao: WebGLVertexArrayObject; vb: WebGLBuffer; ib: WebGLBuffer; k: number; type: number; m?: Modele }
export interface Lampe { p: V3; r: number; c: V3 }
export interface Acteur { m: string; M: M4; /** Three rows a bone. */ os?: Float32Array; vu?: number; ton?: V3; choc?: V3; fant?: number; trait?: V3; faces?: readonly number[]; ombre?: boolean; terni?: number }
/** kind + a seed between 0 and 1; `plat`: lying on the ground. */
export interface Effet { k: number; x: number; y: number; z: number; s: number; h?: number; a?: number; c: readonly [number, number, number, number]; g?: number; plat?: boolean }
export interface Climat { bas: V3; haut: V3; brume: V3; dense: number; nappe: number; mouille?: number; ciel?: readonly [V3, V3]; lune?: V3 }
export interface VueG { t: number; oeil: V3; vise: V3; champ: number; roule?: number; cle: Lampe; vers: V3; lampes: readonly Lampe[]; climat: Climat; acteurs: readonly Acteur[]; effets: readonly Effet[]; eclair: number; choc?: V3 }
export const FX = { halo: 0, flamme: 1, fumee: 2, taille: 3, impact: 4, sang: 5, onde: 6, trait: 7, pluie: 8, rai: 9, feuille: 10, arc: 11 } as const;

/** Writes the walls and what stands before them: one buffer for the whole room. */
export class Maconne {
  private b = new ArrayBuffer(1 << 19); private f = new Float32Array(this.b); private u8 = new Uint8Array(this.b); private i8 = new Int8Array(this.b); private ix = new Uint32Array(1 << 16); n = 0; k = 0; /** Up to here, walls and grounds: they receive shadows, and cast none. */ murs = 0;
  private loge(n: number, k: number) {
    while ((this.n + n) * 24 > this.b.byteLength) { const b = new ArrayBuffer(this.b.byteLength * 2); new Uint8Array(b).set(this.u8), (this.b = b), (this.f = new Float32Array(b)), (this.u8 = new Uint8Array(b)), (this.i8 = new Int8Array(b)); }
    while (this.k + k > this.ix.length) { const i = new Uint32Array(this.ix.length * 2); i.set(this.ix), (this.ix = i); }
  }
  som(x: number, y: number, z: number, nx: number, ny: number, nz: number, m: number, t: V3, ao = 1, ar = 0.5, e = 0) { this.loge(1, 0); const o = this.n * 24, f = o >> 2; (this.f[f] = x), (this.f[f + 1] = y), (this.f[f + 2] = z), (this.u8[o + 12] = m), (this.u8[o + 13] = e * 255), (this.i8[o + 16] = nx * 127), (this.i8[o + 17] = ny * 127), (this.i8[o + 18] = nz * 127), (this.u8[o + 19] = ao * 255), (this.u8[o + 20] = t[0]), (this.u8[o + 21] = t[1]), (this.u8[o + 22] = t[2]), (this.u8[o + 23] = ar * 255); return this.n++; }
  tri(a: number, b: number, c: number) { this.loge(0, 3), (this.ix[this.k++] = a), (this.ix[this.k++] = b), (this.ix[this.k++] = c); }
  /** Four corners, turning left when seen from outside; `ao`, one for each. */
  pan(a: V3, b: V3, c: V3, d: V3, m: Matiere, t: V3, ao: readonly number[] = [1, 1, 1, 1], e = 0) { const n = norme(croix([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - a[0], d[1] - a[1], d[2] - a[2]])), i = [a, b, c, d].map((p, k) => this.som(p[0], p[1], p[2], n[0], n[1], n[2], MAT[m], t, ao[k], 0.5, e)); this.tri(i[0], i[1], i[2]), this.tri(i[0], i[2], i[3]); return this; }
  boite(x: number, y: number, z: number, l: number, h: number, p: number, m: Matiere, t: V3, a = 0, e = 0) {
    const c = cos(a), s = sin(a), w = (dx: number, dy: number, dz: number): V3 => [x + dx * c + dz * s, y + dy, z - dx * s + dz * c], L = l / 2, P = p / 2, v = [w(-L, 0, P), w(L, 0, P), w(L, h, P), w(-L, h, P), w(-L, 0, -P), w(L, 0, -P), w(L, h, -P), w(-L, h, -P)], q = (i: number, j: number, k: number, u: number, ao: number[]) => this.pan(v[i], v[j], v[k], v[u], m, t, ao, e), b = 0.55;
    q(0, 1, 2, 3, [b, b, 1, 1]), q(5, 4, 7, 6, [b, b, 1, 1]), q(1, 5, 6, 2, [b, b, 1, 1]), q(4, 0, 3, 7, [b, b, 1, 1]), q(3, 2, 6, 7, [1, 1, 1, 1]), q(4, 5, 1, 0, [b, b, b, b]); return this;
  }
  /** Turned on a lathe: heights and radii. */
  tour(x: number, z: number, prof: readonly (readonly [number, number])[], m: Matiere, t: V3, N = 12, e = 0) {
    const d = this.n; prof.forEach(([y, r], i) => { const [y0, r0] = prof[max(0, i - 1)], [y1, r1] = prof[min(prof.length - 1, i + 1)], ny = r0 - r1, nr = y1 - y0, l = sqrt(ny * ny + nr * nr) || 1; for (let k = 0; k <= N; k++) { const a = (k / N) * 2 * Math.PI; this.som(x + r * sin(a), y, z + r * cos(a), (sin(a) * nr) / l, ny / l, (cos(a) * nr) / l, MAT[m], t, clamp(0.55 + y * 0.8), 0.5, e); } });
    for (let i = 0; i < prof.length - 1; i++) for (let k = 0; k < N; k++) { const a = d + i * (N + 1) + k, b = a + N + 1; this.tri(a, a + 1, b + 1), this.tri(a, b + 1, b); } return this;
  }
  /** Half a ring of stones, as thick as `ep`, along a wall that looks at +z (a: turned). */
  arche(x: number, y: number, z: number, r: number, ep: number, prof: number, m: Matiere, t: V3, a = 0, pointe = 1.18, N = 9) {
    const c = cos(a), s = sin(a), w = (u: number, v: number, dz: number): V3 => [x + u * c + dz * s, y + v, z - u * s + dz * c], P = (R: number, k: number): [number, number] => { const g = Math.PI * (1 - k / N), v = sin(g); return [R * cos(g), R * v * (1 + (pointe - 1) * v)]; };
    for (let k = 0; k < N; k++) { const g = 0.018 * r, [a0, b0] = P(r, k + g), [a1, b1] = P(r, k + 1 - g), [c0, d0] = P(r + ep, k + g), [c1, d1] = P(r + ep, k + 1 - g), z1 = prof / 2 + 0.03 * ((k * 7) % 3), z0 = -prof / 2, tt = t.map((q) => q * (0.85 + 0.3 * abs(sin(k * 91.7)))) as unknown as V3; this.pan(w(a0, b0, z1), w(a1, b1, z1), w(c1, d1, z1), w(c0, d0, z1), m, tt), this.pan(w(a1, b1, z1), w(a0, b0, z1), w(a0, b0, z0), w(a1, b1, z0), m, tt, [0.6, 0.6, 0.4, 0.4]), this.pan(w(c0, d0, z1), w(c1, d1, z1), w(c1, d1, z0), w(c0, d0, z0), m, tt), this.pan(w(a0, b0, z1), w(c0, d0, z1), w(c0, d0, z0), w(a0, b0, z0), m, tt, [0.5, 0.5, 0.5, 0.5]), this.pan(w(c1, d1, z1), w(a1, b1, z1), w(a1, b1, z0), w(c1, d1, z0), m, tt, [0.5, 0.5, 0.5, 0.5]); }
    return this;
  }
  /** Something sculpted, put down for good. */
  chose(q: Modele, M: M4, t: V3 = [1, 1, 1]) {
    this.loge(q.n, q.k); const w = new Uint16Array(q.v.buffer.slice(q.v.byteOffset, q.v.byteOffset + q.n * 24)), i8 = new Int8Array(w.buffer), u8 = new Uint8Array(w.buffer), de = this.n, [lx, ly, lz] = q.lo, [sx, sy, sz] = q.sp, { f, u8: U, i8: I } = this;
    for (let i = 0; i < q.n; i++) {
      const o = i * 24, x = lx + (w[o >> 1] / 65535) * sx, y = ly + (w[(o >> 1) + 1] / 65535) * sy, z = lz + (w[(o >> 1) + 2] / 65535) * sz, a = i8[o + 8], b = i8[o + 9], c = i8[o + 10], O = (de + i) * 24, F = O >> 2;
      for (let k = 0; k < 3; k++) f[F + k] = M[k] * x + M[4 + k] * y + M[8 + k] * z + M[12 + k];
      const X = M[0] * a + M[4] * b + M[8] * c, Y = M[1] * a + M[5] * b + M[9] * c, Z = M[2] * a + M[6] * b + M[10] * c, l = 127 / (sqrt(X * X + Y * Y + Z * Z) || 1); (I[O + 16] = X * l), (I[O + 17] = Y * l), (I[O + 18] = Z * l), (U[O + 12] = u8[o + 6]), (U[O + 13] = u8[o + 7]), (U[O + 19] = u8[o + 11]); for (let k = 0; k < 3; k++) U[O + 20 + k] = min(255, u8[o + 12 + k] * t[k]); U[O + 23] = u8[o + 15];
    }
    for (let i = 0; i < q.k; i++) this.ix[this.k + i] = q.ix[i] + de; (this.k += q.k), (this.n += q.n); return this;
  }
  rend() { return { v: new Uint8Array(this.b, 0, this.n * 24), i: this.ix.subarray(0, this.k) }; }
}

export class Grave {
  readonly toile = document.createElement("canvas"); private g: WebGL2RenderingContext; private pr: Record<"salle" | "corps" | "traitS" | "traitC" | "ombreS" | "ombreC" | "effets" | "ciel", Prog>; private lots = new Map<string, Lot>(); private piece: Lot | null = null; private murs = 0; private vfx: WebGLVertexArrayObject; private bfx: WebGLBuffer; private carre: WebGLVertexArrayObject; private bruit: WebGLTexture; private atlas: WebGLTexture; private so: WebGLTexture; private fo: WebGLFramebuffer; private donnees = new Float32Array(12 * 900); private leger = false; private L = 0; private H = 0; private TO = 1024;
  constructor(atlas: HTMLCanvasElement) {
    const g = (this.g = this.toile.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: true })!); if (!g) throw new Error("webgl2");
    const sh = (t: number, s: string) => { const q = g.createShader(t)!; g.shaderSource(q, s), g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(q) ?? "shader"); return q; };
    const prog = (v: string, f: string): Prog => { const p = g.createProgram()!; g.attachShader(p, sh(g.VERTEX_SHADER, v)), g.attachShader(p, sh(g.FRAGMENT_SHADER, f)), g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) ?? "programme"); const u: Lieux = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(p, i)!; u[a.name.replace("[0]", "")] = g.getUniformLocation(p, a.name); } return { p, u }; };
    this.pr = { salle: prog(VS(false), FS), corps: prog(VS(true), FS), traitS: prog(VS(false), FSE), traitC: prog(VS(true), FSE), ombreS: prog(VS(false), FSO), ombreC: prog(VS(true), FSO), effets: prog(VSX, FSX), ciel: prog(VSC, FSC) };
    // Soft noise, four different ones, that can be laid side by side.
    const N = 256, px = new Uint8Array(N * N * 4), gr = (s: number) => { let h = s; return () => ((h = (h * 1103515245 + 12345) & 0x7fffffff), h / 0x7fffffff); };
    for (let c = 0; c < 4; c++) { const acc = new Float32Array(N * N), r = gr(77 + c * 131), oct = c === 3 ? [128, 64] : [4 + c * 2, 8 + c * 4, 16 + c * 8, 32 + c * 16, 64]; oct.forEach((q0, o) => { const q = min(N, q0), v = Array.from({ length: q * q }, r), am = c === 3 ? 0.5 : 0.52 ** o; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = (x / N) * q, Y = (y / N) * q, i = floor(X), j = floor(Y), a = X - i, b = Y - j, u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b), V = (m: number, n: number) => v[(n % q) * q + (m % q)]; acc[y * N + x] += am * ((V(i, j) * (1 - u) + V(i + 1, j) * u) * (1 - w) + (V(i, j + 1) * (1 - u) + V(i + 1, j + 1) * u) * w); } }); let lo = 1e9, hi = -1e9; for (const q of acc) (lo = min(lo, q)), (hi = max(hi, q)); acc.forEach((q, i) => (px[i * 4 + c] = ((q - lo) / (hi - lo)) * 255)); }
    this.bruit = g.createTexture()!; g.bindTexture(g.TEXTURE_2D, this.bruit), g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, N, N, 0, g.RGBA, g.UNSIGNED_BYTE, px), g.generateMipmap(g.TEXTURE_2D), g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    this.atlas = g.createTexture()!; g.bindTexture(g.TEXTURE_2D, this.atlas), g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, atlas), g.generateMipmap(g.TEXTURE_2D), g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    this.so = g.createTexture()!; this.fo = g.createFramebuffer()!; this.ombres(1024);
    const b = g.createBuffer()!, coins = () => { g.bindBuffer(g.ARRAY_BUFFER, b), g.enableVertexAttribArray(0), g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); }; g.bindBuffer(g.ARRAY_BUFFER, b), g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    this.carre = g.createVertexArray()!; g.bindVertexArray(this.carre), coins(); this.vfx = g.createVertexArray()!; g.bindVertexArray(this.vfx), coins(); this.bfx = g.createBuffer()!; g.bindBuffer(g.ARRAY_BUFFER, this.bfx), g.bufferData(g.ARRAY_BUFFER, this.donnees.byteLength, g.DYNAMIC_DRAW); for (let i = 0; i < 3; i++) g.enableVertexAttribArray(1 + i), g.vertexAttribPointer(1 + i, 4, g.FLOAT, false, 48, i * 16), g.vertexAttribDivisor(1 + i, 1); g.bindVertexArray(null);
    this.lots.set("*de", this.de()), this.taille(false);
  }
  private ombres(n: number) { const g = this.g; (this.TO = n), g.bindTexture(g.TEXTURE_2D, this.so), g.texImage2D(g.TEXTURE_2D, 0, g.DEPTH_COMPONENT16, n, n, 0, g.DEPTH_COMPONENT, g.UNSIGNED_SHORT, null); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE], [g.TEXTURE_COMPARE_FUNC, g.LEQUAL]]) g.texParameteri(g.TEXTURE_2D, k, v); g.bindFramebuffer(g.FRAMEBUFFER, this.fo), g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, this.so, 0), g.drawBuffers([g.NONE]), g.readBuffer(g.NONE), g.bindFramebuffer(g.FRAMEBUFFER, null); }
  /** How large it is drawn: less, when the projector suffers. */
  taille(leger: boolean, L = leger ? 960 : 1280, H = leger ? 540 : 720) { if (this.L !== L || this.H !== H) (this.L = this.toile.width = L), (this.H = this.toile.height = H); if (leger !== this.leger) (this.leger = leger), this.ombres(leger ? 512 : 1024); }
  get format() { return [this.L, this.H] as const; }
  private pose(v: Uint8Array, ix: Uint16Array | Uint32Array, m?: Modele): Lot {
    const g = this.g, vao = g.createVertexArray()!, vb = g.createBuffer()!, ib = g.createBuffer()!, a = (l: number, n: number, t: number, o: number, norm = true) => (g.enableVertexAttribArray(l), g.vertexAttribPointer(l, n, t, norm, 24, o)); g.bindVertexArray(vao), g.bindBuffer(g.ARRAY_BUFFER, vb), g.bufferData(g.ARRAY_BUFFER, v, g.STATIC_DRAW), g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib), g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW);
    if (m) a(0, 3, g.UNSIGNED_SHORT, 0), a(1, 2, g.UNSIGNED_BYTE, 6, false), a(2, 3, g.BYTE, 8), a(3, 4, g.UNSIGNED_BYTE, 12), a(4, 1, g.UNSIGNED_BYTE, 11), a(5, 4, g.UNSIGNED_BYTE, 16, false), a(6, 4, g.UNSIGNED_BYTE, 20); else a(0, 3, g.FLOAT, 0, false), a(1, 2, g.UNSIGNED_BYTE, 12, false), a(2, 3, g.BYTE, 16), a(3, 4, g.UNSIGNED_BYTE, 20), a(4, 1, g.UNSIGNED_BYTE, 19);
    g.bindVertexArray(null); return { vao, vb, ib, k: ix.length, type: ix instanceof Uint32Array ? g.UNSIGNED_INT : g.UNSIGNED_SHORT, m };
  }
  /** A die of bone, with its corners worn. */
  private de(): Lot {
    const q = new Maconne(), n = 6, R = 0.8; for (let f = 0; f < 6; f++) { const de = q.n; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = (i / n) * 2 - 1, v = (j / n) * 2 - 1, c: V3[] = [[1, v, -u], [-1, v, u], [u, 1, -v], [u, -1, v], [u, v, 1], [-u, v, -1]], p = c[f], k = p.map((x) => clamp(x, -R, R)), d = p.map((x, a) => x - k[a]), l = sqrt(d[0] ** 2 + d[1] ** 2 + d[2] ** 2) || 1, N = d.map((x) => x / l); q.som(k[0] + N[0] * (1 - R), k[1] + N[1] * (1 - R), k[2] + N[2] * (1 - R), N[0], N[1], N[2], MAT.de, [214, 200, 168], 1, 0.5); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = de + j * (n + 1) + i; q.tri(a, a + 1, a + n + 2), q.tri(a, a + n + 2, a + n + 1); } }
    const r = q.rend(); return this.pose(r.v, r.i.slice());
  }
  ajoute(m: Modele) { if (!this.lots.has(m.nom)) this.lots.set(m.nom, this.pose(m.v, m.ix, m)); }
  a(nom: string) { return this.lots.has(nom); }
  modele(nom: string) { return this.lots.get(nom)?.m; }
  private jette(l: Lot) { const g = this.g; g.deleteVertexArray(l.vao), g.deleteBuffer(l.vb), g.deleteBuffer(l.ib); }
  /** Beasts of the rooms behind: they leave the memory. */
  oublie(garde: ReadonlySet<string>) { for (const [k, l] of [...this.lots]) if (k[0] !== "*" && !garde.has(k)) this.jette(l), this.lots.delete(k); }
  salle(q: Maconne) { this.piece && this.jette(this.piece); const r = q.rend(); (this.piece = this.pose(r.v, r.i)), (this.murs = q.murs); }
  detruit() { this.g.getExtension("WEBGL_lose_context")?.loseContext(); }

  /** Where a point of the room falls, on a picture of W by H. */
  ecran(v: VueG, p: V3, W = 1600, H = 900): [number, number, number] { const m = this.camera(v), w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w / 2 + 0.5) * W, (0.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w / 2) * H, w]; }
  private camera(v: VueG) { return mul(persp(v.champ, this.L / this.H, 0.12, 60), regarde(v.oeil, v.vise, v.roule ?? 0)); }
  rend(v: VueG) {
    const g = this.g, { pr } = this, vp = this.camera(v), I = place(0, 0, 0), kd = norme([v.vers[0] - v.cle.p[0], v.vers[1] - v.cle.p[1], v.vers[2] - v.cle.p[2]]), lv = mul(persp(1.95, 1, 0.35, 24), regarde(v.cle.p, v.vers)), biais = new Float32Array([0.5, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, 0.5, 0, 0.5, 0.5, 0.5, 1]), lm = mul(biais, lv);
    const ordre = v.acteurs.filter((a) => this.lots.has(a.m) && (a.vu ?? 1) > 0), un = (P: Prog, a: Acteur) => { const l = this.lots.get(a.m)!, q = l.m; g.uniformMatrix4fv(P.u.m, false, a.M), g.uniform3f(P.u.lo, ...(q?.lo ?? [0, 0, 0])), g.uniform3f(P.u.sp, ...(q?.sp ?? [1, 1, 1])), a.os && P.u.os && g.uniform4fv(P.u.os, a.os), g.bindVertexArray(l.vao), g.drawElements(g.TRIANGLES, l.k, l.type, 0); };
    g.disable(g.BLEND), g.enable(g.DEPTH_TEST), g.enable(g.CULL_FACE), g.depthMask(true);
    // 1. What the lantern does not reach.
    g.bindFramebuffer(g.FRAMEBUFFER, this.fo), g.viewport(0, 0, this.TO, this.TO), g.clear(g.DEPTH_BUFFER_BIT), g.cullFace(g.BACK), g.enable(g.POLYGON_OFFSET_FILL), g.polygonOffset(2, 4);
    for (const os of [false, true]) { const P = os ? pr.ombreC : pr.ombreS; g.useProgram(P.p), g.uniformMatrix4fv(P.u.vp, false, lv), g.uniform1f(P.u.gros, 0); if (!os && this.piece && !this.leger) g.uniformMatrix4fv(P.u.m, false, I), g.uniform3f(P.u.lo, 0, 0, 0), g.uniform3f(P.u.sp, 1, 1, 1), g.bindVertexArray(this.piece.vao), g.drawElements(g.TRIANGLES, this.piece.k - this.murs, this.piece.type, this.murs * (this.piece.type === g.UNSIGNED_INT ? 4 : 2)); for (const a of ordre) if (!!a.os === os && a.ombre !== false && (a.fant ?? 0) < 0.6) un(P, a); }
    g.disable(g.POLYGON_OFFSET_FILL), g.bindFramebuffer(g.FRAMEBUFFER, null), g.viewport(0, 0, this.L, this.H), g.clearColor(0.012, 0.01, 0.01, 1), g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    const tex = (i: number, t: WebGLTexture) => (g.activeTexture(g.TEXTURE0 + i), g.bindTexture(g.TEXTURE_2D, t)); tex(0, this.bruit), tex(1, this.so), tex(2, this.atlas);
    // 2. The room, then whoever is in it.
    const c = v.climat, leg = +this.leger, pxm = this.H / (2 * Math.tan(v.champ / 2)) , commun = (P: Prog) => {
      const u = P.u; g.useProgram(P.p), g.uniformMatrix4fv(u.vp, false, vp), g.uniformMatrix4fv(u.lm, false, lm), g.uniform1i(u.tn, 0), g.uniform1i(u.so, 1), g.uniform1i(u.ta, 2), g.uniform3f(u.e, ...v.oeil), g.uniform3f(u.lk, ...v.cle.p), g.uniform3f(u.kc, ...v.cle.c), g.uniform3f(u.kd, ...kd), g.uniform3f(u.bas, ...c.bas), g.uniform3f(u.haut, ...c.haut), g.uniform3f(u.fc, ...c.brume), g.uniform2f(u.fd, c.dense, c.nappe), g.uniform2f(u.ec, this.L, this.H), g.uniform1f(u.temps, v.t), g.uniform1f(u.pxm, pxm), g.uniform1f(u.ombre, 1.1 / this.TO), g.uniform1f(u.mouille, c.mouille ?? 0), g.uniform1f(u.leger, leg), g.uniform1f(u.trait, 0.86), g.uniform1f(u.gros, 0);
      const l = v.lampes.slice(0, NL), a = new Float32Array(NL * 4), b = new Float32Array(NL * 3); l.forEach((q, i) => (a.set([...q.p, q.r], i * 4), b.set(q.c, i * 3))), g.uniform4fv(u.lp, a), g.uniform3fv(u.lc, b), g.uniform1i(u.nl, l.length); const e = v.eclair, m = c.lune ?? [0, 0, 0]; g.uniform3f(u.lune, -0.42, 0.62, 0.66), g.uniform3f(u.lunec, m[0] + e * 0.75, m[1] + e * 0.8, m[2] + e * 1);
    }, teint = (P: Prog, a: Partial<Acteur>, ici: number) => { const u = P.u; g.uniform1f(u.vu, a.vu ?? 1), g.uniform3f(u.ton, ...(a.ton ?? [1, 1, 1])), g.uniform3f(u.choc, ...(a.choc ?? v.choc ?? [0, 0, 0])), g.uniform1f(u.fant, a.fant ?? 0), g.uniform1f(u.terni, a.terni ?? 0), g.uniform1f(u.ici, ici), a.faces && g.uniform1iv(u.faces, a.faces as number[]); };
    commun(pr.salle); if (this.piece) { const P = pr.salle; teint(P, {}, 0), g.uniformMatrix4fv(P.u.m, false, I), g.uniform3f(P.u.lo, 0, 0, 0), g.uniform3f(P.u.sp, 1, 1, 1), g.bindVertexArray(this.piece.vao), g.drawElements(g.TRIANGLES, this.piece.k, this.piece.type, 0); }
    for (const a of ordre) if (!a.os) teint(pr.salle, a, 1), un(pr.salle, a);
    commun(pr.corps); for (const a of ordre) if (a.os) teint(pr.corps, a, 1), un(pr.corps, a);
    // 3. Outside.
    if (c.ciel) { const P = pr.ciel, f = norme([v.vise[0] - v.oeil[0], v.vise[1] - v.oeil[1], v.vise[2] - v.oeil[2]]), d = norme(croix(f, [0, 1, 0])), h = croix(d, f); g.useProgram(P.p), g.depthFunc(g.LEQUAL), g.disable(g.CULL_FACE), g.uniform1i(P.u.tn, 0), g.uniform3f(P.u.f, ...f), g.uniform3f(P.u.d, ...d), g.uniform3f(P.u.h, ...h), g.uniform3f(P.u.c0, ...c.ciel[0]), g.uniform3f(P.u.c1, ...c.ciel[1]), g.uniform1f(P.u.temps, v.t), g.uniform1f(P.u.eclair, v.eclair), g.uniform1f(P.u.kx, Math.tan(v.champ / 2)), g.uniform2f(P.u.ec, this.L, this.H), g.bindVertexArray(this.carre), g.drawArrays(g.TRIANGLE_STRIP, 0, 4), g.depthFunc(g.LESS), g.enable(g.CULL_FACE); }
    // 4. The outline: the same body, a little larger, inside out.
    g.cullFace(g.FRONT); for (const os of [false, true]) { const P = os ? pr.traitC : pr.traitS; g.useProgram(P.p), g.uniformMatrix4fv(P.u.vp, false, vp), g.uniform1i(P.u.tn, 0), g.uniform1f(P.u.ici, 1); const trace = (q: V3 | undefined) => (g.uniform1f(P.u.gros, (q ? 7.5 : 2.7) / this.H * (this.leger ? 0.8 : 1)), g.uniform4f(P.u.encre, ...(q ?? ([0.018, 0.013, 0.012] as const)), 1)); if (!os && this.piece && !this.leger) trace(undefined), g.uniform1f(P.u.vu, 1), g.uniformMatrix4fv(P.u.m, false, I), g.uniform3f(P.u.lo, 0, 0, 0), g.uniform3f(P.u.sp, 1, 1, 1), g.bindVertexArray(this.piece.vao), g.drawElements(g.TRIANGLES, this.piece.k - this.murs, this.piece.type, this.murs * (this.piece.type === g.UNSIGNED_INT ? 4 : 2)); for (const a of ordre) if (!!a.os === os && (a.fant ?? 0) < 0.8) trace(a.trait), g.uniform1f(P.u.vu, a.vu ?? 1), un(P, a); }
    g.cullFace(g.BACK);
    // 5. What burns, floats, splashes; from the back to the front.
    const d = norme([v.vise[0] - v.oeil[0], v.vise[1] - v.oeil[1], v.vise[2] - v.oeil[2]]), dr = norme(croix(d, [0, 1, 0])), ht = croix(dr, d), l = v.effets.slice(0, 900).map((e) => ({ e, z: (e.x - v.oeil[0]) * d[0] + (e.y - v.oeil[1]) * d[1] + (e.z - v.oeil[2]) * d[2] })).filter((q) => q.z > 0.15 && q.e.c[3] > 0.003).sort((a, b) => b.z - a.z), D = this.donnees;
    if (l.length) { l.forEach(({ e }, i) => D.set([e.x, e.y, e.z, e.s, e.h ?? 1, e.a ?? 0, e.k + min(0.98, max(0.01, e.g ?? 0.5)), e.plat ? 1 : 0, ...e.c], i * 12)); const P = pr.effets; g.useProgram(P.p), g.enable(g.BLEND), g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA), g.depthMask(false), g.disable(g.CULL_FACE), g.uniformMatrix4fv(P.u.vp, false, vp), g.uniform3f(P.u.dr, ...dr), g.uniform3f(P.u.ht, ...ht), g.uniform1i(P.u.tn, 0), g.uniform1f(P.u.temps, v.t), g.bindVertexArray(this.vfx), g.bindBuffer(g.ARRAY_BUFFER, this.bfx), g.bufferSubData(g.ARRAY_BUFFER, 0, D.subarray(0, l.length * 12)), g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, l.length), g.depthMask(true), g.disable(g.BLEND); }
    g.bindVertexArray(null);
  }
}
