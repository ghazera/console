// The two lower halls, their keepers, current, tamed beasts and things that roll or float.
import { expect, test } from "@playwright/test";
import { item, ITEM_IDS, type ItemId } from "../src/originals/monolith/data/items";
import { NODES, type NodeKind } from "../src/originals/monolith/data/nodes";
import { RECIPES } from "../src/originals/monolith/data/recipes";
import { SPECIES, CREATURES } from "../src/originals/monolith/data/creatures";
import { PIECE_IDS, PIECES, type PieceId } from "../src/originals/monolith/data/pieces";
import { MODES } from "../src/originals/monolith/data/rules";
import { count, make, put } from "../src/originals/monolith/sim/bag";
import { spawn } from "../src/originals/monolith/sim/beasts";
import { erect } from "../src/originals/monolith/sim/build";
import { Game } from "../src/originals/monolith/sim/game";
import { growthNear } from "../src/originals/monolith/sim/nature";
import { board, deploy, dismount } from "../src/originals/monolith/sim/rigs";
import { gateAt, type Hero, type World } from "../src/originals/monolith/sim/state";
import { offer, WARDENS } from "../src/originals/monolith/sim/wardens";
import { gateZ, HALLS, REGION_IDS, regionAt, SASES, type Region } from "../src/originals/monolith/world/land";
import { aimAt, begin, goTo, look, run, wrap } from "./support/explorers";
import { brave, feed, readyFor } from "./support/keepers";

const far = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);
const stand = (w: World, h: Hero, x: number, z: number, yaw = 0) => {
  const y = w.space.floorAt(x, z, w.land.soil(x, z) + 3).y;
  Object.assign(h, { x, z, y, airFrom: y, yaw, eyeYaw: yaw, vx: 0, vy: 0, vz: 0 });
};
/** Flat, dry, open ground in a hall. */
function clearing(w: World, region: Region) {
  const H = HALLS[region];
  for (let i = 0; i < 6000; i++) {
    const a = i * 0.7, d = 80 + (i % 110), x = H.x + Math.sin(a) * d, z = H.z + Math.cos(a) * d;
    const flat = [[0, 0], [8, 0], [-8, 0], [0, 8], [0, 14]].every(([p, q]) => w.land.slope(x + p, z + q) < 0.12 && w.land.soil(x + p, z + q) > H.water + 2 && w.space.floorAt(x + p, z + q, 999).y < w.land.soil(x + p, z + q) + 0.1);
    if (flat) return { x, z };
  }
  throw new Error(`pas de clairière dans la halle ${region}`);
}

test("Monolith : le cœur de chaque gardien ouvre la halle d’en dessous, et on y descend à pied", () => {
  const { w, g, heroes } = begin(11, 2);
  for (const k of [1, 2] as const) {
    const lock = w.land.kit.fixtures.find((f) => f.kind === "heartlock" && f.rank === k)!, [a, b] = heroes;
    stand(w, a, lock.x, lock.z + 1.4, Math.PI);
    stand(w, b, lock.x + 3, lock.z + 4, Math.PI);
    a.safe = b.safe = 9999;
    a.gear.body = make(k === 1 ? "ashsuit" : "silksuit");
    b.gear.body = make(k === 1 ? "ashsuit" : "silksuit");
    run(g, 2, (h, i) => h.id === 0 && ((i.use = true), aimAt(h, i, lock.x, lock.y + 1, lock.z), false));
    expect(gateAt(w, k), "sans cœur, rien ne bouge").toBeLessThan(0);
    a.bag[9] = make(k === 1 ? "gullet" : "pulse");
    run(g, 0.3, () => {});
    const heard = run(g, 6, (h, i) => h.id === 0 && ((i.use = true), aimAt(h, i, lock.x, lock.y + 1, lock.z), false));
    expect(gateAt(w, k)).toBeGreaterThan(0);
    expect(heard).toContain("gate");
    run(g, 90, (h, i) => (goTo(h, w, i, h.id * 2, SASES[k].to - 12, 3, true), heroes.every((o) => o.z < SASES[k].to - 6)));
    for (const h of heroes) expect(regionAt(h.z), `${h.look.name} est en bas`).toBe(k + 1);
    expect(gateZ(k)).toBeLessThan(gateZ(k - 1));
  }
});

