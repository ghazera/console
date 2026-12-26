// What every surface knows about the air around it: light, haze, wind, rain.
// These values are set again before each half of the screen is drawn.
import * as THREE from "three";

export const POINTS = 6;
export const scape = {
  uTime: { value: 0 },
  /** Direction and strength of the wind on the ground plane, and gusts. */
  uWind: { value: new THREE.Vector3() },
  uWet: { value: 0 },
  uSun: { value: new THREE.Vector3(0, 1, 0) },
  /** Light the haze takes near the sun. */
  uSunTint: { value: new THREE.Color() },
  uHazeTint: { value: new THREE.Color() },
  /** Density, fall-off with height, level it lies on, and thickness of the low mist. */
  uHaze: { value: new THREE.Vector4(0.0016, 0.012, 0, 0) },
  uWater: { value: 0 },
  uSubmerged: { value: 0 },
  uClouds: { value: 0 },
  /** 0 lamps are dark, 1 they burn. */
  uLamps: { value: 0 },
  uFlash: { value: 0 },
  /** What glows by itself in the ground and behind windows: its colour, its strength, and whether it draws threads or cracks. */
  uGlowTint: { value: new THREE.Color("#ffb866") },
  uGlow: { value: 0 },
  uNet: { value: 0 },
  uSoilTint: { value: new THREE.Color(1, 1, 1) },
  /** What a white wall in the open sends back: for water, clouds, smoke. */
  uLight: { value: new THREE.Color(1, 1, 1) },
  /** Whoever walks through the grass: place and size. */
  uFeet: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, -999, 0, 0)) },
  /** The frozen lake: holes, places that took a blow, and what swims under it (place, heading, length). */
  uHoles: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) },
  uCracks: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) },
  uUnder: { value: Array.from({ length: 3 }, () => new THREE.Vector4()) },
  uAlbedo: { value: null as THREE.Texture | null },
  uRelief: { value: null as THREE.Texture | null },
  uGrain: { value: null as THREE.Texture | null },
  uRipple: { value: null as THREE.Texture | null },
  /** Soft noise, from broad to fine: clouds, patches of colour, mist. */
  uMist: { value: null as THREE.Texture | null },
  uLeaves: { value: null as THREE.Texture | null },
};

/** The air between the eye and a point. Used by every shader that draws something. */
export const HAZE = /* glsl */ `
uniform float uTime, uWater, uSubmerged, uFlash;
uniform vec3 uSun, uSunTint, uHazeTint;
uniform vec4 uHaze;
vec3 airTint(vec3 ray) {
  float to = max(0., dot(ray, uSun));
  return uHazeTint * (1. + uFlash * 2.5) + uSunTint * (pow(to, 6.) * .55 + pow(to, 48.) * 1.1);
}
float airBetween(vec3 eye, vec3 to) {
  vec3 ray = to - eye;
  float d = length(ray), k = uHaze.y;
  // Exponential in height: thick below, clear above.
  float a = exp(-max(-30., eye.y - uHaze.z) * k), y = ray.y * k;
  float mean = abs(y) > .001 ? a * (1. - exp(-y)) / y : a;
  float low = exp(-max(0., min(eye.y, to.y) - uHaze.z) * .22) * uHaze.w;
  return 1. - exp(-d * (uHaze.x * mean + low * min(1., d * .05)));
}
vec3 haze(vec3 color, vec3 world) {
  vec3 ray = world - cameraPosition;
  float d = length(ray);
  if (uSubmerged > .5) {
    // Clear in the great sea, darker with every metre down; thick everywhere else.
    float k = uSubmerged > 1.5 ? .34 : 1., deep = uSubmerged > 1.5 ? exp(-max(0., uWater - world.y) * .045) : 1.;
    color *= exp(-d * vec3(.42, .16, .13) * k);
    return mix(color, uHazeTint * mix(vec3(.12, .4, .38), vec3(.16, .5, .56), step(1.5, uSubmerged)) * deep, 1. - exp(-d * .11 * k));
  }
  return mix(color, airTint(ray / d), airBetween(cameraPosition, world));
}`;
export const hazeUniforms = () => ({ uTime: scape.uTime, uWater: scape.uWater, uSubmerged: scape.uSubmerged, uFlash: scape.uFlash, uSun: scape.uSun, uSunTint: scape.uSunTint, uHazeTint: scape.uHazeTint, uHaze: scape.uHaze });
