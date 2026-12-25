// Fires: a few tongues of light per hearth, all in one draw.
import * as THREE from "three";
import { HAZE, hazeUniforms, scape } from "./scape";

export class Flames {
  readonly mesh: THREE.Mesh;
  private at: THREE.InstancedBufferAttribute;
  private n = 0;
  readonly most = 48;
  constructor() {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.at = new THREE.InstancedBufferAttribute(new Float32Array(this.most * 4), 4);
    this.at.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute("aAt", this.at);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { ...hazeUniforms(), uMist: scape.uMist, uWind: scape.uWind }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: /* glsl */ `
        attribute vec4 aAt; uniform vec3 uWind; uniform float uTime; varying vec2 vUv; varying vec3 vWorld; varying float vSeed;
        void main() {
          vec3 side = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0]));
          vec3 w = aAt.xyz + side * position.x * aAt.w * .62 + vec3(0., position.y * aAt.w * 1.75 - .06 * aAt.w, 0.);
          w += uWind * position.y * position.y * aAt.w * .35;
          // A little towards the eye, so that logs do not cut it.
          w += normalize(cameraPosition - w) * aAt.w * .16;
          vUv = position.xy; vWorld = w; vSeed = fract(aAt.x * 3.17 + aAt.z * 1.31) * 9.;
          gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
        }`,
      fragmentShader: /* glsl */ `
        ${HAZE}
        uniform sampler2D uMist; varying vec2 vUv; varying vec3 vWorld; varying float vSeed;
        void main() {
          float t = uTime + vSeed, y = vUv.y;
          float n = texture2D(uMist, vec2(vUv.x * .22 + vSeed, y * .3 - t * .55)).b * .65 + texture2D(uMist, vec2(vUv.x * .5 - vSeed, y * .6 - t * .95)).a * .35;
          float x = vUv.x + (n - .5) * y * 1.5, wide = (1. - y) * (.35 + .55 * smoothstep(0., .22, y));
          float body = smoothstep(wide, wide * .15, abs(x)) * smoothstep(1., .35, y + (n - .5) * .9) * smoothstep(0., .06, y);
          float heat = clamp(body * (1.25 - y * .8) + (n - .45) * .5, 0., 1.);
          vec3 c = mix(vec3(.9, .12, .02), vec3(1., .46, .1), smoothstep(.15, .5, heat));
          c = mix(c, vec3(1., .85, .5), smoothstep(.55, .95, heat));
          float a = body * smoothstep(.05, .3, heat);
          if (a < .01) discard;
          float air = 1. - airBetween(cameraPosition, vWorld);
          gl_FragColor = vec4(c * a * 3.1 * air, a * .35);
        }`,
    }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 9;
  }
  clear() {
    this.n = 0;
  }
  add(x: number, y: number, z: number, size: number) {
    if (this.n < this.most) this.at.setXYZW(this.n++, x, y, z, size);
  }
  flush() {
    (this.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    this.at.needsUpdate = true;
  }
  dispose() {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}
