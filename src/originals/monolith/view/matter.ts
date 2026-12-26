// The surfaces of the world. One lit shader with a few dialects: objects, bodies,
// plants, built blocks and ground. They share light, shadows, rain and haze.
import * as THREE from "three";
import { SKIN, SKIN_GLOW, SKIN_HEAD, type Paints } from "./skin";
import grainUrl from "../../mortes-eaux/assets/grain.webp?url";
import rippleUrl from "../../mortes-eaux/assets/water-relief.webp?url";
import leavesUrl from "../assets/leaves.webp?url";
import { EDGES, HALLS } from "../world/land";
import { hash } from "../world/noise";
import { HAZE, scape } from "./scape";

const files = import.meta.glob("../assets/*.webp", { query: "?url", import: "default", eager: true }) as Record<string, string>;
/** Painted surfaces, in the order of the texture array, and the metres one repeat covers. */
export const SURFACES = { grass: 3.2, soil: 3, rock: 5, gravel: 4.2, mud: 4.5, moss: 2.2, concrete: 5, slab: 4.5, metal: 3, rust: 3.4, bark: 1.6 } as const;
export type Surface = keyof typeof SURFACES;
const NAMES = Object.keys(SURFACES) as Surface[];
export const layerOf = (s: Surface) => NAMES.indexOf(s);

const image = async (url: string) => {
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
};
const pixels = (img: HTMLImageElement, size: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, size, size);
  return g.getImageData(0, 0, size, size);
};
const finish = <T extends THREE.Texture>(t: T, anisotropy = 4) => {
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = anisotropy;
  t.needsUpdate = true;
  return t;
};
async function layers(suffix: string, srgb: boolean, size: number) {
  const data = new Uint8Array(size * size * 4 * NAMES.length);
  await Promise.all(NAMES.map(async (n, i) => data.set(pixels(await image(files[`../assets/${n}${suffix}.webp`]), size).data, i * size * size * 4)));
  const t = new THREE.DataArrayTexture(data, size, size, NAMES.length);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  return finish(t, 8);
}
/** Leaves keep their density when they shrink: each mip is made by hand. */
function foliage(img: HTMLImageElement) {
  const size = 1024, mips: { data: Uint8Array; width: number; height: number }[] = [];
  let from = new Uint8Array(pixels(img, size).data);
  for (let n = size; n >= 1; n >>= 1) {
    mips.push({ data: from, width: n, height: n });
    if (n === 1) break;
    const h = n >> 1, to = new Uint8Array(h * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < h; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (const k of [0, 4, n * 4, n * 4 + 4]) {
        const o = (y * 2 * n + x * 2) * 4 + k, w = from[o + 3] + 4;
        r += from[o] * w;
        g += from[o + 1] * w;
        b += from[o + 2] * w;
        a += w;
      }
      const o = (y * h + x) * 4;
      to[o] = r / a;
      to[o + 1] = g / a;
      to[o + 2] = b / a;
      to[o + 3] = Math.min(255, ((a - 16) / 4) * (n > 32 ? 1.12 : 1));
    }
    from = to;
  }
  const t = new THREE.DataTexture(mips[0].data, size, size, THREE.RGBAFormat);
  t.mipmaps = mips;
  t.colorSpace = THREE.SRGBColorSpace;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = false;
  t.anisotropy = 4;
  // Rows are stored from the top: the shader turns v around.
  t.needsUpdate = true;
  return t;
}
/** Four soft noises that repeat without a seam: two broad ones, a finer one, a billowing one. */
function mist(n = 256) {
  const data = new Uint8Array(n * n * 4), lattice = (seed: number, size: number) => Float32Array.from({ length: size * size }, (_, i) => hash(i, seed, size));
  const layer = (seed: number, first: number, octaves: number, billow: boolean) => {
    const out = new Float32Array(n * n);
    let size = first, amp = 1, sum = 0;
    for (let o = 0; o < octaves; o++) {
      const g = lattice(seed + o * 7, size);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const u = (x / n) * size, v = (y / n) * size, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, a = fu * fu * (3 - 2 * fu), b = fv * fv * (3 - 2 * fv), i1 = (i + 1) % size, j1 = (j + 1) % size;
        const k = (g[j * size + i] * (1 - a) + g[j * size + i1] * a) * (1 - b) + (g[j1 * size + i] * (1 - a) + g[j1 * size + i1] * a) * b;
        out[y * n + x] += (billow ? 1 - Math.abs(k * 2 - 1) : k) * amp;
      }
      sum += amp;
      amp *= 0.52;
      size *= 2;
    }
    let lo = Infinity, hi = -Infinity;
    for (const v of out) {
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
    void sum;
    return out.map((v) => ((v - lo) / (hi - lo)) * 255);
  };
  [layer(3, 4, 6, false), layer(11, 4, 6, false), layer(29, 8, 5, false), layer(53, 5, 5, true)].forEach((l, c) => {
    for (let i = 0; i < n * n; i++) data[i * 4 + c] = l[i];
  });
  return finish(new THREE.DataTexture(data, n, n, THREE.RGBAFormat));
}
let loaded = 0;
/** Loads every surface once; `size` drops to 512 on modest machines. */
export async function loadSurfaces(size: number) {
  if (loaded === size) return;
  const [albedo, relief, grain, ripple, leaves] = await Promise.all([layers("", true, size), layers("-relief", false, size), image(grainUrl), image(rippleUrl), image(leavesUrl)]);
  // The grain image holds four grey tiles: one per channel.
  const n = 512, sheet = pixels(grain, n * 2).data, packed = new Uint8Array(n * n * 4);
  for (let c = 0; c < 4; c++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) packed[(y * n + x) * 4 + c] = sheet[((y + (c >> 1) * n) * n * 2 + x + (c % 2) * n) * 4];
  scape.uAlbedo.value?.dispose();
  scape.uRelief.value?.dispose();
  scape.uAlbedo.value = albedo;
  scape.uRelief.value = relief;
  scape.uGrain.value ??= finish(new THREE.DataTexture(packed, n, n, THREE.RGBAFormat));
  scape.uRipple.value ??= finish(new THREE.Texture(ripple));
  scape.uMist.value ??= mist();
  scape.uLeaves.value ??= foliage(leaves);
  loaded = size;
}

