import { bootScore as cue } from "../../src/bootScore";

// Each vertex carries its position, a normal (or ribbon parameters), and its material.
const stride = 8;
type Point = [number, number];
type Vec3 = [number, number, number];

function geometry() {
  const vertices: number[] = [];
  const vertex = (p: Vec3, n: Vec3, kind: number, piece: number) =>
    vertices.push(...p, ...n, kind, piece);
  // Continuous strips keep the moving specular threads smooth even in a close-up.
  for (let strand = 0; strand < 72; strand++) {
    const sample = (i: number, side: number) =>
      vertex(
        [i / 88, side, strand % 24],
        [Math.floor(strand / 24), 0, 0],
        0,
        0,
      );
    sample(0, -1);
    for (let i = 0; i <= 88; i++) {
      sample(i, -1);
      sample(i, 1);
    }
    sample(88, 1);
  }
  const threads = vertices.length / stride;
  // A radial bloom and an expanding wave occupy a single camera-facing quad.
  for (const [x, y] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, -1],
    [1, 1],
    [-1, 1],
  ])
    vertex([x, y, 0], [0, 0, 0], 1, 0);
  const light = vertices.length / stride;
  function plate(points: Point[], piece: number) {
    const cx = points.reduce((v, p) => v + p[0], 0) / points.length;
    const cy = points.reduce((v, p) => v + p[1], 0) / points.length;
    function ring(p: Point, scale: number, z: number): Vec3 {
      return [cx + (p[0] - cx) * scale, cy + (p[1] - cy) * scale, z];
    }
    for (let i = 0; i < points.length; i++) {
      const a = points[i],
        b = points[(i + 1) % points.length];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const nx = -(b[1] - a[1]) / length,
        ny = (b[0] - a[0]) / length;
      for (const [outer, z0, inner, z1, tilt] of [
        [0.97, -0.11, 1, -0.08, -0.6],
        [1, -0.08, 1, 0.055, 0],
        [1, 0.055, 0.94, 0.09, 0.8],
      ]) {
        const normal: Vec3 = [nx, ny, tilt];
        const corners = [
          ring(a, outer, z0),
          ring(b, outer, z0),
          ring(b, inner, z1),
          ring(a, inner, z1),
        ];
        for (const index of [0, 1, 2, 0, 2, 3])
          vertex(corners[index], normal, 2, piece);
      }
      for (const p of [
        [cx, cy, 0.09] as Vec3,
        ring(a, 0.94, 0.09),
        ring(b, 0.94, 0.09),
      ])
        vertex(p, [0, 0, 1], 2, piece);
      for (const p of [
        [cx, cy, -0.11] as Vec3,
        ring(b, 0.97, -0.11),
        ring(a, 0.97, -0.11),
      ])
        vertex(p, [0, 0, -1], 2, piece);
    }
  }
  plate(
    [
      [0.005, 0.035],
      [0.69, 0.72],
      [0.69, -0.59],
    ],
    0,
  );
  plate(
    [
      [-0.72, -0.68],
      [-0.035, -0.005],
      [0.67, -0.68],
    ],
    1,
  );
  return {
    buffer: new Float32Array(vertices),
    threads,
    light,
    count: vertices.length / stride,
  };
}

