// One material draws every place: surfaces come from two texture arrays for the
// architecture and from per-vertex values for furniture and characters. The same
// shader knows about the tide: wet bands, absorption, caustics, and lamps by room.
import * as THREE from "three";
import grain from "../assets/grain.webp?url";
import carpet from "../assets/carpet.webp?url";
import carpetRelief from "../assets/carpet-relief.webp?url";
import parquet from "../assets/parquet.webp?url";
import parquetRelief from "../assets/parquet-relief.webp?url";
import planks from "../assets/planks.webp?url";
import planksRelief from "../assets/planks-relief.webp?url";
import plaster from "../assets/plaster.webp?url";
import plasterRelief from "../assets/plaster-relief.webp?url";
import steel from "../assets/steel.webp?url";
import steelRelief from "../assets/steel-relief.webp?url";
import deck from "../assets/deck.webp?url";
import deckRelief from "../assets/deck-relief.webp?url";
import ward from "../assets/ward.webp?url";
import wardRelief from "../assets/ward-relief.webp?url";
import lino from "../assets/lino.webp?url";
import linoRelief from "../assets/lino-relief.webp?url";
import cloth from "../assets/canvas.webp?url";
import clothRelief from "../assets/canvas-relief.webp?url";
import stone from "../assets/stone.webp?url";
import stoneRelief from "../assets/stone-relief.webp?url";
import sand from "../assets/sand.webp?url";
import sandRelief from "../assets/sand-relief.webp?url";
import tiles from "../assets/tiles.webp?url";
import tilesRelief from "../assets/tiles-relief.webp?url";
import wallA from "../assets/wall-a.webp?url";
import wallB from "../assets/wall-b.webp?url";
import wallC from "../assets/wall-c.webp?url";
import wallRelief from "../assets/wall-relief.webp?url";
import water from "../assets/water-relief.webp?url";
import wood from "../assets/wood.webp?url";
import woodRelief from "../assets/wood-relief.webp?url";

/** Surfaces by layer. The three wallpapers share one relief. */
export const LAYERS = ["wallA", "wallB", "wallC", "carpet", "parquet", "tiles", "plaster", "wood", "planks", "steel", "deck", "ward", "lino", "canvas", "stone", "sand"] as const;
export type Layer = (typeof LAYERS)[number];
/** Metres covered by one repeat. */
export const SPAN: Record<Layer, number> = { wallA: 2.4, wallB: 2.4, wallC: 2.4, carpet: 2.2, parquet: 3.2, tiles: 2.4, plaster: 4, wood: 1.6, planks: 1.8, steel: 2.8, deck: 1.4, ward: 1.8, lino: 2.6, canvas: 2.6, stone: 3.4, sand: 4.5 };
export const LAMPS = 96;
export const POINTS = 5;

export const shared = {
  uTime: { value: 0 },
  uWater: { value: -3 },
  /** Lamps by index; 0 is unused and always lit. */
  uGlow: { value: new Float32Array(LAMPS).fill(1) },
  uAlbedo: { value: null as THREE.DataArrayTexture | null },
  uRelief: { value: null as THREE.DataArrayTexture | null },
  uGrain: { value: null as THREE.Texture | null },
  uRipple: { value: null as THREE.Texture | null },
  /** Which room each point light belongs to; 0 lights everything. */
  uYard: { value: 0 },
  uZones: { value: new Float32Array(POINTS) },
  uHaze: { value: 0.07 },
  uHazeTint: { value: new THREE.Color(0.012, 0.02, 0.024) },
  uSubmerged: { value: 0 },
};

const image = async (url: string) => {
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
};
async function layers(urls: string[], srgb: boolean, size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  const data = new Uint8Array(size * size * 4 * urls.length);
  const images = await Promise.all(urls.map(image));
  images.forEach((img, i) => {
    g.drawImage(img, 0, 0, size, size);
    data.set(g.getImageData(0, 0, size, size).data, i * size * size * 4);
  });
  const t = new THREE.DataArrayTexture(data, size, size, urls.length);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}