/** Three suns per view: close shadows, far shadows, and the sky seen from above. */
const SUNS = /* glsl */ `
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
  vec3 shade = suns();
  directLight.direction = directionalLights[0].direction;
  directLight.color = directionalLights[0].color * shade.x * cloudShade(vWorld);
  directLight.visible = true;
  RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
  THROUGH
#endif
`;
const FROM = "#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )", UNTIL = "#if ( NUM_RECT_AREA_LIGHTS > 0 )";
function lights(through: string) {
  const chunk = THREE.ShaderChunk.lights_fragment_begin, a = chunk.indexOf(FROM), b = chunk.indexOf(UNTIL);
  return chunk.slice(0, a) + SUNS.replace("THROUGH", through) + chunk.slice(b);
}
const SHADE = /* glsl */ `
float tapDepth(sampler2D m, vec2 uv, float z) { return step(z, unpackRGBAToDepth(texture2D(m, uv))); }
/** Nine taps weighted like a tent. */
float softShade(sampler2D m, vec3 c, float n) {
  vec2 p = c.xy * n - .5, f = fract(p), b = (floor(p) + .5) / n;
  float e = 1. / n;
  vec3 wx = vec3(1. - f.x, 1., f.x), wy = vec3(1. - f.y, 1., f.y);
  float s = 0.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) s += tapDepth(m, b + vec2(float(i) + step(.5, f.x) * 0., float(j)) * e + e * 0., c.z) * wx[i + 1] * wy[j + 1];
  return s * .25;
}
vec3 suns() {
  #if NUM_DIR_LIGHT_SHADOWS > 2
    vec3 c0 = vDirectionalShadowCoord[0].xyz, c1 = vDirectionalShadowCoord[1].xyz, c2 = vDirectionalShadowCoord[2].xyz;
    vec2 e0 = abs(c0.xy - .5), e1 = abs(c1.xy - .5), e2 = abs(c2.xy - .5);
    float m0 = max(e0.x, e0.y), m1 = max(e1.x, e1.y), m2 = max(e2.x, e2.y);
    float far = m1 < .495 && c1.z < 1. ? softShade(directionalShadowMap[1], c1 - vec3(0., 0., directionalLightShadows[1].shadowBias), directionalLightShadows[1].shadowMapSize.x) : 1.;
    float near = m0 < .495 && c0.z < 1. ? softShade(directionalShadowMap[0], c0 - vec3(0., 0., directionalLightShadows[0].shadowBias), directionalLightShadows[0].shadowMapSize.x) : far;
    float sun = mix(near, far, smoothstep(.4, .49, m0));
    // Open sky overhead: ambient light and rain both ask.
    float sky = 1.;
    if (m2 < .49 && c2.z < 1.) {
      sky = 0.;
      float a = vWorld.x * 3.1 + vWorld.z * 1.7;
      for (int i = 0; i < 8; i++) { float t = float(i) * .785 + a * 0., q = (float(i % 2) * .62 + .5) * .018; sky += tapDepth(directionalShadowMap[2], c2.xy + vec2(cos(t), sin(t)) * q, c2.z - directionalLightShadows[2].shadowBias); }
      sky = mix(sky / 8., 1., smoothstep(.4, .49, m2));
    }
    return vec3(sun, sky, 1.);
  #else
    return vec3(1.);
  #endif
}
uniform float uClouds;
/** Clouds pass between the lamp and the ground. */
float cloudShade(vec3 w) {
  vec2 p = w.xz - uSun.xz / max(.3, uSun.y) * w.y;
  float n = texture2D(uMist, p * .0011 + uTime * vec2(.0009, .0005)).r * .62 + texture2D(uMist, p * .0031 - uTime * vec2(.0011, .0014)).g * .38;
  return mix(1., .34, smoothstep(.62 - uClouds * .3, .82 - uClouds * .3, n) * min(1., uClouds * 1.6));
}`;
const BEND = /* glsl */ `
vec3 bend(vec3 n, vec2 slope, vec2 uv) {
  vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition);
  vec2 ux = dFdx(uv), uy = dFdy(uv);
  vec3 a = cross(py, n), b = cross(n, px), t = a * ux.x + b * uy.x, s = a * ux.y + b * uy.y;
  float m = inversesqrt(max(1e-12, max(dot(t, t), dot(s, s))));
  return normalize(t * m * slope.x + s * m * slope.y + n);
}`;
/** The wind bends what is thin and high; feet push the grass aside. */
export const SWAY = /* glsl */ `
uniform float uTime; uniform vec3 uWind;
vec3 sway(vec3 root, vec3 p, float supple, float flutter) {
  float speed = length(uWind.xy);
  vec2 d = speed > .001 ? uWind.xy / speed : vec2(1., 0.);
  float at = dot(root.xz, d) * .06 - uTime * (.7 + speed * 1.6), g = .55 + .45 * sin(at) + .3 * sin(at * 2.7 + root.x * .1);
  float lean = supple * p.y * p.y * (speed * (.35 + g) + .05 * sin(uTime * 1.1 + root.x));
  vec3 o = vec3(d.x * lean, -lean * lean * .5 / max(1., p.y), d.y * lean);
  o += flutter * vec3(sin(uTime * 3.1 + p.x * 4. + root.z), sin(uTime * 2.7 + p.z * 5. + root.x) * .6, cos(uTime * 3.4 + p.y * 4.)) * (.25 + speed * 1.3);
  return o;
}`;