for (const kind of ["mother", "titan", "king"] as const)
  test(`Monolith : à deux, ${WARDENS[kind].name} tombe et laisse son cœur`, () => {
    test.setTimeout(120_000);
    const { w, g, heroes } = begin(5, 2), { b, home } = readyFor(w, kind);
    expect(offer(w, heroes[0], kind)).toBe(true);
    const seen = new Set<string>(), heard = new Set<string>();
    for (let t = 0; t < 420 && b.mood !== "dead"; t += 5) {
      feed(w);
      for (const c of run(g, 5, (h, i, s) => (seen.add(b.mood), brave(h, w, i, kind, t + s), b.mood === "dead"))) heard.add(c);
      for (const h of heroes) if (h.state === "dead") Object.assign(h, { state: "up", x: home.x, z: home.z + 19, y: home.level + 1, health: 150 });
    }
    expect(b.mood, `il lui reste ${Math.round(b.health)}`).toBe("dead");
    expect(b.phase).toBe(3);
    expect(seen.has("stunned") || kind === "king").toBe(true);
    run(g, 12, () => {});
    expect(w.unlocks.has(kind)).toBe(true);
    const saved = Game.load(JSON.parse(JSON.stringify(g.save())));
    expect(saved.world.unlocks.has(kind)).toBe(true);
    expect(saved.world.wardens[kind].engaged).toBe(false);
  });

test("Monolith : le courant passe, la foreuse remplit le coffre, la tourelle tire et la batterie prend le relais", () => {
  const { w, g, heroes } = begin(11), h = heroes[0], { x, z } = clearing(w, 0);
  w.beasts = [];
  w.herds = [];
  w.quiet = 9999;
  w.day = 1.5;
  stand(w, h, x, z - 4);
  const set = (id: PieceId, dx: number, dz: number) => {
    const p = erect(w, id, x + dx, w.land.soil(x + dx, z + dz), z + dz, 0);
    Object.assign(p, { support: 9, grounded: true });
    return p;
  };
  const engine = set("generator", 0, 0), cell = (set("pylon", 4, 0), set("battery", 6, 2)), lamp = set("bulblamp", 8, 0), drill = set("drill", 4, 6), chest = (set("belt", 4, 8.2), set("belt", 4, 10.2), set("chest", 4, 12.1)), gun = set("turret", 10, 4);
  engine.fuel = 240;
  put(gun.store!, { id: "arrow", n: 30 });
  const live = (p: { id: number }) => w.grid.live.get(p.id) ?? 0;
  run(g, 90, () => {});
  expect(live(lamp)).toBeGreaterThan(0.5);
  expect(live(drill)).toBeGreaterThan(0.5);
  expect(w.grid.cables.length).toBeGreaterThan(3);
  expect(chest.store!.filter(Boolean).length + w.drops.length, "le tapis apporte quelque chose").toBeGreaterThan(0);
  const wolf = spawn(w, "ferlou", x + 24, z + 4), life = wolf.health;
  Object.assign(wolf, { foe: 0, aware: 2, mood: "chase" });
  h.safe = 9999;
  run(g, 14, () => {});
  expect(wolf.health).toBeLessThan(life);
  engine.fuel = 0;
  run(g, 8, () => {});
  expect(live(lamp), "sur batterie").toBeGreaterThan(0.3);
  const back = Game.load(JSON.parse(JSON.stringify(g.save()))), same = back.world.pieces.get(cell.id);
  expect(same?.piece).toBe("battery");
  expect(count(same ? back.world.pieces.get(gun.id)!.store! : [], "arrow")).toBeGreaterThan(0);
});

