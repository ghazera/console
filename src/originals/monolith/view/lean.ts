// Trees seen from very far: fewer leaves, each of them larger. The outline and the
// colour stay, three quarters of the work goes.
import * as THREE from "three";

/** Leaves are loose pieces of four triangles, branches have a dozen, trunks more. */
export function lean(from: THREE.BufferGeometry, keep = 0.34): THREE.BufferGeometry {
  const pos = from.getAttribute("position"), index = from.index!, root = Array.from({ length: pos.count }, (_, i) => i), at = new Map<string, number>();
  const find = (i: number) => {
    while (root[i] !== i) i = root[i] = root[root[i]];
    return i;
  };
  for (let i = 0; i < pos.count; i++) {
    const k = `${Math.round(pos.getX(i) * 500)},${Math.round(pos.getY(i) * 500)},${Math.round(pos.getZ(i) * 500)}`, same = at.get(k);
    if (same === undefined) at.set(k, i);
    else root[find(i)] = find(same);
  }
  for (let t = 0; t < index.count; t += 3) {
    root[find(index.getX(t))] = find(index.getX(t + 1));
    root[find(index.getX(t + 1))] = find(index.getX(t + 2));
  }
  const pieces = new Map<number, number[]>();
  for (let t = 0; t < index.count; t += 3) {
    const r = find(index.getX(t)), list = pieces.get(r) ?? [];
    list.push(t);
    pieces.set(r, list);
  }
  const out = from.clone(), moved = out.getAttribute("position") as THREE.BufferAttribute, kept: number[] = [], grow = Math.min(1.75, 1 / Math.sqrt(keep));
  let leaves = 0, branches = 0;
  for (const list of pieces.values()) {
    const leaf = list.length <= 6, branch = !leaf && list.length <= 24;
    if (leaf && (leaves += keep) < 1) continue;
    if (leaf) leaves--;
    if (branch && ++branches % 2) continue;
    for (const t of list) for (let k = 0; k < 3; k++) kept.push(index.getX(t + k));
    if (!leaf) continue;
    const own = new Set(list.flatMap((t) => [0, 1, 2].map((k) => index.getX(t + k)))), mid = new THREE.Vector3();
    for (const i of own) mid.add(new THREE.Vector3().fromBufferAttribute(pos, i));
    mid.divideScalar(own.size);
    for (const i of own) moved.setXYZ(i, mid.x + (pos.getX(i) - mid.x) * grow, mid.y + (pos.getY(i) - mid.y) * grow, mid.z + (pos.getZ(i) - mid.z) * grow);
  }
  out.setIndex(kept);
  return out;
}
