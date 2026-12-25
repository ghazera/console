// The picture: one scene, one camera per diver, everything read from the simulation.
import * as THREE from "three";
import { ITEMS, WARES, type Fancy, type ItemKind, type MonsterKind, type Weather } from "../defs";
import { floorAt, roofless, sees, T, tileAt, type PlaceId } from "../hotel";
import type { Monster } from "../monsters";
import { boatLift, EYE, facing, HOLD_FOR, lampOn, leverAt, SCENE, type Player, type World } from "../sim";
import { beamOf, Cat, DiverBody, embody, Merchant, ordeal, poseOf, type Air, type Body, type Hold } from "./actors";
import { buildRooms, zoneOf, type Building, type Light } from "./building";
import { Dust, glowMaterial, Picture, Rain, Sea, Sky } from "./fx";
import { lettering, marksTexture, type Lettering } from "./ink";
import { noise, ramp, type Spot } from "./motion";
import type { Moving } from "./outdoors";
import { costume, loadSurfaces, matter, POINTS, shared, wearSurfaces, type Surfaces } from "./matter";
import { geometry, loadModels, type Library } from "./models";

export const TINTS = ["#e8a93a", "#d8503c"];
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Quality {
  scale: number;
  samples: number;
  shadow: number;
  mirror: boolean;
}
export const QUALITIES: Quality[] = [
  { scale: 0.55, samples: 0, shadow: 512, mirror: false },
  { scale: 0.75, samples: 0, shadow: 1024, mirror: false },
  { scale: 1, samples: 4, shadow: 1024, mirror: false },
  { scale: 1, samples: 4, shadow: 1024, mirror: true },
];
const LAMP = 125;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const spin = (a: number, b: number, t: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
const hash = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};
/** Lightning: 0..1 over time, and the number of the current strike. */
export function storm(time: number) {
  const k = Math.floor(time / 17), t = time - k * 17 - 3 - hash(k) * 11, near = 0.45 + hash(k + 0.5) * 0.55;
  const pulse = (at: number, l: number) => (t > at && t < at + l ? 1 - (t - at) / l : 0);
  return { flash: Math.max(pulse(0, 0.11), pulse(0.16, 0.08) * 0.6, pulse(0.3, 0.5) * 0.9) * near, strike: t > 0 ? k : k - 1, near };
}
function disc(stops: [number, string][], size = 128) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!, f = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([at, color]) => f.addColorStop(at, color));
  g.fillStyle = f;
  g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
