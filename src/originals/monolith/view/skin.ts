// Skin, eyes, hair and dyed cloth, with whatever the players drew on them. Everything is placed
// in the space of the head as it was first made: a freckle stays where it was when a cheek moves.
import * as THREE from "three";
import type { Look } from "../data/looks";

const colour = () => ({ value: new THREE.Color(1, 1, 1) });
/** One per explorer. */
export const paints = () => ({
  uDye: { value: Array.from({ length: 8 }, () => new THREE.Color(1, 1, 1)) },
  uSkin: colour(), uHair: colour(), uBrow: colour(), uBeard: colour(), uIris: colour(), uLips: colour(), uPaint: colour(),
  /** Freckles, blush, lipstick, age. */
  uMarks: { value: new THREE.Vector4() },
  /** Paint, scar, motif of the coat, and how much hair is cut short on the scalp. */
  uDrawn: { value: new THREE.Vector4() },
  uStubble: { value: 0 },
  /** Where the eyes look, in radians. */
  uGaze: { value: new THREE.Vector2() },
});
export type Paints = ReturnType<typeof paints>;
/** Styles that leave the sides of the head bare, and those that leave all of it. Under the others, only the roots show. */
const SHAVED = new Map([[0, 1], [11, 0.75], [12, 0.75]]);
export function dye(p: Paints, l: Look) {
  const { dye: d, mark: m, pick } = l, set = (c: { value: THREE.Color }, v: string) => c.value.set(v);
  [d.coat, d.trim, d.trousers, d.boots, d.gloves, d.bag, d.hat, "#ffffff"].forEach((v, i) => p.uDye.value[i].set(v));
  set(p.uSkin, d.skin);
  set(p.uHair, d.hair);
  set(p.uBrow, d.brow || d.hair);
  set(p.uBeard, d.beard || d.hair);
  set(p.uIris, d.iris);
  set(p.uLips, d.lips);
  set(p.uPaint, d.paint);
  p.uMarks.value.set(m.freckles, m.blush, m.lipstick, m.age);
  p.uDrawn.value.set(pick.paint, pick.scar, pick.motif, SHAVED.get(pick.hair) ?? 1.15);
  p.uStubble.value = pick.beard === 1 ? 1 : pick.beard ? 0.55 : 0;
}