const TASTES = SPECIES.filter((s) => CREATURES[s].tame);
test("Monolith : on apprivoise en approchant doucement, et la bête reste après une sauvegarde", () => {
  expect(TASTES.length).toBeGreaterThan(5);
  for (const kind of ["ramelin", "braisier", "lanterne"] as const) {
    const { w, g, heroes } = begin(11), h = heroes[0], region: Region = kind === "lanterne" ? 3 : kind === "braisier" ? 2 : 0, { x, z } = clearing(w, region);
    const food: ItemId = CREATURES[kind].tame!.eats[0];
    Object.assign(w, { beasts: [], herds: [], quiet: 9999, day: 1.5 });
    stand(w, h, x, z);
    h.gear.body = make("ashsuit");
    h.bag[0] = { id: food, n: 20 };
    h.held = 0;
    const b = spawn(w, kind, x + 11, z);
    run(g, 90, (o, i, t) => {
      const d = far(o, b), pulse = Math.round(t * 60) % 60;
      if (pulse % 30 === 0) return void (i.crouch = !o.crouch && o.grounded && t > 0.2);
      i.turn = wrap(Math.atan2(b.x - o.x, b.z - o.z) - o.eyeYaw) * 0.3;
      i.my = d > 1.7 + b.radius ? 0.5 : 0;
      i.use = pulse < 30 && o.target?.kind === "beast";
      return !!b.pet;
    });
    expect(b.pet, `${kind} : confiance ${b.trust}`).toBeTruthy();
    const back = Game.load(JSON.parse(JSON.stringify(g.save())));
    expect(back.world.beasts.some((o) => o.pet?.name === b.pet!.name && o.kind === kind)).toBe(true);
  }
});

test("Monolith : le buggy roule à deux, le radeau flotte, le chariot suit, et tout se retrouve à la reprise", () => {
  const { w, g, heroes } = begin(11, 2), [a, b] = heroes, { x, z } = clearing(w, 0);
  Object.assign(w, { beasts: [], herds: [], quiet: 9999 });
  const use = (kit: ItemId) => {
    a.bag[0] = make(kit);
    a.held = 0;
    run(g, 0.4, () => {});
    expect(deploy(w, a)).toBe(true);
    return w.rigs[w.rigs.length - 1];
  };
  stand(w, a, x, z);
  stand(w, b, x + 2, z);
  const car = use("buggykit");
  board(w, a, car);
  board(w, b, car);
  expect([a.state, b.state]).toEqual(["ride", "ride"]);
  const from = { x: car.x, z: car.z };
  run(g, 6, (h, i) => h.id === 0 && ((i.my = 1), false));
  expect(far(car, from)).toBeGreaterThan(8);
  expect(far(a, car)).toBeLessThan(1.5);
  dismount(w, a);
  dismount(w, b);
  run(g, 1, () => {});
  expect([a.state, b.state]).toEqual(["up", "up"]);
  // The lake: the first water deep enough along its shore.
  const L = w.land.lake;
  let shore = L.r + 40;
  while (w.land.soil(L.x + shore, L.z) > -0.5) shore -= 0.5;
  stand(w, a, L.x + shore + 1.2, L.z, -Math.PI / 2);
  const raft = use("raftkit");
  board(w, a, raft);
  const pier = { x: raft.x, z: raft.z };
  run(g, 8, (h, i) => h.id === 0 && ((i.my = 1), (i.turn = wrap(Math.atan2(L.x - h.x, L.z - h.z) - h.eyeYaw) * 0.2), false));
  expect(far(raft, pier)).toBeGreaterThan(5);
  expect(Math.abs(raft.y - w.land.waterAt(raft.z))).toBeLessThan(0.5);
  dismount(w, a);
  stand(w, a, x, z);
  const cart = use("cartkit");
  put(cart.load!, make("steel", 7));
  const back = Game.load(JSON.parse(JSON.stringify(g.save())));
  expect(back.world.rigs.map((r) => r.kind).sort()).toEqual(["buggy", "cart", "raft"]);
  expect(count(back.world.rigs.find((r) => r.kind === "cart")!.load!, "steel")).toBe(7);
});

