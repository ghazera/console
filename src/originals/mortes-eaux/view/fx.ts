// Sea, sky, rain, dust, beams, and the final picture.
import * as THREE from "three";
import { shared, TIDE } from "./matter";

const tideUniforms = () => ({ uTime: shared.uTime, uWater: shared.uWater, uHaze: shared.uHaze, uHazeTint: shared.uHazeTint, uSubmerged: shared.uSubmerged, uRipple: shared.uRipple });

export interface Wake {
  x: number;
  z: number;
  power: number;
}
/** Rings around the camera, tighter up close: the water goes all the way to the horizon. */
function rings(sides = 96, count = 46, near = 0.8, far = 420) {
  const at: number[] = [0, 0, 0], index: number[] = [];
  for (let i = 0; i < count; i++) {
    const r = near * (far / near) ** (i / (count - 1));
    for (let k = 0; k < sides; k++) at.push(Math.cos((k / sides) * Math.PI * 2) * r, 0, Math.sin((k / sides) * Math.PI * 2) * r);
  }
  for (let k = 0; k < sides; k++) index.push(0, 1 + ((k + 1) % sides), 1 + k);
  for (let i = 0; i < count - 1; i++) for (let k = 0; k < sides; k++) {
    const a = 1 + i * sides + k, b = 1 + i * sides + ((k + 1) % sides);
    index.push(a, b, b + sides, a, b + sides, a + sides);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(at), 3));
  g.setIndex(index);
  return g;
}
export class Sea {
  mesh = new THREE.Group();
  uniforms = {
    ...tideUniforms(),
    uMirror: { value: null as THREE.Texture | null }, uMirrored: { value: 0 }, uMirrorMatrix: { value: new THREE.Matrix4() },
    uLampAt: { value: [new THREE.Vector3(), new THREE.Vector3()] }, uLampTo: { value: [new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, 1)] }, uLampOn: { value: new Float32Array(2) },
    uWakes: { value: Array.from({ length: 6 }, () => new THREE.Vector3()) }, uSky: { value: new THREE.Color("#0a1418") }, uFlash: { value: 0 }, uSwell: { value: 0 },
    /** Footprint of the building: x0, x1, z0, z1. Its rooms have a surface of their own. */
    uHouse: { value: new THREE.Vector4() },
    /** What swims below, and lights up when disturbed. */
    uAlive: { value: 0 }, uMoon: { value: 1 },
    /** Light of the lighthouse on the waves: where it stands, where it looks. */
    uBeam: { value: new THREE.Vector4() },
  };
  private parts: THREE.Mesh[] = [];
  constructor(wide: number, deep: number) {
    this.uniforms.uHouse.value.set(-0.15, wide + 0.15, -deep - 0.1, 0.1);
    const material = (open: boolean) => new THREE.ShaderMaterial({
      uniforms: this.uniforms, defines: open ? { OPEN: 1 } : {}, transparent: true, side: THREE.DoubleSide, depthWrite: false,
      vertexShader: /* glsl */ `
        uniform float uTime, uWater, uSwell;
        uniform vec4 uHouse;
        uniform mat4 uMirrorMatrix;
        varying vec3 vWorld;
        varying vec4 vMirror;
        varying vec2 vSlope;
        varying float vShore;
        float lift; vec2 slope;
        void wave(vec2 p, vec2 d, float l, float speed, float a) {
          float k = 6.2832 / l, f = dot(p, d) * k + uTime * speed, s = sin(f);
          // Sharper crests than a plain sine.
          lift += a * (s - .35 * cos(2. * f));
          slope += d * k * a * (cos(f) + .7 * sin(2. * f));
        }
        void main() {
          vec4 w = modelMatrix * vec4(position, 1.);
          lift = 0.; slope = vec2(0.); vShore = 9.;
          #ifdef OPEN
            vec2 q = max(vec2(uHouse.x, uHouse.z) - w.xz, w.xz - vec2(uHouse.y, uHouse.w));
            float away = length(max(q, 0.));
            vShore = away;
            float near = smoothstep(.4, 7., away) * uSwell, far = smoothstep(17., 75., away) * uSwell;
            wave(w.xz, vec2(.94, .34), 17., 1.1, .1 * near);
            wave(w.xz, vec2(-.3, .95), 11., -1.4, .075 * near);
            wave(w.xz, vec2(.6, -.8), 31., 1., .5 * far);
            wave(w.xz, vec2(-.2, -.98), 47., .8, .75 * far);
            wave(w.xz, vec2(.97, -.2), 19., 1.5, .22 * far);
          #endif
          w.y = uWater + lift;
          vSlope = slope;
          vWorld = w.xyz;
          vMirror = uMirrorMatrix * w;
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: /* glsl */ `
        ${TIDE}
        uniform sampler2D uMirror;
        uniform float uMirrored, uFlash, uAlive, uMoon;
        uniform vec3 uLampAt[2], uLampTo[2], uWakes[6], uSky;
        uniform float uLampOn[2];
        uniform vec4 uHouse, uBeam;
        varying vec3 vWorld;
        varying vec4 vMirror;
        varying vec2 vSlope;
        varying float vShore;
        void main() {
          vec2 p = vWorld.xz;
          float d = distance(vWorld, cameraPosition), rough = 0.;
          #ifdef OPEN
            if (p.x > uHouse.x && p.x < uHouse.y && p.y > uHouse.z && p.y < uHouse.w) discard;
            rough = smoothstep(0., 5., vShore);
          #endif
          vec4 r0 = texture2D(uRipple, p * .16 + uTime * vec2(.012, .017)), r1 = texture2D(uRipple, p * .41 - uTime * vec2(.021, .013));
          vec2 n = (r0.rg + r1.rg - 1.) * .5;
          n *= .3 + rough * 1.1;
          // Small ripples blur away with distance, broad ones stay.
          n = mix(n, (texture2D(uRipple, p * .037 - uTime * vec2(.006, .004)).rg - .5) * rough * .9, smoothstep(6., 46., d));
          float foam = 0., glow = 0.;
          for (int i = 0; i < 6; i++) {
            if (uWakes[i].z <= .01) continue;
            vec2 e = p - uWakes[i].xy;
            float l = length(e) + 1e-3, k = exp(-l * 1.1) * uWakes[i].z;
            n += e / l * sin(l * 15. - uTime * 10.) * k * .55;
            foam += k * smoothstep(.55, 1., texture2D(uRipple, p * .9 + uTime * .05).b) * .35;
            glow += exp(-l * .8) * uWakes[i].z;
          }
          #ifdef OPEN
            float lace = texture2D(uRipple, p * .33 + uTime * .02).b;
            // Foam along the walls and on the crests out there.
            foam += smoothstep(1.3, .1, vShore + sin(uTime * .9 + p.x * .5) * .25) * smoothstep(.45, .8, lace) * .5;
            foam += smoothstep(.13, .34, length(vSlope)) * smoothstep(.5, .85, lace) * .7;
          #endif
          vec3 N = normalize(vec3(n.x - vSlope.x, 1., -n.y - vSlope.y)), V = normalize(cameraPosition - vWorld);
          bool below = cameraPosition.y < vWorld.y;
          if (below) N = -N;
          float facing = max(0., dot(N, V)), fresnel = .03 + .97 * pow(1. - facing, 4.2);
          vec3 refl = uSky * (1. + uFlash * 5.);
          #ifdef OPEN
            refl *= .55 + 1.1 * max(0., reflect(-V, N).y);
          #endif
          if (uMirrored > .5 && !below) refl = mix(texture2D(uMirror, vMirror.xy / vMirror.w + n * vec2(.055, .09)).rgb, refl, smoothstep(28., 60., d));
          vec3 spec = vec3(0.);
          for (int i = 0; i < 2; i++) {
            vec3 l = uLampAt[i] - vWorld;
            float e = length(l);
            l /= e;
            float cone = smoothstep(.86, .97, dot(-l, uLampTo[i]));
            float s = pow(max(0., dot(N, normalize(l + V))), 260.);
            spec += vec3(1., .86, .64) * s * cone * uLampOn[i] * 26. / (1. + e * e * .12);
          }
          #ifdef OPEN
            vec3 moon = normalize(vec3(-.5, .62, .55));
            spec += vec3(.5, .62, .66) * uMoon * (pow(max(0., dot(N, normalize(moon + V))), 90.) * .55 + pow(max(0., dot(N, normalize(moon + V))), 14.) * .035);
            vec2 tower = p - uBeam.xy;
            float off = length(tower), swept = smoothstep(.985, .9985, dot(tower / off, uBeam.zw));
            spec += vec3(1., .85, .6) * swept * (.05 + pow(max(0., n.x * 1.4 + n.y + .35), 3.) * 1.6) * exp(-off * .018);
          #endif
          vec3 deep = below ? vec3(.02, .07, .07) : vec3(.004, .018, .019);
          // Pale things pulse under the surface.
          float shoal = smoothstep(.56, .8, texture2D(uRipple, p * .045 + uTime * .004).b) * (.6 + .4 * sin(uTime * 1.3 + p.x * .4 + p.y * .3));
          vec3 alive = vec3(.05, .5, .62) * uAlive * (shoal * .5 + glow * .8 + foam * .8);
          vec3 c = mix(deep, refl, below ? .3 : fresnel) + spec + foam * vec3(.32, .4, .37) * (.12 + uFlash) + alive;
          float a = clamp(below ? .5 : mix(.34, 1., fresnel) + dot(spec + alive, vec3(.3)) + foam * .3, 0., 1.);
          #ifdef OPEN
            if (!below) a = max(a, smoothstep(10., 30., d) * .92);
          #endif
          float f = 1. - exp(-pow(d * uHaze, 1.5));
          c = mix(c, uHazeTint, f);
          a = mix(a, 1., f * f);
          gl_FragColor = vec4(c, a);
        }`,
    });
    const inside = new THREE.PlaneGeometry(wide + 0.4, deep + 0.2, 1, 1).rotateX(-Math.PI / 2).translate(wide / 2, 0, -deep / 2 + 0.05);
    [inside, rings()].forEach((g, i) => {
      const m = new THREE.Mesh(g, material(i === 1));
      m.frustumCulled = false;
      m.renderOrder = 5;
      this.parts.push(m);
      this.mesh.add(m);
    });
  }
  show(outside: boolean) {
    this.parts[1].visible = outside;
  }
  follow(eye: THREE.Vector3) {
    this.parts[1].position.set(Math.round(eye.x * 2) / 2, 0, Math.round(eye.z * 2) / 2);
  }
  dispose() {
    this.parts.forEach((p) => (p.geometry.dispose(), (p.material as THREE.Material).dispose()));
  }
}

export const LIGHTHOUSE = { x: 46, z: 52 };
/** Storm sky with a hidden moon, plus the lighthouse and its sweeping beam. */
export class Sky {
  group = new THREE.Group();
  uniforms = { uTime: shared.uTime, uHazeTint: shared.uHazeTint, uFlash: { value: 0 }, uWhere: { value: new THREE.Vector2(0.3, 0.4) }, uDawn: { value: 0 }, uMoon: { value: 1 }, uMist: { value: 5 } };
  private at: THREE.Vector3;
  private beam: THREE.Mesh;
  private dome: THREE.Mesh;
  constructor(tower: THREE.BufferGeometry, material: THREE.Material, mid: number) {
    const dome = (this.dome = new THREE.Mesh(new THREE.SphereGeometry(390, 32, 20), new THREE.ShaderMaterial({
      uniforms: this.uniforms, side: THREE.BackSide, depthWrite: false,
      vertexShader: "varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: /* glsl */ `
        uniform float uTime, uFlash, uDawn, uMoon, uMist; uniform vec2 uWhere; uniform vec3 uHazeTint; varying vec3 vDir;
        float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
        float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main() {
          vec3 d = normalize(vDir);
          vec2 p = d.xz / max(.12, d.y + .18) * 1.6;
          float c = n(p + uTime * .02) * .5 + n(p * 2.1 - uTime * .03) * .3 + n(p * 4.7 + uTime * .05) * .2;
          vec3 col = mix(vec3(.005, .012, .018), vec3(.04, .064, .078), c * c * 1.5 * smoothstep(-.1, .5, d.y)) * (.45 + .55 * uMoon);
          float moon = max(0., dot(d, normalize(vec3(-.5, .62, .55))));
          col += vec3(.32, .4, .42) * (pow(moon, 40.) * .8 + pow(moon, 7.) * .22) * smoothstep(.8, .25, c) * uMoon;
          col += vec3(1.5, 1.6, 1.45) * smoothstep(.99935, .9996, moon) * smoothstep(.62, .35, c) * min(1., uMoon);
          float bolt = pow(max(0., dot(d, normalize(vec3(uWhere.x, uWhere.y, -.6)))), 5.);
          col += vec3(.55, .7, .9) * uFlash * (.1 + bolt * .9) * smoothstep(.2, .85, c);
          float low = exp(-max(0., d.y) * 4.5), sun = max(0., dot(d, normalize(vec3(-.12, .07, .98))));
          vec3 morning = mix(vec3(.16, .22, .34), vec3(1.05, .5, .28), low) * (.75 + c * .5) + vec3(1.6, .95, .5) * (pow(sun, 60.) * 1.4 + pow(sun, 7.) * .35);
          col = mix(col, morning * .62, uDawn);
          // Sea and sky meet in the same mist, so there is no edge to the world.
          col = mix(col, uHazeTint, exp(-max(0., d.y - .005) * uMist) * (1. - uDawn * .75));
          gl_FragColor = vec4(col, 1.);
        }`,
    })));
    dome.frustumCulled = false;
    dome.renderOrder = -5;
    const light = new THREE.Mesh(tower, material);
    this.at = new THREE.Vector3(mid + LIGHTHOUSE.x, 0, LIGHTHOUSE.z);
    light.position.set(this.at.x, 0.4, this.at.z);
    this.beam = new THREE.Mesh(new THREE.ConeGeometry(9, 110, 24, 1, true).translate(0, -55, 0).rotateX(-Math.PI / 2), glowMaterial("#ffe2a8", 0.2, 110));
    this.beam.position.set(this.at.x, 22.4, this.at.z);
    this.group.add(dome, light, this.beam);
  }
  update(time: number, flash: number) {
    this.uniforms.uFlash.value = flash;
    this.beam.rotation.y = time * 0.55;
  }
  /** Where the tower stands, and where its beam points. */
  beamOn(out: THREE.Vector4) {
    const a = this.beam.rotation.y;
    out.set(this.at.x, this.at.z, Math.sin(a), Math.cos(a));
  }
  /** The horizon never gets any closer. */
  follow(eye: THREE.Vector3) {
    this.dome.position.copy(eye);
  }
  /** 0..1 when the beam sweeps across a point. */
  sweep(x: number, z: number) {
    const a = Math.atan2(x - this.beam.position.x, z - this.beam.position.z) - this.beam.rotation.y;
    return Math.max(0, 1 - Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) * 9);
  }
  dispose() {
    this.dome.geometry.dispose();
    this.beam.geometry.dispose();
    (this.dome.material as THREE.Material).dispose();
    (this.beam.material as THREE.Material).dispose();
  }
}

/** Additive cone fading with distance and at grazing angles. */
export function glowMaterial(color: string, strength: number, length: number) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uStrength: { value: strength }, uLength: { value: length }, uTime: shared.uTime, uRipple: shared.uRipple },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: "varying vec3 vP; varying vec3 vN; varying vec3 vV; varying vec3 vW; void main() { vP = position; vN = normalMatrix * normal; vec4 v = modelViewMatrix * vec4(position, 1.); vV = -v.xyz; vW = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * v; }",
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uStrength, uLength, uTime; uniform sampler2D uRipple; varying vec3 vP; varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main() {
        float t = length(vP) / uLength, edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
        float dust = .7 + .6 * texture2D(uRipple, vW.xz * .2 + vW.y * .13 + uTime * .01).r;
        float near = smoothstep(.25, 1.4, length(vV));
        gl_FragColor = vec4(uColor * uStrength * edge * pow(max(0., 1. - t), 1.7) * dust * near, 1.);
      }`,
  });
}