const tile = (img: HTMLImageElement | HTMLCanvasElement) => {
  const t = new THREE.Texture(img);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
};
/** Loads every surface once; `size` drops to 512 on modest machines. */
export async function loadSurfaces(size = 1024) {
  const [albedo, relief, ripple, grains] = await Promise.all([
    layers([wallA, wallB, wallC, carpet, parquet, tiles, plaster, wood, planks, steel, deck, ward, lino, cloth, stone, sand], true, size),
    layers([wallRelief, carpetRelief, parquetRelief, tilesRelief, plasterRelief, woodRelief, planksRelief, steelRelief, deckRelief, wardRelief, linoRelief, clothRelief, stoneRelief, sandRelief], false, size),
    image(water), image(grain),
  ]);
  // The grain image holds four grey tiles, one per channel.
  const canvas = document.createElement("canvas"), n = 512;
  canvas.width = canvas.height = n * 2;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(grains, 0, 0, n * 2, n * 2);
  const packed = new Uint8Array(n * n * 4);
  for (let c = 0; c < 4; c++) {
    const part = g.getImageData((c % 2) * n, (c >> 1) * n, n, n).data;
    for (let i = 0; i < n * n; i++) packed[i * 4 + c] = part[i * 4];
  }
  const t = new THREE.DataTexture(packed, n, n, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return { uAlbedo: albedo, uRelief: relief, uRipple: tile(ripple), uGrain: t };
}
export type Surfaces = Awaited<ReturnType<typeof loadSurfaces>>;
export function wearSurfaces(s: Surfaces) {
  shared.uAlbedo.value = s.uAlbedo;
  shared.uRelief.value = s.uRelief;
  shared.uRipple.value = s.uRipple;
  shared.uGrain.value = s.uGrain;
}

/** Declarations shared by everything the tide can touch. */
export const TIDE = /* glsl */ `
uniform float uTime, uWater, uHaze, uSubmerged;
uniform vec3 uHazeTint;
uniform sampler2D uRipple;
float caustics(vec2 p) {
  float a = texture2D(uRipple, p * .21 + vec2(uTime * .013, uTime * .009)).b;
  float b = texture2D(uRipple, p * .17 + vec2(-uTime * .011, uTime * .012) + .37).b;
  float c = max(0., min(a, b) - .52) * 2.1;
  return c * c * 3.4;
}
vec3 haze(vec3 color, vec3 world) {
  float d = distance(world, cameraPosition);
  // Water swallows red first, along the part of the ray that is submerged.
  float under = max(0., uWater - world.y);
  float path = uSubmerged > .5 ? d : under * min(4., d / max(.25, cameraPosition.y - world.y));
  color *= exp(-path * vec3(.62, .2, .17));
  color += vec3(.0035, .017, .016) * (1. - exp(-path * .5));
  float f = 1. - exp(-pow(d * uHaze, 1.5));
  return mix(color, uHazeTint, f);
}`;

export interface Costume {
  tint: { value: THREE.Color };
  visor: { value: THREE.Color };
  /** 0..1: dissolves the character. */
  fade: { value: number };
  /** Extra light so that somebody close is never a pure silhouette. */
  rim: { value: number };
}
export const costume = (tint = "#ffffff", visor = "#ffb765"): Costume => ({
  tint: { value: new THREE.Color(tint) }, visor: { value: new THREE.Color(visor) }, fade: { value: 0 }, rim: { value: 0 },
});

const VERTEX_HEAD = /* glsl */ `
attribute vec4 tint;
attribute vec4 fx;
attribute vec2 place;
varying vec4 vTint;
varying vec4 vFx;
varying vec3 vWorld;
varying vec2 vMetres;
varying float vZone;
varying float vGlow;
uniform float uGlow[${LAMPS}];
#include <common>`;
const FRAGMENT_HEAD = /* glsl */ `
varying vec4 vTint;
varying vec4 vFx;
varying vec3 vWorld;
varying vec2 vMetres;
varying float vZone;
varying float vGlow;
uniform mediump sampler2DArray uAlbedo;
uniform mediump sampler2DArray uRelief;
uniform sampler2D uGrain;
uniform float uZones[${POINTS}];
uniform float uYard;
uniform vec3 uSuit;
uniform vec3 uVisor;
uniform float uFade;
uniform float uRim;
${TIDE}
const float SPANS[${LAYERS.length}] = float[${LAYERS.length}](${Object.values(SPAN).map((n) => n.toFixed(2)).join(",")});
const float RELIEFS[${LAYERS.length}] = float[${LAYERS.length}](${LAYERS.map((_, i) => `${Math.max(0, i - 2)}.`).join(",")});
vec3 bend(vec3 n, vec2 slope, vec2 uv) {
  vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition);
  vec2 ux = dFdx(uv), uy = dFdy(uv);
  vec3 a = cross(py, n), b = cross(n, px);
  vec3 t = a * ux.x + b * uy.x, s = a * ux.y + b * uy.y;
  float m = inversesqrt(max(1e-12, max(dot(t, t), dot(s, s))));
  return normalize(t * m * slope.x + s * m * slope.y + n);
}
#include <common>`;

/** The hotel's material. Characters pass a costume for their own colours. */
export function matter(look?: Costume, options: THREE.MeshStandardMaterialParameters = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, ...options });
  const own = look ?? costume();
  m.customProgramCacheKey = () => `tide${look ? 1 : 0}`;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared, { uSuit: own.tint, uVisor: own.visor, uFade: own.fade, uRim: own.rim });
    s.vertexShader = s.vertexShader.replace("#include <common>", VERTEX_HEAD).replace("#include <project_vertex>", /* glsl */ `#include <project_vertex>
      vec4 worldAt = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        worldAt = instanceMatrix * worldAt;
      #endif
      vWorld = (modelMatrix * worldAt).xyz;
      vTint = vec4(pow(tint.rgb, vec3(2.2)), tint.a * 255.);
      vFx = fx;
      vMetres = uv;
      vZone = place.x;
      vGlow = place.y > .5 ? uGlow[int(place.y + .5)] : 1.;`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", FRAGMENT_HEAD)
      .replace("#include <color_fragment>", /* glsl */ `
        ${look ? `if (uFade > 0.) {
          float n = texture2D(uGrain, vMetres * 1.7).b * .6 + texture2D(uRipple, vMetres * .9 + uTime * .02).b * .4;
          if (n < uFade * 1.15) discard;
        }` : ""}
        float layer = floor(vTint.a + .5);
        vec3 base = vTint.rgb;
        float rough = vFx.x, metal = vFx.y, glow = vFx.z, code = floor(vFx.w * 8. + .5);
        vec2 slope = vec2(0.), at = vMetres;
        if (layer > .5) {
          int l = int(layer) - 1;
          at = vMetres / SPANS[l];
          base *= texture(uAlbedo, vec3(at, float(l))).rgb;
          vec3 r = texture(uRelief, vec3(at, RELIEFS[l])).rgb;
          slope = (r.xy * 2. - 1.) * .8;
          rough = clamp(r.z + (rough - .5), .05, 1.);
        } else if (code > .5 && glow < .3) {
          vec4 mask = code < 1.5 ? vec4(1., 0., 0., 0.) : code < 2.5 || (code > 4.5 && code < 5.5) ? vec4(0., 1., 0., 0.) : code < 3.5 ? vec4(0., 0., 1., 0.) : vec4(0., 0., 0., 1.);
          if (code > 5.5) mask = vec4(0.);
          vec2 k = vMetres * (mask.y > .5 ? 1.6 : 1.1);
          float h = dot(texture2D(uGrain, k), mask);
          float e = 1.6 / 512.;
          slope = vec2(h - dot(texture2D(uGrain, k + vec2(e, 0.)), mask), h - dot(texture2D(uGrain, k + vec2(0., e)), mask)) * (mask.y > .5 ? 1.1 : mask.w > .5 ? .4 : mask.x > .5 ? .8 : 1.4);
          if (dot(mask, vec4(1.)) > .5) base *= mix(1., .4 + 1.2 * h, mask.w > .5 ? .45 : .7);
          rough = clamp(rough + (h - .5) * .3, .05, 1.);
        }
        if (code > 4.5 && code < 5.5) base *= uSuit;
        // The tide leaves walls dark and glossy just above its surface.
        float under = uWater - vWorld.y;
        float wet = smoothstep(-.42 - .12 * texture2D(uGrain, vWorld.xz * .3 + vWorld.y * .1).b, -.02, under);
        base *= mix(1., .5, wet);
        rough = mix(rough, min(rough, .16 + rough * .22), wet * (1. - step(0., under) * .5));
        diffuseColor.rgb = base;`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = max(.05, rough);")
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = metal;")
      .replace("#include <normal_fragment_maps>", "normal = bend(normal, slope, at);")
      .replace("#include <emissivemap_fragment>", /* glsl */ `
        if (code > 5.5 && glow < .3) totalEmissiveRadiance = uVisor * (.35 + .65 * pow(max(0., dot(normal, normalize(vViewPosition))), 2.));
        else totalEmissiveRadiance = base * glow * vGlow * 7.;`)
      // A lamp has a wide glass: up close it softens instead of burning.
      .replace("#include <lights_pars_begin>", THREE.ShaderChunk.lights_pars_begin.replace(
        "getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay )",
        "getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay ) / (1. + 6.5 / (.35 + lightDistance * lightDistance))"))
      .replace("#include <lights_fragment_begin>", THREE.ShaderChunk.lights_fragment_begin.replace(
        "getPointLightInfo( pointLight, geometryPosition, directLight );",
        /* glsl */ `getPointLightInfo( pointLight, geometryPosition, directLight );
        if (vZone > .5 && uZones[ i ] > .5 && abs(vZone - uZones[ i ]) > .5) directLight.color *= 0.;`).replace(
        "getDirectionalLightInfo( directionalLight, directLight );",
        /* glsl */ `getDirectionalLightInfo( directionalLight, directLight );
        // The moon does not come through roofs.
        if (vZone > .5 && abs(vZone - uYard) > .5) directLight.color *= 0.;`))
      .replace("#include <aomap_fragment>", /* glsl */ `
        float dance = caustics(vWorld.xz + vWorld.y * .35);
        float reach = under > 0. ? 1. : exp(under * 1.5) * .55;
        reflectedLight.directDiffuse *= 1. + (dance * 1.7 - .25) * reach * step(-3.2, uWater + .5);
        ${look ? "reflectedLight.indirectDiffuse += base * uRim * (.25 + pow(1. - max(0., dot(normal, normalize(vViewPosition))), 2.5));" : ""}`)
      .replace("#include <opaque_fragment>", "#include <opaque_fragment>\ngl_FragColor.rgb = min(haze(gl_FragColor.rgb, vWorld), vec3(48.));")
      .replace("#include <fog_fragment>", "");
  };
  return m;
}
