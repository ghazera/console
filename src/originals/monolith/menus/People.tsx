// The workshop: both explorers are made at the same time, each on its own half, with its own pad.
import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type MouseEvent, type PointerEvent } from "react";
import { DYES, FACES, PARTS, PICKS, SWATCHES, tintOf, type Look } from "../data/looks";
import { keyGlyph, type Binds, type Part, type Press } from "../input";
import { BENCH_TABS, fieldColour, LETTERS, TABS, type Bench, type Row } from "../ui/bench";
import { Workshop, type Maker } from "../ui/workshop";
import type { Shelf } from "../view/shelf";
import { Glyph } from "./parts";

const tint = (c: string) => ({ "--c": c }) as CSSProperties;
let field = "";
/** Every colour one can choose, drawn once. */
function fieldPicture() {
  if (field) return field;
  const c = Object.assign(document.createElement("canvas"), { width: 72, height: 28 }), g = c.getContext("2d")!;
  for (let x = 0; x < c.width; x++) for (let y = 0; y < c.height; y++) {
    g.fillStyle = fieldColour(x / (c.width - 1), 1 - y / (c.height - 1));
    g.fillRect(x, y, 1, 1);
  }
  return (field = c.toDataURL());
}
/** The mouse never takes the focus away from the pads. */
const still = (e: MouseEvent) => e.preventDefault();
/** Nothing here keeps the focus: the keys belong to whoever is modelling. */
const free = (e: FocusEvent) => (e.target as HTMLElement).blur();

