// What the walls of Monolith say can be found, read, disagreed upon and kept.
import { expect, test } from "@playwright/test";
import { ECHO_IDS } from "../src/originals/monolith/data/echoes";
import { GIFTS, LINES, TRACE_IDS } from "../src/originals/monolith/data/lore";
import { MODES } from "../src/originals/monolith/data/rules";
import { PLATE_IDS, plateOf, SETTLED, sign, SIGN_IDS } from "../src/originals/monolith/data/signs";
import { LOOKS } from "../src/originals/monolith/data/looks";
import { Game } from "../src/originals/monolith/sim/game";
import { choose, metOn, newsAt, stageOf, sureAsk, takeGift, tickStory, turnAsk } from "../src/originals/monolith/sim/story";
import { operate } from "../src/originals/monolith/sim/works";
import { idle } from "../src/originals/monolith/sim/state";

const open = (seed: number, two = true) => {
  const g = Game.create("Signes", seed, { ...MODES.normal.rules });
  g.join(0, { ...LOOKS[0], name: "Ana" });
  if (two) g.join(1, { ...LOOKS[1], name: "Bo" });
  g.step([idle(), idle()]);
  g.drain();
  return { g, w: g.world, a: g.world.heroes[0], b: g.world.heroes[1] };
};
test("Monolith : chaque signe tranché se lit sur deux murs, et les autres ne se tranchent jamais", () => {
  for (const id of SETTLED) expect(PLATE_IDS.filter((p) => plateOf(p).includes(id)).length, id).toBeGreaterThan(1);
  const { g, w, a, b } = open(5);
  for (const f of w.land.kit.fixtures) if (f.kind === "plate") {
    operate(w, a, f);
    a.busy = false;
    a.reading = null;
  }
  expect([...w.story.plates].sort()).toEqual([...PLATE_IDS].sort());
  // Two of them read "keep" differently: nobody corrects them.
  choose(w, a, "keep", 0);
  choose(w, b, "keep", 1);
  for (const id of SIGN_IDS) if (sign(id).truth === undefined) for (const i of [0, 1, 2]) choose(w, a, id, i);
  expect(w.story.dried.size).toBe(0);
  // Three wrong guesses are never pointed at; three right ones dry for both.
  const [x, y, z] = SETTLED;
  for (const id of [x, y, z]) choose(w, b, id, (sign(id).truth! + 1) % 3);
  expect(w.story.dried.size).toBe(0);
  for (const id of [x, y, z]) choose(w, b, id, sign(id).truth!);
  expect([...w.story.dried].sort()).toEqual([x, y, z].sort());
  expect(a.lexicon[x]).toBe(sign(x).truth);
  expect(b.lexicon.keep).toBe(1);
  expect(metOn(w, x).length).toBeGreaterThan(1);
  const again = Game.load(JSON.parse(JSON.stringify(g.save()))).world;
  expect([...again.story.dried].sort()).toEqual([x, y, z].sort());
  expect(again.story.plates.size).toBe(PLATE_IDS.length);
});
test("Monolith : tout ce qui est caché existe vraiment quelque part", () => {
  for (const seed of [1, 8, 77]) {
    const { w } = open(seed), left = new Set(w.land.kit.fixtures.flatMap((f) => (f.trace ? [f.trace] : [])));
    expect(TRACE_IDS.filter((t) => !left.has(t) && !t.startsWith("e_")), `graine ${seed}`).toEqual([]);
  }
  const { w, a } = open(3);
  Object.assign(w.flags, { gate: true, power: true, slain: 1, fallen: { mother: 1, titan: 1, king: 1 } });
  w.beasts.length = 0;
  const played = new Set<string>();
  for (const hour of [0.5, 0.95]) for (const id of ECHO_IDS) {
    Object.assign(w.story, { echo: null, hush: 0, seen: {} });
    w.day = 6 + hour;
    const at = stageOf(w, id);
    Object.assign(a, { x: at.x, y: at.y + 0.1, z: at.z, health: 90, state: "up" });
    for (let i = 0; i < 31; i++) {
      w.tick++;
      tickStory(w, 1 / 60);
    }
    if (w.story.echo) played.add((w.story.echo as { id: string }).id);
  }
  expect([...played].sort()).toEqual([...ECHO_IDS].sort());
});
test("Monolith : les terminaux changent, les cadeaux arrivent, les réponses restent", () => {
  const { g, w, a, b } = open(12), terminals = w.land.kit.fixtures.filter((f) => f.kind === "terminal");
  for (const f of terminals) operate(w, a, f);
  const quiet = terminals.filter((f) => newsAt(w, f.trace!)).length;
  Object.assign(w.flags, { gate: true, power: true, slain: 1, fallen: { mother: 1, titan: 1, king: 1 } });
  Object.assign(w.story, { nights: 9, outages: 2, raids: 2 });
  Object.assign(a.stats, { deaths: 1, saves: 1, felled: 60, kills: 30 });
  a.lexicon.keep = 0;
  b.lexicon.keep = 2;
  w.day = 20;
  expect(terminals.filter((f) => newsAt(w, f.trace!)).length).toBeGreaterThan(quiet);
  for (let i = 0; i < 40; i++) for (const f of terminals) operate(w, a, f);
  expect(w.story.heard.size).toBeGreaterThan(12);
  expect(LINES.every((l) => l.text.length < 140)).toBe(true);
  const c = w.land.site("cradle");
  a.home = { x: c.x + 30, y: 0, z: c.z + 12 };
  for (let d = 0; d < 60; d++) {
    w.day = 21.1 + d;
    w.tick = 60;
    tickStory(w, 1 / 60);
    takeGift(w, a);
  }
  expect(w.story.gifts.length).toBe(GIFTS.length);
  // Two hands, one sentence. It cannot be taken back.
  const ring = w.land.kit.fixtures.find((f) => f.kind === "asker")!;
  operate(w, a, ring);
  operate(w, b, ring);
  turnAsk(w, a, 2);
  turnAsk(w, b, -1);
  sureAsk(w, a);
  expect(w.story.vows.garden).toBeUndefined();
  sureAsk(w, b);
  expect(w.story.vows.garden).toEqual(["beast", "out"]);
  operate(w, b, ring);
  expect(b.reading).toBeNull();
  expect(Game.load(JSON.parse(JSON.stringify(g.save()))).world.story.vows.garden).toEqual(["beast", "out"]);
});
test("Monolith : seul, on tient les deux côtés de la phrase", () => {
  const { w, a } = open(4, false), ring = w.land.kit.fixtures.find((f) => f.kind === "asker")!;
  operate(w, a, ring);
  sureAsk(w, a);
  turnAsk(w, a, 1);
  sureAsk(w, a);
  expect(w.story.vows.garden).toEqual(["we", "beast"]);
});
test("Monolith : une partie d’avant les signes s’ouvre et garde ses coffres", () => {
  const { g, w, a } = open(9), crate = w.land.kit.fixtures.find((f) => f.kind === "crate")!;
  operate(w, a, crate);
  const old = JSON.parse(JSON.stringify(g.save()));
  delete old.story;
  for (const h of old.heroes) delete h.words;
  const again = Game.load(old).world;
  expect(again.opened.has(crate.id)).toBe(true);
  expect(again.story.plates.size).toBe(0);
});