test("Monolith : cinq minutes dans chaque halle du bas restent stables, avec ou sans tenue", () => {
  test.setTimeout(120_000);
  for (const region of [2, 3] as const) for (const suit of [true, false]) {
    const g = Game.create("bas", 40 + region, { ...MODES.normal.rules }), w = g.world, heroes = [g.join(0, look("Ada")), g.join(1, look("Sol"))];
    for (const h of heroes) {
      stand(w, h, h.id * 2, SASES[region - 1].to - 20);
      if (suit) h.gear.body = make(region === 2 ? "ashsuit" : "silksuit");
    }
    const skies = new Set<string>();
    let worst = 100;
    run(g, 300, (h, i, t) => {
      i.my = Math.sin(t * 0.2 + h.id) > -0.3 ? 1 : 0;
      i.turn = Math.sin(t * 0.31 + h.id * 2) * 0.03;
      i.light = Math.round(t * 60) % 90 === 0;
      skies.add(w.air[region].sky);
      worst = Math.min(worst, h.health);
    });
    expect(w.beasts.every((b) => Number.isFinite(b.x + b.y + b.z)), "aucune bête perdue").toBe(true);
    expect(w.beasts.some((b) => regionAt(b.z) === region), "la halle est habitée").toBe(true);
    expect(skies.size).toBeGreaterThan(0);
    if (!suit) expect(worst, "sans tenue, l’endroit fait mal").toBeLessThan(100);
  }
});

test("Monolith : tout s’obtient, halle après halle, sans rien demander à celle d’après", () => {
  const { w } = begin(9), found = new Set<string>(["berry"]), built = new Set<string>(["hand"]), opened = new Set<string>(["glider", "filter"]);
  const missing: string[] = [];
  // What each hall really grows, read from a real world.
  const grows = REGION_IDS.map((r) => {
    const H = HALLS[r], kinds = new Set<NodeKind>();
    growthNear(w, H.x, H.z, H.r, (g) => void (regionAt(g.z) === r && kinds.add(g.kind)));
    return kinds;
  });
  const KEEPER = [null, "mother", "titan", "king"] as const, HEART = ["heart", "gullet", "pulse", "crown"];
  for (const r of REGION_IDS) {
    for (let more = true; more; ) {
      const before = found.size + built.size;
      const best = (what: "chop" | "mine") => Math.max(0, ...[...found].map((id) => item(id as ItemId).weapon?.[what] ?? 0));
      for (const k of REGION_IDS.slice(0, r + 1)) for (const kind of grows[k]) {
        const n = NODES[kind];
        if (n.tool === "hand" || best(n.tool) >= n.tier) n.drops.forEach(([id]) => found.add(id));
      }
      for (const s of SPECIES) if (CREATURES[s].region <= r) CREATURES[s].drops.forEach(([id]) => found.add(id));
      for (const id of [...found]) {
        const d = item(id as ItemId);
        if (d.smelts && built.has("furnace")) found.add(d.smelts.into);
        if (d.cooks && built.has("fire")) found.add(d.cooks.into);
      }
      if (built.has("furnace")) found.add("coal");
      for (const p of PIECE_IDS) if (Object.keys(PIECES[p].cost).every((id) => found.has(id))) built.add(p);
      for (const c of RECIPES) if ((c.at === "hand" || built.has(c.at)) && (!c.unlock || opened.has(c.unlock)) && Object.keys(c.cost).every((id) => found.has(id))) found.add(c.out);
      more = found.size + built.size > before;
    }
    // Then its keeper: the offering must already be in the bag.
    const k = KEEPER[r];
    if (k) {
      if (!found.has(WARDENS[k].offer[0])) missing.push(`offrande de ${WARDENS[k].name} : ${WARDENS[k].offer[0]}`);
      WARDENS[k].drops.forEach(([id]) => found.add(id));
      opened.add(k);
    } else ["heart", "glow", "ingot", "crystal", "cell"].forEach((id) => found.add(id)), opened.add("stag");
    expect(found.has(HEART[r]), `le cœur qui ouvre la halle ${r + 1}`).toBe(true);
  }
  // One last round, for what the last keeper opens.
  for (const c of RECIPES) if ((c.at === "hand" || built.has(c.at)) && (!c.unlock || opened.has(c.unlock)) && Object.keys(c.cost).every((id) => found.has(id))) found.add(c.out);
  missing.push(...ITEM_IDS.filter((id) => !found.has(id)), ...PIECE_IDS.filter((id) => !built.has(id)));
  expect(missing).toEqual([]);
});