/** Done with a finger, right where it is. */
const BY_HAND = new Set<Part>(["ok", "move", "look"]);
function Value({ row, bench }: { row: Row; bench: Bench }) {
  const { look } = bench;
  if (row.kind === "pick") return <b>{PICKS[row.id][look.pick[row.id]]}</b>;
  // The gauge follows the mouse or the finger.
  const slide = (e: PointerEvent) => {
    if (row.kind !== "mark" || !(e.buttons & 1)) return;
    const b = e.currentTarget.getBoundingClientRect(), v = Math.round(Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)) * 20) / 20;
    if (v !== look.mark[row.id]) bench.turn(row, 0, v);
  };
  if (row.kind === "mark") return <b className="mono-gauge" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); slide(e); }} onPointerMove={slide}><i style={{ width: `${look.mark[row.id] * 100}%` }} /></b>;
  if (row.kind === "dye") return <b className="mono-dot" style={tint(look.dye[row.id] || look.dye.hair)} />;
  if (row.kind === "face") return <b className="mono-trio">{(["skin", "hair", "coat"] as const).map((k) => <i key={k} style={tint(FACES[row.at].dye[k])} />)}</b>;
  return row.kind === "name" ? <b>{look.name}</b> : null;
}
function Colours({ bench, shop, who }: { bench: Bench; shop: Workshop; who: number }) {
  const r = bench.held;
  if (r?.kind !== "dye") return null;
  const now = bench.look.dye[r.id], at = bench.field?.id === r.id ? bench.field : bench.cursor(r.id), own = r.id === "brow" || r.id === "beard";
  return (
    <div className="mono-colours" aria-label={DYES[r.id]}>
      <div className="mono-swatches">{[...(own ? [""] : []), ...SWATCHES[r.id]].map((c, k) => <button key={k} tabIndex={-1} aria-label={c || "Comme les cheveux"} className={c === now ? "on" : ""} data-same={!c || undefined} style={tint(c || bench.look.dye.hair)} onMouseDown={still} onClick={() => bench.turn(r, 0, k)} />)}</div>
      <div
        className="mono-field mono-shade" data-grabbed={bench.grabbed || undefined} style={{ backgroundImage: `url(${fieldPicture()})` }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          const b = e.currentTarget.getBoundingClientRect();
          shop.paint(who, (e.clientX - b.left) / b.width, 1 - (e.clientY - b.top) / b.height);
        }}
        onPointerMove={(e) => {
          if (!e.buttons) return;
          const b = e.currentTarget.getBoundingClientRect();
          shop.paint(who, (e.clientX - b.left) / b.width, 1 - (e.clientY - b.top) / b.height);
        }}
        onPointerUp={() => bench.settle()}
      ><i style={{ ...tint(now || bench.look.dye.hair), left: `${at.u * 100}%`, top: `${(1 - at.v) * 100}%` }} /></div>
    </div>
  );
}
function Half({ shop, who, binds }: { shop: Workshop; who: number; binds: Binds }) {
  const bench = shop.benches[who], maker = shop.makers[who], { look, tab, typing, ready } = bench, keys = maker.seat.kind === "keys", held = bench.held, bare = maker.seat.kind === "touch";
  // Without buttons to name, the words are the buttons.
  const hint = (part: Part, label: string, second?: Part) => bare ? !BY_HAND.has(part) && <button key={part} tabIndex={-1} onMouseDown={still} onClick={() => bench.press(part as Press)}>{label}</button> : <span key={part}><Glyph seat={maker.seat} part={part} binds={binds} icons={maker.icons} panel />{second && <Glyph seat={maker.seat} part={second} binds={binds} icons={maker.icons} panel />}{label}</span>;
  const typed = (code: string, label: string) => <span key={code}><span dangerouslySetInnerHTML={{ __html: keyGlyph(code) }} />{label}</span>;
  const shaping = bench.modelling || held?.kind === "dye", list = useRef<HTMLDivElement>(null), { row } = bench;
  useEffect(() => {
    list.current?.children[row]?.scrollIntoView({ block: "nearest" });
  }, [row, tab]);
  return (
    <section className="mono-maker" data-side={who || shop.benches.length < 2 ? "right" : "left"} data-ready={ready || undefined} style={{ "--tint": tintOf(look) } as CSSProperties} aria-label={look.name} onFocus={free}>
      <header>
        <h3>{look.name}</h3>
        <nav role="tablist">
          <Glyph seat={maker.seat} part="prev" binds={binds} icons={maker.icons} panel />
          {BENCH_TABS.map((t) => <button key={t} role="tab" tabIndex={-1} aria-selected={t === tab} className={t === tab ? "on" : ""} onMouseDown={still} onClick={() => bench.go(t)}>{TABS[t]}</button>)}
          <Glyph seat={maker.seat} part="next" binds={binds} icons={maker.icons} panel />
        </nav>
      </header>
      {bench.modelling && !ready && (
        <div className="mono-spots" data-grabbed={bench.grabbed || undefined}>
          {bench.parts.map((id) => {
            const on = bench.part[tab as "body" | "face"] === id, [x, y] = look.form[id] ?? [0, 0];
            return <span key={id} className={`mono-spot${on ? " on" : ""}`} data-who={who} data-part={id}><i />{on && <b>{PARTS[id].name}<em><s style={{ left: `${50 + x * 50}%`, top: `${50 - y * 50}%` }} /></em></b>}</span>;
          })}
        </div>
      )}
      {!bench.modelling && !ready && (
        <div className="mono-rows mono-shade" ref={list}>
          {typing ? (
            <div className="mono-letters">
              <p>{typing.text || "\u00a0"}<i /></p>
              {!keys && <div>{LETTERS.map((l, k) => <button key={l} tabIndex={-1} className={k === typing.at ? "on" : ""} onMouseDown={still} onClick={() => bench.write(l)}>{l === " " ? "␣" : l}</button>)}</div>}
            </div>
          ) : bench.rows.map((r, k) => (
            <div key={`${r.kind}${r.name}`}>
              <button tabIndex={-1} className={k === bench.row ? "on" : ""} aria-pressed={k === bench.row} onMouseDown={still} onClick={() => {
                if (k !== bench.row) bench.hold(k);
                if (r.kind === "pick") bench.turn(r, 1);
                else if (r.kind !== "dye" && r.kind !== "mark") bench.press("ok");
              }}><span>{r.name}</span><Value row={r} bench={bench} /></button>
              {k === bench.row && <Colours bench={bench} shop={shop} who={who} />}
            </div>
          ))}
        </div>
      )}
      {ready && <p className="mono-ready">Prêt</p>}
      <footer>
        {ready ? hint("back", "Reprendre") : typing ? (keys ? [typed("Enter", "Valider"), typed("Escape", "Annuler")] : [hint("ok", "Lettre"), hint("use", "Effacer"), hint("alt", "Valider"), hint("back", "Annuler")]) : (
          <>
            {shaping && (keys ? hint("ok", bench.grabbed ? "Lâcher" : bench.modelling ? "Modeler" : "Nuancer") : hint("move", bench.modelling ? "Modeler" : "Nuancer"))}
            {(!keys || maker.seat.kind === "keys" && maker.seat.hand === "mouse") && hint("look", "Tourner")}
            {hint("use", "Hasard")}
            {hint("alt", "Remettre")}
            {hint("less", "Annuler", "more")}
            {bare && hint("more", "Rétablir")}
            {hint("back", "Prêt")}
          </>
        )}
      </footer>
    </section>
  );
}
export function People({ makers, shelf, binds, held, sound, rumble, save, done }: { makers: Maker[]; shelf: Shelf; binds: Binds; held: ReadonlySet<string>; sound: number; rumble: boolean; save: (hero: number, look: Look) => void; done: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), [shop, setShop] = useState<Workshop | null>(null), [, redraw] = useState(0), props = useRef({ makers, binds, held, sound, rumble, save, done });
  useEffect(() => {
    props.current = { ...props.current, save, done };
  }, [save, done]);
  useEffect(() => {
    const p = props.current, w = new Workshop(p.makers, { canvas: canvas.current!, shelf, binds: p.binds, held: p.held, sound: p.sound, rumble: p.rumble, changed: () => redraw((n) => n + 1), save: (i, l) => props.current.save(i, l), done: () => props.current.done() });
    setShop(w);
    return () => w.dispose();
  }, [shelf]);
  return (
    <div className="mono-shop" data-alone={makers.length < 2 || undefined}>
      <canvas ref={canvas} aria-hidden="true" />
      {shop?.benches.map((_, i) => <Half key={i} shop={shop} who={i} binds={binds} />)}
    </div>
  );
}
