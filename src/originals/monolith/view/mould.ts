// Clay in the hands of the players. Every part of a body is two fields: how each point of space
// moves when it is pulled aside, and when it is pulled up. Skin, clothes, hair, armour and bones
// all follow the same fields, so that whatever is worn still fits.
import * as THREE from "three";
import { PART_IDS, type Look, type PartId } from "../data/looks";

const { abs, exp, max, min } = Math;
/** 0 below `a`, 1 above `b`; or the other way round. */
const S = (v: number, a: number, b: number) => {
  const t = min(1, max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** A bump, 1 in its middle. */
const G = (d: number, r: number) => exp(-(d * d) / (r * r)), G3 = (x: number, y: number, z: number, r: number) => exp(-(x * x + y * y + z * z) / (r * r));

// The answer of a field. Written here rather than returned: this runs for every point.
let dx = 0, dy = 0, dz = 0;
type Field = (x: number, y: number, z: number) => void;
const go = (a: number, b: number, c: number) => {
  dx = a;
  dy = b;
  dz = c;
};
// The arm: along it, and how far from its middle line.
const AX = 0.651, AY = -0.759;
let along = 0, off = 0, arm = 0;
const onArm = (x: number, y: number) => {
  along = (x - 0.175) * AX + (y - 1.41) * AY;
  off = (x - 0.175) * -AY + (y - 1.41) * AX;
  arm = S(along, 0.02, 0.1) * (1 - S(abs(off), 0.11, 0.16));
};
const legX = (y: number) => 0.088 + 0.036 * S(y, 0.9, 0.1);
const EX = 0.0325, EY = 1.6615, EZ = 0.0695;
const eye = (x: number, y: number, z: number, lo = 0.0205, hi = 0.034) => 1 - S(Math.hypot(x - EX, y - EY, (z - EZ) * 0.8), lo, hi);
/** The front of the face, where the skin is thin. */
const front = (z: number) => S(z, 0.02, 0.06);

/** `x` is always positive: the other side is a mirror. */
const FIELDS: Record<PartId, [aside: Field, up: Field]> = {
  size: [(x, y, z) => {
    onArm(x, y);
    const t = 1 - S(y, 1.44, 1.56) * 0.85, leg = S(y, 0.9, 0.78), lx = legX(y), foot = S(y, 0.3, 0.12);
    const bx = arm * (0.021 + off * -AY * 0.17) + (1 - arm) * (leg * (lx * 0.12 + (x - lx) * (0.17 - foot * 0.09)) + (1 - leg) * x * 0.12 * t);
    go(bx, arm * off * AX * 0.17, z * (arm * 0.17 + (1 - arm) * (leg * (0.17 - foot * 0.12) + (1 - leg) * 0.13 * t)));
  }, (x, y, z) => {
    const low = min(y, 1.5);
    go(x * 0.035, low * 0.088 + (y - low) * 0.035, z * 0.035);
  }],
  shoulders: [(x, y) => {
    onArm(x, y);
    go(0.034 * max(arm, S(x, 0.03, 0.16) * S(y, 1.16, 1.36)), 0, 0);
  }, (x, y) => {
    onArm(x, y);
    go(0, 0.02 * max(arm, S(x, 0.04, 0.16) * S(y, 1.2, 1.38)), 0);
  }],
  chest: [(x, y, z) => {
    onArm(x, y);
    const w = S(y, 1.02, 1.22) * S(y, 1.5, 1.4);
    go(arm * 0.013 + (1 - arm) * x * 0.11 * w, 0, (1 - arm) * z * 0.05 * w);
  }, (x, y, z) => {
    onArm(x, y);
    const w = S(y, 1.1, 1.26) * S(y, 1.47, 1.36) * (1 - arm);
    go(0, 0, w * z * (z > 0 ? 0.34 : 0.17));
  }],
  belly: [(x, y, z) => {
    onArm(x, y);
    go((1 - arm) * x * 0.24 * G(y - 1.07, 0.11), 0, (1 - arm) * z * 0.07 * G(y - 1.07, 0.11));
  }, (x, y, z) => {
    onArm(x, y);
    go(0, 0, (1 - arm) * 0.078 * G(y - 1.05, 0.105) * G(x, 0.12) * S(z, -0.05, 0.08));
  }],
  hips: [(x, y, z) => {
    onArm(x, y);
    const w = G(y - 0.9, 0.12) * (1 - arm);
    go(x * 0.23 * w, 0, z * 0.06 * w);
  }, (x, y, z) => {
    onArm(x, y);
    go(0, 0, (arm - 1) * 0.045 * G(y - 0.89, 0.085) * S(-z, -0.03, 0.07));
  }],
  arms: [(x, y, z) => {
    onArm(x, y);
    const w = arm * 0.32 * (1 - 0.75 * S(along, 0.42, 0.52));
    go(off * -AY * w, off * AX * w, z * w);
  }, (x, y) => {
    onArm(x, y);
    const l = arm * 0.055 * min(1, max(0, along) / 0.46);
    go(AX * l, AY * l, 0);
  }],
  hands: [(x, y, z) => {
    onArm(x, y);
    const w = arm * S(along, 0.43, 0.52) * 0.28;
    go(off * -AY * w, off * AX * w, z * w);
  }, (x, y, z) => {
    onArm(x, y);
    const w = arm * S(along, 0.43, 0.52) * 0.24, l = max(0, along - 0.45);
    go(AX * l * w, AY * l * w, z * w * 0.5);
  }],
  legs: [(x, y, z) => {
    onArm(x, y);
    const w = (1 - arm) * S(y, 0.97, 0.78) * (0.3 - 0.17 * S(y, 0.32, 0.14)), l = legX(y);
    go((x - l) * w + l * w * 0.2, 0, z * w);
  }, (_, y) => go(0, 0.075 * min(1, y / 0.9), 0)],
  feet: [(x, y, z) => {
    const w = S(y, 0.4, 0.26);
    go((x - 0.127) * 0.26 * w, 0, z * 0.05 * w);
  }, (_, y, z) => {
    const w = S(y, 0.26, 0.14);
    go(0, y * 0.12 * S(y, 0.2, 0.1), (z + 0.03) * 0.24 * w);
  }],
  neck: [(x, y, z) => {
    const w = 0.24 * S(y, 1.42, 1.47) * S(y, 1.585, 1.535) * S(x, 0.12, 0.09);
    go(x * w, 0, (z + 0.015) * w);
  }, (x, y) => go(0, 0.034 * S(y, 1.45, 1.54) * S(x, 0.17, 0.11), 0)],
  skull: [(x, y, z) => {
    const w = S(y, 1.57, 1.66);
    go(x * 0.13 * w * (1 - 0.6 * eye(x, y, z, 0.02, 0.04)), 0, 0);
  }, (_, y, z) => go(0, max(0, y - 1.695) * 0.26, z < 0 ? z * 0.08 * S(y, 1.6, 1.68) : 0)],
  brow: [(x, y, z) => {
    const l = 1.6888 + 0.0041 * S(x, 0.01, 0.034) - 0.006 * S(x, 0.04, 0.058), w = S(x, 0.002, 0.007) * S(x, 0.068, 0.06) * front(z) * (1 - S(abs(y - l), 0.0045, 0.01));
    go(0, (y - l) * 0.72 * w, 0.0003 * w);
  }, (x, y, z) => go(0, 0.0065 * S(x, 0, 0.018) * G(x - 0.034, 0.034) * G(y - 1.692, 0.014) * front(z), 0)],
  eyes: [(x, y, z) => {
    const w = eye(x, y, z);
    go(0.0055 * max(w, 0.8 * G(x - 0.034, 0.024) * G(y - 1.69, 0.01) * front(z)), 0, -0.002 * w);
  }, (x, y, z) => go(0, 0.007 * eye(x, y, z), 0)],
  lids: [(x, y, z) => {
    const w = eye(x, y, z, 0.021, 0.032) * 0.21;
    go((x - EX) * w, (y - EY) * w, (z - EZ) * w * 0.55);
  }, (x, y, z) => {
    const w = eye(x, y, z, 0.021, 0.034) * 0.24;
    go(-(y - EY) * w, (x - EX) * w, 0);
  }],
  bridge: [(x, y, z) => go(0, 0, 0.0065 * G(y - 1.65, 0.0125) * G(x, 0.0125) * front(z)), (x, y, z) => {
    const w = S(y, 1.692, 1.665) * S(y, 1.603, 1.612) * S(x, 0.026, 0.012) * S(z, 0.07, 0.092);
    go(0, 0, 0.0095 * w * (0.45 + 0.55 * S(y, 1.665, 1.625)));
  }],
  nose: [(x, y, z) => {
    const w = S(y, 1.665, 1.632) * S(y, 1.602, 1.61) * S(x, 0.03, 0.018) * S(z, 0.066, 0.086);
    go(x * 0.48 * w, 0, 0);
  }, (x, y, z) => {
    const w = S(y, 1.675, 1.63) * S(y, 1.598, 1.609) * S(x, 0.028, 0.016) * S(z, 0.07, 0.09);
    go(0, -0.0085 * w, 0.0015 * w);
  }],
  cheeks: [(x, y, z) => {
    const w = G3(x - 0.055, y - 1.633, z - 0.04, 0.034);
    go(0.0085 * w, 0, 0.003 * w);
  }, (x, y, z) => {
    const w = G3(x - 0.042, y - 1.604, z - 0.058, 0.028);
    go(0.0068 * w, -0.0015 * w, 0.0068 * w);
  }],
  mouth: [(x, y, z) => go(x * 0.32 * G(y - 1.587, 0.013) * S(x, 0.042, 0.022) * front(z), 0, 0), (x, y, z) => {
    const w = (1 - S(abs(y - 1.587), 0.007, 0.0135)) * S(x, 0.036, 0.018) * front(z);
    go(0, (y - 1.587) * 0.62 * w, 0.0022 * w * G(abs(y - 1.587) - 0.0045, 0.004));
  }],
  jaw: [(x, y, z) => {
    const w = S(y, 1.628, 1.59) * S(y, 1.535, 1.556) * S(z, -0.05, -0.01) * S(z, 0.085, 0.055);
    go(x * 0.2 * w, 0, 0);
  }, (x, y, z) => {
    const w = S(y, 1.622, 1.578) * S(y, 1.53, 1.552) * S(x, 0.018, 0.045) * S(z, -0.045, -0.01);
    go(0.002 * w, -0.0105 * w, 0);
  }],
  chin: [(x, y, z) => go(x * 0.38 * G(y - 1.56, 0.02) * S(z, 0.03, 0.06), 0, 0), (x, y, z) => {
    const w = G(y - 1.556, 0.0185) * S(x, 0.05, 0.02) * S(z, 0.02, 0.055);
    go(0, -0.012 * w, 0.004 * w);
  }],
  ears: [(x, y, z) => {
    const w = S(x, 0.074, 0.088) * G(y - 1.648, 0.05) * S(z, -0.05, -0.036) * S(z, 0.022, 0.012);
    go(0.011 * w * S(-z, -0.006, 0.02), 0, 0);
  }, (x, y, z) => {
    const w = S(x, 0.072, 0.082) * (1 - S(Math.hypot(y - 1.648, z + 0.012), 0.036, 0.055)) * 0.36;
    go((x - 0.08) * w, (y - 1.645) * w, (z + 0.006) * w);
  }],
};

/** One field at one point. The middle of the body stays in the middle. */
const feel = (f: Field, x: number, y: number, z: number) => {
  const a = abs(x);
  f(a, y, z);
  dx *= min(1, a * 160) * (x < 0 ? -1 : 1);
};
/** Where a point of the body goes, for one look. */
export function moved(form: Look["form"], p: THREE.Vector3): THREE.Vector3 {
  let a = 0, b = 0, c = 0;
  for (const id of PART_IDS) {
    const v = form[id];
    if (!v) continue;
    for (const k of [0, 1] as const) if (v[k]) {
      feel(FIELDS[id][k], p.x, p.y, p.z);
      a += dx * v[k];
      b += dy * v[k];
      c += dz * v[k];
    }
  }
  return new THREE.Vector3(p.x + a, p.y + b, p.z + c);
}

const STEP = 0.0012;
/** One geometry that can be modelled: what it was, and what each pull adds to it. */
export class Mould {
  readonly geometry: THREE.BufferGeometry;
  private count: number;
  /** Each point, and two neighbours on its surface that tell where the light comes from. */
  private rest: Float32Array;
  private pull: Float32Array;
  private form: Partial<Record<PartId, [number, number]>> = {};
  private at: THREE.Vector3;
  /** Pulls that were used before: which points they move, and how far. A hand on a stick asks for them sixty times a second. */
  private known = new Map<string, { points: Uint32Array; by: Float32Array } | null>();
  /** `at` is the joint that carries it. `press` may first push points somewhere else. */
  constructor(from: THREE.BufferGeometry, at: THREE.Vector3, press?: (p: THREE.Vector3) => void) {
    this.at = at;
    const g = (this.geometry = new THREE.BufferGeometry()), p = from.getAttribute("position"), n = from.getAttribute("normal"), N = (this.count = p.count);
    for (const [name, a] of Object.entries(from.attributes)) if (name !== "position" && name !== "normal") g.setAttribute(name, a);
    g.setIndex(from.index);
    const rest = (this.rest = new Float32Array(N * 9)), kept = new Float32Array(N * 3), v = new THREE.Vector3(), a = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3();
    this.pull = new Float32Array(N * 9);
    for (let i = 0; i < N; i++) {
      v.fromBufferAttribute(p, i).add(at);
      press?.(v);
      a.fromBufferAttribute(n, i).normalize();
      t.set(0, 1, 0);
      if (abs(a.y) > 0.9) t.set(1, 0, 0);
      t.cross(a).normalize();
      b.crossVectors(a, t);
      v.toArray(rest, i * 9);
      v.toArray(kept, i * 3);
      t.multiplyScalar(STEP).add(v).toArray(rest, i * 9 + 3);
      b.multiplyScalar(STEP).add(v).toArray(rest, i * 9 + 6);
    }
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage));
    // Paint and freckles stay on the face they were drawn on.
    g.setAttribute("rest", new THREE.BufferAttribute(kept, 3));
  }
  /** The points one pull reaches, learnt the second time it is asked for. */
  private learn(key: string, f: Field) {
    const known = this.known.get(key);
    if (known) return known;
    if (known === undefined) {
      this.known.set(key, null);
      return null;
    }
    const { rest, count: N } = this, points: number[] = [], by: number[] = [], one = new Float32Array(9);
    for (let i = 0; i < N; i++) {
      let far = 0;
      for (let k = 0; k < 9; k += 3) {
        feel(f, rest[i * 9 + k], rest[i * 9 + k + 1], rest[i * 9 + k + 2]);
        one[k] = dx;
        one[k + 1] = dy;
        one[k + 2] = dz;
        far = max(far, abs(dx), abs(dy), abs(dz));
      }
      if (far < 2e-6) continue;
      points.push(i);
      for (let k = 0; k < 9; k++) by.push(one[k]);
    }
    const all = { points: Uint32Array.from(points), by: Float32Array.from(by) };
    this.known.set(key, all);
    return all;
  }
  /** Only what changed is worked again. */
  shape(form: Look["form"]) {
    const { rest, pull, count: N } = this, first = !this.geometry.boundingSphere, before = moved(this.form, this.at), at = moved(form, this.at);
    let whole = first || before.distanceToSquared(at) > 1e-14;
    const touched: Uint32Array[] = [];
    for (const id of PART_IDS) for (const k of [0, 1] as const) {
      const by = (form[id]?.[k] ?? 0) - (this.form[id]?.[k] ?? 0);
      if (abs(by) < 1e-5) continue;
      const f = FIELDS[id][k], known = this.learn(`${id}${k}`, f);
      if (known) {
        const { points, by: far } = known;
        for (let i = 0, j = 0; i < points.length; i++) for (let o = points[i] * 9, e = o + 9; o < e; o++, j++) pull[o] += far[j] * by;
        if (points.length) touched.push(points);
        continue;
      }
      whole = true;
      for (let i = 0; i < N * 9; i += 3) {
        feel(f, rest[i], rest[i + 1], rest[i + 2]);
        pull[i] += dx * by;
        pull[i + 1] += dy * by;
        pull[i + 2] += dz * by;
      }
    }
    this.form = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, [...v]]));
    if (!whole && !touched.length) return;
    const P = this.geometry.getAttribute("position") as THREE.BufferAttribute, Q = this.geometry.getAttribute("normal") as THREE.BufferAttribute, p = P.array as Float32Array, q = Q.array as Float32Array;
    const place = (i: number) => {
      const j = i * 9, x = rest[j] + pull[j], y = rest[j + 1] + pull[j + 1], z = rest[j + 2] + pull[j + 2];
      const ax = rest[j + 3] + pull[j + 3] - x, ay = rest[j + 4] + pull[j + 4] - y, az = rest[j + 5] + pull[j + 5] - z, bx = rest[j + 6] + pull[j + 6] - x, by = rest[j + 7] + pull[j + 7] - y, bz = rest[j + 8] + pull[j + 8] - z;
      const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      p[i * 3] = x - at.x;
      p[i * 3 + 1] = y - at.y;
      p[i * 3 + 2] = z - at.z;
      q[i * 3] = nx / l;
      q[i * 3 + 1] = ny / l;
      q[i * 3 + 2] = nz / l;
    };
    if (whole) for (let i = 0; i < N; i++) place(i);
    else for (const list of touched) for (const i of list) place(i);
    P.needsUpdate = Q.needsUpdate = true;
    this.geometry.computeBoundingSphere();
  }
  dispose() {
    this.geometry.dispose();
  }
}