type Kind = "thing" | "body" | "folk" | "flora" | "block" | "ground" | "grass";
export interface Costume {
  suit: { value: THREE.Color };
  skin: { value: THREE.Color };
  hair: { value: THREE.Color };
  /** A flash when hurt, and the red of a machine that woke up. */
  sore: { value: number };
  alarm: { value: THREE.Color };
  /** Share of the glowing parts that still shines. */
  spark: { value: number };
  fade: { value: number };
  /** 0..1: metal that comes back from the fire. */
  heat: { value: number };
  /** More than 0: not a body, only what remains of one. */
  ghost: { value: number };
}
/** A costume, and everything drawn on the one who wears it. */
export type Dressed = Costume & { paints?: Paints };
export const costume = (suit = "#ffffff", skin = "#ffffff", hair = "#ffffff"): Costume => ({ suit: { value: new THREE.Color(suit) }, skin: { value: new THREE.Color(skin) }, hair: { value: new THREE.Color(hair) }, sore: { value: 0 }, alarm: { value: new THREE.Color(1, 1, 1) }, spark: { value: 1 }, fade: { value: 0 }, heat: { value: 0 }, ghost: { value: 0 } });
/** Distances at which a crowd of plants appears and leaves, for this set. */
export interface Band {
  value: THREE.Vector4;
}
export interface MatterOptions extends THREE.MeshStandardMaterialParameters {
  look?: Dressed;
  band?: Band;
  supple?: number;
}

const PLANT = /* glsl */ `
  vec3 root = vec3(0.), offset = vec3(0.);
  mat3 turned = mat3(modelMatrix);
  #ifdef USE_INSTANCING
    root = (modelMatrix * instanceMatrix[3]).xyz;
    turned = turned * mat3(instanceMatrix);
  #else
    root = modelMatrix[3].xyz;
  #endif
  float scaled = dot(turned[0], turned[0]);
  offset = sway(root, turned * position, uSupple, fx.w > .8 ? (1. - uv.y * 0.) * .035 : 0.);
  transformed += transpose(turned) * offset / scaled;`;
const FADE = /* glsl */ `
float dither(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }`;

const VERTEX: Record<Kind, [head: string, body: string]> = {
  thing: ["", ""],
  body: ["", ""],
  folk: ["attribute vec3 rest; varying vec3 vRest;", "vRest = rest;"],
  flora: [`${SWAY}\nuniform float uSupple; uniform vec4 uBand; varying float vSeen; varying float vWhim;`, `${PLANT}
    float away = distance(root.xz, cameraPosition.xz);
    vSeen = smoothstep(uBand.x, uBand.y, away) * (1. - smoothstep(uBand.z, uBand.w, away));
    vWhim = fract(sin(dot(root.xz, vec2(12.9, 78.2))) * 437.5);`],
  block: ["attribute vec3 cube; attribute vec4 size; varying vec3 vCube; varying vec4 vSize; varying vec3 vFace;", "vCube = cube; vSize = size; vFace = cube / size.xyz;"],
  grass: [`${SWAY}
attribute vec4 blade; attribute vec4 spot; attribute vec4 way; uniform vec4 uFeet[6]; uniform vec2 uReach; varying vec3 vTone; varying vec2 vBlade;`, `
    float away = distance(spot.xz, cameraPosition.xz), turn = fract(sin(dot(spot.xz, vec2(12.9, 78.2))) * 437.5) * 6.283, ct = cos(turn), st = sin(turn);
    float grown = spot.w * (1. - smoothstep(uReach.x, uReach.y, away)) * step(blade.w * .5 - .5, way.w * 4.);
    // What would stand right in front of the lens lies down: petals first, then blades.
    float lens = distance(cameraPosition, spot.xyz + vec3(0., .6 * spot.w, 0.));
    grown *= blade.w > 1.5 ? smoothstep(1.3, 2.6, lens) : (.12 + .88 * smoothstep(1.1, 4.4, lens)) * smoothstep(.45, 1., lens);
    float inBloom = step(.02, way.w);
    if (blade.w > 1.5) grown *= inBloom;
    // Far tufts are fewer but wider.
    vec3 local = vec3(position.x * ct - position.z * st, position.y, position.x * st + position.z * ct) * grown;
    if (blade.w > .5 && blade.w < 1.5) local.y *= 1. + inBloom * .0;
    local.xz *= 1. + smoothstep(12., 34., away) * .8;
    vec3 push = vec3(0.);
    for (int i = 0; i < 6; i++) {
      vec3 e = spot.xyz - uFeet[i].xyz; float d = length(e.xz), k = (1. - smoothstep(uFeet[i].w * .3, uFeet[i].w, d)) * step(abs(e.y), 1.6);
      push += vec3(e.x / (d + .02), -.9, e.z / (d + .02)) * k * local.y * .75;
    }
    local += push + sway(spot.xyz, vec3(local.x, local.y * 1.6, local.z), .34, blade.x * .02);
    transformed = spot.xyz + local;
    vBlade = vec2(blade.x, way.w);
    vec3 hue = pow(way.rgb, vec3(2.2));
    vec3 petal = way.w < .25 ? vec3(.95, .93, .82) : way.w < .4 ? vec3(.96, .72, .16) : way.w < .55 ? vec3(.38, .4, .9) : way.w < .7 ? vec3(.92, .36, .2) : vec3(.8, .55, .88);
    vTone = blade.w > 1.5 ? mix(vec3(.75, .5, .08), petal, blade.y) : hue * mix(.3, 1.02, blade.x) * (.82 + .36 * blade.z);`],
  ground: ["attribute vec4 mixA; attribute vec4 mixB; varying vec4 vMixA; varying vec4 vMixB;", "vMixA = mixA; vMixB = mixB;"],
};
const GRAIN = /* glsl */ `
  float rough = vFx.x, metal = vFx.y, glow = vFx.z, code = floor(vFx.w * 8. + .5);
  vec2 slope = vec2(0.), at = vMetres;
  vec3 base = vTint.rgb;
  if (code > .5 && code < 5.5 && glow < .3) {
    vec4 mask = code < 1.5 || (code > 4.5 && glow > .08 && glow < .17) ? vec4(1., 0., 0., 0.) : code < 2.5 || code > 4.5 ? vec4(0., 1., 0., 0.) : code < 3.5 ? vec4(0., 0., 1., 0.) : vec4(0., 0., 0., 1.);
    vec2 k = vMetres * (mask.y > .5 ? 1.9 : 1.1);
    float h = dot(texture2D(uGrain, k), mask), e = 1.6 / 512.;
    slope = vec2(h - dot(texture2D(uGrain, k + vec2(e, 0.)), mask), h - dot(texture2D(uGrain, k + vec2(0., e)), mask)) * (mask.y > .5 ? 1.1 : mask.w > .5 ? .4 : mask.x > .5 ? .8 : 1.4);
    base *= mix(1., .4 + 1.2 * h, mask.w > .5 ? .45 : .7);
    rough = clamp(rough + (h - .5) * .3, .05, 1.);
  }`;
