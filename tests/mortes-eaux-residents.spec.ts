import { expect, test } from "@playwright/test";
import { nightAt, PLACES, residentsAt, STORY, weatherOf, WEATHERS } from "../src/originals/mortes-eaux/defs";
import { buildHotel, cellCenter, findPath, freeCell, type PlaceId } from "../src/originals/mortes-eaux/hotel";
import type { Monster } from "../src/originals/mortes-eaux/monsters";
import { createWorld, HOLD_FOR, SCENE, seize, type World } from "../src/originals/mortes-eaux/sim";
import { playNight } from "./support/divers";
import { corridor, place, run } from "./support/shift";

const ELSEWHERE: PlaceId[] = ["liner", "clinic", "fair"];
for (const id of ELSEWHERE) {
  test(`Mortes-Eaux, ${id} : tout s’atteint, les clés avant les serrures`, () => {
    for (let n = 1; n <= STORY; n++)
      for (let seed = 1; seed <= 5; seed++) {
        const w = createWorld(seed * 1013, n, 2, [], 0.56, 1, { place: id, weather: "calm" }), { hotel } = w, start = freeCell(hotel.nav, hotel.entrance.x, -1);
        for (const item of w.items) {
          const path = findPath(hotel.nav, start, freeCell(hotel.nav, item.x, item.z), () => 1);
          expect(path, `${item.kind}, nuit ${n}, plan ${seed}`).not.toBeNull();
          const end = cellCenter(hotel.nav, path!.at(-1)!);
          expect(Math.hypot(end.x - item.x, end.z - item.z)).toBeLessThan(2);
        }
        const locks = hotel.doors.filter((d) => d.locked), keys = w.items.filter((i) => i.kind === "key");
        expect(keys.map((k) => k.link).sort()).toEqual(locks.map((d) => d.id).sort());
        keys.forEach((k) => expect(hotel.rooms[k.room].locked).toBe(false));
        expect(w.items.reduce((s, i) => s + i.value, 0)).toBeGreaterThan(w.night.quota * 1.5);
      }
  });
  test(`Mortes-Eaux, ${id} : une nuit se gagne à deux`, () => {
    for (const n of [1, 3, 5]) {
      let won = 0;
      for (let k = 0; k < 4 && !won; k++) won += Number(playNight(createWorld(978 + n + k * 977, n, 2, n > 2 ? ["bag", "soles", "battery"] : [], 0.56, 1, { place: id, weather: "calm" }), [1, 1])?.won);
      expect(won, `nuit ${n}`).toBeGreaterThan(0);
    }
  });
}

test("Mortes-Eaux : chaque lieu a ses pièces, ses habitants et son prix", () => {
  const kinds = (id: PlaceId) => new Set([1, 2, 3, 4].flatMap((seed) => buildHotel(seed * 77, nightAt(3, 2, 1, id).plan).rooms.map((r) => r.kind)));
  expect([...kinds("clinic")]).toEqual(expect.arrayContaining(["ward", "morgue"]));
  expect([...kinds("liner")]).toEqual(expect.arrayContaining(["cabin", "engine"]));
  expect([...kinds("fair")]).toEqual(expect.arrayContaining(["midway", "mirrors"]));
  expect(kinds("hotel").has("ward")).toBe(false);
  for (const { id, natives, worth } of PLACES) {
    const all = Array.from({ length: STORY }, (_, i) => residentsAt(nightAt(i + 1, 2, 1, id))).flat();
    expect(all).toEqual(expect.arrayContaining(natives));
    expect(nightAt(3, 2, 1, id).worth).toBeCloseTo(worth);
    // The chart may be read twice: the sky does not change its mind.
    expect(weatherOf(4, id)).toBe(weatherOf(4, id));
    expect(weatherOf(1, id)).toBe("calm");
  }
  expect(nightAt(3, 2, 1, "clinic").quota).toBeGreaterThan(nightAt(3, 2).quota);
  const rough = nightAt(3, 2, 1, "hotel", "spring"), calm = nightAt(3, 2);
  expect(rough.length).toBeLessThan(calm.length);
  expect(rough.worth).toBeCloseTo(calm.worth * (1 + WEATHERS.spring.bonus));
  expect(nightAt(3, 2, 1, "hotel", "swarm").jellyfish).toBeGreaterThan(calm.jellyfish);
});

/** One diver in the corridor, the other waiting on the pier. */
const alone = () => {
  const stage = corridor(3);
  stage.w.players[1].z = 9;
  return { ...stage, p: stage.w.players[0] };
};
const EAST = -Math.PI / 2;