export const SKIN_HEAD = /* glsl */ `
varying vec3 vRest;
uniform vec3 uDye[8], uBrow, uBeard, uIris, uLips, uPaint;
uniform vec4 uMarks, uDrawn;
uniform float uStubble;
uniform vec2 uGaze;
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float bump(vec2 p, vec2 c, float r) { vec2 d = (p - c) / r; return exp(-dot(d, d)); }
/** 1 within half a width of a stroke. */
float stroke(vec2 p, vec2 a, vec2 b, float w) {
  vec2 d = b - a, q = p - a;
  float t = clamp(dot(q, d) / dot(d, d), 0., 1.), l = length(q - d * t), e = fwidth(l) + .00012;
  return 1. - smoothstep(w - e, w + e, l);
}
float inside(float d) { float e = fwidth(d) + .00012; return 1. - smoothstep(-e, e, d); }
float freckles(vec2 p, float scale, float share) {
  vec2 q = p * scale, c = floor(q);
  float r = hash2(c + 7.), d = length(q - c - .5 - (vec2(hash2(c), hash2(c + 3.)) - .5) * .72), e = fwidth(d) + .05;
  return step(1. - share, r) * (1. - smoothstep(.1 + .17 * hash2(c + 5.) - e, .1 + .17 * hash2(c + 5.) + e, d));
}
/** What is painted on a face, seen from the front. */
float drawing(vec2 p, float z, float kind) {
  float x = abs(p.x), y = p.y, on = 0.;
  if (kind < 1.5) on = inside(abs(y - 1.6625 - .05 * x * x * 9.) - .0125 - .0016 * sin(x * 190.));
  else if (kind < 2.5) on = max(stroke(vec2(x, y), vec2(.0265, 1.646), vec2(.0285, 1.606), .0019), stroke(vec2(x, y), vec2(.0365, 1.6445), vec2(.0395, 1.619), .0017));
  else if (kind < 3.5) on = max(stroke(p, vec2(.0335, 1.716), vec2(.0335, 1.58), .0036), stroke(p, vec2(.0435, 1.695), vec2(.0435, 1.635), .0014));
  else if (kind < 4.5) on = max(stroke(vec2(x, y), vec2(0., 1.5755), vec2(0., 1.548), .0021), stroke(vec2(x, y), vec2(.0095, 1.574), vec2(.0105, 1.55), .0019));
  else if (kind < 5.5) { for (int i = 0; i < 4; i++) { float t = float(i); on = max(on, inside(length(vec2(x, y) - vec2(.021 + t * .0098, 1.6395 + t * t * .0009)) - .0023 + t * .0002)); } on = max(on, inside(length(vec2(x, y) - vec2(0., 1.709)) - .0024)); }
  else if (kind < 6.5) on = inside(-p.x + .0028 * sin(y * 210.)) * inside(y - 1.722 - p.x * .4);
  else if (kind < 7.5) { for (int i = 0; i < 3; i++) { float t = float(i) * .0115; on = max(on, stroke(p, vec2(-.0135 - t, 1.668 - t * .35), vec2(-.034 - t * 1.1, 1.592 + t * .35), .0024)); } }
  else if (kind < 8.5) on = inside(abs(y - 1.6375 + .12 * x) - .0058) * inside(x - .0535);
  else { vec2 q = p - vec2(0., 1.7125); on = max(inside(abs(length(q) - .0098) - .0013), inside(length(q) - .0026)); on = max(on, stroke(vec2(x, y), vec2(.0125, 1.7125), vec2(.032, 1.7085), .0012)); on = max(on, stroke(p, vec2(0., 1.6985), vec2(0., 1.684), .0012)); }
  return on * smoothstep(.0, .03, z);
}
`;
export const SKIN = /* glsl */ `
  if (uFade > 0. && texture2D(uGrain, vMetres * 1.7).b < uFade * 1.1) discard;
  float kin = floor(vFx.z * 32. + .5);
  vec3 soft = vec3(0.);
  if (code > 4.5) glow = 0.;
  if (code > 4.5 && code < 5.5) {
    vec3 c = uDye[int(kin)];
    if (kin < .5) {
      float m = uDrawn.z, x = abs(vRest.x), y = vRest.y, on = 0., sleeve = smoothstep(.02, .06, (x - .175) * .651 - (y - 1.41) * .759 - .02);
      if (m < .5) on = 0.;
      else if (m < 1.5) on = max(inside(abs(y - 1.2) - .017), inside(abs(y - 1.15) - .017)) * (1. - sleeve) + inside(abs((x - .175) * .651 - (y - 1.41) * .759 - .16) - .02) * sleeve;
      else if (m < 2.5) on = inside(vRest.x);
      else if (m < 3.5) on = sleeve;
      else if (m < 4.5) { vec2 q = abs(fract(vec2(vRest.x + vRest.z * .6, y) * 13.) - .5); on = max(step(.36, q.x), step(.36, q.y)) * .55 + step(.36, q.x) * step(.36, q.y) * .3; }
      else if (m < 5.5) on = inside(abs(fract((y + x * .7) * 9.) - .5) - .16) * (1. - sleeve);
      else { float worn = texture2D(uGrain, vMetres * .8).b + texture2D(uGrain, vMetres * .23 + .3).r; on = smoothstep(1.02, 1.25, worn) * .8; }
      c = mix(c, uDye[1], on);
    }
    base *= c;
  } else if (code > 6.5) {
    vec3 c = kin < .5 ? uHair : kin < 1.5 ? uBrow : uBeard;
    // Strands: long along the lock, thin across it.
    float s1 = texture2D(uGrain, vec2(vMetres.x * 5.5, vMetres.y * .32)).g, s2 = texture2D(uGrain, vec2(vMetres.x * 14., vMetres.y * .6) + .37).r;
    base *= c * (.5 + .62 * s1 + .4 * s2);
    slope.x += (s1 - .5) * .75 + (s2 - .5) * .35;
    rough = .52 + .25 * s2;
    soft = c * .02;
  } else if (code > 5.5) {
    if (kin < .5) {
      vec2 f = vRest.xy;
      float x = abs(f.x), up = step(1.5, vRest.y), z = vRest.z, ahead = smoothstep(.03, .07, z) * up;
      vec2 q = vec2(x, f.y);
      base *= uSkin;
      float red = bump(q, vec2(.047, 1.622), .017) * uMarks.y * 1.15 + bump(q, vec2(0., 1.619), .0115) * (.16 + .5 * uMarks.y) * step(.09, z);
      red = red * up * smoothstep(.02, .05, z) + up * smoothstep(.078, .092, x) * .3 * step(z, .03);
      base = mix(base, base * vec3(1.1, .7, .66), clamp(red, 0., 1.) * .75);
      base *= 1. - .16 * ahead * bump(q, vec2(EYEX, 1.654), .0135);
      // Lips: the line between them is dug in the model, the colour is here.
      float peak = 1.5868 + .0066 * (1. - smoothstep(0., .0245, x)) - .0009 * exp(-x * x / .00001) + .0004, low = 1.5868 - .0094 * sqrt(max(0., 1. - x * x / (.0215 * .0215)));
      float lip = inside(max(max(f.y - peak - .0008, low - f.y), x - .0235)) * ahead;
      base = mix(base, base * vec3(.9, .5, .5), lip * .62);
      base = mix(base, uLips * (.7 + .3 * vTint.g), lip * uMarks.z);
      rough = mix(rough, .34, lip * (.4 + .6 * uMarks.z));
      // Pores, and small spots.
      float pore = texture2D(uGrain, f * 7.).b;
      base *= .95 + .1 * pore;
      rough += (pore - .5) * .16;
      if (uMarks.x > .01) {
        float where = (bump(q, vec2(.03, 1.633), .026) + bump(q, vec2(0., 1.632), .02) * .8 + bump(q, vec2(.03, 1.7), .03) * .25) * ahead;
        float spots = max(freckles(mat2(.8, .6, -.6, .8) * f, 290., .42), max(freckles(mat2(.5, -.866, .866, .5) * f + .013, 215., .3), freckles(f + .031, 390., .3) * .7)) * smoothstep(.12, .75, where + .25 * uMarks.x) * uMarks.x;
        base = mix(base, base * vec3(.66, .43, .32), spots);
      }
      if (uMarks.w > .01) {
        float old = max(stroke(q, vec2(.0205, 1.6125), vec2(.0315, 1.5835), .0007), max(stroke(q, vec2(.0525, 1.6655), vec2(.0625, 1.671), .0005), max(stroke(q, vec2(.0528, 1.6615), vec2(.0635, 1.6605), .0005), stroke(q, vec2(.052, 1.6575), vec2(.0605, 1.651), .0005))));
        old = max(old, max(stroke(q, vec2(0., 1.7125), vec2(.036, 1.7105), .0005), stroke(q, vec2(0., 1.7215), vec2(.031, 1.7195), .0005)));
        old = max(old, max(stroke(q, vec2(.0215, 1.6465), vec2(.041, 1.6445), .0006), stroke(q, vec2(.0045, 1.692), vec2(.0055, 1.68), .0005)));
        base *= 1. - .42 * old * uMarks.w * ahead;
        base *= 1. - .1 * uMarks.w * ahead * (bump(q, vec2(.044, 1.603), .012) + bump(q, vec2(.032, 1.649), .009));
      }
      float s = uDrawn.y;
      if (s > .5 && up > .5) {
        float cut = s < 1.5 ? max(stroke(f, vec2(-.0385, 1.709), vec2(-.0405, 1.6765), .0011), stroke(f, vec2(-.0415, 1.6475), vec2(-.0445, 1.63), .001)) : s < 2.5 ? max(stroke(f, vec2(.0285, 1.632), vec2(.0585, 1.606), .0013), stroke(f, vec2(.0385, 1.6285), vec2(.0355, 1.6195), .0007)) : s < 3.5 ? stroke(f, vec2(-.0115, 1.602), vec2(-.0145, 1.5715), .0011) : stroke(f, vec2(-.0125, 1.6475), vec2(.0145, 1.6385), .0011);
        base = mix(base, base * vec3(1.12, .8, .76) + .055, cut * ahead);
        rough = mix(rough, .36, cut * ahead);
      }
      // Hair cut short: a shadow, and its thousand points.
      float point = texture2D(uGrain, vRest.xy * 11. + vRest.z * 7.).b * .6 + texture2D(uGrain, vRest.zy * 13.).r * .5;
      float edge = mix(1.602, 1.69, smoothstep(-.068, -.03, z));
      edge = mix(mix(edge, 1.672, smoothstep(-.006, .004, z)), 1.7465, smoothstep(.006, .078, z)) + (point - .5) * .006;
      float roots = step(1.1, uDrawn.w), scalp = smoothstep(edge - .0035 - roots * .007, edge + .0045 - roots * .0015, f.y) * up * (1. - smoothstep(.0815, .0835, x) * step(f.y, 1.684));
      base = mix(base, uHair * (.35 + .75 * point), min(1., scalp * uDrawn.w * .82));
      float jaw = smoothstep(1.606, 1.584, f.y + x * .1 - .008 * smoothstep(.02, .05, x)) * smoothstep(1.533, 1.548, f.y - z * .1) * smoothstep(-.012, .012, z) * (1. - lip), over = smoothstep(.033, .022, x) * smoothstep(1.592, 1.596, f.y) * smoothstep(1.61, 1.6, f.y + x * .12) * step(.07, z) * (1. - .55 * exp(-x * x / .000012));
      float side = smoothstep(.056, .064, x) * smoothstep(1.655, 1.64, f.y) * smoothstep(1.57, 1.585, f.y) * smoothstep(-.004, .008, z) * smoothstep(.045, .03, z);
      base = mix(base, uBeard * (.4 + .7 * point), max(max(jaw, over), side) * up * uStubble * .46 * smoothstep(.12, .5, point + .25));
      if (uDrawn.x > .5 && up > .5) {
        float on = drawing(f, z, uDrawn.x);
        on *= smoothstep(.05, .3, texture2D(uGrain, f * 4.).b + .2);
        base = mix(base, uPaint * (.78 + .3 * pore) * (.4 + .6 * vTint.g), on * .93);
        rough = mix(rough, .82, on);
      }
      // Light goes a little way under the skin.
      soft = base * vec3(.055, .016, .01);
    } else if (kin < 1.5) {
      vec3 d = normalize(vRest - vec3(sign(vRest.x) * EYEX, 1.6615, .0695));
      vec2 g = d.xy - vec2(sin(uGaze.x), sin(uGaze.y)) * .9;
      float r = length(g) * step(0., d.z) + step(d.z, 0.) * 2., e = fwidth(r) + .004, ray = texture2D(uGrain, vec2(atan(g.y, g.x) * .55, r * .25)).r;
      vec3 white = mix(vec3(.8, .77, .74), vec3(.62, .4, .36), smoothstep(.5, .95, r) * .5) * (.45 + .55 * vTint.g), iris = uIris * (.35 + .95 * ray) * (.62 + .75 * smoothstep(.12, -.3, g.y) + .3 * smoothstep(.3, .17, r));
      iris *= 1. - .78 * smoothstep(.36, .45, r);
      base = mix(iris, white, smoothstep(.455 - e, .455 + e, r));
      base = mix(vec3(.006), base, smoothstep(.185 - e, .185 + e, r));
      // The shadow of the lid, and a window that shines in every eye.
      base *= 1. - .6 * smoothstep(.05, .5, d.y);
      vec2 w = g - vec2(-.13, .15);
      base += (1. - smoothstep(.052, .078, length(w * vec2(1., .85)))) * .95 + (1. - smoothstep(.02, .04, length(g - vec2(.12, -.14)))) * .28;
      rough = .09;
    } else { base = vec3(kin < 2.5 ? .012 : .16, kin < 2.5 ? .009 : .03, kin < 2.5 ? .008 : .03); }
  }`.replaceAll("EYEX", ".0325");
export const SKIN_GLOW = "totalEmissiveRadiance += soft * uLight;";