const HOT = /* glsl */ `
  if (uHeat > .01) {
    // The plates only redden; what burns is the net of cracks between them.
    float a = texture2D(uMist, vMetres * .23).a, b = texture2D(uMist, vMetres * .55 + .3).b, facing = abs(normalize(vViewPosition).z * normal.z + .15);
    float crack = 1. - smoothstep(0., .035 + .075 * uHeat, abs(a - .5 + (b - .5) * .35)), patch3 = smoothstep(1.12 - uHeat * .55, 1.4 - uHeat * .4, a + b * .5);
    vec3 fire = vec3(.42, .035, .004) * uHeat * uHeat * (.35 + .65 * facing) + vec3(2.5, .62, .09) * crack * uHeat + vec3(1.5, .33, .04) * patch3 * uHeat;
    totalEmissiveRadiance += fire * (.85 + .15 * sin(uTime * 3. + a * 20.));
  }`;
/** Where the sea begins, and where the snow does. */
const SEA = EDGES[3].toFixed(1), SNOW = EDGES[4].toFixed(1);
/** Snow on whatever looks up, frost on the rest. */
const SNOWED = /* glsl */ `
  if (vWorld.z < ${SNOW}) {
    float up = inverseTransformDirection(normal, viewMatrix).y, n = texture2D(uMist, vWorld.xz * .11 + vWorld.y * .05).b, lies = smoothstep(.5, .78, up + (n - .5) * .35);
    base = mix(base, vec3(.8, .87, .95), lies * .92);
    base = mix(base, vec3(.62, .72, .82), smoothstep(.45, .8, texture2D(uMist, vWorld.xy * .13 + vWorld.z * .1).b) * .22 * (1. - lies));
    rough = mix(rough, .82, lies); metal *= 1. - lies; glow *= 1. - lies * .8;
  }`;
const RAINED = /* glsl */ `
  float open = suns().y, wet = uWet * open * (.35 + .65 * smoothstep(-.2, .7, inverseTransformDirection(normal, viewMatrix).y));
  base *= mix(1., .58, wet * (1. - metal * .7));
  rough = mix(rough, min(rough, .2 + rough * .3), wet);`;