test("Mortes-Eaux : la Mariée pleure tant qu’on ne la fixe pas", () => {
  const weep = (yaw: number) => {
    const { w, z, p } = alone();
    p.yaw = yaw;
    place(w, "bride", { x: 9, z, yaw: EAST, mood: "weep", clock: 0, burn: 0 });
    return run(w, 5);
  };
  expect(weep(EAST)).toEqual(expect.arrayContaining(["spotted", "scream", "caught"]));
  expect(weep(-EAST)).not.toContain("scream");
});

test("Mortes-Eaux : la Mariée dans le dos, il ne faut pas se retourner", () => {
  const behind = (turn: number) => {
    const { w, z, p } = alone();
    place(w, "bride", { x: 3.2, z, mood: "stalk", prey: 0, clock: 0, anger: 0 });
    return { cues: run(w, 9, (_, t) => ({ turn: t > 2.5 && t < 3.4 ? turn : 0 })), p };
  };
  const brave = behind(0.006);
  expect(brave.cues).toEqual(expect.arrayContaining(["breath", "vanish"]));
  expect(brave.p.state).toBe("up");
  // A slow half-turn with the stick, and small glances for comparison.
  expect(behind(0.045).cues).toContain("caught");
});

test("Mortes-Eaux : le Veilleur ne voit que la lumière", () => {
  const meet = (lamp: boolean) => {
    const { w, z, p } = alone();
    Object.assign(p, { lamp, crouch: !lamp, low: lamp ? 0 : 1 });
    place(w, "watcher", { x: 11, z, yaw: -EAST, mood: "search", clock: 0, burn: 0 });
    return run(w, 4);
  };
  expect(meet(true)).toEqual(expect.arrayContaining(["scan", "glare"]));
  const dark = meet(false);
  expect(dark).not.toContain("glare");
  expect(dark).not.toContain("caught");
});

test("Mortes-Eaux : Grosse-Tête se paie, ou se sert", () => {
  const beg = (pay: boolean) => {
    const { w, z, p } = alone(), item = w.items.find((i) => i.value >= 30 && i.kind !== "key" && i.kind !== "pearl")!;
    p.bag = [item.id];
    item.bag = 0;
    place(w, "mask", { x: 5.4, z, yaw: -EAST, mood: "hunt", prey: 0, clock: 0 });
    return { cues: run(w, 6, (_, t) => ({ drop: pay && t > 1 && t < 1.05 })), item, p };
  };
  const paid = beg(true);
  expect(paid.cues).toEqual(expect.arrayContaining(["beg", "gulp"]));
  expect(paid.item.lost).toBe(true);
  expect(paid.p.state).toBe("up");
  expect(beg(false).cues).toContain("caught");
});

test("Mortes-Eaux : les Bras saisissent qui reste debout", () => {
  const under = (low: boolean) => {
    const { w, z, p } = alone();
    Object.assign(p, { crouch: low, low: low ? 1 : 0 });
    place(w, "arms", { x: 6, z, mood: "hang", wait: 0 });
    return run(w, 4, { my: 1 });
  };
  expect(under(false)).toContain("grab");
  expect(under(true)).not.toContain("grab");
});

test("Mortes-Eaux : on se débat seul, ou l’autre décroche plus vite", () => {
  const held = () => {
    const { w, z } = corridor(3), [a, b] = w.players, m = place(w, "arms", { x: a.x, z, mood: "hunt", prey: 0 });
    seize(w, a, m);
    b.x = 9;
    return { w, a, b, m };
  };
  const time = (w: World, orders: Parameters<typeof run>[2], other: Parameters<typeof run>[2] = {}) => {
    let t = 0;
    while (w.players[0].state === "held" && t < HOLD_FOR + 1) {
      run(w, 0.1, orders, other);
      t += 0.1;
    }
    return t;
  };
  const lazy = held();
  time(lazy.w, {});
  expect(lazy.a.state).toBe("down");
  const fighter = held(), mash = time(fighter.w, (w) => ({ use: Math.floor(w.time * 12) % 2 === 0 }));
  expect(fighter.a.state).toBe("up");
  const saved = held();
  Object.assign(saved.b, { x: saved.a.x + 1.1, z: saved.a.z, yaw: Math.PI / 2, pitch: 0 });
  const help = time(saved.w, {}, { use: true });
  expect(saved.a.state).toBe("up");
  expect(help).toBeLessThan(HOLD_FOR);
  expect(mash).toBeLessThan(HOLD_FOR);
  // Sated: they let the next one through for a while.
  expect(saved.m.mood).toBe("sated");
});

