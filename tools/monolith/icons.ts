// Draws the picture of every item, piece and creature into one sheet, from the game's own
// models. Run in a page (vite serves it), then save the canvas as src/originals/monolith/assets/icons.webp.
// The order of SHEET is the order of the sheet: ui/icons.ts reads the same list.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { geometry, type Library } from "../../src/originals/common/models";
import { costume, matter, plantDepth } from "../../src/originals/monolith/view/matter";
import { COLUMNS, SHEET } from "../../src/originals/monolith/ui/icons";

/** Dark steel on a dark slot: these get more light than the rest. */
const DIM = new Set(["i-blacksword", "i-blackpike", "i-stinger", "i-coal", "i-scale"]);
const CELL = 144, FLORA = new Set(["bush", "flax", "reed", "bulb", "cap", "lume"]);
/** Moving parts, put back where the game puts them. */
const PARTS: Record<string, [string, number, number, number]> = {
  windmill: ["windmill-rotor", 0, 5.6, 0.42], wheel: ["wheel-rotor", 0, 1.2, 0], drill: ["drill-bit", 0, 0, 0], turret: ["turret-head", 0, 1.32, 0], pump: ["pump-arm", 0, 1.02, 0], generator: ["generator-wheel", 0.72, 0.62, 0], keeper: ["keeper-arm", 0, 0.86, 0], sensor: ["sensor-eye", 0, 2.42, 0],
};
/** Seen from: yaw, pitch, roll. */
const POSES: Record<string, [number, number, number]> = {
  "i-arrow": [0.5, 0.1, -0.78], "i-emberarrow": [0.5, 0.1, -0.78], "i-ironarrow": [0.5, 0.1, -0.78], "i-buckler": [0.35, 0.15, 0], "i-targe": [0.35, 0.15, 0], "i-glider": [0.5, 0.5, 0],
  leviathan: [0.32, 0.34, 0], stairs: [2.5, 0.35, 0], stonestairs: [2.5, 0.35, 0], roof: [2.5, 0.3, 0], glassroof: [2.5, 0.3, 0], bed: [0.9, 0.55, 0], rug: [0.6, 0.9, 0], floor: [0.7, 0.6, 0], grate: [0.7, 0.6, 0],
};
export function drawSheet(r: THREE.WebGLRenderer, library: Library) {
  const rows = Math.ceil(SHEET.length / COLUMNS), room = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture;
  r.setClearColor(0, 0);
  r.setSize(COLUMNS * CELL, rows * CELL);
  r.setScissorTest(true);
  SHEET.forEach(([, name], i) => {
    const m = library.get(name);
    if (!m) throw new Error(name);
    const s = new THREE.Scene(), flora = FLORA.has(name), o = new THREE.Mesh(geometry(m), m.bones ? matter("body", { look: costume("#d9702c", "#fff", "#5a3a24") }) : matter(flora ? "flora" : "thing"));
    s.environment = room;
    s.environmentIntensity = 0.5;
    o.castShadow = o.receiveShadow = true;
    if (flora) o.customDepthMaterial = plantDepth();
    const spin = new THREE.Group(), part = PARTS[name], extra = part && library.get(part[0]), low = m.low.clone(), high = m.high.clone();
    if (extra) {
      const at = new THREE.Vector3(part[1], part[2], part[3]), q = new THREE.Mesh(geometry(extra), matter("thing"));
      q.position.copy(at);
      o.add(q);
      low.min(extra.low.clone().add(at));
      high.max(extra.high.clone().add(at));
    }
    const size = high.clone().sub(low), c = low.clone().add(high).multiplyScalar(0.5);
    o.position.copy(c).negate();
    spin.add(o);
    s.add(spin);
    const long = name.startsWith("i-") && size.y > 2.2 * Math.max(size.x, size.z), lying = name.startsWith("i-") && Math.max(size.x, size.z) > 2.6 * size.y, creature = !!m.bones, [yaw, pitch, roll] = POSES[name] ?? (long ? [0.9, 0.12, -0.72] : lying ? [0.6, 0.7, 0] : creature ? [0.75, 0.2, 0] : [0.62, 0.36, 0]);
    s.updateMatrixWorld(true);
    const cam = new THREE.PerspectiveCamera(20, 1, 0.01, 400), dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)), R = size.length() / 2 || 1;
    cam.position.copy(dir).multiplyScalar(R / Math.sin(Math.PI / 18));
    cam.lookAt(0, 0, 0);
    cam.rotateZ(roll);
    cam.updateMatrixWorld();
    // Fill the cell exactly, whatever the shape.
    const v = new THREE.Vector3(), lo = new THREE.Vector2(9, 9), hi = new THREE.Vector2(-9, -9);
    for (const mesh of [o, ...(o.children as THREE.Mesh[])]) for (let k = 0, p = mesh.geometry.getAttribute("position"); k < p.count; k += Math.max(1, Math.floor(p.count / 1500))) {
      v.fromBufferAttribute(p, k).applyMatrix4(mesh.matrixWorld).project(cam);
      lo.min(new THREE.Vector2(v.x, v.y));
      hi.max(new THREE.Vector2(v.x, v.y));
    }
    const half = Math.max(hi.x - lo.x, hi.y - lo.y) * 0.56, mid = lo.clone().add(hi).multiplyScalar(0.5);
    cam.projectionMatrix.premultiply(new THREE.Matrix4().makeTranslation(-mid.x, -mid.y, 0)).premultiply(new THREE.Matrix4().makeScale(1 / half, 1 / half, 1));
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const sun = new THREE.DirectionalLight("#fff0d8", 3.4), back = new THREE.DirectionalLight("#9fc4e8", 1.5), up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion), side = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
    sun.position.copy(dir).multiplyScalar(2).addScaledVector(up, 2).addScaledVector(side, -1.5).multiplyScalar(R);
    back.position.copy(dir).multiplyScalar(-2).addScaledVector(side, 2).addScaledVector(up, 1).multiplyScalar(R);
    if (DIM.has(name)) (sun.intensity = 7), (back.intensity = 6);
    s.add(sun, back, new THREE.HemisphereLight("#cfe2f2", "#6a6254", DIM.has(name) ? 5 : 1.1));
    const x = (i % COLUMNS) * CELL, y = (rows - 1 - Math.floor(i / COLUMNS)) * CELL;
    r.setViewport(x, y, CELL, CELL);
    r.setScissor(x, y, CELL, CELL);
    r.render(s, cam);
  });
}