const SURFACE: Record<Kind, string> = {
  thing: GRAIN + SNOWED,
  body: `${GRAIN}
    if (uFade > 0. && texture2D(uGrain, vMetres * 1.7).b < uFade * 1.1) discard;
    if (code > 4.5 && code < 5.5) base *= uSuit;
    else if (code > 5.5 && code < 6.5) base *= uSkin;
    else if (code > 6.5) base *= uHair;`,
  folk: `${GRAIN}\n${SKIN}`,
  flora: /* glsl */ `
    if (vSeen < 1.) { float d0 = dither(gl_FragCoord.xy); if ((uBand.x > 0. ? 1. - d0 : d0) > vSeen) discard; }
    float rough = vFx.x, metal = 0., glow = 0., code = floor(vFx.w * 8. + .5);
    vec2 slope = vec2(0.), at = vMetres;
    vec3 base = vTint.rgb;
    bool leafy = code > 6.5;
    if (leafy) {
      vec4 leaf = texture2D(uLeaves, vec2(vMetres.x, 1. - vMetres.y));
      if (leaf.a < .42) discard;
      base *= leaf.rgb * mix(vec3(1.35, 1.5, 1.3), vec3(1.95, 1.75, 1.3), vWhim);
      base = mix(base, vec3(dot(base, vec3(.4, .5, .1))) * uSeason, uSeasonal);
      if (vWorld.z < ${SNOW}) base = mix(base, vec3(dot(base, vec3(.35, .5, .15))) * vec3(.82, 1.02, 1.1), .62);
      glow = vFx.z;
    } else if (code > .5 && code < 1.5) {
      at = vMetres / 1.6;
      base *= texture(uAlbedo, vec3(at, ${layerOf("bark")}.)).rgb * 6.;
      vec3 r = texture(uRelief, vec3(at, ${layerOf("bark")}.)).rgb;
      slope = (r.xy * 2. - 1.) * 1.1;
      rough = r.z;
    }`,
  grass: /* glsl */ `
    float rough = .78, metal = 0., glow = 0.;
    vec2 slope = vec2(0.), at = vWorld.xz;
    float broad = texture2D(uMist, vWorld.xz * .0045).r, patch2 = texture2D(uMist, vWorld.xz * .017).g;
    vec3 base = vTone * mix(vec3(.72, .8, .62), vec3(1.28, 1.14, .92), broad * .7 + patch2 * .4);
    base = mix(base, vec3(dot(base, vec3(.35, .55, .1))) * uSeason, uSeasonal * .8);`,
  block: /* glsl */ `
    vec3 half3 = vSize.xyz;
    int layer = int(vSize.w + .5);
    float glow = 0., metal = 0., rough = .9;
    vec3 af = abs(vFace), face = af.y >= max(af.x, af.z) ? vec3(0., 1., 0.) : af.x >= af.z ? vec3(1., 0., 0.) : vec3(0., 0., 1.);
    // Every side has its own metres; planks always lie flat.
    vec2 metres = face.y > .5 ? vCube.xz : face.x > .5 ? vec2(vCube.z, vCube.y) : vec2(vCube.x, vCube.y), reach = face.y > .5 ? half3.xz : face.x > .5 ? vec2(half3.z, half3.y) : half3.xy;
    vec2 seed = fract(half3.xy * 3.17 + half3.zx * 1.31);
    int shown = layer < 4 ? ${layerOf("concrete")} + layer : ${layerOf("slab")};
    vec2 at = metres / SPANS[shown] + seed;
    float far = length(vViewPosition), dull = smoothstep(25., 160., far) * 4.;
    vec4 tex = texture(uAlbedo, vec3(at, float(shown)), dull);
    vec3 rel = texture(uRelief, vec3(at, float(shown))).rgb;
    vec3 base = tex.rgb;
    vec2 slope = (rel.xy * 2. - 1.) * .9;
    rough = rel.z;
    vec2 world = face.y > .5 ? vWorld.xz : vec2(metres.x + seed.x * 80., vWorld.y);
    float broad = texture2D(uMist, world * .011).r, mid = texture2D(uMist, world * vec2(.07, .045)).g;
    vec2 rim = reach - abs(metres);
    float edge = min(rim.x, rim.y), chip = texture2D(uGrain, metres * .7 + seed).b;
    if (layer < 2) {
      base *= .72 + .5 * broad;
      if (layer == 0) {
        // Shuttering: panels, and the four holes that held each one.
        vec2 panel = vec2(2.4, 1.2), cell = fract(metres / panel + seed) * panel, side = min(cell, panel - cell);
        float line = 1. - smoothstep(0., .012 + far * .0008, min(side.x, side.y));
        float hole = 1. - smoothstep(.028, .04 + far * .001, length(side - vec2(.42, .3)));
        float seen = smoothstep(70., 20., far) * step(face.y, .5);
        base *= 1. - (line * .4 + hole * .6) * seen;
      }
      // What a thousand years of water draws under every ledge.
      float drop = (half3.y - vCube.y), streak = texture2D(uMist, vec2(metres.x * .16 + seed.x, metres.y * .006)).b * .75 + texture2D(uMist, vec2(metres.x * .5, metres.y * .02)).b * .4;
      base *= mix(1., .4, smoothstep(.5, .85, streak) * (.25 + .75 * exp(-drop * .13)) * step(face.y, .5));
      base = mix(base, vec3(.34, .19, .1) * (.6 + tex.r), smoothstep(.6, .8, mid) * smoothstep(.5, .75, broad) * .5 * step(face.y, .5));
    } else metal = layer == 2 || layer == 3 ? .35 : 0.;
    // Edges wear bright, then break.
    float worn = 1. - smoothstep(.0, .05 + chip * .09, edge);
    base = mix(base, base * 1.35 + .03, worn * .55 * smoothstep(120., 10., far));
    vec2 round2 = vec2(rim.x < .07 ? sign(metres.x) * (1. - rim.x / .07) : 0., rim.y < .07 ? sign(metres.y) * (1. - rim.y / .07) : 0.);
    slope += round2 * vec2(1., 1.) * .8;
    // Moss sits on what is flat, damp or close to the ground.
    float up = inverseTransformDirection(normal, viewMatrix).y;
    float damp = smoothstep(.62, .95, mid * .5 + broad * .4 + max(0., up) * .3 - max(0., -up) * .5 + smoothstep(3., 0., half3.y + vCube.y) * .13 * step(face.y, .5) - (layer > 1 ? .2 : 0.));
    if (damp > .02 && layer < 4) {
      vec4 moss = texture(uAlbedo, vec3(world * .45, ${layerOf("moss")}.));
      float cover = smoothstep(.0, .35, damp * 1.5 - (1. - moss.a) * .55);
      vec3 coat = moss.rgb * mix(vec3(.42, .46, .4), vec3(.6, .62, .5), broad);
      // Nothing green lives by the furnaces: there it is ash; further down it is cold.
      coat = mix(coat, vec3(dot(coat, vec3(.36))) * vec3(1.05, .92, .84), step(vWorld.z, -1412.) * step(-2227., vWorld.z));
      coat *= mix(vec3(1.), vec3(.55, .8, .85), step(vWorld.z, -2227.));
      if (vWorld.z < ${SEA}) {
        // By the sea it is sand that settles, and a little dry weed.
        float grit = texture(uAlbedo, vec3(world * .31, ${layerOf("mud")}.)).r;
        coat = mix(vec3(.6, .53, .39) * (.62 + grit * .9), vec3(.24, .27, .15) * (.5 + moss.g * 1.6), smoothstep(.5, .62, texture2D(uMist, world * .043).g) * .75);
        cover *= .8;
      }
      base = mix(base, coat, cover);
      rough = mix(rough, .95, cover);
      metal *= 1. - cover;
      slope = mix(slope, (texture(uRelief, vec3(world * .45, ${layerOf("moss")}.)).xy * 2. - 1.), cover);
    }
    if (vWorld.z < ${SNOW} && layer < 4) {
      float lies = smoothstep(.45, .8, up + (mid - .5) * .5), rime = smoothstep(.5, .85, mid * .6 + broad * .5 + smoothstep(4., 0., half3.y - vCube.y) * .2) * step(face.y, .5);
      base = mix(mix(base, vec3(.6, .7, .8), rime * .4), vec3(.82, .89, .97), lies * .95);
      rough = mix(rough, .85, lies); metal *= 1. - lies; slope *= 1. - lies * .7;
    } else if (vWorld.z < ${SEA} && layer < 4) {
      // Weed up to where the sea reaches, a white line of salt above.
      float high = vWorld.y - ${HALLS[4].water.toFixed(1)} + (mid - .5) * 1.6;
      base = mix(base, vec3(.1, .15, .09) * (.6 + tex.r), smoothstep(1.2, .1, high) * .8);
      base = mix(base, vec3(.62, .64, .6), smoothstep(.5, .0, abs(high - 1.7)) * .35);
      rough = mix(rough, .35, smoothstep(1.2, .1, high) * .6);
    }
    if (layer == 4) { base = vec3(.16, .3, .3) * (.6 + broad); rough = .12 + damp * .5; slope *= .1; }
    if (layer == 5) { base = vec3(.02); rough = .6; }
    if (layer == 6) { glow = .5; base = mix(vec3(.05, .06, .07), uGlowTint, min(1., uLamps * 2.)); rough = .3; slope *= 0.; }`,
  ground: /* glsl */ `
    float glow = 0., metal = 0., rough = 0.;
    vec3 base = vec3(0.);
    vec2 slope = vec2(0.), at = vWorld.xz;
    bool cold = vWorld.z < ${SNOW}, sea = vWorld.z < ${SEA} && !cold;
    if (cold) for (int i = 0; i < 8; i++) {
      // The lake is open here, with a torn edge.
      vec2 e = vWorld.xz - uHoles[i].xy; float a = atan(e.x, e.y);
      if (uHoles[i].z > 0. && length(e) < uHoles[i].z * (.93 + .06 * sin(a * 5. + uHoles[i].x) + .035 * sin(a * 11. + uHoles[i].y))) discard;
    }
    float weights[6] = float[6](vMixA.x, vMixA.y, vMixA.z, vMixA.w, vMixB.x, vMixB.y);
    float far = length(vViewPosition), top = 0., heights[6];
    vec4 seen[6]; vec2 where[6];
    vec3 facing = abs(inverseTransformDirection(normal, viewMatrix));
    vec2 wall = facing.x > facing.z ? vWorld.zy : vWorld.xy;
    for (int i = 0; i < 6; i++) {
      heights[i] = -9.;
      if (weights[i] < .012) continue;
      where[i] = (i == 2 && facing.y < .72 ? wall : vWorld.xz) / SPANS[i];
      seen[i] = texture(uAlbedo, vec3(where[i], float(i)));
      // A second look, wider, so that repeats do not show from a hilltop.
      vec4 wide = texture(uAlbedo, vec3(where[i] * .137 + .3, float(i)));
      seen[i].rgb = mix(seen[i].rgb, seen[i].rgb * .45 + wide.rgb * .62, smoothstep(6., 60., far) * .85 + .1);
      heights[i] = weights[i] + seen[i].a * .45;
      top = max(top, heights[i]);
    }
    float sum = 0., parts[6] = float[6](0., 0., 0., 0., 0., 0.);
    for (int i = 0; i < 6; i++) {
      float w = max(0., heights[i] - top + .16);
      parts[i] = w;
      if (w <= 0.) continue;
      vec3 r = texture(uRelief, vec3(where[i], float(i))).rgb;
      base += seen[i].rgb * w;
      slope += (r.xy * 2. - 1.) * w;
      rough += r.z * w;
      sum += w;
    }
    base /= sum; slope /= sum; rough /= sum;
    float broad = texture2D(uMist, vWorld.xz * .0045).r, patch2 = texture2D(uMist, vWorld.xz * .017).g;
    float sand = 0., snow = 0., ice = 0.;
    if (sea) {
      // Mud becomes sand, combed by the water.
      sand = parts[4] / sum;
      float grit = dot(seen[4].rgb, vec3(.33)), run = vWorld.x * 2.1 + vWorld.z * 1.2 + texture2D(uMist, vWorld.xz * .03).g * 26., comb = sin(run) * smoothstep(34., 8., far);
      base = mix(base, vec3(.66, .57, .41) * (.72 + grit * .7 + comb * .05), sand);
      slope = mix(slope, slope * .25 + vec2(.36, .2) * cos(run) * smoothstep(34., 8., far) * smoothstep(1.4, .2, vWorld.y - uWater), sand);
      rough = mix(rough, .93, sand);
    }
    if (cold) {
      snow = parts[0] / sum; ice = parts[5] / sum;
      vec2 lee = mat2(.83, -.56, .56, .83) * vWorld.xz + (texture2D(uMist, vWorld.xz * .0061).rg - .5) * 15.;
      float blown = texture2D(uMist, lee * vec2(.019, .047) + .2).a * .62 + texture2D(uMist, lee.yx * vec2(.043, .0161) + .57).b * .38, sparkle = texture2D(uGrain, vWorld.xz * 2.7).b;
      base = mix(base, mix(vec3(.66, .76, .9), vec3(.9, .94, .98), blown * .7 + broad * .5) + step(.965, sparkle) * .35 * smoothstep(22., 4., far), snow);
      slope = mix(slope, vec2(texture2D(uMist, lee * vec2(.031, .083) + .02).a - blown, blown - .5) * .55, snow);
      rough = mix(rough, .78, snow);
      // Bare stone is blue down here, with rime in its cracks.
      base = mix(base, vec3(dot(base, vec3(.4, .45, .15))) * vec3(.86, .97, 1.12) + smoothstep(.55, .75, blown) * .1, (1. - max(snow, ice)) * .85);
      if (ice > .01) {
        // Dark glass: fine cracks on top, older ones deeper, air caught between.
        vec3 ray = normalize(vWorld - cameraPosition); vec2 low = vWorld.xz + ray.xz / max(.2, -ray.y) * .7;
        float a = abs(texture2D(uMist, vWorld.xz * .035).g - .5), b = abs(texture2D(uMist, low * .026 + .4).b - .5), c = abs(texture2D(uMist, low * .071 + .13).a - .5), air = texture2D(uGrain, low * .23).b * texture2D(uMist, low * .05).b;
        float line = smoothstep(.012, .0, a) * .7 + smoothstep(.02, .0, b) * .35 + smoothstep(.014, 0., c) * .3 * smoothstep(40., 10., far);
        vec3 glass = mix(vec3(.05, .13, .19), vec3(.13, .3, .38), texture2D(uMist, low * .012).r) + vec3(.55, .72, .8) * line * .5 + vec3(.3, .42, .48) * smoothstep(.4, .6, air) * .4;
        float dusted = smoothstep(.45, .7, blown * .5 + broad * .3 + patch2 * .26);
        for (int i = 0; i < 8; i++) if (uCracks[i].z > 0.) {
          // A blow: a star of splits, whiter with every one.
          vec2 e = vWorld.xz - uCracks[i].xy; float d = length(e), t = atan(e.x, e.y), n = texture2D(uMist, vec2(t * .31 + uCracks[i].x, d * .021)).b - .5, star = smoothstep(.16, .0, abs(fract(t * 2.07 + n * 1.3 + uCracks[i].y) - .5) * d * .32), rings = smoothstep(.07, .0, abs(fract(d * .42 + n * 1.4) - .5) * .8);
          glass = mix(glass, vec3(.85, .94, 1.), clamp((star + rings * .6) * smoothstep(5.6, 3.4, d), 0., 1.) * min(1., .4 + uCracks[i].z * .4));
          dusted *= smoothstep(3., 6., d);
        }
        for (int i = 0; i < 3; i++) if (uUnder[i].w > 0.) {
          // Something long goes by, below.
          vec2 e = low - uUnder[i].xy, f = vec2(sin(uUnder[i].z), cos(uUnder[i].z)); float along = dot(e, f), side = abs(e.x * f.y - e.y * f.x + sin(along * 1.6 - uTime * 5.) * .12 * uUnder[i].w * .3), wide = uUnder[i].w * .24 * (1. - pow(min(1., abs(along) / uUnder[i].w), 1.6));
          glass *= mix(1., .16, smoothstep(wide + .28, wide - .1, side) * step(abs(along), uUnder[i].w));
          dusted *= 1. - .6 * smoothstep(wide + .6, wide, side);
        }
        base = mix(base, mix(glass, vec3(.78, .86, .94), dusted * .8), ice);
        rough = mix(rough, mix(.07, .75, dusted), ice);
        slope *= mix(1., .12, ice * (1. - dusted));
      }
    }
    base *= mix(mix(vec3(.72, .8, .62), vec3(1.28, 1.14, .92), broad * .7 + patch2 * .4), vec3(.86 + .22 * broad), max(sand, max(snow, ice))) * vMixB.w * uSoilTint;
    base = mix(base, vec3(dot(base, vec3(.35, .55, .1))) * uSeason, uSeasonal * weights[0] * .8 * (cold ? 0. : 1.));
    // Close to the water everything is dark and shines.
    float soaked = smoothstep(.55, -.05, vWorld.y - uWater) * (1. - step(.5, uGlow) * (1. - uNet)) * (cold ? 0. : 1.);
    if (sea && vWorld.y < uWater + .3) {
      // Light folded by the surface, thinner with depth.
      vec2 q = vWorld.xz * .17; float a = texture2D(uRipple, q + uTime * vec2(.021, .013)).b, b = texture2D(uRipple, q * 1.37 - uTime * vec2(.017, .023) + .4).b;
      base *= 1. + 1.7 * pow(1. - min(1., abs(a - b) * 3.4), 6.) * exp(-max(0., uWater - vWorld.y) * .09) * smoothstep(70., 10., far);
    }
    base *= mix(1., .45, soaked);
    rough = mix(rough, .3, soaked);
    float puddle = uWet * smoothstep(.55, .7, texture2D(uMist, vWorld.xz * .05).b + (.93 - heights[0] * .0 - top * .28) * .25) * smoothstep(.93, .985, inverseTransformDirection(normal, viewMatrix).y) * (1. - weights[0] * .75);
    base *= mix(1., .4, puddle);
    slope *= 1. - puddle * .93;
    if (vMixB.z > .01 && uGlow > .01) {
      if (uNet > .5) {
        // Threads under the skin of the ground. Something travels along them.
        float a = abs(texture2D(uMist, vWorld.xz * .021).r - .5), b = abs(texture2D(uMist, vWorld.xz * .052 + .37).g - .5), fine = abs(texture2D(uMist, vWorld.xz * .13 + .11).a - .5);
        float net = smoothstep(.022, .0, a) + smoothstep(.026, .0, b) * .7 + smoothstep(.03, 0., fine) * .28 * smoothstep(45., 12., far), run = .35 + .65 * pow(.5 + .5 * sin(texture2D(uMist, vWorld.xz * .006).b * 38. - uTime * .9), 3.);
        glow = net * run * vMixB.z * uGlow * 1.5;
      } else {
        // Heat shows where the crust is thin.
        float thin = 1. - top * .55, n = texture2D(uMist, vWorld.xz * .09).a, c = abs(texture2D(uMist, vWorld.xz * .061 + .2).b - .5);
        glow = vMixB.z * vMixB.z * (smoothstep(.09, .0, c) * 2.2 + smoothstep(.35, .8, vMixB.z) * smoothstep(.35, .75, n + thin * .3) * 1.7) * (.8 + .2 * sin(uTime * .7 + n * 9.));
        base *= mix(1., .35, vMixB.z);
      }
    }`,
};
const AFTER: Record<Kind, string> = { thing: "", body: "", folk: "", flora: "", grass: "", block: "", ground: "rough = mix(rough, .06, puddle);" };
const LEAF_LIGHT = /* glsl */ `
  if (LEAFY) {
    // Light comes through leaves when the sun is behind them.
    float back = pow(max(0., dot(geometryViewDir, -directLight.direction)), 3.);
    reflectedLight.directDiffuse += diffuseColor.rgb * directLight.color * (.12 + back * .75) * vec3(.9, 1., .35) * .32;
  }`;

