// What one pair of eyes sees of the time and the weather: where the lamp stands, the
// colour of the light, how thick the air is. Written into the shared scape.
import * as THREE from "three";
import { clock, daylight, type World } from "../sim/state";
import { HALLS, regionAt, sheltered, type Region } from "../world/land";
import { clamp, cos, mix, sin, smooth } from "../world/noise";
import { dayShare, railAt } from "./hall";
import { season } from "./matter";
import { scape } from "./scape";

const C = (s: string) => new THREE.Color(s);
/** By time of day: dawn, noon, dusk, night, for each hall. */
const SUNS: [THREE.Color[], THREE.Color[]] = [[C("#ff9d5c"), C("#fff0d6"), C("#ff7a3c"), C("#6f93d8")], [C("#e8a860"), C("#e6dcae"), C("#d97f3a"), C("#5f8a9a")]];
const HAZES: [THREE.Color[], THREE.Color[]] = [[C("#c0a192"), C("#9fbccb"), C("#ad9080"), C("#0c1626")], [C("#8f8464"), C("#8d9c84"), C("#8a6a4c"), C("#0c1614")]];
const ABOVE: [THREE.Color[], THREE.Color[]] = [[C("#a4b2c8"), C("#bcd3e6"), C("#a79ab8"), C("#25355a")], [C("#94977c"), C("#b4bfa4"), C("#8f8064"), C("#1f3234")]];
const BELOW: [THREE.Color[], THREE.Color[]] = [[C("#6b5a44"), C("#7a7654"), C("#6b4c3c"), C("#0e141c")], [C("#4c4430"), C("#5c5c3c"), C("#4a3826"), C("#0c1412")]];
const LEAVES = [C("#ffffff"), C("#ffffff"), C("#ff9a45"), C("#cfe0e8")];
const TURNED = [0, 0, 0.62, 0.42];
export class Weather {
  readonly sun = new THREE.Vector3(0, 1, 0);
  readonly lampAt = [new THREE.Vector3(), new THREE.Vector3()];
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
    for (const r of [0, 1] as Region[]) railAt(r, k, this.lampAt[r]);
    scape.uTime.value = w.time;
    const t = (w.day / 6) % 4, i = Math.floor(t), f = smooth(0.7, 1, t - i), next = (i + 1) % 4;
    season.uSeason.value.copy(LEAVES[i]).lerp(LEAVES[next], f);
    season.uSeasonal.value = mix(TURNED[i], TURNED[next], f);
  }
  /** Sets the air for a view. `under` is true with the head in the water. */
  dress(w: World, eye: THREE.Vector3, under: boolean) {
    const region = regionAt(eye.z), a = w.air[region], t = clock(w), lit = daylight(w.day), sun = w.sun, hall = HALLS[region], inside = sheltered(eye.x, eye.z);
    this.indoors = inside;
    const dawn = smooth(0.2, 0.26, t) * (1 - smooth(0.27, 0.36, t)), dusk = smooth(0.7, 0.8, t) * (1 - smooth(0.83, 0.88, t)), noon = Math.max(0, lit - dawn - dusk), night = Math.max(0, 1 - lit), total = dawn + noon + dusk + night, k = [dawn / total, noon / total, dusk / total, night / total];
    const day = (this.day = lit * sun);
    this.night = 1 - day;
    const lamp = this.lampAt[region], moon = new THREE.Vector3(hall.x + (region ? 120 : -150), hall.roof - 26, hall.z + (region ? 60 : 110)), from = lit > 0.12 ? lamp : moon;
    this.sun.set(from.x - hall.x * 0.6 - eye.x * 0.4, from.y - hall.water - 10, from.z - hall.z * 0.6 - eye.z * 0.4).normalize();
    this.mix4(SUNS[region], k, this.tint);
    if (lit > 0.12 && night > 0) this.tint.lerp(SUNS[region][dusk > dawn ? 2 : 0], 0.7);
    const veil = 1 - a.cloud * 0.55, handover = smooth(0.12, 0.3, lit) + (1 - smooth(0.02, 0.1, lit)) * 0.27;
    this.power = (region ? 2.5 : 4.1) * veil * handover * (lit > 0.12 ? mix(0.5, 1, noon) * sun + 0.02 : 1) * (1 - inside);
    this.mix4(ABOVE[region], k, this.above);
    this.mix4(BELOW[region], k, this.below);
    if (sun < 1) {
      this.above.lerp(ABOVE[region][3], 1 - sun);
      this.below.lerp(BELOW[region][3], 1 - sun);
    }
    this.ambient = mix(region ? 1.5 : 1.7, region ? 1.5 : 1.55, day) * mix(1, 0.72, a.cloud * day) + this.flash * 2.4;
    const s = scape;
    s.uSun.value.copy(this.sun);
    this.mix4(HAZES[region], k, s.uHazeTint.value);
    if (sun < 1) s.uHazeTint.value.lerp(HAZES[region][3], 1 - sun);
    const h = s.uHazeTint.value, grey = (h.r + h.g + h.b) / 3;
    // Bad weather takes the colour out of the air.
    h.lerp(new THREE.Color(grey * 0.86, grey * 0.93, grey), a.cloud * 0.55 * day).multiplyScalar(mix(1, 0.62, a.cloud * a.rain));
    if (a.sky === "acid" || a.rain > 0.1 && region) h.lerp(C("#6d7a34").multiplyScalar(day * 0.8 + 0.04), 0.5 * a.rain);
    if (a.heat > 4) h.lerp(C("#d8b487").multiplyScalar(day + 0.03), clamp(a.heat / 13) * 0.35);
    s.uSunTint.value.copy(this.tint).multiplyScalar(this.power * 0.13 * (1 - a.cloud * 0.5));
    s.uHaze.value.set(mix(region ? 0.0042 : 0.0023, region ? 0.017 : 0.013, a.fog * a.fog) + a.rain * 0.0028 + inside * 0.004, 0.011, hall.water, mix(0.002, 0.02, a.fog) + (region ? 0.006 : 0) + night * 0.003);
    s.uWater.value = w.land.waterAt(eye.z);
    s.uSubmerged.value = under ? 1 : 0;
    s.uClouds.value = a.cloud;
    s.uWet.value = a.rain * (1 - inside);
    s.uFlash.value = this.flash;
    s.uLamps.value = clamp(this.night * 1.25 - 0.1) * (region ? 0.75 : 1) * (inside && !w.flags.gate ? 0.25 : 1);
    s.uWind.value.set(sin(a.dir) * a.wind, cos(a.dir) * a.wind, 0);
    s.uLight.value.copy(this.tint).multiplyScalar(this.power * 0.24).add(new THREE.Color().copy(this.above).multiplyScalar(this.ambient * 0.42));
    this.exposure = mix(1.9, 1.22, clamp(day * 1.2)) * mix(1, 1.45, inside);
  }
}
