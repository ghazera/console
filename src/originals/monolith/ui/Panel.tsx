// The panel of one player, drawn from its desk. A mouse may point at anything; a pad moves
// the same cursor.
import { useEffect, useRef, useSyncExternalStore, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import type { Icons, Seat } from "../../common/pads";
import { touch } from "../../common/touch";
import { CREATURES, type Species } from "../data/creatures";
import { item, ITEMS, type Harm, type ItemId } from "../data/items";
import { plateOf, sign, type SignId, wordOf } from "../data/signs";
import { metOn } from "../sim/story";
import { piece } from "../data/pieces";
import { RECIPES, type Recipe } from "../data/recipes";
import { progressOf, SKILL_IDS, SKILLS } from "../data/skills";
import { NODES } from "../data/nodes";
import { glyph, type Binds, type Part, type Press } from "../input";
import { armourOf, warmOf } from "../sim/bag";
import { BENCH_NAME } from "../sim/craft";
import { BELT, level, type Stack } from "../sim/state";
import { most } from "../sim/survival";
import { WARDENS, type WardenKind } from "../sim/wardens";
import type { Chart } from "./chart";
import { Desk, SECTIONS, TAB_NAMES, TILES, type Cell, type Group, type Where } from "./desk";
import { cut, type Picture } from "./icons";
import { PLACES_OF } from "../world/chapters";
import { passage } from "./glyphs";
import { burdens, feltText, goal, hourText, seasonName } from "./text";

const Pic = ({ of, cls = "" }: { of: Picture; cls?: string }) => <i className={`mono-pic ${cls}`} style={cut(of)} />;
/** A mouse points before it clicks. A finger cannot: its first tap points, the second acts. */
const over = (point: () => void) => (e: PointerEvent) => !(touch.on && e.pointerType === "touch") && point();
const tap = (on: boolean, point: () => void, act: () => void) => () => {
  if (!on) point();
  if (on || !touch.on) act();
};
const HARMS: Record<Harm, string> = { blunt: "Contondant", slash: "Tranchant", pierce: "Perçant", shock: "Électrique" };
/** What a finger does where it stands, without a button for it. */
const BY_HAND = new Set<Press | "move" | "zoom">(["move", "zoom", "left", "right", "up", "down"]);
interface Props {
  desk: Desk;
  seat: Seat;
  binds: Binds;
  icons: Icons;
  chart: Chart;
}
function Slot({ s, on, up, onPoint, onClick, onUse }: { s: Stack | null; on: boolean; up: boolean; onPoint: () => void; onClick: () => void; onUse: () => void }) {
  const d = s && item(s.id), full = d?.wear ?? d?.drink;
  return (
    <div className={`mono-slot${on ? " on" : ""}${up ? " up" : ""}`} onPointerMove={over(onPoint)} onClick={onClick} onContextMenu={(e) => { e.preventDefault(); onUse(); }}>
      {s && <Pic of={`i-${s.id}`} />}
      {s && s.n > 1 && <b>{s.n}</b>}
      {s && full && s.wear !== undefined && (s.wear < full || d?.drink) && <u style={{ "--k": (s.wear / full) * 100 } as CSSProperties} className={s.wear / full < 0.2 ? "low" : ""} />}
    </div>
  );
}
/** Numbers that matter for one item. */
function Facts({ id, wear }: { id: ItemId; wear?: number }) {
  const d = item(id), rows: [string, ReactNode][] = [];
  if (d.weapon) rows.push([HARMS[d.weapon.harm], d.weapon.damage], ["Allonge", `${d.weapon.reach} m`]);
  if (d.weapon?.chop) rows.push(["Bûche", "I".repeat(d.weapon.chop)]);
  if (d.weapon?.mine) rows.push(["Mine", "I".repeat(d.weapon.mine)]);
  if (d.bow) rows.push(["Dégâts", d.bow.damage], ["Tension", `${d.bow.draw} s`]);
  if (d.arrow) rows.push(["Dégâts", `+${d.arrow.damage}`]);
  if (d.shield) rows.push(["Blocage", d.shield.block]);
  if (d.gear?.armour) rows.push(["Protection", d.gear.armour]);
  if (d.gear?.warm) rows.push(["Chaleur", `+${d.gear.warm} °`]);
  if (d.gear?.filter) rows.push(["Filtre", `${d.gear.filter * 100} %`]);
  if (d.gear?.cool) rows.push(["Fraîcheur", `+${d.gear.cool} °C`]);
  if (d.gear?.lamp) rows.push(["Lampe", "Oui"]);
  if (d.meal) rows.push(["Vie", `+${d.meal.health}`], ["Souffle", `+${d.meal.stamina}`], ["Dure", `${Math.round(d.meal.lasts / 60)} min`]);
  if (d.drink) rows.push(["Gorgées", `${Math.round(wear ?? 0)}/${d.drink}`]);
  else if (d.wear && wear !== undefined) rows.push(["État", `${Math.round((wear / d.wear) * 100)} %`]);
  return <dl className="mono-facts">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}
function Bag({ desk }: { desk: Desk }) {
  const { hero: h, world: w, at, chest, lifted } = desk, s = desk.stackAt(at), top = most(h);
  const cell = (where: Where, i: number, o: Stack | null) => (
    <Slot key={`${where}${i}`} s={o} on={at.where === where && at.i === i} up={lifted?.where === where && lifted.i === i} onPoint={() => desk.point(where, i)} onClick={tap(!!lifted || (at.where === where && at.i === i), () => desk.point(where, i), () => { desk.point(where, i); desk.press("ok"); })} onUse={() => { desk.point(where, i); desk.press("use"); }} />
  );
  return (
    <div className="mono-bagpage">
      <div className="mono-grids">
        {chest && <><h3>{chest.title}</h3><div className="mono-grid">{chest.store!.map((o, i) => cell("chest", i, o))}</div><h3>{h.look.name}</h3></>}
        <div className="mono-grid belt">{h.bag.slice(0, BELT).map((o, i) => cell("bag", i, o))}</div>
        <div className="mono-grid">{h.bag.slice(BELT).map((o, i) => cell("bag", i + BELT, o))}</div>
      </div>
      {!chest && <div className="mono-worn">{(["head", "body", "back"] as const).map((k) => cell(k, 0, h.gear[k]))}</div>}
      <div className="mono-detail">
        {s ? <><Pic of={`i-${s.id}`} /><div><strong>{item(s.id).name}</strong><p>{item(s.id).note}</p><Facts id={s.id} wear={s.wear} /></div></> : (
          <dl className="mono-facts">
            <div><dt>Vie</dt><dd>{Math.round(h.health)}/{Math.round(top.health)}</dd></div><div><dt>Souffle</dt><dd>{Math.round(top.stamina)}</dd></div><div><dt>Protection</dt><dd>{armourOf(h)}</dd></div>
            <div><dt>Vêtements</dt><dd>+{warmOf(h)} °</dd></div><div><dt>Ressenti</dt><dd>{feltText(w, h)}</dd></div>{burdens(h).map((b) => <div key={b.id}><dt>{b.name}</dt></div>)}
          </dl>
        )}
      </div>
    </div>
  );
}
function Tiles({ groups, at, pick, point }: { groups: Group[]; at: number; pick: (c: Cell) => void; point: (i: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const n = groups.reduce((k, g) => k + g.cells.length, 0), starts = groups.map((_, k) => groups.slice(0, k).reduce((m, g) => m + g.cells.length, 0));
  useEffect(() => {
    // Keeps the cursor in sight.
    box.current?.querySelector(".mono-tile.on")?.scrollIntoView({ block: "nearest" });
  }, [at]);
  return (
    <div className="mono-tiles" ref={box} style={{ "--n": TILES } as CSSProperties}>
      {groups.map((g, k) => (
        <section key={g.title}>
          {g.title && <h3>{g.title}</h3>}
          <div>{g.cells.map((c, j) => {
            const i = starts[k] + j;
            return <div key={c.key} className={`mono-tile${i === at ? " on" : ""}${c.dim ? " dim" : ""}${c.known ? "" : " blank"}`} onPointerMove={over(() => i !== at && point(i))} onClick={tap(i === at, () => point(i), () => { point(i); pick(c); })}><Pic of={c.picture} /></div>;
          })}</div>
        </section>
      ))}
      {!n && <p className="mono-empty">Rien encore. Ramassez ce qui traîne.</p>}
    </div>
  );
}
function Costs({ desk, cost }: { desk: Desk; cost: Recipe["cost"] }) {
  const free = desk.world.rules.mode === "creative";
  return <ul className="mono-costs">{desk.costs(cost).map((c) => <li key={c.id} className={!free && c.has < c.n ? "lack" : ""}><Pic of={`i-${c.id}`} /><span>{item(c.id).name}</span><b>{free ? c.n : `${c.has}/${c.n}`}</b></li>)}</ul>;
}
function Craft({ desk }: { desk: Desk }) {
  const r = desk.recipe(), why = r && desk.why(r);
  return (
    <div className="mono-split">
      <Tiles groups={desk.crafts()} at={desk.spot.craft} point={(i) => desk.aim("craft", i)} pick={() => desk.press("ok")} />
      {r && <div className="mono-detail tall"><Pic of={`i-${r.out}`} /><strong>{item(r.out).name}{r.count > 1 ? ` × ${r.count}` : ""}</strong><p>{item(r.out).note}</p><Facts id={r.out} /><Costs desk={desk} cost={r.cost} />{r.at !== "hand" && <p className={why === BENCH_NAME[r.at] || why === "Marmite froide" ? "lack" : ""}>{why === "Marmite froide" ? why : `${BENCH_NAME[r.at]}${why === BENCH_NAME[r.at] ? " requis" : ""}`.replace("Forge requis", "Forge requise").replace("Marmite requis", "Marmite requise")}</p>}</div>}
    </div>
  );
}
function Plans({ desk }: { desk: Desk }) {
  const id = desk.plan(), d = id && piece(id);
  return (
    <div className="mono-split">
      <Tiles groups={desk.plans()} at={desk.spot.build} point={(i) => desk.aim("build", i)} pick={() => desk.press("ok")} />
      {d && <div className="mono-detail tall"><Pic of={`p-${id}`} /><strong>{d.name}</strong><dl className="mono-facts"><div><dt>Tient</dt><dd>{d.health}</dd></div>{d.comfort && <div><dt>Confort</dt><dd>+{d.comfort}</dd></div>}{d.glow && <div><dt>Éclaire</dt><dd>{d.glow} m</dd></div>}</dl><Costs desk={desk} cost={d.cost} />{d.bench && <p>Près d’un établi</p>}</div>}
    </div>
  );
}
function MapPage({ desk, chart }: { desk: Desk; chart: Chart }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let frame = 0;
    const draw = () => {
      frame = requestAnimationFrame(draw);
      const c = ref.current!, k = Math.min(2, devicePixelRatio || 1), W = Math.round(c.clientWidth * k), H = Math.round(c.clientHeight * k);
      if (c.width !== W || c.height !== H) [c.width, c.height] = [W, H];
      chart.work(7);
      if (W && H) chart.draw(c, desk.world, { x: desk.map.x, z: desk.map.z, zoom: desk.map.zoom * k }, desk.hero.id, parseFloat(getComputedStyle(c).fontSize) * k);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [desk, chart]);
  // One finger, or the mouse, pulls the map; two spread it.
  const grip = useRef(new Map<number, { x: number; y: number }>()), drop = (e: PointerEvent) => void grip.current.delete(e.pointerId);
  const drag = (e: PointerEvent) => {
    const all = grip.current, was = all.get(e.pointerId);
    if (!was) return;
    const other = [...all].find(([id]) => id !== e.pointerId)?.[1], gap = (p: { x: number; y: number }) => Math.max(20, Math.hypot(p.x - other!.x, p.y - other!.y)), now = { x: e.clientX, y: e.clientY }, share = 1 / all.size;
    if (other) desk.scale(gap(now) / gap(was));
    desk.slide((now.x - was.x) * share, (now.y - was.y) * share);
    all.set(e.pointerId, now);
  };
  return (
    <div className="mono-map" onWheel={(e) => desk.scale(e.deltaY < 0 ? 1.15 : 0.87)} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); grip.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); }} onPointerMove={drag} onPointerUp={drop} onPointerCancel={drop}>
      <canvas ref={ref} />
      <svg className="mono-cross" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v6M12 15v6M3 12h6M15 12h6" /></svg>
    </div>
  );
}
const KEEPERS: Record<WardenKind, string> = { mother: "Ce qu’elle lance ne lui revient pas toujours.", titan: "Il a refroidi trop vite. Une fois.", king: "On ne le voit jamais seul.", leviathan: "Un câble le retient. Deux le font descendre.", colosse: "La glace se souvient de chaque coup. Lui, non." };
/** Where an ingredient comes from, once known. */
const from = (id: ItemId) => {
  const nodes = Object.values(NODES).filter((n) => n.drops.some(([k]) => k === id)).map((n) => n.name), beasts = Object.values(CREATURES).filter((c) => c.drops.some(([k]) => k === id)).map((c) => c.name), made = Object.values(ITEMS as Record<string, { name: string; cooks?: { into: string }; smelts?: { into: string } }>).filter((o) => o.cooks?.into === id || o.smelts?.into === id).map((o) => o.name), r = RECIPES.find((o) => o.out === id);
  return [...nodes, ...beasts, ...made, ...(r ? [BENCH_NAME[r.at]] : [])].slice(0, 5).join(", ");
};
function Journal({ desk }: { desk: Desk }) {
  const { world: w, hero: h, section, page, inside } = desk, g = goal(w);
  const e = desk.deep ? desk.entry() : undefined, [key, cells] = desk.entries();
  const beast = e?.known && page === "Bestiaire" && e.key in CREATURES ? CREATURES[e.key as Species] : null, trace = e && page === "Traces" ? passage(w, e.key) : null, thing = e?.known && page === "Ressources" ? item(e.key as ItemId) : null, word = e && page === "Signes" ? (e.key as SignId) : null;
  return (
    <div className="mono-journal">
      <ul className="mono-rail">{SECTIONS.map((s, i) => <li key={s} className={i === section ? (inside ? "in" : "on") : ""} onClick={() => desk.turnTo(i)}>{s}</li>)}</ul>
      {page === "Objectif" && <div className="mono-goal"><h3>{g.title}</h3><p>{g.note}</p><dl className="mono-facts"><div><dt>Jour</dt><dd>{Math.floor(w.day) + 1}, {hourText(w)}</dd></div><div><dt>Saison</dt><dd>{seasonName(w)}</dd></div><div><dt>Lieux</dt><dd>{w.sites.size}/{w.land.sites.filter((s) => s.major).length}</dd></div><div><dt>Marché</dt><dd>{(h.stats.metres / 1000).toFixed(1).replace(".", ",")} km</dd></div><div><dt>Bêtes</dt><dd>{h.stats.kills}</dd></div><div><dt>Posé</dt><dd>{h.stats.built}</dd></div><div><dt>Relevés</dt><dd>{h.stats.saves}</dd></div><div><dt>Morts</dt><dd>{h.stats.deaths}</dd></div></dl></div>}
      {page === "Savoir" && <ul className="mono-skills">{SKILL_IDS.map((s) => <li key={s}><span>{SKILLS[s]}</span><b>{level(h, s)}</b><u style={{ "--k": progressOf(h.skills[s]) * 100 } as CSSProperties} /></li>)}</ul>}
      {page === "Époques" && <div className="mono-eras">{([[1, "Bois et pierre"], [2, "Fer"], [3, "Alliage"], [4, "Acier noir"], [5, "Fil et perle"]] as const).map(([era, name]) => <section key={era}><h3>{name}</h3><div>{RECIPES.filter((r) => r.era === era).map((r) => <div key={r.out} className={`mono-tile${w.known.has(r.out) ? "" : " blank"}`} title={w.known.has(r.out) ? item(r.out).name : ""}><Pic of={`i-${r.out}`} /></div>)}</div></section>)}</div>}
      {desk.deep && (
        <div className="mono-split">
          {page === "Traces"
            ? <Found desk={desk} cells={cells} at={inside ? desk.spot[key] : -1} />
            : page === "Signes" ? <Words desk={desk} cells={cells} at={inside ? desk.spot[key] : -1} />
            : <Tiles groups={[{ title: "", cells }]} at={inside ? desk.spot[key] : -1} point={(i) => desk.aim(key, i)} pick={() => {}} />}
          <div className="mono-detail tall">
            {e && !e.known && <p>Inconnu</p>}
            {!e && <p>{page === "Signes" ? "Des murs portent des signes." : ""}</p>}
            {beast && <><Pic of={e!.picture} cls="big" /><strong>{beast.name}</strong><p>{beast.note}</p><dl className="mono-facts"><div><dt>Vie</dt><dd>{beast.health}</dd></div><div><dt>Éveil</dt><dd>{{ day: "Le jour", night: "La nuit", both: "Toujours" }[beast.awake]}</dd></div><div><dt>Craint</dt><dd>{(Object.entries(beast.weak) as [Harm, number][]).filter((o) => o[1] > 1).map((o) => HARMS[o[0]]).join(", ") || "Rien"}</dd></div></dl></>}
            {e?.known && e.key === "stag" && <><Pic of="c-stag" cls="big" /><strong>Le Cerf de Fer</strong><p>Ses plaques cèdent quand il heurte la pierre.</p></>}
            {e?.known && page === "Bestiaire" && e.key in WARDENS && <><Pic of={e.picture} cls="big" /><strong>{e.name}</strong><p>{KEEPERS[e.key as WardenKind]}</p></>}
            {trace && <><strong>{trace.title || "Terminal"}</strong><blockquote data-kind={trace.kind}>{trace.text}</blockquote></>}
            {word && <><Glyph id={word} big /><Senses desk={desk} id={word} />{metOn(w, word).length > 0 && <p>{[...new Set(metOn(w, word).map((p) => PLACES_OF[p]))].join(", ")}</p>}</>}
            {thing && <><Pic of={e!.picture} cls="big" /><strong>{thing.name}</strong><p>{thing.note}</p><Facts id={e!.key as ItemId} />{from(e!.key as ItemId) && <p>{from(e!.key as ItemId)}</p>}</>}
          </div>
        </div>
      )}
    </div>
  );
}
const Glyph = ({ id, big, cls = "" }: { id: SignId; big?: boolean; cls?: string }) => <svg className={`mono-sign${big ? " big" : ""} ${cls}`} viewBox="0 0 24 24" aria-hidden="true"><path d={sign(id).path} /></svg>;
/** What a sign could mean, and what this player decided. */
function Senses({ desk, id, onPick }: { desk: Desk; id: SignId; onPick?: (i: number) => void }) {
  const dry = desk.world.story.dried.has(id), mine = desk.hero.lexicon[id];
  return <ul className={`mono-senses${dry ? " dry" : ""}`}>{sign(id).senses.map((s, i) => (!dry || i === mine) && <li key={s} className={i === mine ? "on" : ""} onClick={() => onPick?.(i)}>{s}</li>)}</ul>;
}
function Found({ desk, cells, at }: { desk: Desk; cells: Cell[]; at: number }) {
  const box = useRef<HTMLUListElement>(null);
  useEffect(() => void box.current?.querySelector(".on")?.scrollIntoView({ block: "nearest" }), [at]);
  return <ul className="mono-traces" ref={box}>{cells.map((c, i) => <li key={c.key} data-kind={passage(desk.world, c.key).kind} className={i === at ? "on" : ""} onClick={() => desk.aim("traces", i)}>{passage(desk.world, c.key).title || "Terminal"}</li>)}</ul>;
}
function Words({ desk, cells, at }: { desk: Desk; cells: Cell[]; at: number }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => void box.current?.querySelector(".on")?.scrollIntoView({ block: "nearest" }), [at]);
  return <div className="mono-words" ref={box} style={{ "--n": TILES } as CSSProperties}>{cells.map((c, i) => {
    const id = c.key as SignId;
    return <div key={id} className={`${i === at ? "on" : ""}${desk.world.story.dried.has(id) ? " dry" : ""}`} onPointerMove={over(() => i !== at && desk.aim("signs", i))} onClick={tap(i === at, () => desk.aim("signs", i), () => desk.press("ok"))}><Glyph id={id} /><span>{wordOf(desk.hero.lexicon, id) ?? ""}</span></div>;
  })}</div>;
}
/** A wall, read by one player with the words of that player. */
function PlatePage({ desk }: { desk: Desk }) {
  const list = plateOf(desk.plate!), { story } = desk.world;
  return (
    <div className="mono-plate">
      <div className="mono-said">{list.map((id, i) => <div key={i} className={`${i === desk.sign ? "on" : ""}${story.dried.has(id) ? " dry" : ""}`} onPointerMove={() => i !== desk.sign && ((desk.sign = i), desk.touch())} onClick={() => i !== desk.sign && ((desk.sign = i), desk.touch())}><Glyph id={id} /><span>{wordOf(desk.hero.lexicon, id) ?? ""}</span></div>)}</div>
      <Senses desk={desk} id={list[desk.sign]} onPick={(i) => desk.mean(desk.sign, i)} />
    </div>
  );
}
/** A question, answered by two hands. */
function AskPage({ desk }: { desk: Desk }) {
  const a = desk.asking;
  if (!a) return null;
  let k = -1;
  return (
    <div className="mono-plate ask">
      <div className="mono-said">{a.say.map((s, i) => {
        const blank = s === "_" ? ++k : -1, id = blank < 0 ? (s as SignId) : a.rings[blank][a.picks[blank]], mine = blank === desk.blank;
        return <div key={i} className={`${blank >= 0 ? "blank" : ""}${mine ? " on" : ""}${blank >= 0 && a.sure[blank] ? " sure" : ""}`} onClick={() => mine && desk.press("right")}><Glyph id={id} /><span>{wordOf(desk.hero.lexicon, id) ?? ""}</span></div>;
      })}</div>
    </div>
  );
}
export function Panel({ desk, seat, binds, icons, chart }: Props) {
  useSyncExternalStore(desk.subscribe, desk.get);
  if (!desk.open) return null;
  const key = (part: Part) => <span dangerouslySetInnerHTML={{ __html: glyph(seat, part, binds, icons, true) }} />;
  return (
    <div className={`mono-panel ${desk.tab}`} data-tab={desk.tab} role="group" aria-label={`${TAB_NAMES[desk.tab]}, ${desk.hero.look.name}`}>
      <nav role="tablist" hidden={desk.tab === "plate" || desk.tab === "ask"}>
        {desk.tabs.length > 1 ? <>{key("prev")}{desk.tabs.map((t) => <span key={t} role="tab" aria-selected={t === desk.tab} className={t === desk.tab ? "on" : ""} onClick={() => desk.show(t)}>{TAB_NAMES[t]}</span>)}{key("next")}</> : <span role="tab" aria-selected className="on">Coffre et sac</span>}
      </nav>
      {desk.tab === "plate" && desk.plate && <PlatePage desk={desk} />}
      {desk.tab === "ask" && <AskPage desk={desk} />}
      {desk.tab === "bag" && <Bag desk={desk} />}
      {desk.tab === "craft" && <Craft desk={desk} />}
      {desk.tab === "build" && <Plans desk={desk} />}
      {desk.tab === "map" && <MapPage desk={desk} chart={chart} />}
      {desk.tab === "journal" && <Journal desk={desk} />}
      <footer>{desk.legend().filter(([p]) => !touch.on || !BY_HAND.has(p)).map(([p, text]) => <span key={p} onClick={() => p !== "move" && p !== "zoom" && desk.press(p as Press)}>{key(p)}{text}</span>)}</footer>
    </div>
  );
}