const vertexSource = `
precision highp float;
attribute vec3 position, detail;
attribute vec2 material;
uniform float t, aspect, pixel;
varying vec3 point, normal;
varying vec4 tint;
varying float kind;
const float TAU=6.2831853;
float ramp(float a,float b){return smoothstep(a,b,t);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main(){
  kind=material.x; tint=vec4(1.); point=position; normal=detail;
  vec2 screen=vec2(0.);
  float depth=0.;
  if(kind<.5){
    float u=position.x, side=position.y, lane=position.z/23., bank=detail.x;
    float orbit=ramp(.5,2.55), collapse=ramp(2.38,${cue.lock}), release=ramp(${cue.lock},4.85);
    float angle=mix(-3.25,3.25,u)+bank*2.09+t*.87+lane*.27;
    float radius=mix(2.9,.76,orbit)*(1.-collapse*.40+release*1.9);
    float a=angle+sin(angle*1.6+bank)*.18;
    vec2 ellipse=vec2(cos(a)*(1.43+lane*.24),sin(a)*(.27+.16*lane));
    ellipse.y+=sin(a*2.+bank+t*.75)*(.065+.095*lane);
    ellipse=rot(.28+bank*.84-t*.085)*ellipse;
    screen=radius*ellipse;
    float sweep=mix(-1.6,1.9,ramp(0.,2.0));
    screen+=vec2(sweep*.22,.07)*(1.-orbit);
    float wave=exp(-pow((u-fract(t*.34+bank*.32))/.15,2.));
    float thin=max(pixel*1.1,.00145);
    float width=mod(position.z,8.)<.5 ? .013 : thin;
    screen+=rot(.28+bank*.84-t*.085)*vec2(-sin(a),cos(a))*side*width;
    vec3 color=mix(vec3(.04,.50,.68),vec3(.54,.96,.68),lane);
    if(bank>1.5) color=mix(vec3(.12,.33,.62),vec3(.67,.82,1.),lane);
    float brightness=(.17+.69*wave)*(.38+.62*pow(sin(lane*17.+bank)*.5+.5,2.));
    float entry=mix(${cue.passes[0]},mix(${cue.passes[1]},${cue.passes[2]},step(1.5,bank)),step(.5,bank));
    float pass=exp(-pow((t-entry)/.14,2.));
    tint=vec4(color,brightness*(1.+pass)*sin(u*3.14159)*ramp(.0,.5)*(1.-release));
  } else if(kind<1.5){
    screen=position.xy*vec2(aspect,1.);
    point=vec3(screen,0.);
  } else {
    float assemble=ramp(${cue.assembly},${cue.lock}), settle=ramp(${cue.lock},${cue.rest});
    float signPiece=material.y*2.-1.;
    vec3 p=position, n=detail;
    float ry=(1.-assemble)*signPiece*1.65-.28+.30*settle;
    float rz=(1.-assemble)*signPiece*.38-.055*(1.-settle);
    p.xz=rot(ry)*p.xz; n.xz=rot(ry)*n.xz;
    p.yz=rot(-.19+.12*settle)*p.yz; n.yz=rot(-.19+.12*settle)*n.yz;
    p.xy=rot(rz)*p.xy; n.xy=rot(rz)*n.xy;
    p.xy+=(1.-assemble)*vec2(-signPiece*.85,signPiece*.37);
    float perspective=2.9/(2.9-p.z);
    screen=p.xy*mix(.68,.53,settle)*perspective;
    normal=n; depth=-p.z*.3; tint.a=ramp(1.61,2.49);
  }
  if(kind>.5 && kind<1.5) gl_Position=vec4(screen.x/aspect,screen.y,0.,1.);
  else gl_Position=vec4(screen.x/aspect,screen.y+.11,depth,1.);
}`;
const fragmentSource = `
precision highp float;
uniform float t, pixel;
varying vec3 point, normal;
varying vec4 tint;
varying float kind;
float gauss(float x){return exp(-x*x);}
void main(){
  if(kind<.5){gl_FragColor=tint;return;}
  float lock=max(0.,t-${cue.lock});
  float impact=exp(-4.5*lock)*step(${cue.lock},t);
  if(kind<1.5){
    vec2 p=point.xy-vec2(0.,.11);float r=length(p);
    float tracer=gauss((r-.11-lock*2.6)/(.007+.023*lock))*impact;
    float beam=gauss(p.y/(.008+.027*lock))*exp(-abs(p.x)*2.8)*impact;
    float spark=gauss((t-${cue.ignition})/.17)*.6 + gauss((t-${cue.lock})/.21);
    float glow=(.16*exp(-r*4.) + .65*exp(-r*18.))*spark;
    gl_FragColor=vec4(vec3(.63,.93,.92),clamp(tracer*.42+beam*.57+glow,0.,.92));return;
  }
  vec3 n=normalize(normal);
  float u=dot(point.xy,vec2(.72,.47));
  float sweep=mix(-1.15,1.22,smoothstep(${cue.assembly},4.79,t));
  float polished=gauss((u-sweep)/.115);
  float rim=gauss((point.x-point.y*.67+1.55-2.85*smoothstep(${cue.lock},${cue.rest},t))/.074);
  float facet=smoothstep(-.6,.7,point.y*.72+point.x*.39);
  vec3 metal=mix(vec3(.045,.16,.22),vec3(.51,.80,.76),facet);
  float reflection=dot(n,normalize(vec3(-.48,.77,1.1)));
  metal*=.26+1.12*max(0.,reflection);
  metal+=vec3(.65,.89,.98)*(polished*.61+.16*gauss((u-sweep+.24)/.024));
  float edge=1.-abs(n.z);
  metal+=edge*(.20+.89*max(0.,dot(n,normalize(vec3(-.4,.65,.3)))))*vec3(.65,.91,.95);
  float etch=.5+.5*cos((point.y+point.x*.19)*125.);
  metal+=vec3(.16,.32,.34)*etch*.13;
  metal+=vec3(.42,.78,.58)*impact*.73 + vec3(.38,.57,.70)*rim;
  gl_FragColor=vec4(metal,tint.a);
}`;

let mesh: ReturnType<typeof geometry> | undefined;
export function createBootScene(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    depth: true,
    powerPreference: "low-power",
  });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) {
      gl.deleteProgram(program);
      return;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  mesh ??= geometry();
  const { buffer, threads, light, count } = mesh;
  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, buffer, gl.STATIC_DRAW);
  for (const [name, size, offset] of [
    ["position", 3, 0],
    ["detail", 3, 3],
    ["material", 2, 6],
  ] as const) {
    const loc = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride * 4, offset * 4);
  }
  const time = gl.getUniformLocation(program, "t"),
    aspect = gl.getUniformLocation(program, "aspect"),
    pixel = gl.getUniformLocation(program, "pixel");
  gl.clearColor(0, 0, 0, 0);
  gl.enable(gl.BLEND);
  return {
    draw(seconds: number) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(time, seconds);
      gl.uniform1f(aspect, canvas.width / canvas.height);
      gl.uniform1f(pixel, 1 / canvas.height);
      gl.disable(gl.DEPTH_TEST);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE);
      if (seconds < 4.85) gl.drawArrays(gl.TRIANGLE_STRIP, 0, threads);
      if (seconds < 4.85) gl.drawArrays(gl.TRIANGLES, threads, light - threads);
      gl.enable(gl.DEPTH_TEST);
      gl.blendFuncSeparate(
        gl.SRC_ALPHA,
        gl.ONE_MINUS_SRC_ALPHA,
        gl.ONE,
        gl.ONE_MINUS_SRC_ALPHA,
      );
      gl.drawArrays(gl.TRIANGLES, light, count - light);
    },
    dispose() {
      gl.deleteBuffer(vbo);
      gl.deleteProgram(program);
    },
  };
}
