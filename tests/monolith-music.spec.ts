import { expect, test } from "@playwright/test";
import { ladder, PIECES, read, scale, voices, type Place } from "../src/originals/monolith/audio/tunes";

const places = Object.keys(PIECES) as Place[];
test("chaque mesure est juste : ses temps, ses accords, ses notes dans le ton", () => {
  for (const place of places) {
    const p = PIECES[place], allowed = new Set(scale(p));
    for (const [name, s] of Object.entries(p.sections)) {
      const bars = read(p, name), where = `${place}/${name}`;
      if (s.tune) expect(s.tune.split("|").length, where).toBe(bars.length);
      for (const [i, b] of bars.entries()) {
        expect(b.chords.reduce((t, c) => t + c.beats, 0), where).toBeCloseTo(p.beats);
        for (const n of b.tune) {
          expect(allowed.has(n.midi % 12) || b.chords.some((c) => c.notes.includes(n.midi % 12)), `${where} mesure ${i + 1} note ${n.midi}`).toBe(true);
          expect(n.midi, where).toBeGreaterThanOrEqual(50);
          expect(n.midi, where).toBeLessThanOrEqual(86);
        }
      }
    }
  }
});
test("les partitions ne citent que ce qui existe, et chaque figure tombe dans la mesure", () => {
  for (const place of places) {
    const p = PIECES[place];
    if (p.fight && !["danger"].includes(place)) expect(p.form.length, place).toBeGreaterThanOrEqual(place === "titan" || place === "colosse" || place === "king" ? 3 : 2);
    for (const passage of p.form) for (const [section, parts, level] of passage) {
      expect(p.sections[section], `${place}/${section}`).toBeTruthy();
      expect(level).toBeLessThanOrEqual(1);
      for (const name of parts.split(" ")) {
        const part = p.parts[name];
        expect(part, `${place}/${name}`).toBeTruthy();
        if (part.role === "lead" || part.role === "under") expect(p.sections[section].tune, `${place}/${section}/${name} chante sans mélodie`).toBeTruthy();
        // A figure divides each beat evenly.
        for (const f of part.figure ?? []) expect((f.split(" ").length * 2) % p.beats, `${place}/${name}`).toBe(0);
        for (const k of Object.values(part.kit ?? {})) if (!k.includes("@")) expect(k.length % p.beats, `${place}/${name}`).toBe(0);
      }
    }
  }
});
test("d'un accord à l'autre, les voix bougent peu et disent l'accord", () => {
  for (const place of places) for (const name of Object.keys(PIECES[place].sections)) {
    let before: number[] | null = null;
    for (const b of read(PIECES[place], name)) for (const c of b.chords) {
      const v = voices(c, 54, 3, before);
      expect(v).toHaveLength(3);
      expect(v.every((m) => c.notes.includes(m % 12))).toBe(true);
      expect(new Set(v).size).toBe(3);
      if (before) expect(v.reduce((s, m, i) => s + Math.abs(m - before![i]), 0) / 3, `${place}/${name}`).toBeLessThan(6);
      before = v;
    }
  }
  expect(ladder({ notes: [2, 6, 9] }, 50, 4)).toEqual([50, 54, 57, 62]);
});
test("le même motif revient partout, transformé", () => {
  // Down, up a step, down again: the first three moves of the first bar.
  const shape = (place: Place, section = "A") => read(PIECES[place], section)[0].tune.slice(0, 4).map((n) => n.midi);
  const like = places.filter((p) => PIECES[p].sections.A?.tune && !["danger"].includes(p)).filter((p) => {
    const [a, b, c, d] = shape(p);
    return b < a && c > b && d < c && (a - b >= 4 && a - b <= 7);
  });
  expect(like.length).toBeGreaterThanOrEqual(11);
});
test("tout se joue : ni silence, ni saturation, ni son cassé, et la musique suit le jeu", async ({ page }) => {
  test.setTimeout(90000);
  await page.goto("/");
  const seen = await page.evaluate(async () => {
    const at = (p: string) => `/src/originals/monolith/${p}`, load = (p: string) => import(/* @vite-ignore */ at(p));
    const [{ Score }, { Synth }, { Game }, { MODES }, { LOOKS }, { regionAt }] = await Promise.all(["audio/score.ts", "audio/synth.ts", "sim/game.ts", "data/rules.ts", "data/looks.ts", "world/land.ts"].map(load));
    const g = Game.create("t", 7, { ...MODES.normal.rules }), w = g.world;
    g.join(0, LOOKS[0]);
    for (let i = 0; i < 10; i++) g.step([]);
    const [h] = w.heroes, rate = 22050, out: { place: string; heard: string[]; rms: number; peak: number; most: number; bad: boolean }[] = [];
    const hall = (r: number) => {
      for (let z = 200; z > -9000; z -= 20) if (regionAt(z) === r) return z - 60;
      return 0;
    };
    const halls = ["calm", "marsh", "forge", "deep", "sea", "cold"];
    for (const place of ["title", ...halls, "home", "night", "danger", "boss", "mother", "titan", "king", "leviathan", "colosse"]) for (const phase of place === "boss" || w.wardens[place] ? [1, 3] : [1]) {
      const c = new OfflineAudioContext(2, rate * 9, rate), s = new Synth(c, 0.9, 1), score = new Score(s), heard = new Set<string>();
      for (const k of Object.keys(w.wardens)) Object.assign(w.wardens[k], { engaged: k === place, mood: k === place ? "prowl" : "asleep", phase });
      Object.assign(w.stag, { engaged: place === "boss", done: false, phase });
      Object.assign(h, { z: hall(Math.max(0, halls.indexOf(place))), roof: place === "home", warmth: place === "home" ? 1 : 0, cover: place === "home" ? 1 : 0 });
      w.beasts.length = 0;
      if (place === "danger") w.beasts.push({ foe: h.id, mood: "fight", x: h.x + 4, z: h.z } as never);
      w.day = place === "night" ? 3 : 3.45;
      score.title = place === "title";
      let most = 0;
      for (let t = 0; t < 8.8; t += 1 / 20) void c.suspend(t).then(() => {
        score.tick(score.title ? null : w, 1 / 20);
        score["rest"] = 0;
        most = Math.max(most, score["band"].playing);
        heard.add(score.place);
        void c.resume();
      });
      const b = await c.startRendering();
      let sum = 0, peak = 0, bad = false;
      for (let k = 0; k < 2; k++) for (const v of b.getChannelData(k)) {
        if (!Number.isFinite(v)) bad = true;
        sum += v * v;
        peak = Math.max(peak, Math.abs(v));
      }
      out.push({ place, heard: [...heard], rms: Math.sqrt(sum / (b.length * 2)), peak, most, bad });
    }
    return out;
  });
  for (const s of seen) {
    expect(s.bad, s.place).toBe(false);
    expect(s.heard.at(-1), `${s.place} : ${s.heard}`).toBe(s.place);
    expect(s.rms, `${s.place} se tait`).toBeGreaterThan(0.006);
    expect(s.peak, `${s.place} sature`).toBeLessThan(0.98);
    expect(s.most, `${s.place} : trop de voix`).toBeLessThan(110);
  }
});