const GHOST = /* glsl */ `
  if (uGhost > 0.) {
    // Dust held by light: dense at the rim, thinner within, combed by slow lines.
    float rim = pow(1. - abs(dot(normal, normalize(vViewPosition))), 1.5), comb = .5 + .5 * sin(vWorld.y * 58. - uTime * 2.2), grit = texture2D(uGrain, vMetres * 1.3 + uTime * .03).b;
    if (dither(gl_FragCoord.xy) > uGhost * (.32 + .95 * rim) * (.6 + .4 * comb) * (.55 + .9 * grit)) discard;
    gl_FragColor.rgb = mix(vec3(.12, .42, .5), vec3(.75, 1.25, 1.2), rim) * (.35 + .9 * uLight) * (.7 + .5 * uGhost);
  }`;
/** A lit material. `kind` says which attributes the geometry carries. */
export function matter(kind: Kind, options: MatterOptions = {}) {
  const { look, band, supple = 0.0016, ...rest } = options, m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, ...(kind === "flora" || kind === "grass" ? { side: THREE.DoubleSide } : {}), ...rest });
  const own: Dressed = look ?? costume(), uBand = band ?? { value: new THREE.Vector4(-2, -1, 9998, 9999) }, uSupple = { value: supple }, uReach = { value: new THREE.Vector2(24, 40) };
  m.userData.reach = uReach;
  m.customProgramCacheKey = () => `mono-${kind}`;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, scape, season, { uSuit: own.suit, uSkin: own.skin, uHair: own.hair, uSore: own.sore, uAlarm: own.alarm, uSpark: own.spark, uFade: own.fade, uHeat: own.heat, uGhost: own.ghost, uBand, uSupple, uReach }, own.paints);
    const [head, body] = VERTEX[kind], modelled = kind === "thing" || kind === "body" || kind === "folk" || kind === "flora";
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `${modelled ? "attribute vec4 tint; attribute vec4 fx; varying vec4 vTint; varying vec4 vFx; varying vec2 vMetres;" : ""} varying vec3 vWorld; ${head}\n#include <common>`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>\n${body}`)
      .replace("#include <project_vertex>", /* glsl */ `#include <project_vertex>
        vec4 worldAt = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          worldAt = instanceMatrix * worldAt;
        #endif
        vWorld = (modelMatrix * worldAt).xyz;
        ${kind === "flora" ? "if (vSeen <= 0.) gl_Position = vec4(2., 2., 2., 1.);" : kind === "grass" ? "if (grown <= .01) gl_Position = vec4(2., 2., 2., 1.);" : ""}
        ${modelled ? "vTint = vec4(pow(tint.rgb, vec3(2.2)), tint.a); vFx = fx; vMetres = uv;" : ""}
        ${modelled ? "#ifdef USE_INSTANCING_COLOR\n vTint.rgb *= instanceColor;\n#endif" : ""}`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", /* glsl */ `
        ${modelled ? "varying vec4 vTint; varying vec4 vFx; varying vec2 vMetres;" : ""}
        varying vec3 vWorld;
        uniform mediump sampler2DArray uAlbedo, uRelief;
        uniform sampler2D uGrain, uRipple, uLeaves, uMist;
        uniform vec3 uSuit, uSkin, uHair, uAlarm, uSeason, uLight, uGlowTint, uSoilTint;
        uniform vec4 uHoles[8], uCracks[8], uUnder[3];
        uniform float uGlow, uNet, uSore, uSpark, uFade, uHeat, uGhost, uWet, uLamps, uSeasonal;
        ${kind === "folk" ? SKIN_HEAD : ""}
        ${kind === "flora" ? "uniform vec4 uBand; varying float vSeen; varying float vWhim;" : ""}
        ${kind === "block" ? "varying vec3 vCube; varying vec4 vSize; varying vec3 vFace;" : ""}
        ${kind === "ground" ? "varying vec4 vMixA; varying vec4 vMixB;" : ""}
        ${kind === "grass" ? "varying vec3 vTone; varying vec2 vBlade;" : ""}
        const float SPANS[${NAMES.length}] = float[${NAMES.length}](${NAMES.map((n) => SURFACES[n].toFixed(2)).join(",")});
        ${HAZE}
        #include <common>`)
      .replace("#include <shadowmap_pars_fragment>", `#include <shadowmap_pars_fragment>\n${SHADE}\n${BEND}\n${FADE}`)
      .replace("#include <map_fragment>", "")
      .replace("#include <color_fragment>", "")
      .replace("#include <roughnessmap_fragment>", "")
      .replace("#include <metalnessmap_fragment>", "")
      .replace("#include <normal_fragment_maps>", /* glsl */ `
        ${SURFACE[kind]}
        ${RAINED}
        ${AFTER[kind]}
        diffuseColor.rgb = base;
        float roughnessFactor = max(.05, rough), metalnessFactor = metal;
        ${kind === "block" ? `if (far < 160.) {
          vec3 nx = face.y > .5 || face.z > .5 ? vec3(1., 0., 0.) : vec3(0., 0., 1.), ny = face.y > .5 ? vec3(0., 0., 1.) : vec3(0., 1., 0.);
          normal = bend(normal, slope, metres);
        }` : kind === "grass" ? "normal = normalize(mix(normal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz, .8));" : kind === "flora" ? "if (!leafy) normal = bend(normal, slope, at); else normal = normalize(mix(normal, normalize(vNormal), .85));" : "normal = bend(normal, slope, at);"}`)
      .replace("#include <emissivemap_fragment>", kind === "thing" || kind === "body" || kind === "folk"
        ? "totalEmissiveRadiance = base * glow * 3.4 * uSpark * (glow > .5 ? uAlarm : vec3(.25 + .75 * uLamps)); totalEmissiveRadiance += vec3(.9, .2, .1) * uSore * (.15 + .5 * pow(1. - max(0., dot(normal, normalize(vViewPosition))), 2.));" + (kind === "body" ? HOT : kind === "folk" ? HOT + SKIN_GLOW : "")
        : kind === "block" ? "totalEmissiveRadiance = base * glow * 3. * uLamps;" : kind === "flora" ? "totalEmissiveRadiance = base * glow * 2.4 * (.35 + .65 * uLamps);" : kind === "ground" ? "totalEmissiveRadiance = uGlowTint * glow;" : "")
      .replace("#include <lights_fragment_begin>", lights(kind === "flora" ? LEAF_LIGHT.replace("LEAFY", "vFx.w > .8") : kind === "grass" ? LEAF_LIGHT.replace("LEAFY", "vBlade.x > -1.") : ""))
      .replace("#include <aomap_fragment>", /* glsl */ `
        #if ( NUM_DIR_LIGHTS > 0 )
          float ambient = mix(.16, 1., shade.y);
          reflectedLight.indirectDiffuse *= ambient;
          reflectedLight.indirectSpecular *= ambient * ambient;
        #endif`)
      .replace("#include <opaque_fragment>", `#include <opaque_fragment>${kind === "body" || kind === "folk" ? GHOST : ""}\ngl_FragColor.rgb = min(haze(gl_FragColor.rgb, vWorld), vec3(48.));`)
      .replace("#include <fog_fragment>", "");
  };
  return m;
}
/** The colour leaves turn to, and how far they have gone. */
export const season = { uSeason: { value: new THREE.Color(1, 1, 1) }, uSeasonal: { value: 0 } };

/** Shadows of plants: same wind, same holes between the leaves. */
export function plantDepth(supple = 0.0016) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  m.customProgramCacheKey = () => "mono-plant-depth";
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, scape, { uSupple: { value: supple } });
    s.vertexShader = s.vertexShader.replace("#include <common>", `attribute vec4 fx; varying float vCode; varying vec2 vCell; ${SWAY}\nuniform float uSupple;\n#include <common>`).replace("#include <begin_vertex>", `#include <begin_vertex>\n${PLANT}\nvCode = fx.w; vCell = uv;`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "varying float vCode; varying vec2 vCell; uniform sampler2D uLeaves;\n#include <common>").replace("#include <map_fragment>", "if (vCode > .8 && texture2D(uLeaves, vec2(vCell.x, 1. - vCell.y)).a < .42) discard;");
  };
  return m;
}