test("Mortes-Eaux : les Petits emportent ce qui traîne et lâchent quand on approche", () => {
  const { w, z, p } = alone(), item = w.items.find((i) => i.value > 0 && i.kind !== "pearl" && i.bag < 0)!;
  p.lamp = false;
  Object.assign(item, { x: 11, y: 0, z, room: -1 });
  const m = place(w, "crab", { x: 13, z, mood: "roam", wait: 0, loot: -1 });
  expect(run(w, 3)).toContain("snatch");
  expect(item.thief).toBe(m.id);
  Object.assign(p, { x: m.x - 1, z: m.z, yaw: EAST });
  expect(run(w, 0.5)).toContain("giggle");
  expect(item.thief).toBe(-1);
});

test("Mortes-Eaux : le singe attire, le sérum relève l’allure, l’œil casse à votre place", () => {
  const { w, z, p } = alone();
  Object.assign(p.belt, { monkey: 1, serum: 1 });
  const m = place(w, "listener", { x: 24, z, mood: "roam", wait: 30 });
  expect(run(w, 0.1, { swap: true })).toContain("swap");
  expect(p.tool).toBe("monkey");
  const cues = run(w, 3, (_, t) => ({ tool: t < 0.02 }));
  expect(cues).toEqual(expect.arrayContaining(["wound", "toy"]));
  expect(p.belt.monkey).toBe(0);
  expect(m.mood).not.toBe("roam");
  const calm = alone();
  Object.assign(calm.p, { tool: "serum", belt: { ...calm.p.belt, serum: 1 } });
  expect(run(calm.w, 0.1, { tool: true })).toContain("serum");
  expect(calm.p.boost).toBeGreaterThan(10);

  const lucky = createWorld(303, 3, 2, ["charm"]), q = lucky.players[0];
  expect(lucky.charm).toBe(1);
  Object.assign(q, { x: 4, z, aboard: false });
  seize(lucky, q, { id: 99, kind: "arms", x: 4, z } as Monster);
  expect(["up", "held"]).toContain(q.state);
});

test("Mortes-Eaux : ce qu’on prend sur un meuble tombe au sol quand on le lâche", () => {
  const { w, z, p } = alone(), item = w.items.find((i) => i.room >= 0 && i.value > 0 && i.kind !== "pearl")!;
  p.bag = [item.id];
  item.bag = 0;
  expect(run(w, 1.5, (_, t) => ({ drop: t < 0.02 })).some((c) => c === "drop" || c === "break")).toBe(true);
  expect(item.bag).toBe(-1);
  expect(item.y).toBeLessThan(0.05);
  expect(Math.abs(item.z - z)).toBeLessThan(1.5);
});

test("Mortes-Eaux : le passe-partout ouvre sans clé", () => {
  const w = createWorld(303, 3, 2, [], 0.56, 1, { place: "hotel", weather: "calm", wares: { monkey: 0, serum: 0, pass: 1 } }), door = w.hotel.doors.find((d) => d.locked)!, p = w.players[0];
  Object.assign(w, { night: { ...w.night, monsters: [] }, jellies: [] });
  // On whichever side of the door is not the locked room.
  const outside = w.hotel.rooms[door.rooms.find((r) => r >= 0 && !w.hotel.rooms[r].locked)!], cx = (outside.c + outside.w / 2) * 3, cz = -(outside.r + outside.h / 2) * 3;
  const wide = Math.abs(cx - door.x) > Math.abs(cz - door.z), sides = wide ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[0, 1], [0, -1], [1, 0], [-1, 0]];
  const opened = sides.some(([dx, dz]) => {
    Object.assign(p, { x: door.x + dx, z: door.z + dz, y: outside.floor, yaw: Math.atan2(dx, dz), pitch: 0, aboard: false });
    run(w, 0.1);
    if (p.target?.type !== "door" || p.target.id !== door.id) return false;
    return run(w, 6, { use: true }).includes("unlock");
  });
  expect(opened).toBe(true);
  expect(w.players[0].belt.pass + (w.players[1]?.belt.pass ?? 0)).toBe(0);
});

test("Mortes-Eaux : chaque capture dure le temps de sa mise en scène", () => {
  for (const [kind, long] of Object.entries(SCENE)) {
    expect(long, kind).toBeGreaterThan(1.5);
    expect(long, kind).toBeLessThan(3);
  }
});
