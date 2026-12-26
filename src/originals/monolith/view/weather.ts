// What one pair of eyes sees of the time and the weather: where the lamp stands, the
// colour of the light, how thick the air is. Written into the shared scape.
import * as THREE from "three";
import { clock, daylight, type World } from "../sim/state";
import { HALLS, REGION_IDS, regionAt, sheltered, type Region } from "../world/land";
import { clamp, cos, mix, sin, smooth } from "../world/noise";
import { dayShare, railAt } from "./hall";
import { season } from "./matter";
import { scape } from "./scape";

const C = (s: string) => new THREE.Color(s);
/** Dawn, noon, dusk and night of one hall. */
type Four = [THREE.Color, THREE.Color, THREE.Color, THREE.Color];
const four = (a: string, b: string, c: string, d: string): Four => [C(a), C(b), C(c), C(d)];
const SUNS: Record<Region, Four> = { 0: four("#ff9d5c", "#fff0d6", "#ff7a3c", "#6f93d8"), 1: four("#e8a860", "#e6dcae", "#d97f3a", "#5f8a9a"), 2: four("#ff9a58", "#ffc08a", "#ff7a3c", "#d8603a"), 3: four("#8fd0ea", "#a4dcf0", "#8fc8ea", "#7ab4e0"), 4: four("#8fe6dc", "#d0f7ee", "#7fc4dc", "#5f97cc"), 5: four("#ffc4a4", "#eef5ff", "#d79fd0", "#86aef2") };
const HAZES: Record<Region, Four> = { 0: four("#c0a192", "#9fbccb", "#ad9080", "#0c1626"), 1: four("#8f8464", "#8d9c84", "#8a6a4c", "#0c1614"), 2: four("#6e4a38", "#84695a", "#6c3e2c", "#2c1610"), 3: four("#0f2a33", "#12303a", "#11283a", "#0c2230"), 4: four("#5f9ea2", "#86bfc0", "#4f8797", "#0a2433"), 5: four("#b4b6cc", "#c4d5e6", "#948fb4", "#121e38") };
const ABOVE: Record<Region, Four> = { 0: four("#a4b2c8", "#bcd3e6", "#a79ab8", "#25355a"), 1: four("#94977c", "#b4bfa4", "#8f8064", "#1f3234"), 2: four("#8a7064", "#a8968a", "#80604e", "#4a3430"), 3: four("#3c6c86", "#42748c", "#3c6488", "#34587e"), 4: four("#74bcc0", "#9adcda", "#64a0b6", "#214a62"), 5: four("#aebedc", "#c6daf2", "#9a94c2", "#2e4474") };
/** Below the foundry lies the light: metal shines upwards. */
const BELOW: Record<Region, Four> = { 0: four("#6b5a44", "#7a7654", "#6b4c3c", "#0e141c"), 1: four("#4c4430", "#5c5c3c", "#4a3826", "#0c1412"), 2: four("#a4522a", "#a0623c", "#ac4c20", "#8e3a18"), 3: four("#1c5a54", "#1e6058", "#1c5458", "#18504e"), 4: four("#4a7470", "#668f84", "#3d6266", "#0d242c"), 5: four("#8a94ac", "#a6b6ca", "#74769a", "#1b2746") };
/** What cannot be read off the clock, hall by hall. */
interface Airs {
  sun: number;
  ambient: [night: number, day: number];
  /** Thin and thick air, low mist, how bright the lamps of the place burn. */
  haze: [number, number];
  mist: number;
  lamps: [night: number, day: number];
  /** How much night there is at noon. */
  dim: number;
  glow: string;
  soil: string;
}
const AIRS: Record<Region, Airs> = {
  0: { sun: 4.1, ambient: [1.7, 1.55], haze: [0.0023, 0.013], mist: 0, lamps: [1, 0], dim: 0, glow: "#ffb866", soil: "#ffffff" },
  1: { sun: 2.5, ambient: [1.5, 1.5], haze: [0.0042, 0.017], mist: 0.006, lamps: [1, 0], dim: 0, glow: "#ffb866", soil: "#ffffff" },
  2: { sun: 2.3, ambient: [1.55, 1.6], haze: [0.0046, 0.016], mist: 0.001, lamps: [1.1, 0.7], dim: 0.35, glow: "#ff7a34", soil: "#8d8078" },
  3: { sun: 1.5, ambient: [1.5, 1.6], haze: [0.0052, 0.018], mist: 0.004, lamps: [0.9, 0.8], dim: 0.78, glow: "#46e6c4", soil: "#8fa6b4" },
  // The lamp shines through a sea.
  4: { sun: 3.3, ambient: [1.6, 1.5], haze: [0.0021, 0.014], mist: 0.001, lamps: [1, 0], dim: 0, glow: "#ffd08a", soil: "#ffffff" },
  5: { sun: 3, ambient: [1.55, 1.4], haze: [0.0024, 0.034], mist: 0.0015, lamps: [1, 0.35], dim: 0, glow: "#8fd4ff", soil: "#ffffff" },
};
const UNDER = [C("#6d7a34"), C("#6d7a34"), C("#ff5a24"), C("#8f9a4c")];
const LEAVES = [C("#ffffff"), C("#ffffff"), C("#ff9a45"), C("#cfe0e8")];
const TURNED = [0, 0, 0.62, 0.42];
export class Weather {
  readonly sun = new THREE.Vector3(0, 1, 0);
  readonly lampAt = REGION_IDS.map(() => new THREE.Vector3());
  readonly tint = new THREE.Color();
  readonly above = new THREE.Color();
  readonly below = new THREE.Color();
  power = 0;
  ambient = 0;
  day = 1;
  night = 0;
  flash = 0;
  indoors = 0;
  exposure = 1;
  private mix4(list: THREE.Color[], w: number[], out: THREE.Color) {
    out.setRGB(0, 0, 0);
    list.forEach((c, i) => {
      out.r += c.r * w[i];
      out.g += c.g * w[i];
      out.b += c.b * w[i];
    });
    return out;
  }
  /** Follows the clock; the same for everybody. */
  tick(w: World, dt: number) {
    this.flash = Math.max(0, this.flash - dt * 3.2);
    const k = dayShare(clock(w));
    for (const r of REGION_IDS) railAt(r, k, this.lampAt[r]);
    scape.uTime.value = w.time;
    const t = (w.day / 6) % 4, i = Math.floor(t), f = smooth(0.7, 1, t - i), next = (i + 1) % 4;
    season.uSeason.value.copy(LEAVES[i]).lerp(LEAVES[next], f);
    season.uSeasonal.value = mix(TURNED[i], TURNED[next], f);
  }
  /** Sets the air for a view. `under` is true with the head in the water. */
  dress(w: World, eye: THREE.Vector3, under: boolean) {
    const region = regionAt(eye.z), A = AIRS[region], a = w.air[region], t = clock(w), lit = daylight(w.day), sun = w.sun, hall = HALLS[region], inside = sheltered(eye.x, eye.z);
    this.indoors = inside;
    const dawn = smooth(0.2, 0.26, t) * (1 - smooth(0.27, 0.36, t)), dusk = smooth(0.7, 0.8, t) * (1 - smooth(0.83, 0.88, t)), noon = Math.max(0, lit - dawn - dusk), night = Math.max(0, 1 - lit), total = dawn + noon + dusk + night, k = [dawn / total, noon / total, dusk / total, night / total];
    const day = (this.day = lit * sun);
    this.night = Math.max(1 - day, A.dim);
    const lamp = this.lampAt[region], moon = region === 3 ? lamp : new THREE.Vector3(hall.x + [-150, 120, 90, 0, -70, 110][region], hall.roof - 26, hall.z + [110, 60, -70, 0, 100, -60][region]), from = lit > 0.12 ? lamp : moon;
    this.sun.set(from.x - hall.x * 0.6 - eye.x * 0.4, from.y - hall.water - 10, from.z - hall.z * 0.6 - eye.z * 0.4).normalize();
    this.mix4(SUNS[region], k, this.tint);
    if (region !== 3 && lit > 0.12 && night > 0) this.tint.lerp(SUNS[region][dusk > dawn ? 2 : 0], 0.7);
    const veil = 1 - a.cloud * 0.55, handover = smooth(0.12, 0.3, lit) + (1 - smooth(0.02, 0.1, lit)) * 0.27;
    // Nothing down there knows the hour, except through the crack.
    this.power = A.sun * (region === 3 ? mix(0.55, 1, day) * (a.sky === "dark" ? 0.06 : 1) : veil * handover * (lit > 0.12 ? mix(0.5, 1, noon) * sun + 0.02 : 1)) * (1 - inside);
    this.mix4(ABOVE[region], k, this.above);
    this.mix4(BELOW[region], k, this.below);
    if (sun < 1) {
      this.above.lerp(ABOVE[region][3], 1 - sun);
      this.below.lerp(BELOW[region][3], 1 - sun);
    }
    const beat = a.sky === "pulse" ? 0.5 + 0.5 * sin(w.time * 1.15) : 0;
    this.ambient = mix(A.ambient[0], A.ambient[1], day) * mix(1, 0.72, a.cloud * day) * (a.sky === "dark" ? 0.16 : a.sky === "bellows" ? 1.25 : 1) * (1 + beat * 0.45) + this.flash * 2.4;
    const s = scape;
    s.uSun.value.copy(this.sun);
    this.mix4(HAZES[region], k, s.uHazeTint.value);
    if (sun < 1) s.uHazeTint.value.lerp(HAZES[region][3], 1 - sun);
    const h = s.uHazeTint.value, grey = (h.r + h.g + h.b) / 3;
    // Bad weather takes the colour out of the air.
    h.lerp(new THREE.Color(grey * 0.86, grey * 0.93, grey), a.cloud * 0.55 * day).multiplyScalar(mix(1, 0.62, a.cloud * a.rain));
    if (a.sky === "acid" || (a.rain > 0.1 && region === 1)) h.lerp(new THREE.Color().copy(UNDER[1]).multiplyScalar(day * 0.8 + 0.04), 0.5 * a.rain);
    if (a.sky === "slag" || a.sky === "bellows") h.lerp(new THREE.Color().copy(UNDER[2]).multiplyScalar(0.4), 0.45);
    if (a.sky === "spores") h.lerp(new THREE.Color().copy(UNDER[3]).multiplyScalar(0.36), 0.7);
    if (a.sky === "dark") h.multiplyScalar(0.12);
    if (beat) h.multiplyScalar(1 + beat * 0.5);
    if (region < 2 && a.heat > 4) h.lerp(C("#d8b487").multiplyScalar(day + 0.03), clamp(a.heat / 13) * 0.35);
    s.uSunTint.value.copy(this.tint).multiplyScalar(this.power * 0.13 * (1 - a.cloud * 0.5));
    s.uHaze.value.set(mix(A.haze[0], A.haze[1], a.fog * a.fog) + a.rain * 0.0028 + inside * 0.004, 0.011, hall.water, mix(0.002, 0.02, a.fog) + A.mist + (region < 2 ? night * 0.003 : 0));
    s.uWater.value = w.land.waterAt(eye.z);
    s.uSubmerged.value = under ? (region === 4 ? 2 : 1) : 0;
    s.uClouds.value = a.cloud;
    s.uWet.value = region === 2 || region === 5 ? 0 : a.rain * (1 - inside);
    s.uGlowTint.value.set(A.glow);
    s.uSoilTint.value.set(A.soil);
    s.uGlow.value = region === 3 ? (a.sky === "dark" ? 0.05 : 0.55 + beat * 1.5) * (1 - inside * 0.8) : region === 2 ? 1 : 0;
    s.uNet.value = region === 3 ? 1 : 0;
    s.uFlash.value = this.flash;
    s.uLamps.value = (region < 2 ? clamp((1 - day) * 1.25 - 0.1) * (region ? 0.75 : 1) * (inside && !w.flags.gate ? 0.25 : 1) : mix(A.lamps[0], A.lamps[1], day) * (a.sky === "dark" ? 0.1 : 1) * (1 + beat * 0.6));
    s.uWind.value.set(sin(a.dir) * a.wind, cos(a.dir) * a.wind, 0);
    s.uLight.value.copy(this.tint).multiplyScalar(this.power * 0.24).add(new THREE.Color().copy(this.above).multiplyScalar(this.ambient * 0.42));
    this.exposure = mix(1.9, 1.22, clamp(day * 1.2)) * mix(1, 1.45, inside);
  }
}
