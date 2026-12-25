// From light to picture: bloom, shafts of light, one grading pass per view.
import * as THREE from "three";
import { scape } from "./scape";

const QUAD = "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }";
/** The buffers of one view. */
export class Canvas {
  scene: THREE.WebGLRenderTarget;
  chain: THREE.WebGLRenderTarget[] = [];
  shafts = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  constructor() {
    this.scene = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 0, depthBuffer: true });
    for (let i = 0; i < 5; i++) this.chain.push(new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }));
  }
  resize(w: number, h: number, samples: number) {
    if (this.scene.samples !== samples) {
      this.scene.dispose();
      this.scene.samples = samples;
    }
    if (this.scene.width === w && this.scene.height === h) return;
    this.scene.setSize(w, h);
    this.chain.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))));
    this.shafts.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2));
  }
  dispose() {
    [this.scene, this.shafts, ...this.chain].forEach((t) => t.dispose());
  }
}
/** How a view feels right now. */
export interface Mood {
  exposure: number;
  /** Wounded, 0..1; beats with the heart. */
  hurt: number;
  under: number;
  dark: number;
  grey: number;
  shock: number;
  cold: number;
  hot: number;
  white: number;
  /** The lamp on the screen, and how strong its shafts are. */
  sun: THREE.Vector3;
}
export const mood = (): Mood => ({ exposure: 1, hurt: 0, under: 0, dark: 0, grey: 0, shock: 0, cold: 0, hot: 0, white: 0, sun: new THREE.Vector3() });
export class Picture {
  bloomy = true;
  private quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  private stage = new THREE.Scene();
  private camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private down = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: null as THREE.Texture | null }, uStep: { value: new THREE.Vector2() }, uFirst: { value: 0 } }, vertexShader: QUAD, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D uMap; uniform vec2 uStep; uniform float uFirst; varying vec2 vUv;
      vec3 t(vec2 o) { vec3 c = clamp(texture2D(uMap, vUv + o * uStep).rgb, vec3(0.), vec3(24.)); if (uFirst > .5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(.9, 2.4, l); } return c; }
      void main() { gl_FragColor = vec4(t(vec2(0.)) * .28 + (t(vec2(1.)) + t(vec2(-1.)) + t(vec2(1., -1.)) + t(vec2(-1., 1.))) * .18, 1.); }`,
  });
  private up = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: null as THREE.Texture | null }, uStep: { value: new THREE.Vector2() } }, vertexShader: QUAD, depthTest: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending,
    fragmentShader: `uniform sampler2D uMap; uniform vec2 uStep; varying vec2 vUv; vec3 t(vec2 o) { return texture2D(uMap, vUv + o * uStep).rgb; }
      void main() { gl_FragColor = vec4((t(vec2(0.)) * .25 + (t(vec2(1., 0.)) + t(vec2(-1., 0.)) + t(vec2(0., 1.)) + t(vec2(0., -1.))) * .125 + (t(vec2(1.)) + t(vec2(-1.)) + t(vec2(1., -1.)) + t(vec2(-1., 1.))) * .0625) * .8, 1.); }`,
  });
  private ray = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: null as THREE.Texture | null }, uSun: { value: new THREE.Vector3() }, uTint: scape.uSunTint, uTime: scape.uTime }, vertexShader: QUAD, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D uMap; uniform vec3 uSun, uTint; uniform float uTime; varying vec2 vUv;
      void main() { vec2 s = (uSun.xy - vUv) * .72 / 26., u = vUv + s * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))); float k = 1., sum = 0.;
        for (int i = 0; i < 26; i++) { vec3 c = texture2D(uMap, u).rgb; sum += smoothstep(1.1, 3.2, max(c.r, max(c.g, c.b))) * k; k *= .955; u += s; }
        gl_FragColor = vec4(uTint * sum / 26. * uSun.z, 1.); }`,
  });
  private grade = {
    uMap: { value: null as THREE.Texture | null }, uBloom: { value: null as THREE.Texture | null }, uShafts: { value: null as THREE.Texture | null }, uTime: scape.uTime, uRipple: scape.uRipple, uTexel: { value: new THREE.Vector2() },
    uHurt: { value: 0 }, uUnder: { value: 0 }, uDark: { value: 0 }, uGrey: { value: 0 }, uShock: { value: 0 }, uCold: { value: 0 }, uHot: { value: 0 }, uWhite: { value: 0 }, uExposure: { value: 1 }, uGlow: { value: 1 }, uBright: { value: 1 },
  };
  private final = new THREE.ShaderMaterial({
    uniforms: this.grade, vertexShader: QUAD, depthTest: false, depthWrite: false,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap, uBloom, uShafts, uRipple; uniform vec2 uTexel; uniform float uTime, uHurt, uUnder, uDark, uGrey, uShock, uCold, uHot, uWhite, uExposure, uGlow, uBright; varying vec2 vUv;
      float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      vec3 aces(vec3 x) {
        x = mat3(.59719, .076, .0284, .35458, .90834, .13383, .04823, .01566, .83777) * x;
        x = (x * (x + .0245786) - .000090537) / (x * (.983729 * x + .4329510) + .238081);
        return clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * x, 0., 1.);
      }
      void main() {
        vec2 u = vUv, c = u - .5;
        float r = dot(c, c);
        if (uUnder > .01) u += (texture2D(uRipple, u * .5 + uTime * .03).rg - .5) * .022 * uUnder;
        if (uHot > .01) u.x += (texture2D(uRipple, vec2(u.x * 1.4, u.y * .8 - uTime * .12)).r - .5) * .006 * uHot * smoothstep(.75, .3, u.y);
        vec2 ca = c * (r * .006 + uHurt * .006 + uShock * .02);
        u = clamp(u, vec2(.001), vec2(.999));
        vec3 col = vec3(texture2D(uMap, u + ca).r, texture2D(uMap, u).g, texture2D(uMap, u - ca).b);
        // A touch of sharpness: resolution may be lower than the screen's.
        vec3 soft = texture2D(uMap, u + uTexel).rgb + texture2D(uMap, u - uTexel).rgb;
        col = max(vec3(0.), col + clamp(col - soft * .5, vec3(-.25), vec3(.25)) * .35);
        col += texture2D(uBloom, u).rgb * .13 * uGlow + texture2D(uShafts, u).rgb;
        col *= uExposure * uBright;
        float l = dot(col, vec3(.21, .72, .07));
        // Shadows lean to teal, light to amber.
        col = mix(col, col * vec3(.86, 1.02, 1.1), smoothstep(.4, 0., l) * .65);
        col = mix(col, col * vec3(1.05, 1.01, .93), smoothstep(.3, 1.4, l) * .7);
        col = mix(vec3(l), col, 1.1);
        col = mix(col, vec3(l) * vec3(1.15, .62, .55), uGrey * .85);
        col *= mix(vec3(1.), vec3(.8, .95, 1.18), uCold * .6);
        col *= mix(vec3(1.), vec3(1.14, 1., .82), uHot * .6);
        col += vec3(.7, .9, 1.) * uShock * .4 + vec3(1., .95, .85) * uWhite;
        float v = smoothstep(.72, .12, r * (1. + uHurt * .9 + uGrey * .7));
        col *= mix(mix(vec3(.45), vec3(.42, .06, .04), min(1., uHurt)), vec3(1.), v) * (1. - uDark);
        // Frost creeps in from the corners.
        float ice = smoothstep(.16, .5, r * (.8 + uCold * .9) + (texture2D(uRipple, vUv * 2.3).b - .5) * .3) * uCold;
        col = mix(col, vec3(.75, .88, 1.) * (.25 + l), ice * .55);
        col = pow(aces(col * .92), vec3(1. / 2.2));
        col += (h(vUv * vec2(921.7, 613.1) + fract(uTime * 7.13)) - .5) * .014;
        gl_FragColor = vec4(col, 1.);
      }`,
  });
  constructor() {
    this.stage.add(this.quad);
    this.stage.matrixWorldAutoUpdate = false;
    this.quad.frustumCulled = false;
  }
  set bright(v: number) {
    this.grade.uBright.value = v;
  }
  private pass(r: THREE.WebGLRenderer, m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) {
    this.quad.material = m;
    r.setRenderTarget(to);
    r.render(this.stage, this.camera);
  }
  /** Develops a view into a rectangle of the screen, in pixels from the bottom left. */
  develop(r: THREE.WebGLRenderer, c: Canvas, m: Mood, box: { x: number; y: number; w: number; h: number }) {
    r.autoClear = false;
    const g = this.grade;
    if (this.bloomy) {
      let from = c.scene;
      c.chain.forEach((t, i) => {
        this.down.uniforms.uMap.value = from.texture;
        this.down.uniforms.uStep.value.set(1 / from.width, 1 / from.height);
        this.down.uniforms.uFirst.value = i ? 0 : 1;
        this.pass(r, this.down, t);
        from = t;
      });
      for (let i = c.chain.length - 1; i > 0; i--) {
        this.up.uniforms.uMap.value = c.chain[i].texture;
        this.up.uniforms.uStep.value.set(1 / c.chain[i].width, 1 / c.chain[i].height);
        this.pass(r, this.up, c.chain[i - 1]);
      }
      this.ray.uniforms.uMap.value = c.chain[1].texture;
      this.ray.uniforms.uSun.value.copy(m.sun);
      if (m.sun.z > 0.01) this.pass(r, this.ray, c.shafts);
      else {
        r.setRenderTarget(c.shafts);
        r.setClearColor(0, 1);
        r.clear();
      }
    }
    g.uGlow.value = this.bloomy ? 1 : 0;
    g.uMap.value = c.scene.texture;
    g.uBloom.value = c.chain[0].texture;
    g.uShafts.value = c.shafts.texture;
    g.uTexel.value.set(1 / c.scene.width, 1 / c.scene.height);
    Object.assign(g.uHurt, { value: m.hurt });
    g.uUnder.value = m.under;
    g.uDark.value = m.dark;
    g.uGrey.value = m.grey;
    g.uShock.value = m.shock;
    g.uCold.value = m.cold;
    g.uHot.value = m.hot;
    g.uWhite.value = m.white;
    g.uExposure.value = m.exposure;
    r.setRenderTarget(null);
    r.setViewport(box.x, box.y, box.w, box.h);
    r.setScissor(box.x, box.y, box.w, box.h);
    r.setScissorTest(true);
    this.quad.material = this.final;
    r.render(this.stage, this.camera);
    r.setScissorTest(false);
    r.autoClear = true;
  }
  dispose() {
    [this.down, this.up, this.ray, this.final].forEach((m) => m.dispose());
    this.quad.geometry.dispose();
  }
}