/** What the lamp's glass throws on the walls. */
function cookie() {
  const n = 256, c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d")!, d = g.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x / n - 0.5) * 2, v = (y / n - 0.5) * 2, r = Math.hypot(u, v), a = Math.atan2(v, u);
    let k = 0.42 + 0.58 * Math.exp(-r * r * 5) + 0.16 * Math.exp(-((r - 0.62) ** 2) * 160) + 0.05 * Math.sin(r * 38);
    k *= 1 - 0.1 * Math.exp(-(Math.sin(a * 2 + 0.78) ** 2) * 60) * Math.min(1, r * 3);
    k *= 1 - Math.min(1, Math.max(0, (r - 0.8) / 0.18));
    const i = (y * n + x) * 4;
    d.data[i] = 255 * k;
    d.data[i + 1] = 247 * k;
    d.data[i + 2] = 236 * k;
    d.data[i + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
/** A fixed camera, for menus. */
export interface Shot {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  fov: number;
}
/** Leaves and frames, place by place. */
const DOORS: Record<PlaceId, [leaf: string, frame: string]> = { hotel: ["door", "frame"], liner: ["hatch", "hatchframe"], clinic: ["wardoor", "wardframe"], fair: ["fairdoor", "fairframe"] };
/** How thick the air is outside, and its colour. */
const SKIES: Record<Weather, { haze: number; tint: [number, number, number]; moon: number; mist: number; swell: number }> = {
  calm: { haze: 0.0145, tint: [0.026, 0.042, 0.052], moon: 1, mist: 7, swell: 1 },
  spring: { haze: 0.017, tint: [0.026, 0.045, 0.053], moon: 1.5, mist: 6, swell: 1.7 },
  fog: { haze: 0.052, tint: [0.045, 0.062, 0.068], moon: 0.35, mist: 1.8, swell: 0.55 },
  swarm: { haze: 0.0155, tint: [0.016, 0.042, 0.06], moon: 0.8, mist: 7, swell: 0.8 },
  dark: { haze: 0.026, tint: [0.006, 0.01, 0.013], moon: 0, mist: 5, swell: 1.1 },
};
/** Where the crew keeps what fits on a shelf. */
const SHELF = { x: -1.35, z: 1.2, yaw: Math.PI / 2, boards: [0.78, 0.42, 0.08] };
/** Where the barge waits, next to the boat. */
const BARGE = { x: -6.6, z: 13.2 };
interface Past {
  x: number;
  y: number;
  z: number;
  yaw: number;
  stride: number;
}
interface Eye {
  camera: THREE.PerspectiveCamera;
  hands: THREE.Group;
  lamp: THREE.Object3D;
  palm: THREE.Object3D;
  held: THREE.Mesh;
  lag: THREE.Vector2;
  bob: number;
  sway: number;
  lift: number;
  shock: number;
  dark: number;
  white: number;
  grey: number;
  spirit: number;
  exposure: number;
}

export class Stage {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  library!: Library;
  private surfaces?: Surfaces;
  time = 0;
  /** Height of the sea in this picture. */
  water = 0;
  private level_ = 0;
  flash = 0;
  calm = false;
  /** 0 night .. 1 the morning after. */
  dawn = 0;
  /** Player's choice of brightness. */
  gamma = 1;
  /** How far the boat has gone. */
  private sail = 0;
  world: World | null = null;
  quality = 2;
  eyes: Eye[] = [];
  private picture = new Picture(4);
  private mirror = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
  private scrap = new THREE.WebGLRenderTarget(2, 2);
  private mirrorCamera = new THREE.PerspectiveCamera();
  private blind = new THREE.PerspectiveCamera(1, 1, 0.01, 0.02);
  private level = new THREE.Group();
  private room: THREE.MeshStandardMaterial = matter();
  private things = costume();
  private hot = costume();
  private thing = matter(this.things);
  private hotThing = matter(this.hot);
  private roomMeshes: THREE.Mesh[] = [];
  private outside!: THREE.Mesh;
  private building!: Building;
  private doors: { frame: THREE.Mesh; hinge: THREE.Group }[] = [];
  private marks: THREE.Mesh[] = [];
  private ink = marksTexture();
  private inked = new THREE.MeshBasicMaterial({ map: this.ink, blending: THREE.MultiplyBlending, premultipliedAlpha: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  private moving: { mesh: THREE.Mesh; pose: Moving["pose"] }[] = [];
  private signs: Lettering[] = [];
  private items: THREE.Mesh[] = [];
  private shapes = new Map<string, THREE.BufferGeometry>();
  private divers: DiverBody[] = [];
  /** One body for each resident met tonight. */
  private bodies = new Map<number, Body>();
  private cat!: Cat;
  private merchant!: Merchant;
  private barge = new THREE.Group();
  /** The merchant has come alongside; `pick` leans -1..1 towards what is being looked at. */
  market = false;
  pick = 0;
  fancies: readonly Fancy[] = [];
  private jellies: THREE.Mesh[] = [];
  private jellySkin = new THREE.ShaderMaterial({
    uniforms: { uTime: shared.uTime, uSpark: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: "attribute vec4 tint; varying vec3 vT; varying vec3 vN; varying vec3 vV; uniform float uTime; void main() { vec3 p = position; float s = modelMatrix[3][0] * 3. + modelMatrix[3][2]; float b = sin(uTime * 2.1 + s); if (p.y > -.05) { p.xz *= 1. + b * .09; p.y *= 1. - b * .13; } else { p.xz *= 1. + b * .09 * exp(p.y * 2.); p.x += sin(p.y * 5. + uTime * 1.6 + s) * .06 * -p.y; p.z += cos(p.y * 4. + uTime * 1.3 + s) * .06 * -p.y; } vT = pow(tint.rgb, vec3(2.2)); vN = normalMatrix * normal; vec4 v = modelViewMatrix * vec4(p, 1.); vV = -v.xyz; gl_Position = projectionMatrix * v; }",
    fragmentShader: "varying vec3 vT; varying vec3 vN; varying vec3 vV; void main() { float f = 1. - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(vT * (.1 + 1.3 * pow(f, 2.)) * exp(-length(vV) * .05), 1.); }",
  });
  private spots: THREE.SpotLight[] = [];
  private points: THREE.PointLight[] = [];
  private hemi = new THREE.HemisphereLight("#7fa9b5", "#1c2420", 0.3);
  private bolt = new THREE.DirectionalLight("#bfe4ff", 0);
  private cones: THREE.Mesh[] = [];
  private halos: THREE.Sprite[] = [];
  private haloMap = disc([[0, "rgba(255,255,255,1)"], [0.18, "rgba(255,255,255,.55)"], [0.45, "rgba(255,255,255,.12)"], [1, "rgba(255,255,255,0)"]]);
  private glints!: THREE.Points;
  private sonar!: THREE.Points;
  private glintUniforms = { uTime: shared.uTime, uSize: { value: 600 }, uSonar: { value: 0 } };
  private sea!: Sea;
  private sky!: Sky;
  private rain = new Rain();
  private dust = new Dust();
  private boat!: THREE.Group;
  private handle!: THREE.Object3D;
  private breakerHandle!: THREE.Object3D;
  private flares: THREE.Mesh[] = [];
  private toys: THREE.Mesh[] = [];
  private deck: THREE.Object3D[] = [];
  private past: { players: Past[]; monsters: Map<number, Past>; items: THREE.Vector3[]; doors: number[] } = { players: [], monsters: new Map(), items: [], doors: [] };
  private size = new THREE.Vector2(1, 1);
  private sets: Set<number>[] = [];
  private glowState = new Float32Array(shared.uGlow.value.length);

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", stencil: false, depth: false });
    const r = this.renderer;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.shadowMap.autoUpdate = false;
    r.info.autoReset = false;
    this.scene.matrixWorldAutoUpdate = true;
  }

  async load() {
    [this.library, this.surfaces] = await Promise.all([loadModels(), loadSurfaces()]);
    wearSurfaces(this.surfaces);
    const { scene } = this;
    // A dim surrounding for metals and wet floors.
    const env = new THREE.Scene(), ball = (color: THREE.Color, at: [number, number, number], size: number) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(size, 16, 12), new THREE.MeshBasicMaterial({ color }));
      m.position.set(...at);
      env.add(m);
    };
    env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.02, 0.035, 0.04), side: THREE.BackSide })));
    ball(new THREE.Color(2.2, 1.5, 0.8), [6, 5, 3], 1.6);
    ball(new THREE.Color(0.5, 1.1, 1.3), [-7, 4, -5], 2);
    ball(new THREE.Color(0.3, 0.5, 0.5), [0, 9, 0], 3);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    scene.environment = pmrem.fromScene(env, 0.04).texture;
    pmrem.dispose();
    env.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    scene.add(this.hemi, this.bolt, this.level, this.rain.mesh, this.dust.points);
    this.bolt.position.set(-30, 40, 40);
    const map = cookie();
    for (let i = 0; i < 2; i++) {
      const s = new THREE.SpotLight("#ffe6c2", 0, 30, 0.56, 0.4, 1.25);
      s.map = map;
      s.castShadow = true;
      s.shadow.mapSize.set(1024, 1024);
      s.shadow.camera.near = 0.12;
      s.shadow.camera.far = 22;
      s.shadow.bias = -0.0009;
      s.shadow.normalBias = 0.02;
      s.shadow.radius = 3;
      this.spots.push(s);
      scene.add(s, s.target);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(2.2, 6, 28, 1, true).translate(0, -3, 0).rotateX(-Math.PI / 2), glowMaterial("#ffdfae", 0.085, 6));
      cone.renderOrder = 9;
      this.cones.push(cone);
      scene.add(cone);
    }
    const ghost = new THREE.Mesh(this.cones[0].geometry, glowMaterial("#bfffe6", 0.07, 6));
    const beam = new THREE.Mesh(new THREE.ConeGeometry(2.1, 9, 28, 1, true).translate(0, -4.5, 0).rotateX(-Math.PI / 2), glowMaterial("#ffc46a", 0.2, 9));
    for (const c of [ghost, beam]) {
      c.renderOrder = 9;
      this.cones.push(c);
      scene.add(c);
    }
    for (let i = 0; i < POINTS; i++) {
      const p = new THREE.PointLight("#ffffff", 0, 6, 1.6);
      this.points.push(p);
      scene.add(p);
    }
    for (let i = 0; i < 12; i++) {
      const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.haloMap, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      h.renderOrder = 10;
      this.halos.push(h);
      scene.add(h);
    }
    TINTS.forEach((tint, i) => {
      const body = new DiverBody(this.library, tint, undefined, this.shape("diver")), { rig } = body;
      rig.mesh.layers.set(1 + i);
      rig.look.rim.value = 0.12;
      const item = new THREE.Mesh(new THREE.BufferGeometry(), this.thing), lamp = new THREE.Mesh(this.shape("lantern"), this.thing);
      item.name = "item";
      item.position.set(-0.05, -0.13, 0.05);
      lamp.position.set(0, -0.1, 0.04);
      item.layers.set(1 + i);
      lamp.layers.set(1 + i);
      lamp.name = "lamp";
      rig.get("handL").add(item);
      rig.get("handR").add(lamp);
      this.divers.push(body);
      scene.add(rig.mesh);
    });
    this.cat = new Cat(this.library);
    this.merchant = new Merchant(this.library);
    const raft = new THREE.Mesh(this.shape("barge"), this.room);
    raft.castShadow = raft.receiveShadow = true;
    this.barge.add(raft, this.merchant.rig.mesh);
    this.things.rim.value = 0.05;
    this.hot.rim.value = 0.55;
    TINTS.forEach((tint, i) => this.eyes.push(this.makeEye(tint, i)));
    this.blind.layers.enable(1);
    this.blind.layers.enable(2);
    scene.add(this.blind);
    this.setQuality(this.quality);
  }
  shape(name: string) {
    let g = this.shapes.get(name);
    if (!g) {
      g = geometry(this.library.get(name)!);
      this.shapes.set(name, g);
    }
    return g;
  }
  private makeEye(tint: string, i: number): Eye {
    const camera = new THREE.PerspectiveCamera(72, 1, 0.03, 430);
    camera.layers.enable(2 - i);
    camera.layers.enable(3 + i);
    // Drawn small and close, so that hands never sink into walls.
    const hands = new THREE.Group(), look = costume(tint), skin = matter(look), k = 0.32;
    look.rim.value = 0.1;
    hands.scale.setScalar(k);
    const lamp = new THREE.Group(), fist = new THREE.Mesh(this.shape("fist"), skin), lantern = new THREE.Mesh(this.shape("lantern"), skin);
    fist.scale.x = -1;
    lamp.add(fist, lantern);
    lamp.rotation.y = Math.PI;
    const palm = new THREE.Group(), arm = new THREE.Mesh(this.shape("palm"), skin), held = new THREE.Mesh(new THREE.BufferGeometry(), skin);
    arm.scale.x = -1;
    palm.add(arm, held);
    palm.rotation.y = Math.PI;
    hands.add(lamp, palm);
    hands.traverse((o) => o.layers.set(3 + i));
    camera.add(hands);
    this.scene.add(camera);
    return { camera, hands, lamp, palm, held, lag: new THREE.Vector2(), bob: 0, sway: 0, lift: 0, shock: 0, dark: 1, white: 0, grey: 0, spirit: 0, exposure: 1 };
  }
  setQuality(q: number) {
    this.quality = Math.max(0, Math.min(QUALITIES.length - 1, q));
    const { shadow } = QUALITIES[this.quality];
    for (const s of this.spots) if (s.shadow.mapSize.x !== shadow) {
      s.shadow.mapSize.set(shadow, shadow);
      s.shadow.map?.dispose();
      s.shadow.map = null;
    }
  }
  resize(width: number, height: number, ratio: number) {
    this.renderer.setPixelRatio(1);
    this.size.set(Math.max(2, Math.round(width * ratio)), Math.max(2, Math.round(height * ratio)));
    this.renderer.setSize(this.size.x, this.size.y, false);
  }

  /** Builds the place of a new night. */
  enter(w: World) {
    this.clear();
    this.world = w;
    const { level, library } = this;
    this.building = buildRooms(w.hotel, library);
    this.roomMeshes = this.building.rooms.map((g) => {
      const m = new THREE.Mesh(g, this.room);
      m.castShadow = m.receiveShadow = true;
      m.matrixAutoUpdate = false;
      level.add(m);
      return m;
    });
    this.outside = new THREE.Mesh(this.building.outside, this.room);
    this.outside.receiveShadow = true;
    level.add(this.outside);
    this.marks = this.building.marks.map((g) => {
      const m = new THREE.Mesh(g, this.inked);
      m.renderOrder = 1;
      m.matrixAutoUpdate = false;
      level.add(m);
      return m;
    });
    this.moving = this.building.moving.map(({ geometry: g, pose }) => {
      const mesh = new THREE.Mesh(g, this.room);
      level.add(mesh);
      return { mesh, pose };
    });
    this.signs = this.building.signs.map((s) => {
      const l = lettering(s);
      level.add(l.group);
      return l;
    });
    const [door, casing] = DOORS[w.hotel.place];
    this.doors = w.hotel.doors.map((d) => {
      const hinge = new THREE.Group(), leaf = new THREE.Mesh(this.shape(door), this.room), frame = new THREE.Mesh(this.shape(casing), this.room);
      leaf.castShadow = leaf.receiveShadow = frame.castShadow = frame.receiveShadow = true;
      frame.position.set(d.x, d.floor, d.z);
      // The stop goes on the side the leaf does not open to.
      frame.rotation.y = d.alongX ? (d.side > 0 ? Math.PI : 0) : d.side > 0 ? Math.PI / 2 : -Math.PI / 2;
      level.add(frame);
      hinge.position.set(d.x - (d.alongX ? 0.6 : 0), d.floor, d.z + (d.alongX ? 0 : 0.6));
      hinge.rotation.y = d.alongX ? 0 : Math.PI / 2;
      hinge.add(leaf);
      level.add(hinge);
      return { frame, hinge };
    });
    this.items = [];
    this.boat = new THREE.Group();
    const hull = new THREE.Mesh(this.shape("boat"), this.room), l = leverAt(w), berth = { x: w.hotel.entrance.x, z: w.hotel.boat.z0 - 0.1 };
    this.boat.position.set(berth.x, 0, berth.z);
    hull.castShadow = hull.receiveShadow = true;
    this.handle = new THREE.Mesh(this.shape("lever"), this.room);
    this.handle.position.set(l.x - berth.x, l.y, l.z - berth.z);
    this.boat.add(hull, this.handle);
    this.dress();
    level.add(this.boat, this.barge);
    this.barge.position.set(berth.x + BARGE.x, 0, BARGE.z);
    this.barge.rotation.y = Math.PI / 2 - 0.35;
    this.breakerHandle = new THREE.Mesh(this.shape("handle"), this.room);
    const panel = w.hotel.props.find((p) => p.kind === "breaker");
    if (panel) {
      this.breakerHandle.position.set(panel.x + Math.sin(panel.yaw) * 0.05, panel.y + 0.02, panel.z + Math.cos(panel.yaw) * 0.05);
      this.breakerHandle.rotation.y = panel.yaw;
      level.add(this.breakerHandle);
    }
    this.jellies = w.jellies.map(() => {
      const m = new THREE.Mesh(this.shape("jelly"), this.jellySkin);
      m.renderOrder = 6;
      level.add(m);
      return m;
    });
    const g = new THREE.BufferGeometry(), most = w.items.length + 4;
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(most * 3), 3));
    g.setAttribute("bright", new THREE.BufferAttribute(new Float32Array(most), 1));
    const glint = (through: boolean) => new THREE.ShaderMaterial({
      uniforms: { ...this.glintUniforms, uThrough: { value: through ? 1 : 0 }, uMap: { value: this.haloMap } }, transparent: true, depthWrite: false, depthTest: !through, blending: THREE.AdditiveBlending,
      vertexShader: "attribute float bright; varying float vB; uniform float uTime, uSize, uSonar, uThrough; void main() { vec4 v = modelViewMatrix * vec4(position, 1.); float d = -v.z; float t = pow(.5 + .5 * sin(uTime * 2.3 + position.x * 7. + position.z * 5.), 10.); vB = bright * (uThrough > .5 ? uSonar * (.5 + .5 * sin(uTime * 7. - d * .8)) : (.12 + t) * smoothstep(11., 3., d)); gl_PointSize = vB <= .001 ? 0. : clamp(uSize * (uThrough > .5 ? .22 : .16) / max(.6, d), 2., 90.); gl_Position = projectionMatrix * v; }",
      fragmentShader: "varying float vB; void main() { vec2 p = abs(gl_PointCoord - .5) * 2.; float s = max(0., 1. - length(p)); float star = pow(max(0., 1. - p.x), 3.) * pow(max(0., 1. - p.y * 9.), 2.) + pow(max(0., 1. - p.y), 3.) * pow(max(0., 1. - p.x * 9.), 2.); gl_FragColor = vec4(vec3(1., .84, .5) * (star + s * s * .35) * vB, 1.); }",
    });
    this.glints = new THREE.Points(g, glint(false));
    this.sonar = new THREE.Points(g, glint(true));
    for (const p of [this.glints, this.sonar]) {
      p.frustumCulled = false;
      p.renderOrder = 9;
      level.add(p);
    }
    this.sea = new Sea(w.hotel.cols * T, w.hotel.rows * T);
    const yard = w.hotel.rooms.find(roofless);
    shared.uYard.value = yard ? zoneOf(yard) : 0;
    if (yard) this.rain.uniforms.uYard.value.set(yard.c * T, (yard.c + yard.w) * T, -(yard.r + yard.h) * T, -yard.r * T);
    else this.rain.uniforms.uYard.value.set(0, 0, 0, 0);
    for (const s of this.spots) s.angle = w.upgrades.has("lens") ? 0.72 : 0.56;
    this.sky = new Sky(this.shape("lighthouse"), this.room, w.hotel.entrance.x);
    level.add(this.sea.mesh, this.sky.group);
    this.past = { players: [], monsters: new Map(), items: [], doors: [] };
    this.eyes.forEach((e) => Object.assign(e, { dark: 1, white: 0, grey: 0, spirit: 0, shock: 0, lift: 0 }));
    this.keep();
  }
  private clear() {
    [...this.roomMeshes, ...this.marks].forEach((m) => m.geometry.dispose());
    new Set(this.moving.map((m) => m.mesh.geometry)).forEach((g) => g.dispose());
    this.signs.forEach((s) => s.dispose());
    this.bodies.forEach((b) => b.rig.dispose(true));
    this.bodies.clear();
    this.outside?.geometry.dispose();
    if (this.glints) {
      this.glints.geometry.dispose();
      (this.glints.material as THREE.Material).dispose();
      (this.sonar.material as THREE.Material).dispose();
      this.sea.dispose();
      this.sky.dispose();
    }
    this.level.clear();
    this.flares = [];
    this.toys = [];
    this.deck = [];
  }
  /** What the crew bought to make the boat theirs. */
  deal(what: "sold" | "poor") {
    this.merchant.react(what, this.time);
  }
  dress(fancies = this.fancies) {
    this.fancies = fancies;
    this.deck.forEach((o) => o.removeFromParent());
    this.deck = [];
    const add = (name: string, x: number, y: number, z: number, yaw = 0, scale = 1) => {
      const m = new THREE.Mesh(this.shape(name), this.room);
      m.position.set(x, y, z);
      m.rotation.y = yaw;
      m.scale.setScalar(scale);
      m.castShadow = m.receiveShadow = true;
      this.boat.add(m);
      this.deck.push(m);
    };
    add("shelfrack", SHELF.x, 0, SHELF.z, SHELF.yaw);
    if (fancies.includes("garland")) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) add("garland", s * 1.05, 2.1, 4.3 + i * 0.42, Math.PI / 2, 0.45);
    if (fancies.includes("figurehead")) add("figurehead", 0, 0.95, 9.55, 0, 1.15);
    if (fancies.includes("cat")) {
      this.cat.rig.mesh.position.set(-0.95, 0.52, 2.5);
      this.boat.add(this.cat.rig.mesh);
      this.deck.push(this.cat.rig.mesh);
    }
  }
  dispose() {
    if (this.world) this.clear();
    this.shapes.forEach((g) => g.dispose());
    [...this.divers, this.cat, this.merchant].forEach((b) => b?.rig.dispose(true));
    this.ink.dispose();
    this.inked.dispose();
    this.picture.dispose();
    this.mirror.dispose();
    this.scrap.dispose();
    this.rain.dispose();
    this.dust.dispose();
    this.haloMap.dispose();
    this.scene.environment?.dispose();
    this.spots.forEach((s) => (s.shadow.map?.dispose(), s.map?.dispose()));
    [this.room, this.thing, this.hotThing].forEach((m) => m.dispose());
    if (this.surfaces) Object.values(this.surfaces).forEach((t) => t.dispose());
    this.renderer.dispose();
  }

  /** Remembers where everything was, so that frames can fall between two steps. */
  keep() {
    const w = this.world!;
    const { players, monsters, items, doors } = this.past;
    w.players.forEach((p, i) => (players[i] = { x: p.x, y: p.y, z: p.z, yaw: p.yaw, stride: p.stats.metres }));
    w.monsters.forEach((m) => monsters.set(m.id, { x: m.x, y: m.y, z: m.z, yaw: m.yaw, stride: m.stride }));
    w.items.forEach((item, i) => (items[i] ??= new THREE.Vector3()).set(item.x, item.y, item.z));
    w.doors.forEach((d, i) => (doors[i] = d.swing));
  }

  render(alpha: number, dt: number, rects: Rect[], shot?: Shot) {
    const w = this.world;
    if (!w) return;
    this.time += dt;
    const { time } = this, s = storm(time);
    this.flash = this.calm ? Math.min(0.25, s.flash) : s.flash;
    shared.uTime.value = time;
    // While the merchant is alongside, the sea holds its breath.
    this.level_ += ((this.market ? 1 : 0) - this.level_) * Math.min(1, dt * 3);
    if (this.market && this.level_ < 0.5) this.level_ = 1;
    this.water = lerp(w.water, -0.62, this.level_);
    shared.uWater.value = this.water;
    this.sail = w.outcome ? this.sail + dt * 0.4 : w.leaving > 0 ? (5 - w.leaving) ** 2 * 0.5 : 0;
    this.renderer.info.reset();
    const eyes = w.players.map((p, i) => this.look(w, p, i, alpha, dt));
    this.animate(w, alpha, dt);
    this.lamps(w, dt);
    if (shot) {
      const cam = eyes[0].camera;
      Object.assign(eyes[0], { dark: 0, grey: 0, spirit: 0, shock: 0 });
      cam.position.set(shot.x, shot.y, shot.z);
      cam.rotation.set(shot.pitch, shot.yaw, 0, "YXZ");
      cam.fov = shot.fov;
      cam.layers.enable(1);
      cam.layers.disable(3);
    } else {
      eyes[0].camera.layers.disable(1);
      eyes[0].camera.layers.enable(3);
    }
    this.sets = eyes.map((e) => this.visibleRooms(w, e.camera.position.x, e.camera.position.z));
    this.shadows();
    rects.forEach((rect, i) => this.view(w, i, rect, dt, !!shot));
  }

  // --- Cameras ------------------------------------------------------------------
  private look(w: World, p: Player, i: number, alpha: number, dt: number) {
    const e = this.eyes[i], old = this.past.players[i] ?? p, cam = e.camera;
    const x = lerp(old.x, p.x, alpha), z = lerp(old.z, p.z, alpha) + (p.aboard ? this.sail : 0), speed = Math.hypot(p.vx, p.vz), stride = lerp(old.stride, p.stats.metres, alpha);
    const walking = p.state === "up" ? Math.min(1, speed / 2.4) * (p.swim ? 0.25 : 1) : 0, run = Math.max(0, Math.min(1, (speed - 3) / 1.6)), k = this.calm ? 0.35 : 1;
    e.bob += (walking - e.bob) * Math.min(1, dt * 8);
    const a = stride * (2.5 - run * 0.55), side = { x: Math.cos(p.yaw), z: -Math.sin(p.yaw) };
    let y = lerp(old.y, p.y, alpha) + (EYE - p.low * 0.7), roll = Math.cos(a) * 0.006 * e.bob * k;
    // Climbing aboard follows the boat as it floats up.
    const deck = Math.max(0, Math.min(1, (p.z - w.hotel.boat.z0 + 0.5) / 1.1));
    e.lift += (deck * (this.lift() + this.heave()) - e.lift) * Math.min(1, dt * 7);
    y += e.lift + (Math.abs(Math.sin(a)) * 0.045 - 0.02) * e.bob * (1 + run * 0.7) * k + (p.swim ? Math.sin(this.time * 1.7) * 0.04 : 0);
    const strafe = (p.vx * side.x + p.vz * side.z) / 4.7;
    e.sway += (strafe - e.sway) * Math.min(1, dt * 7);
    roll -= e.sway * 0.035 * k;
    let fov = 74 + run * 6 * k, pitch = p.pitch, yaw = spin(old.yaw, p.yaw, alpha);
    let dark = 0, grey = 0, spirit = 0;
    e.white = 0;
    if (p.state === "caught") {
      const of = SCENE[p.by as MonsterKind] ?? 2, o = ordeal(p.by, of - p.clock, of, k);
      roll += o.roll;
      pitch += o.pitch;
      yaw += o.yaw;
      y += o.up;
      fov += o.fov;
      e.white = o.white * (this.calm ? 0.5 : 1);
      e.dark = dark = o.dark;
    } else if (p.state === "held") {
      // Pulled up by the helmet, feet off the ground.
      const t = HOLD_FOR - p.clock, up = ramp(0, 0.9, t), fight = this.fight[i] = Math.max(0, (this.fight[i] ?? 0) - dt * 3);
      y += up * 0.6 + Math.sin(this.time * 2.1) * 0.03 * k;
      pitch = lerp(pitch, 0.62 + noise(this.time * 0.8, 3) * 0.12, up);
      roll += (Math.sin(this.time * 1.3) * 0.13 + noise(this.time * 17) * 0.1 * fight) * up * k;
      yaw += (Math.sin(this.time * 0.9) * 0.18 + noise(this.time * 15, 2) * 0.12 * fight) * up * k;
      fov -= 10 * up;
      dark = ramp(4.6, 7.5, t) * 0.75;
    } else if (p.state === "down") {
      y = Math.max(lerp(old.y, p.y, alpha) + 0.32, Math.min(this.water + 0.08, y - 1.1));
      roll = 1.05 + Math.sin(this.time * 0.7) * 0.03;
      pitch = p.pitch * 0.5 + 0.1;
      grey = 0.8;
      dark = p.clock > 2.6 && w.players.length === 1 ? 1 : 0;
    } else if (p.state === "wisp") {
      y = lerp(old.y, p.y, alpha) + 1.25 + Math.sin(this.time * 1.3) * 0.08;
      spirit = 1;
    }
    e.grey += (grey - e.grey) * Math.min(1, dt * 3);
    e.spirit += (spirit - e.spirit) * Math.min(1, dt * 2);
    e.dark += (dark - e.dark) * Math.min(1, dt * (dark > e.dark ? 9 : 2.2));
    e.shock = Math.max(0, e.shock - dt * 1.7);
    cam.position.set(x + side.x * Math.sin(a * 0.5) * 0.018 * e.bob * k, y, z + side.z * Math.sin(a * 0.5) * 0.018 * e.bob * k);
    cam.rotation.set(pitch, yaw, roll, "YXZ");
    cam.fov += (fov - cam.fov) * Math.min(1, dt * 9);
    // The lamp trails behind the look, which gives it weight.
    const turn = Math.atan2(Math.sin(p.yaw - e.lag.x), Math.cos(p.yaw - e.lag.x));
    e.lag.x += turn * Math.min(1, dt * 13);
    e.lag.y += (p.pitch - e.lag.y) * Math.min(1, dt * 13);
    if (Math.abs(turn) > 1.2) e.lag.x = p.yaw;
    const up = p.state === "up", heavy = p.heavy >= 0, tuck = 0.5 * Math.max(0, run * e.bob), step = Math.sin(a) * 0.016 * e.bob, hop = Math.abs(Math.cos(a)) * 0.014 * e.bob;
    const dx = Math.max(-0.12, Math.min(0.12, turn * 0.25));
    e.hands.visible = up;
    const lampUp = lampOn(p) ? 0 : 0.13;
    e.lamp.position.set((heavy ? 0.27 : 0.31) + step - dx, -0.33 - lampUp - hop - tuck * 0.05 - (heavy ? 0.12 : 0), -0.72 + tuck * 0.1);
    e.lamp.rotation.set(-0.02 - (this.wrapDown(e.lag.y - p.pitch)) * 0.4, Math.PI + 0.16 + dx * 0.8, 0.06);
    const last = p.bag.length ? w.items[p.bag[p.bag.length - 1]] : null;
    e.palm.visible = !!last || heavy;
    e.palm.position.set(-0.31 + step - dx, -0.34 - hop * 0.8 - (heavy ? 0.1 : 0) + (p.target?.type === "item" ? 0.02 : 0), -0.68);
    e.palm.rotation.set(0.05, Math.PI - 0.1, 0);
    if (last && !heavy) {
      const g = this.shape(modelOf(last.kind));
      if (e.held.geometry !== g) e.held.geometry = g;
      const b = g.boundingBox!, big = Math.max(b.max.x - b.min.x, b.max.z - b.min.z, (b.max.y - b.min.y) * 0.8);
      e.held.scale.setScalar(Math.min(1, 0.19 / big));
      e.held.position.set(0, 0, 0.02);
      e.held.rotation.y = Math.PI + 0.45 + Math.sin(this.time * 0.5) * 0.1;
    }
    e.held.visible = !!last && !heavy;
    return e;
  }
  private resident(w: World, m: Monster, alpha: number, air: Air) {
    let body = this.bodies.get(m.id);
    const victim = w.players.find((p) => (p.state === "caught" || p.state === "held") && p.foe === m.id && p.by === m.kind);
    if (!victim && (m.mood === "gone" || m.body <= 0.02)) {
      if (body) body.rig.mesh.visible = false;
      return;
    }
    if (!body) {
      body = embody(m.kind, this.library, (name) => this.shape(name));
      if (m.kind === "double") {
        const fake = new THREE.Mesh(this.shape("lantern"), body.rig.material);
        fake.position.set(0, -0.1, 0.04);
        body.rig.get("handR").add(fake);
      }
      this.bodies.set(m.id, body);
      this.level.add(body.rig.mesh);
    }
    const old = this.past.monsters.get(m.id) ?? m, { rig } = body;
    if (Math.hypot(old.x - m.x, old.z - m.z) > 2) Object.assign(old, { x: m.x, y: m.y, z: m.z, yaw: m.yaw });
    const at = { x: lerp(old.x, m.x, alpha), y: lerp(old.y, m.y, alpha), z: lerp(old.z, m.z, alpha), yaw: spin(old.yaw, m.yaw, alpha), vx: (m.x - old.x) * 60, vz: (m.z - old.z) * 60 };
    let hold: Hold | null = null;
    if (victim) {
      const cam = this.eyes[victim.id].camera, held = victim.state === "held", of = held ? HOLD_FOR : SCENE[m.kind] ?? 2, t = of - victim.clock;
      hold = { t, of, cam, victim: { x: victim.x, y: victim.y, z: victim.z, yaw: victim.yaw } };
      if (!held) {
        // Face to face, wherever it was standing.
        const f = facing(victim), d = { listener: 1.35, watcher: 1.4, mask: 1.1, eel: 0.75 }[m.kind as string] ?? 0.6, grab = ramp(0, 0.16, t);
        at.x = lerp(at.x, victim.x + f.x * d, grab);
        at.z = lerp(at.z, victim.z + f.z * d, grab);
        at.y = m.kind === "eel" ? cam.position.y - 0.12 : victim.y;
        at.yaw = Math.atan2(at.x - victim.x, at.z - victim.z);
        at.vx = at.vz = 0;
      }
    }
    rig.mesh.visible = true;
    rig.look.fade.value = victim ? 0 : 1 - m.body;
    if (m.kind === "double") {
      const other = w.players.length - 1 - m.prey;
      rig.look.tint.value.set(TINTS[Math.max(0, Math.min(1, other))]);
    }
    body.update({ ...m, stride: lerp(old.stride, m.stride, alpha) }, at, air, hold);
    if (m.kind === "double") {
      const c = this.cones[2], a = at.yaw + Math.sin(this.time * 0.8) * 0.12;
      c.visible = !victim && w.players[m.prey]?.state === "up";
      c.position.set(at.x + Math.cos(at.yaw) * 0.25, at.y + 1.15, at.z - Math.sin(at.yaw) * 0.25);
      c.lookAt(c.position.x - Math.sin(a), c.position.y - 0.12, c.position.z - Math.cos(a));
    }
    const beam = beamOf(body);
    if (beam && !victim) {
      const c = this.cones[3];
      c.visible = true;
      c.position.copy(beam.eye);
      c.lookAt(beam.eye.clone().add(beam.aim));
      (c.material as THREE.ShaderMaterial).uniforms.uColor.value.set("#ffc46a").lerp(new THREE.Color("#ff3a1c"), Math.max(m.burn, m.mood === "hunt" ? 1 : 0));
    }
  }
  /** Where a banked find ends up on deck. */
  private stow(mesh: THREE.Mesh, kind: ItemKind, small: number, large: number) {
    this.boat.add(mesh);
    if (ITEMS[kind].heavy) mesh.position.set([1.25, -1.35, 0.35, -0.4][large % 4], 0, [2.1, 3.35, 3.5, 0.95][large % 4]);
    else if (small < 12) {
      const c = Math.cos(SHELF.yaw), z = Math.sin(SHELF.yaw), along = ((small % 4) - 1.5) * 0.33;
      mesh.position.set(SHELF.x + along * c, SHELF.boards[Math.floor(small / 4)], SHELF.z - along * z);
    } else mesh.position.set(1.35 + hash(small) * 0.4 - 0.2, 0.02 + Math.floor((small - 12) / 6) * 0.2, 0.7 + ((small - 12) % 6) * 0.24);
    mesh.rotation.set(0, SHELF.yaw + (hash(small + 9) - 0.5) * 0.7, 0);
  }
  private wrapDown = (a: number) => Math.max(-0.4, Math.min(0.4, a));
  private lift = () => (this.market ? Math.max(0, this.water + 0.7) : boatLift(this.world!));
  private heave = () => (this.world && this.lift() > 0 ? Math.sin(this.time * 0.9) * 0.05 : 0);
  /** How hard each diver is fighting the hands, 0..1. */
  private fight: number[] = [];
  struggle(player: number) {
    this.fight[player] = 1;
  }

  // --- Bodies -------------------------------------------------------------------
  private animate(w: World, alpha: number, dt: number) {
    const { time } = this, faces: Spot[] = w.players.map((p, i) => ({ p, cam: this.eyes[i].camera.position })).filter(({ p }) => p.state === "up" && !w.outcome).map(({ cam }) => ({ x: cam.x, y: cam.y, z: cam.z }));
    const air: Air = { dt: Math.max(dt, 1e-4), time, water: this.water, ground: (x, z) => floorAt(w.hotel, x, z), faces };
    w.players.forEach((p, i) => {
      const body = this.divers[i], { rig } = body, old = this.past.players[i] ?? p, cam = this.eyes[i].camera, { lift } = this.eyes[i], slide = p.aboard ? this.sail : 0;
      rig.mesh.visible = p.state !== "wisp" && !(w.outcome && !p.aboard);
      if (rig.mesh.visible) {
        const hung = p.state === "held" ? ramp(0, 0.9, HOLD_FOR - p.clock) * 0.6 : 0;
        body.update({ x: lerp(old.x, p.x, alpha), y: lerp(old.y, p.y, alpha) + lift + hung, z: lerp(old.z, p.z, alpha), yaw: spin(old.yaw, p.yaw, alpha), vx: p.vx, vz: p.vz }, poseOf(p, lerp(old.stride, p.stats.metres, alpha)), { ...air, ground: (x, z) => floorAt(w.hotel, x, z) + lift });
        rig.mesh.position.z += slide;
      }
      rig.look.rim.value = p.state === "down" ? 0.4 : 0.12;
      const hand = rig.bones.get("handL")!.getObjectByName("item") as THREE.Mesh, last = p.bag.length && p.state === "up" && p.heavy < 0 ? w.items[p.bag[p.bag.length - 1]] : null;
      hand.visible = !!last;
      if (last) hand.geometry = this.shape(modelOf(last.kind));
      rig.bones.get("handR")!.getObjectByName("lamp")!.visible = p.heavy < 0;
      // Lamp: at the diver's right hand, looking where they look.
      const s = this.spots[i], e = this.eyes[i], f = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(e.lag.y - 0.03, e.lag.x, 0, "YXZ")), right = new THREE.Vector3(Math.cos(e.lag.x), 0, -Math.sin(e.lag.x));
      s.position.copy(cam.position).addScaledVector(right, 0.2).addScaledVector(f, 0.12);
      s.position.y -= 0.2;
      s.target.position.copy(s.position).add(f);
      // A dying battery stutters.
      const weak = p.battery < 0.12 ? 0.35 + 0.65 * (hash(Math.floor(time * 13)) > 0.45 ? 1 : 0.25) : 1;
      // Something heavy in both arms sits right under the lamp; a capture makes it stutter.
      const near = p.state === "caught" || p.state === "held" ? 0.3 + 0.5 * hash(Math.floor(time * 21)) : p.heavy >= 0 ? 0.4 : 1;
      s.intensity = lampOn(p) || ((p.state === "caught" || p.state === "held") && p.lamp) ? LAMP * weak * near * (0.6 + 0.4 * Math.min(1, p.battery * 3)) : 0;
      const cone = this.cones[i];
      cone.visible = lampOn(p);
      cone.position.copy(s.position);
      cone.lookAt(s.target.position);
      cone.scale.set(...(w.upgrades.has("lens") ? [1.32, 1.32, 1] : [1, 1, 1]) as [number, number, number]);
      cone.layers.set(1 + i);
      for (const u of [this.sea.uniforms, this.rain.uniforms]) {
        u.uLampAt.value[i].copy(s.position);
        u.uLampTo.value[i].copy(f);
        u.uLampOn.value[i] = s.intensity / LAMP;
      }
    });
    if (w.players.length < 2) {
      this.divers[1].rig.mesh.visible = this.cones[1].visible = false;
      this.spots[1].intensity = 0;
      this.sea.uniforms.uLampOn.value[1] = this.rain.uniforms.uLampOn.value[1] = 0;
    }

    // Residents.
    this.cones[2].visible = this.cones[3].visible = false;
    for (const m of w.monsters) this.resident(w, m, alpha, air);

    // Things.
    const bright = this.glints.geometry.getAttribute("bright") as THREE.BufferAttribute, where = this.glints.geometry.getAttribute("position") as THREE.BufferAttribute;
    const wanted = new Set(w.players.map((p) => (p.target?.type === "item" ? p.target.id : -1)));
    w.items.forEach((item, i) => {
      let mesh = this.items[i];
      if (!mesh) {
        mesh = this.items[i] = new THREE.Mesh(this.shape(modelOf(item.kind)), this.thing);
        mesh.castShadow = mesh.receiveShadow = true;
        this.level.add(mesh);
      }
      if (item.banked && !item.lost) {
        if (!mesh.userData.stowed) {
          const heavy = !!ITEMS[item.kind].heavy, n = this.items.filter((o) => o?.userData.stowed && o.userData.heavy === heavy).length;
          Object.assign(mesh.userData, { stowed: true, heavy, on: true });
          mesh.material = this.thing;
          this.stow(mesh, item.kind, n, n);
        }
        if (i < bright.count) bright.setX(i, 0);
        return;
      }
      const loose = item.bag < 0 && !item.lost, old = this.past.items[i] ?? mesh.position.set(item.x, item.y, item.z);
      mesh.userData.on = loose;
      mesh.visible = loose;
      mesh.position.set(lerp(old.x, item.x, alpha), lerp(old.y, item.y, alpha), lerp(old.z, item.z, alpha));
      mesh.rotation.set(item.ring > 0 ? Math.sin(time * 60) * 0.05 : 0, item.yaw, item.thief >= 0 ? Math.sin(time * 19) * 0.12 : item.held.length ? Math.sin(time * 5) * 0.02 : 0);
      mesh.material = wanted.has(item.id) ? this.hotThing : this.thing;
      if (i < bright.count) {
        where.setXYZ(i, item.x, item.y + (ITEMS[item.kind].heavy ? 0.7 : 0.12), item.z);
        bright.setX(i, loose && !item.held.length ? (item.kind === "key" || item.kind === "helmet" ? 1.5 : 1) : 0);
      }
    });
    bright.needsUpdate = where.needsUpdate = true;
    this.hot.rim.value = 0.45 + Math.sin(time * 5) * 0.2;
    w.doors.forEach((d, i) => {
      const def = w.hotel.doors[i], { hinge } = this.doors[i], swing = lerp(this.past.doors[i] ?? d.swing, d.swing, alpha), leaf = hinge.children[0];
      // rooms[0] lies to the south for walls along x, to the west otherwise.
      hinge.rotation.y = (def.alongX ? 0 : Math.PI / 2) + (d.broken ? 0 : swing * 1.75 * def.side * (def.alongX ? 1 : -1));
      leaf.rotation.set(d.broken ? 1.42 * def.side : 0, d.broken ? 0.16 : 0, 0);
      leaf.position.y = d.broken ? 0.07 : 0;
    });
    this.jellies.forEach((mesh, i) => {
      const j = w.jellies[i];
      mesh.position.set(j.x, j.y, j.z);
      mesh.scale.setScalar(1 + j.spark * 0.12);
      mesh.rotation.y = j.phase;
    });
    const afloat = Math.min(1, this.lift() * 4);
    this.boat.position.y = this.lift() + this.heave();
    this.boat.rotation.set(Math.sin(time * 0.7) * 0.012 * afloat, 0, Math.sin(time * 0.53) * 0.022 * afloat);
    this.boat.position.z = w.hotel.boat.z0 - 0.1 + this.sail;
    for (const m of this.moving) m.pose(m.mesh, time);
    this.signs.forEach((s, i) => {
      // A bad contact somewhere: the dead letters come back for an instant.
      const t = time + i * 3.7, buzz = hash(Math.floor(t * 17)), spell = hash(Math.floor(t / 2.3) + 40);
      s.light(0.86 + 0.14 * Math.sin(t * 31) * (buzz > 0.8 ? 1 : 0.2), spell > 0.62 ? (buzz > 0.45 ? 0.85 : 0.04) : spell > 0.5 && buzz > 0.9 ? 0.5 : 0.012);
    });
    if (this.fancies.includes("cat")) {
      const danger = Math.max(0, ...w.monsters.map((m) => (["hunt", "stalk", "breath", "lunge", "beg"].includes(m.mood) ? 1 : 0)));
      this.cat.update({ ...air, faces: faces.map((f) => ({ x: f.x - this.boat.position.x, y: f.y - this.boat.position.y, z: f.z - this.boat.position.z })) }, danger);
    }
    this.barge.visible = this.market;
    if (this.market) {
      this.barge.position.y = this.water + 0.32 + Math.sin(time * 0.77 + 1) * 0.045;
      this.barge.rotation.z = Math.sin(time * 0.61) * 0.014;
      this.barge.rotation.x = Math.sin(time * 0.83) * 0.01;
      this.barge.updateMatrixWorld(true);
      this.merchant.update(air, this.barge.worldToLocal(this.eyes[0].camera.position.clone()), this.pick);
    }
    this.handle.rotation.x = w.leaving > 0 ? 0.6 : 0;
    this.breakerHandle.rotation.x = w.power > 0 ? -0.9 : 0.7;
    while (this.flares.length < w.flares.length) {
      const f = new THREE.Mesh(this.shape("flare"), this.thing);
      this.flares.push(f);
      this.level.add(f);
    }
    this.flares.forEach((mesh, i) => {
      const f = w.flares[i];
      mesh.visible = !!f;
      if (f) {
        mesh.position.set(f.x, f.y, f.z);
        mesh.rotation.set(Math.abs(f.vx) + Math.abs(f.vz) > 0.3 ? time * 14 : Math.PI / 2, i, 0);
      }
    });
    while (this.toys.length < w.toys.length) {
      const m = new THREE.Mesh(this.shape("monkey"), this.thing);
      m.castShadow = true;
      this.toys.push(m);
      this.level.add(m);
    }
    this.toys.forEach((mesh, i) => {
      const o = w.toys[i];
      mesh.visible = !!o;
      if (!o) return;
      // Clockwork: it hops at each clap and slowly turns on itself.
      const clap = Math.abs(Math.sin(time * 9)) * Math.min(1, o.left);
      mesh.position.set(o.x, o.y + clap * 0.035, o.z);
      mesh.rotation.set(-0.12 * clap, o.yaw + Math.sin(time * 1.7) * 0.5, Math.sin(time * 9) * 0.1);
      mesh.scale.set(1 + clap * 0.05, 1 - clap * 0.07, 1);
    });
    const wakes = [
      ...w.players.filter((p) => p.state === "up" && p.depth > 0.05).map((p) => ({ x: p.x, z: p.z, power: Math.min(1, Math.hypot(p.vx, p.vz) / 3) })),
      ...w.monsters.filter((m) => m.mood !== "gone" && w.water > floorAt(w.hotel, m.x, m.z)).map((m) => ({ x: m.x, z: m.z, power: Math.min(1.2, m.speed / 2.4) })),
    ];
    this.sea.uniforms.uWakes.value.forEach((v, i) => (wakes[i] ? v.set(wakes[i].x, wakes[i].z, wakes[i].power) : v.set(0, 0, 0)));
    this.sky.update(time, this.flash);
    const weather = SKIES[w.night.weather];
    this.sky.uniforms.uDawn.value = this.dawn;
    this.sky.uniforms.uMoon.value = this.sea.uniforms.uMoon.value = weather.moon;
    this.sky.uniforms.uMist.value = weather.mist;
    this.sky.beamOn(this.sea.uniforms.uBeam.value);
    this.sea.uniforms.uSky.value.setRGB(...weather.tint).multiplyScalar(0.5).lerp(new THREE.Color("#b8604a"), this.dawn);
    this.sea.uniforms.uAlive.value = w.night.weather === "swarm" ? 1 : 0;
    this.rain.uniforms.uFlash.value = this.sea.uniforms.uFlash.value = this.flash;
    this.sea.uniforms.uSwell.value = this.market ? 0.5 : weather.swell;
  }

  // --- Light --------------------------------------------------------------------
  private lamps(w: World, dt: number) {
    const glow = shared.uGlow.value, { time } = this;
    glow.fill(0);
    glow[0] = 1;
    for (const l of this.building.lights) {
      const n = hash(Math.floor(time * 11) + l.seed), slow = 0.5 + 0.5 * Math.sin(time * 0.7 + l.seed), on = w.power > 0;
      let v = l.kind === "exit" ? 0.75 : l.kind === "breaker" ? (on ? 0 : 0.5 + 0.5 * Math.sin(time * 5)) : l.kind === "boiler" ? 0.6 + 0.4 * hash(Math.floor(time * 7) + l.seed) : 0;
      if (l.kind === "sconce" || l.kind === "chandelier") {
        const steady = l.seed % 3 < 1.4;
        v = on ? (w.power < 5 && n > 0.5 ? 0.3 : 1) : l.alive ? (steady ? 0.62 + 0.06 * n : slow > 0.72 && n > 0.35 ? 0.08 : 0.4 + 0.2 * n) : 0;
        // Bulbs burst once the water reaches them.
        if (w.water > l.y + 0.1) v = 0;
      } else if (l.kind === "tube") {
        // Hospital tubes: dead, then far too white for a third of a second.
        const burst = hash(Math.floor(time * 0.9 + l.seed)) > 0.55, tick = hash(Math.floor(time * 23) + l.seed);
        v = on ? (w.power < 5 && n > 0.5 ? 0.2 : tick > 0.97 ? 0.3 : 1) : l.alive ? (l.seed % 3 < 1.2 ? (tick > 0.9 ? 0.35 : 0.72) : burst ? (tick > 0.5 ? 1 : 0.05) : 0.02) : 0;
        if (w.water > l.y + 0.3) v = 0;
      } else if (l.kind === "steady") v = w.water > l.y + 0.2 ? 0 : 0.82 + 0.05 * Math.sin(time * 2.3 + l.seed) + (n > 0.96 ? -0.4 : 0);
      const i = l.lamp || l.seed;
      const was = l.lamp ? this.glowState[l.lamp] : v, now = was + (v - was) * Math.min(1, dt * 18);
      if (l.lamp) {
        this.glowState[l.lamp] = now;
        glow[i] = l.kind === "exit" ? now * 0.5 : Math.max(0.004, now);
      }
    }
    glow[this.building.sky] = 0.05 + this.flash * 1.6;
  }
  private lightAt(l: Light) {
    return l.lamp ? this.glowState[l.lamp] : 0.5;
  }
  /** Gives the five movable lights to whatever matters most to this camera. */
  private assign(w: World, i: number, rooms: Set<number>) {
    const cam = this.eyes[i].camera.position, all: { x: number; y: number; z: number; zone: number; color: THREE.Color; power: number; reach: number }[] = [];
    for (const l of this.building.lights) {
      const k = this.lightAt(l);
      if (k > 0.03) all.push({ ...l, power: l.power * k });
    }
    const add = (x: number, y: number, z: number, color: string, power: number, reach: number, zone = 0) => all.push({ x, y, z, zone, color: new THREE.Color(color), power, reach });
    for (const j of w.jellies) add(j.x, j.y - 0.1, j.z, "#63d8ff", 1.5 + j.spark * 6, 4.5);
    for (const f of w.flares) add(f.x, f.y + 0.25, f.z, "#ff4a26", 13 * (0.75 + 0.25 * hash(Math.floor(this.time * 24))) * Math.min(1, f.left), 11);
    const boat = this.boat.position, lantern = { x: boat.x, y: boat.y + 2.75, z: boat.z + 4.75 };
    add(lantern.x, lantern.y, lantern.z - 0.35, "#ffbe72", 11, 13);
    for (const s of this.building.signs) add(s.x, s.y + 0.1, s.z + 0.9, s.color, 7, 9);
    for (const t of w.toys) add(t.x, t.y + 0.4, t.z, "#ffd28a", 1.1, 3);
    if (this.market) {
      const b = this.merchant.bulb;
      add(b.x, b.y, b.z, "#8ff0d0", 3.2, 5);
      add(this.barge.position.x + 0.9, this.barge.position.y + 2.1, this.barge.position.z, "#ffb05c", 6, 7);
    }
    w.players.forEach((p) => {
      if (p.state === "wisp") add(p.x, p.y + 1.25, p.z, "#8fd8ff", 5, 8);
    });
    // Whatever holds you is lit from below by your own visor: just enough to see its face.
    w.players.forEach((p, k) => {
      if (p.state !== "caught" && p.state !== "held") return;
      const c = this.eyes[k].camera, at = new THREE.Vector3(-0.16, -0.3, -0.12).applyQuaternion(c.quaternion).add(c.position);
      add(at.x, at.y, at.z, "#cfe6dc", 0.42 + 0.12 * hash(Math.floor(this.time * 19)), 2.6);
    });
    for (const m of w.monsters) {
      const b = m.kind === "watcher" && this.bodies.get(m.id), beam = b && beamOf(b);
      if (!beam || m.body < 0.1) continue;
      // Its lantern lights the floor ahead of it, and its own ribs.
      const hot = m.mood === "hunt" ? "#ff7a3a" : "#ffc880";
      add(beam.eye.x + beam.aim.x * 1.9, beam.eye.y + beam.aim.y * 1.9 - 0.3, beam.eye.z + beam.aim.z * 1.9, hot, 5, 8);
    }
    const d = w.monsters.find((m) => m.kind === "double" && m.mood !== "gone");
    if (d) add(d.x - Math.sin(d.yaw) * 0.5, d.y + 1.1, d.z - Math.cos(d.yaw) * 0.5, "#a8ffe0", 1.6 * d.body, 5);
    const eel = w.monsters.find((m) => m.kind === "eel" && m.mood !== "gone");
    if (eel) add(eel.x, eel.y + 0.1, eel.z, "#48ffe0", 1.1, 4);
    const reach = (l: (typeof all)[number]) => {
      const dist = Math.hypot(l.x - cam.x, l.y - cam.y, l.z - cam.z), room = tileAt(w.hotel, l.x, l.z);
      if (dist > 26 || (room >= 0 && !rooms.has(room))) return 0;
      return l.reach < 2.7 ? 1 : l.power / (6 + dist * dist);
    };
    const best = all.map((l) => ({ l, s: reach(l) })).filter((o) => o.s > 0).sort((a, b) => b.s - a.s);
    this.points.forEach((p, k) => {
      const l = best[k]?.l;
      p.intensity = l ? l.power * 1.5 : 0;
      shared.uZones.value[k] = l?.zone ?? 0;
      if (!l) return;
      p.position.set(l.x, l.y, l.z);
      p.color.copy(l.color);
      p.distance = l.reach;
    });
    // Halos around small bright things.
    const halo: { x: number; y: number; z: number; color: string; size: number; power: number; layer?: number }[] = [];
    for (const f of w.flares) halo.push({ x: f.x, y: f.y + 0.1, z: f.z, color: "#ff5a30", size: 1.5, power: 0.9 * Math.min(1, f.left) });
    w.players.forEach((p, k) => {
      if (p.state === "wisp") halo.push({ x: p.x, y: p.y + 1.25, z: p.z, color: "#9adfff", size: 1.2, power: 0.9, layer: 1 + k }, { x: p.x, y: p.y + 1.25, z: p.z, color: "#ffffff", size: 0.3, power: 1, layer: 1 + k });
      else if (lampOn(p)) {
        const s = this.spots[k];
        halo.push({ x: s.position.x, y: s.position.y, z: s.position.z, color: "#ffd79a", size: 0.75, power: 0.5 * Math.max(0, facingEye(s, cam)), layer: 1 + k });
      }
    });
    if (d && d.mood !== "retreat") halo.push({ x: d.x - Math.sin(d.yaw) * 0.45 + Math.cos(d.yaw) * 0.25, y: d.y + 1.15, z: d.z - Math.cos(d.yaw) * 0.45 - Math.sin(d.yaw) * 0.25, color: "#a8ffe0", size: 0.7, power: 0.45 * d.body });
    for (const m of w.monsters) {
      const b = m.kind === "watcher" && this.bodies.get(m.id), beam = b && beamOf(b);
      if (!beam || m.body < 0.1) continue;
      const to = cam.clone().sub(beam.eye).normalize().dot(beam.aim);
      halo.push({ x: beam.eye.x, y: beam.eye.y, z: beam.eye.z, color: m.mood === "hunt" ? "#ff6a30" : "#ffcf86", size: 0.55 + Math.max(0, to) ** 2 * 2.6, power: 0.3 + Math.max(0, to) ** 3 * 0.9 });
    }
    if (this.market) halo.push({ x: this.merchant.bulb.x, y: this.merchant.bulb.y, z: this.merchant.bulb.z, color: "#8ff0d0", size: 0.75, power: 0.6 });
    halo.push({ ...lantern, color: "#ffc27d", size: 1.7, power: 0.55 });
    this.halos.forEach((h, k) => {
      const o = halo[k];
      h.visible = !!o && o.power > 0.02;
      if (!o) return;
      h.position.set(o.x, o.y, o.z);
      h.scale.setScalar(o.size);
      h.layers.set(o.layer ?? 0);
      h.material.color.set(o.color).multiplyScalar(o.power);
    });
  }

  /** Rooms a camera could see: its own, then whatever open doors lead to. */
  private visibleRooms(w: World, x: number, z: number) {
    const { hotel } = w, seen = new Set<number>(), here = tileAt(hotel, x, z), halls = hotel.rooms.filter((r) => r.kind === "corridor").map((r) => r.id);
    const add = (id: number) => {
      if (id < 0 || seen.has(id)) return;
      if (hotel.rooms[id].kind === "corridor") halls.forEach((k) => seen.add(k));
      else seen.add(id);
    };
    add(here < 0 ? 0 : here);
    for (let pass = 0; pass < 3; pass++) for (const d of hotel.doors) {
      const s = w.doors[d.id], [a, b] = d.rooms;
      if ((s.swing < 0.02 && !s.broken) || seen.has(a) === seen.has(b) || Math.hypot(d.x - x, d.z - z) > 26) continue;
      add(a);
      add(b);
    }
    return seen;
  }
  private show(w: World, rooms: Set<number>, cam: THREE.Vector3) {
    const wide = rooms.has(0) || cam.z > -0.5, yard = [...rooms].some((id) => roofless(w.hotel.rooms[id]));
    [this.roomMeshes, this.marks].forEach((list) => list.forEach((m, i) => (m.visible = rooms.has(i))));
    this.moving.forEach((m) => (m.mesh.visible = wide));
    this.signs.forEach((l) => (l.group.visible = wide));
    this.outside.visible = wide;
    this.boat.visible = wide;
    this.sea.show(wide);
    this.sky.group.visible = wide || yard;
    this.rain.mesh.visible = wide || yard;
    w.hotel.doors.forEach((d, i) => (this.doors[i].frame.visible = this.doors[i].hinge.visible = d.rooms.some((r) => rooms.has(r)) && Math.hypot(d.x - cam.x, d.z - cam.z) < 30));
    this.items.forEach((m, i) => {
      if (m.userData.stowed) return;
      const item = w.items[i], room = tileAt(w.hotel, item.x, item.z);
      m.visible = m.userData.on && Math.hypot(item.x - cam.x, item.z - cam.z) < 24 && (room < 0 || rooms.has(room));
    });
    return wide;
  }
  private shadows() {
    const both = new Set(this.sets.flatMap((s) => [...s])), r = this.renderer;
    this.show(this.world!, both, this.eyes[0].camera.position);
    r.shadowMap.needsUpdate = true;
    this.sea.uniforms.uMirrored.value = 0;
    this.sea.uniforms.uMirror.value = null;
    r.setRenderTarget(this.scrap);
    this.blind.position.set(0, -500, 0);
    r.autoClear = true;
    r.render(this.scene, this.blind);
  }

  private view(w: World, i: number, rect: Rect, dt: number, posed: boolean) {
    const r = this.renderer, e = this.eyes[i], p = w.players[i], cam = e.camera, q = QUALITIES[this.quality];
    const vw = Math.max(2, Math.round(rect.w * this.size.x)), vh = Math.max(2, Math.round(rect.h * this.size.y));
    cam.aspect = vw / vh;
    // Wide halves get a lower vertical angle so that nobody sees more than the other.
    const fov = cam.fov;
    if (cam.aspect > 1.2) cam.fov = fov - Math.min(22, (cam.aspect - 1.2) * 14);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    const rooms = this.sets[i], wide = this.show(w, rooms, cam.position), under = cam.position.y < this.water, here = tileAt(w.hotel, cam.position.x, cam.position.z), yard = here >= 0 && roofless(w.hotel.rooms[here]), out = cam.position.z > -0.5 || yard, weather = SKIES[w.night.weather];
    this.assign(w, i, rooms);
    this.sky.follow(cam.position);
    this.sea.follow(cam.position);
    shared.uSubmerged.value = under ? 1 : 0;
    shared.uHaze.value = under ? 0.15 : out ? weather.haze * (posed ? 0.85 : 1) : w.power > 0 ? 0.04 : 0.062;
    shared.uHazeTint.value.setRGB(...((under ? [0.006, 0.034, 0.034] : out ? weather.tint : [0.007, 0.011, 0.013]) as [number, number, number]));
    if (wide) shared.uHazeTint.value.multiplyScalar(1 + this.flash * 4);
    if (this.dawn) shared.uHazeTint.value.lerp(new THREE.Color(0.32, 0.17, 0.12), this.dawn * 0.8);
    const pane = here >= 0 && w.hotel.rooms[here].kind !== "corridor";
    this.hemi.intensity = 0.56 + (w.power > 0 ? 0.5 : 0) + this.flash * (out ? 2.6 : pane ? 0.9 : 0.1) + (out ? 1.6 + this.sky.sweep(cam.position.x, cam.position.z) * 0.6 : 0) + (p.state === "wisp" ? 0.9 : 0) + this.dawn * 1.6;
    this.hemi.color.set("#7fa9b5").lerp(new THREE.Color("#ffb98a"), this.dawn);
    this.scene.environmentIntensity = 0.55 + (out ? 0.3 : 0) + (w.power > 0 ? 0.3 : 0);
    this.bolt.intensity = wide || yard ? weather.moon * 0.95 * (1 - this.dawn) + this.flash * 3.4 + this.dawn * 1.5 : 0;
    this.bolt.color.set("#a9cfe0").lerp(new THREE.Color("#ffb07a"), this.dawn);
    this.rain.mesh.visible &&= this.dawn < 0.5;
    const size = vh;
    this.dust.uniforms.uSize.value = this.glintUniforms.uSize.value = size;
    this.dust.uniforms.uLampAt.value.copy(this.spots[i].position);
    this.dust.uniforms.uLampTo.value.copy(this.spots[i].target.position).sub(this.spots[i].position);
    this.dust.uniforms.uLampOn.value = this.spots[i].intensity / LAMP;
    this.glintUniforms.uSonar.value = Math.min(1, p.sonar);
    this.sonar.visible = p.sonar > 0;
    this.picture.resize(vw, vh, q.samples);
    r.autoClear = true;
    // Mirror image in the water.
    const wet = wide || [...rooms].some((id) => w.hotel.rooms[id].floor < this.water - 0.01);
    this.sea.mesh.visible = wet;
    this.sea.uniforms.uMirrored.value = 0;
    this.sea.uniforms.uMirror.value = null;
    if (q.mirror && wet && !under) {
      const mw = Math.max(2, vw >> 1), mh = Math.max(2, vh >> 1), m = this.mirrorCamera;
      if (this.mirror.width !== mw || this.mirror.height !== mh) this.mirror.setSize(mw, mh);
      this.reflect(cam, m, this.water);
      this.sea.mesh.visible = false;
      const parts = [this.dust.points, this.rain.mesh, e.hands];
      const shown = parts.map((o) => o.visible);
      parts.forEach((o) => (o.visible = false));
      const keep = shared.uWater.value;
      shared.uWater.value = -50;
      r.setRenderTarget(this.mirror);
      r.render(this.scene, m);
      shared.uWater.value = keep;
      parts.forEach((o, k) => (o.visible = shown[k]));
      this.sea.mesh.visible = true;
      this.sea.uniforms.uMirror.value = this.mirror.texture;
      this.sea.uniforms.uMirrored.value = 1;
    }
    r.setRenderTarget(this.picture.scene);
    r.render(this.scene, cam);
    this.picture.bloom(r);
    const g = this.picture.grade, target = p.lamp && p.battery > 0 ? 1.25 : 1.75;
    e.exposure += (target - e.exposure) * Math.min(1, dt * 0.8);
    g.uFrom.value.set(0, 0);
    g.uSize.value.set(1, 1);
    g.uFear.value = p.fear;
    g.uUnder.value = under ? 1 : 0;
    g.uDark.value = e.dark;
    g.uGrey.value = e.grey;
    g.uSpirit.value = e.spirit;
    g.uWhite.value = e.white;
    g.uShock.value = this.calm ? e.shock * 0.3 : e.shock;
    g.uExposure.value = e.exposure * this.gamma;
    g.uCalm.value = this.calm ? 1 : 0;
    g.uPulse.value = Math.pow(0.5 + 0.5 * Math.sin(this.time * 7), 6);
    g.uAspect.value = cam.aspect;
    r.setRenderTarget(null);
    r.setViewport(Math.round(rect.x * this.size.x), Math.round((1 - rect.y - rect.h) * this.size.y), vw, vh);
    this.picture.finish(r);
    cam.fov = fov;
  }
  /** Mirrors a camera about the water, clipping what lies below it. */
  private reflect(from: THREE.PerspectiveCamera, to: THREE.PerspectiveCamera, level: number) {
    const f = new THREE.Vector3(0, 0, -1).applyQuaternion(from.quaternion), up = new THREE.Vector3(0, 1, 0).applyQuaternion(from.quaternion), at = from.position.clone();
    at.y = 2 * level - at.y;
    f.y *= -1;
    up.y *= -1;
    to.position.copy(at);
    to.up.copy(up).negate();
    to.up.multiplyScalar(-1);
    to.lookAt(at.clone().add(f));
    to.layers.mask = from.layers.mask;
    to.near = from.near;
    to.far = 90;
    to.updateMatrixWorld();
    to.projectionMatrix.copy(from.projectionMatrix);
    this.sea.uniforms.uMirrorMatrix.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(to.projectionMatrix).multiply(to.matrixWorldInverse);
    // Oblique near plane (Lengyel), so that only what stands above water is reflected.
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -level + 0.01).applyMatrix4(to.matrixWorldInverse), c = new THREE.Vector4(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant), m = to.projectionMatrix.elements;
    const v = new THREE.Vector4((Math.sign(c.x) + m[8]) / m[0], (Math.sign(c.y) + m[9]) / m[5], -1, (1 + m[10]) / m[14]);
    c.multiplyScalar(2 / c.dot(v));
    m[2] = c.x;
    m[6] = c.y;
    m[10] = c.z + 1;
    m[14] = c.w;
    to.projectionMatrixInverse.copy(to.projectionMatrix).invert();
  }

  /** Small pictures of the finds and of the residents, drawn once. */
  pictures() {
    const size = 160, r = this.renderer, target = new THREE.WebGLRenderTarget(size, size, { samples: 4 }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.01, 60), out: Record<string, string> = {};
    const skin = new THREE.ShaderMaterial({
      side: THREE.DoubleSide, uniforms: { uNight: { value: 0 } },
      vertexShader: "attribute vec4 tint; attribute vec4 fx; varying vec3 vT; varying vec3 vN; varying vec3 vV; varying vec4 vF; void main() { vT = pow(tint.rgb, vec3(2.2)); vF = fx; vN = normalMatrix * normal; vec4 v = modelViewMatrix * vec4(position, 1.); vV = -v.xyz; gl_Position = projectionMatrix * v; }",
      fragmentShader: `uniform float uNight; varying vec3 vT; varying vec3 vN; varying vec3 vV; varying vec4 vF;
        void main() { vec3 n = normalize(vN), v = normalize(vV); if (dot(n, v) < 0.) n = -n;
          vec3 key = normalize(mix(vec3(-.5, .9, .7), vec3(.1, -.7, .75), uNight)), rim = normalize(vec3(.8, .3, -.6));
          float d = max(0., dot(n, key)), s = pow(max(0., dot(n, normalize(key + v))), mix(90., 12., vF.x)) * mix(.25, 2.4, vF.y), f = pow(1. - max(0., dot(n, v)), 3.);
          vec3 c = vT * (mix(.34, .035, uNight) + d * mix(1.15, .85, uNight)) + mix(vec3(1.), vT * 2.5, vF.y) * s * .5 + (f * .35 + max(0., dot(n, rim)) * .5) * mix(vec3(.55, .5, .4), vec3(.1, .5, .5), uNight) + vT * vF.z * 2.;
          c = c / (c + .75) * 1.6; gl_FragColor = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.); }`,
    });
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), skin), box = new THREE.Box3(), pixels = new Uint8Array(size * size * 4), canvas = document.createElement("canvas"), g = canvas.getContext("2d")!;
    canvas.width = canvas.height = size;
    scene.add(mesh);
    const clear = r.getClearAlpha();
    const take = (name: string, model: string, frame?: { y: number; d: number; tall: number; turn: number }) => {
      mesh.geometry = this.shape(model);
      box.copy(mesh.geometry.boundingBox!);
      const c = box.getCenter(new THREE.Vector3()), reach = frame ? frame.d : box.getSize(new THREE.Vector3()).length() / 2 / Math.sin((12 * Math.PI) / 180) * 0.92;
      skin.uniforms.uNight.value = frame ? 1 : 0;
      mesh.rotation.y = frame ? frame.turn : -0.55;
      if (frame) cam.position.set(0, frame.y, reach);
      else cam.position.set(0, c.y + reach * 0.33, reach * 0.94);
      if (!frame) mesh.position.set(0, 0, 0);
      cam.lookAt(0, frame ? frame.tall : c.y, 0);
      r.setRenderTarget(target);
      r.setClearColor(0, 0);
      r.autoClear = true;
      r.render(scene, cam);
      r.readRenderTargetPixels(target, 0, 0, size, size, pixels);
      const image = g.createImageData(size, size);
      for (let y = 0; y < size; y++) image.data.set(pixels.subarray((size - 1 - y) * size * 4, (size - y) * size * 4), y * size * 4);
      g.putImageData(image, 0, 0);
      out[name] = canvas.toDataURL("image/png");
    };
    for (const kind of [...(Object.keys(ITEMS) as ItemKind[]), ...WARES.map((o) => o.id), "garland", "figurehead", "cat", "flare"]) take(kind, kind === "pass" ? "key" : modelOf(kind as ItemKind));
    take("listener", "listener", { y: 1.75, d: 4.6, tall: 2.3, turn: 0.35 });
    take("bellboy", "bellboy", { y: 1.15, d: 1.9, tall: 1.33, turn: 0.3 });
    take("double", "diver", { y: 1.35, d: 2.6, tall: 1.55, turn: -0.35 });
    take("bride", "bride", { y: 1.35, d: 2.7, tall: 1.5, turn: 0.35 });
    take("watcher", "watcher", { y: 1.6, d: 4, tall: 2.05, turn: -0.4 });
    take("mask", "mask", { y: 1.3, d: 4.6, tall: 1.72, turn: 0.3 });
    take("arms", "arms", { y: -1.7, d: 4.4, tall: -0.95, turn: 0.4 });
    take("crab", "crab", { y: 0.32, d: 1.75, tall: 0.15, turn: 0.35 });
    take("eel", "eel", { y: 0.12, d: 2.1, tall: 0, turn: 0.75 });
    r.setRenderTarget(null);
    r.setClearColor(0, clear);
    target.dispose();
    skin.dispose();
    return out;
  }
  shock(player: number, power = 1) {
    this.eyes[player].shock = Math.max(this.eyes[player].shock, power);
  }
  /** Where a point falls in a player's view: 0..1 across, or behind. */
  project(i: number, x: number, y: number, z: number) {
    const cam = this.eyes[i].camera, v = new THREE.Vector3(x, y, z).applyMatrix4(cam.matrixWorldInverse), behind = v.z > -0.05;
    v.applyMatrix4(cam.projectionMatrix);
    return { x: 0.5 + v.x / 2, y: 0.5 - v.y / 2, behind };
  }
  /** Clear line from a player's eyes, for markers. */
  open(i: number, x: number, z: number) {
    const w = this.world!, p = w.players[i];
    return sees(w.hotel, p.x, p.z, x, z, w.shut);
  }
  zone(x: number, z: number) {
    const id = tileAt(this.world!.hotel, x, z);
    return id < 0 ? 0 : zoneOf(this.world!.hotel.rooms[id]);
  }
}
const facingEye = (s: THREE.SpotLight, cam: THREE.Vector3) => {
  const f = s.target.position.clone().sub(s.position).normalize(), to = cam.clone().sub(s.position).normalize();
  return 0.15 + Math.max(0, f.dot(to));
};
export const modelOf = (kind: ItemKind) => ({ clock: "lootclock", painting: "lootpainting", helmet: "helmet" } as Partial<Record<ItemKind, string>>)[kind] ?? kind;