/** Specks that wrap around each camera: dust in the lamp, plankton under water. */
export class Dust {
  points: THREE.Points;
  uniforms = {
    ...tideUniforms(), uLampAt: { value: new THREE.Vector3() }, uLampTo: { value: new THREE.Vector3(0, 0, -1) }, uLampOn: { value: 0 }, uSize: { value: 600 }, uGlowTint: { value: new THREE.Color("#ffe3b5") },
  };
  constructor(count = 420) {
    const g = new THREE.BufferGeometry(), p = new Float32Array(count * 3);
    for (let i = 0; i < p.length; i++) p[i] = Math.random();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: this.uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uTime, uSize, uWater, uSubmerged; uniform vec3 uLampAt, uLampTo; uniform float uLampOn;
        varying float vLight; varying float vSea;
        void main() {
          vec3 box = vec3(7., 3.6, 7.);
          vec3 drift = vec3(sin(uTime * .13 + position.y * 20.) * .3, -uTime * .02 * (1. + position.x) + uSubmerged * uTime * .09, cos(uTime * .11 + position.x * 17.) * .3);
          vec3 w = mod(position * box + drift - cameraPosition, box) - box * .5 + cameraPosition;
          vec3 l = w - uLampAt; float d = length(l);
          float cone = smoothstep(.86, .97, dot(l / d, uLampTo));
          vSea = step(w.y, uWater);
          vLight = cone * uLampOn / (1. + d * d * .35) + vSea * .025;
          vec4 v = viewMatrix * vec4(w, 1.);
          vLight *= smoothstep(.15, .7, -v.z);
          gl_PointSize = min(7., uSize * (.0035 + .004 * position.z) / max(.2, -v.z));
          gl_Position = projectionMatrix * v;
        }`,
      fragmentShader: "uniform vec3 uGlowTint; varying float vLight; varying float vSea; void main() { float r = length(gl_PointCoord - .5); if (r > .5) discard; gl_FragColor = vec4(mix(uGlowTint, vec3(.5, 1., .9), vSea * .6) * vLight * (1. - r * 2.) * 1.5, 1.); }",
    }));
    this.points.frustumCulled = false;
    this.points.renderOrder = 8;
  }
  dispose() {
    this.points.geometry.dispose();
    (this.points.material as THREE.Material).dispose();
  }
}

export class Rain {
  mesh: THREE.Mesh;
  uniforms = { uTime: shared.uTime, uFlash: { value: 0 }, uLampAt: { value: [new THREE.Vector3(), new THREE.Vector3()] }, uLampTo: { value: [new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, 1)] }, uLampOn: { value: new Float32Array(2) }, uYard: { value: new THREE.Vector4() } };
  constructor(count = 1500) {
    const g = new THREE.InstancedBufferGeometry(), seeds = new Float32Array(count * 3);
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
    g.setAttribute("seed", new THREE.InstancedBufferAttribute(seeds, 3));
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: this.uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        attribute vec3 seed; uniform float uTime, uFlash; uniform vec3 uLampAt[2], uLampTo[2]; uniform float uLampOn[2]; uniform vec4 uYard; varying float vA;
        void main() {
          vec3 box = vec3(16., 11., 16.);
          vec3 w = mod(seed * box + vec3(uTime * 1.6, -uTime * (10. + seed.x * 4.), uTime * .6) - cameraPosition, box) - box * .5 + cameraPosition;
          w += vec3(-.05, .32, -.02) * position.y * 1.5;
          vec3 side = normalize(cross(vec3(0., 1., 0.), w - cameraPosition));
          w += side * position.x * .0045;
          vA = .05 + uFlash * .5;
          for (int i = 0; i < 2; i++) { vec3 l = w - uLampAt[i]; float d = length(l); vA += smoothstep(.86, .97, dot(l / d, uLampTo[i])) * uLampOn[i] / (1. + d * d * .06) * .8; }
          // It never rains under the porch or inside.
          bool yard = w.x > uYard.x && w.x < uYard.y && w.z > uYard.z && w.z < uYard.w;
          vA *= max(step(1.4, w.z), yard ? 1. : 0.) * smoothstep(.4, 1.2, distance(w, cameraPosition));
          gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
        }`,
      fragmentShader: "varying float vA; void main() { gl_FragColor = vec4(vec3(.62, .78, .85) * vA * .5, 1.); }",
    }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 7;
  }
  dispose() {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}

