import { useEffect, useRef, useState } from "react";

const vertex = `attribute vec2 position; varying vec2 uv; void main(){uv=position;gl_Position=vec4(position,0.,1.);}`;
const fragment = `
precision highp float;
varying vec2 uv;
uniform float time;
uniform float aspect;
float ease(float a,float b,float x){return smoothstep(a,b,x);}
mat2 turn(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
float segment(vec2 p,vec2 a,vec2 b){vec2 v=b-a;return length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.));}
float cross2(vec2 a,vec2 b){return a.x*b.y-a.y*b.x;}
float triangle(vec2 p){
  vec2 a=vec2(-.72,-.62),b=vec2(.72,-.62),c=vec2(.72,.82);
  float d=min(segment(p,a,b),min(segment(p,b,c),segment(p,c,a)));
  bool inside=cross2(b-a,p-a)>=0.&&cross2(c-b,p-b)>=0.&&cross2(a-c,p-c)>=0.;
  return inside?-d:d;
}
float merge(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
vec3 orient(vec3 p){
  float settle=ease(2.8,5.3,time);
  p.xz=turn(mix(-.58,.10,settle))*p.xz;
  p.yz=turn(mix(.28,-.06,settle))*p.yz;
  return p;
}
float field(vec3 point){
  vec3 p=orient(point);
  float arrival=ease(.1,1.5,time),morph=ease(1.9,4.3,time);
  float radius=.025+.34*arrival;
  vec3 a=vec3(-.65+.24*sin(time*.8),.22+.15*cos(time),.08);
  vec3 b=vec3(.45+.12*cos(time),-.38,.20*sin(time*.7));
  vec3 c=vec3(.46,.64-.13*sin(time),-.12);
  a*=arrival;b*=arrival;c*=arrival;
  float liquid=merge(length(p-a)-radius,length(p-b)-radius,.46);
  liquid=merge(liquid,length(p-c)-radius*.78,.46);
  liquid+=sin(p.x*8.+time)*sin(p.y*7.-time*.8)*sin(p.z*7.+time*.6)*.018;
  vec2 q=vec2(triangle(p.xy),abs(p.z)-.105);
  float prism=length(max(q,0.))+min(max(q.x,q.y),0.)-.024;
  // A true cut through the material, not a stripe painted over the logo.
  float cut=abs(p.x+p.y+.03)-.026;
  prism=max(prism,-cut);
  return mix(liquid,prism,morph);
}
vec3 normalAt(vec3 p){vec2 e=vec2(.0015,0.);return normalize(vec3(field(p+e.xyy)-field(p-e.xyy),field(p+e.yxy)-field(p-e.yxy),field(p+e.yyx)-field(p-e.yyx)));}
void main(){
  vec2 screen=uv*vec2(aspect,1.);
  vec3 ro=vec3(0.,.07,3.65),rd=normalize(vec3(screen*.97,-2.35));
  float travel=0.;bool hit=false;
  // Rays outside the sculpture's bounding sphere leave immediately.
  float near=dot(ro,rd),disc=near*near-dot(ro,ro)+2.1;
  if(disc>0.){
    travel=max(0.,-near-sqrt(disc));
    for(int i=0;i<64;i++){
      float d=field(ro+rd*travel);
      if(d<.0018){hit=true;break;}
      travel+=max(.002,d*.8);
      if(travel>5.2)break;
    }
  }
  if(!hit){gl_FragColor=vec4(0.);return;}
  vec3 p=ro+rd*travel,n=normalAt(p),v=-rd;
  vec3 key=normalize(vec3(-.6,1.1,1.6)),rim=normalize(vec3(.9,.3,-.8));
  float diffuse=max(0.,dot(n,key)),edge=pow(1.-max(0.,dot(n,v)),3.);
  float spec=pow(max(0.,dot(n,normalize(key+v))),90.);
  vec3 local=orient(p);
  float molten=1.-ease(2.6,4.6,time);
  float band=pow(max(0.,sin(local.y*2.5+local.x*1.3-time*1.8)),16.);
  vec3 metal=mix(vec3(.12,.30,.24),vec3(.56,.82,.29),ease(-.6,.7,local.y));
  vec3 color=metal*(.12+diffuse*.8)+vec3(.84,.97,.84)*spec*1.3;
  color+=vec3(.27,.66,.57)*edge*(.3+max(0.,dot(n,rim)));
  color+=vec3(.72,.96,.51)*band*(.035+molten*.22);
  color+=vec3(.08,.16,.13)*pow(max(0.,dot(n,normalize(vec3(-1.,-.6,.3)))),2.);
  color=pow(color,vec3(.82));
  float appear=ease(.1,.85,time);
  gl_FragColor=vec4(color,appear);
}`;

/** Startup-only sculpture: a liquid signed-distance field resolves into a bevelled emblem. */
export function BootSculpture({
  started,
  still,
}: {
  started: number;
  still: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      powerPreference: "low-power",
      preserveDrawingBuffer: false,
    });
    if (!gl) return;
    const compile = (kind: number, source: string) => {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };
    const vs = compile(gl.VERTEX_SHADER, vertex),
      fs = compile(gl.FRAGMENT_SHADER, fragment);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return;
    }
    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const time = gl.getUniformLocation(program, "time"),
      aspect = gl.getUniformLocation(program, "aspect");
    let frame = 0,
      last = -Infinity,
      lost = false;
    const draw = (now: number) => {
      if (lost) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(time, still ? 5.6 : Math.min(7, (now - started) / 1000));
      gl.uniform1f(aspect, canvas.width / canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      canvas.dataset.frame = String(Math.round(now));
    };
    const size = () => {
      const r = canvas.getBoundingClientRect();
      const ratio = Math.min(
        devicePixelRatio,
        720 / Math.max(r.width, 1),
        560 / Math.max(r.height, 1),
      );
      canvas.width = Math.max(1, Math.round(r.width * ratio));
      canvas.height = Math.max(1, Math.round(r.height * ratio));
      draw(performance.now());
    };
    const tick = (now: number) => {
      if (now - last >= 1000 / 24) {
        draw(now);
        last = now;
      }
      if (now - started < 7200) frame = requestAnimationFrame(tick);
    };
    const visibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden && !still && !lost)
        frame = requestAnimationFrame(tick);
    };
    const contextLost = (e: Event) => {
      e.preventDefault();
      lost = true;
      cancelAnimationFrame(frame);
      setAvailable(false);
    };
    canvas.addEventListener("webglcontextlost", contextLost);
    const observer = new ResizeObserver(size);
    observer.observe(canvas);
    size();
    visibility();
    // Only hide the vector fallback after a successful first draw.
    queueMicrotask(() => {
      if (!lost) setAvailable(true);
    });
    document.addEventListener("visibilitychange", visibility);
    return () => {
      lost = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      canvas.removeEventListener("webglcontextlost", contextLost);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [started, still]);
  return (
    <div
      className="boot-sculpture"
      data-renderer={available ? "webgl" : "vector"}
    >
      <canvas ref={ref} aria-hidden="true" />
      <svg
        className="sculpture-fallback"
        viewBox="0 0 200 200"
        aria-hidden="true"
      >
        <path d="M28 162 162 28V162Z" fill="#b9ee64" />
        <path d="m83 107 11-11 68 63v3h-17Z" fill="#06100e" />
      </svg>
    </div>
  );
}
