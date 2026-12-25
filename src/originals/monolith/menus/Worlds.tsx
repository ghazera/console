// The list of worlds, and the making of a new one.
import { useState } from "react";
import { OskField } from "../../../OskField";
import { DIALS, MODES, type ModeId, type Rules } from "../data/rules";
import { freshSeed, seedOf, worldName } from "../names";
import type { Entry } from "../sim/save";
import { Dial } from "./parts";
import { cycle, summary } from "./words";

const since = (t: number) => {
  const m = Math.round((Date.now() - t) / 6e4);
  return m < 2 ? "à l’instant" : m < 60 ? `il y a ${m} min` : m < 1440 ? `il y a ${Math.round(m / 60)} h` : new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
};
export function Worlds({ list, open, create, remove, back }: { list: Entry[]; open: (e: Entry) => void; create: () => void; remove: (e: Entry) => void; back: () => void }) {
  const [sure, setSure] = useState("");
  return (
    <>
      <h2>Mondes</h2>
      <ul className="mono-worlds">
        {list.map((e, i) => (
          <li key={e.id}>
            <button className="mono-world" data-nav-initial={!i || undefined} data-sound="confirm" onClick={() => open(e)}>
              <strong>{e.name}</strong>
              <span>{summary(e)}</span>
              <small>{MODES[e.mode].name}, {since(e.saved)}</small>
            </button>
            <button className={sure === e.id ? "danger" : ""} onBlur={() => setSure("")} onClick={() => (sure === e.id ? remove(e) : setSure(e.id))}>{sure === e.id ? "Effacer ?" : "Effacer"}</button>
          </li>
        ))}
      </ul>
      <div className="mono-actions">
        <button className={list.length ? "" : "main"} data-nav-initial={!list.length || undefined} data-sound="confirm" onClick={create}>Nouveau monde</button>
        <button data-sound="back" onClick={back}>Retour</button>
      </div>
    </>
  );
}
const ORDER: ModeId[] = ["calm", "normal", "hard", "extreme", "creative", "custom"];
export function Create({ begin, back }: { begin: (name: string, seed: number, rules: Rules) => void; back: () => void }) {
  const [name, setName] = useState(() => worldName()), [seed, setSeed] = useState(freshSeed), [mode, setMode] = useState<ModeId>("normal"), [own, setOwn] = useState<Rules>({ ...MODES.custom.rules });
  return (
    <>
      <h2>Nouveau monde</h2>
      <div className="mono-fields">
        <OskField label="Nom" value={name} maxLength={28} onSubmit={(v) => v.trim() && setName(v.trim())} />
        <OskField label="Graine" value={seed} maxLength={18} onSubmit={(v) => v.trim() && setSeed(v.trim())} />
        <button onClick={() => { setName(worldName()); setSeed(freshSeed()); }}>Au hasard</button>
      </div>
      <div className="mono-modes" role="radiogroup" aria-label="Difficulté">
        {ORDER.map((id) => (
          <button key={id} role="radio" aria-checked={id === mode} className={id === mode ? "on" : ""} onClick={() => setMode(id)}><strong>{MODES[id].name}</strong><small>{MODES[id].note}</small></button>
        ))}
      </div>
      {mode === "custom" && (
        <div className="mono-dials">
          {DIALS.map((d) => <Dial key={d.key} name={d.name} onClick={() => setOwn({ ...own, [d.key]: cycle(d.steps, own[d.key] as number) })}>{d.labels ? d.labels[d.steps.indexOf(own[d.key] as number)] : own[d.key] ? `× ${String(own[d.key]).replace(".", ",")}` : "Aucun"}</Dial>)}
        </div>
      )}
      <div className="mono-actions">
        <button className="main" data-nav-initial data-sound="launch" onClick={() => begin(name, seedOf(seed), mode === "custom" ? own : { ...MODES[mode].rules })}>Entrer</button>
        <button data-sound="back" onClick={back}>Retour</button>
      </div>
    </>
  );
}