const QUAD = "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }";
/** Bloom, then one grading pass per half of the screen. */
export class Picture {
  scene: THREE.WebGLRenderTarget;
  private chain: THREE.WebGLRenderTarget[] = [];
  private quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  private stage = new THREE.Scene();
  private camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private down = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: null }, uStep: { value: new THREE.Vector2() }, uFirst: { value: 0 } }, vertexShader: QUAD, depthTest: false,
    fragmentShader: `uniform sampler2D uMap; uniform vec2 uStep; uniform float uFirst; varying vec2 vUv;
      vec3 t(vec2 o) { vec3 c = min(texture2D(uMap, vUv + o * uStep).rgb, vec3(24.)); if (uFirst > .5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(.55, 1.6, l); } return c; }
      void main() { gl_FragColor = vec4(t(vec2(0.)) * .28 + (t(vec2(1.)) + t(vec2(-1.)) + t(vec2(1., -1.)) + t(vec2(-1., 1.))) * .18, 1.); }`,
  });
  private up = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: null }, uStep: { value: new THREE.Vector2() } }, vertexShader: QUAD, depthTest: false, transparent: true, blending: THREE.AdditiveBlending,
    fragmentShader: `uniform sampler2D uMap; uniform vec2 uStep; varying vec2 vUv; vec3 t(vec2 o) { return texture2D(uMap, vUv + o * uStep).rgb; }
      void main() { gl_FragColor = vec4((t(vec2(0.)) * .25 + (t(vec2(1., 0.)) + t(vec2(-1., 0.)) + t(vec2(0., 1.)) + t(vec2(0., -1.))) * .125 + (t(vec2(1.)) + t(vec2(-1.)) + t(vec2(1., -1.)) + t(vec2(-1., 1.))) * .0625) * .8, 1.); }`,
  });
  grade = {
    uMap: { value: null as THREE.Texture | null }, uBloom: { value: null as THREE.Texture | null }, uFrom: { value: new THREE.Vector2() }, uSize: { value: new THREE.Vector2(1, 1) }, uTime: shared.uTime, uRipple: shared.uRipple,
    uFear: { value: 0 }, uUnder: { value: 0 }, uDark: { value: 0 }, uGrey: { value: 0 }, uSpirit: { value: 0 }, uShock: { value: 0 }, uExposure: { value: 1 }, uWhite: { value: 0 }, uCalm: { value: 0 }, uPulse: { value: 0 }, uAspect: { value: 1 },
  };
  private final = new THREE.ShaderMaterial({
    uniforms: this.grade, vertexShader: QUAD, depthTest: false,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap, uBloom, uRipple; uniform vec2 uFrom, uSize; uniform float uTime, uFear, uUnder, uDark, uGrey, uSpirit, uShock, uWhite, uExposure, uCalm, uPulse, uAspect; varying vec2 vUv;
      vec2 at(vec2 u) { return uFrom + clamp(u, vec2(.002), vec2(.998)) * uSize; }
      float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      vec3 aces(vec3 x) {
        x = mat3(.59719, .076, .0284, .35458, .90834, .13383, .04823, .01566, .83777) * x;
        x = (x * (x + .0245786) - .000090537) / (x * (.983729 * x + .4329510) + .238081);
        return clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * x, 0., 1.);
      }
      void main() {
        vec2 u = vUv, c = u - .5;
        float r = dot(c, c), wild = uFear * (1. - uCalm);
        if (uUnder > .01) u += (texture2D(uRipple, u * .55 + uTime * .03).rg - .5) * .028 * uUnder;
        u -= c * r * .12 * (wild * .7 + uShock);
        vec2 ca = c * (r * .012 + .0012 + wild * .007 * (.6 + .4 * uPulse) + uShock * .02);
        vec3 col = vec3(texture2D(uMap, at(u + ca)).r, texture2D(uMap, at(u)).g, texture2D(uMap, at(u - ca)).b);
        col += texture2D(uBloom, at(u)).rgb * .16;
        col *= uExposure;
        // Deep shadows lean to sea green, lights stay warm.
        float l = dot(col, vec3(.21, .72, .07));
        col = mix(col, col * vec3(.8, 1.06, 1.08), smoothstep(.35, 0., l) * .7);
        col = mix(col, vec3(l) * vec3(.62, .95, 1.1), uSpirit * .8);
        col = mix(col, vec3(l) * vec3(1.1, .55, .5), uGrey);
        col += vec3(.7, .9, 1.) * uShock * .5;
        col += vec3(1.3, 1.02, .66) * uWhite * exp(-r * 3. * max(0., 1. - uWhite)) * 1.6;
        float v = smoothstep(.62 - wild * .1 * uPulse, .1, r * (1.15 + wild * .7 + uGrey * .9 + uUnder * .3));
        col *= mix(.12, 1., v) * (1. - uDark);
        col = aces(col);
        col = pow(col, vec3(1. / 2.2));
        float g = h(vUv * vec2(921.7, 613.1) + fract(uTime * 7.13));
        col += (g - .5) * (.022 + wild * .035) * (1. - min(1., l) * .7);
        gl_FragColor = vec4(col, 1.);
      }`,
  });
  constructor(samples: number) {
    this.scene = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples, depthBuffer: true });
    for (let i = 0; i < 5; i++) this.chain.push(new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }));
    this.stage.add(this.quad);
    this.quad.frustumCulled = false;
  }
  resize(w: number, h: number, samples: number) {
    if (this.scene.samples !== samples) {
      this.scene.dispose();
      this.scene.samples = samples;
    }
    this.scene.setSize(w, h);
    this.chain.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))));
  }
  private pass(r: THREE.WebGLRenderer, m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) {
    this.quad.material = m;
    r.setRenderTarget(to);
    r.render(this.stage, this.camera);
  }
  bloom(r: THREE.WebGLRenderer) {
    r.autoClear = false;
    let from = this.scene;
    this.chain.forEach((t, i) => {
      this.down.uniforms.uMap.value = from.texture;
      this.down.uniforms.uStep.value.set(1 / from.width, 1 / from.height);
      this.down.uniforms.uFirst.value = i ? 0 : 1;
      this.pass(r, this.down, t);
      from = t;
    });
    for (let i = this.chain.length - 1; i > 0; i--) {
      this.up.uniforms.uMap.value = this.chain[i].texture;
      this.up.uniforms.uStep.value.set(1 / this.chain[i].width, 1 / this.chain[i].height);
      this.pass(r, this.up, this.chain[i - 1]);
    }
    this.grade.uMap.value = this.scene.texture;
    this.grade.uBloom.value = this.chain[0].texture;
  }
  finish(r: THREE.WebGLRenderer) {
    this.pass(r, this.final, null);
  }
  dispose() {
    this.scene.dispose();
    this.chain.forEach((t) => t.dispose());
    [this.down, this.up, this.final].forEach((m) => m.dispose());
    this.quad.geometry.dispose();
  }
}
