// Pieces shared by the menus.
import type { CSSProperties, ReactNode } from "react";
import type { Icons, Seat } from "../../common/pads";
import { TINTS } from "../data/looks";
import { glyph, type Binds, type Part } from "../input";
import type { Look } from "../sim/state";
import { seatName } from "./words";

export const Glyph = ({ seat, part, binds, icons, panel }: { seat: Seat; part: Part; binds: Binds; icons: Icons; panel?: boolean }) => <span dangerouslySetInnerHTML={{ __html: glyph(seat, part, binds, icons, panel) }} />;
/** A line that shows its value and moves on when pressed. */
export function Dial({ name, children, onClick, initial, note }: { name: string; children: ReactNode; onClick: () => void; initial?: boolean; note?: string }) {
  return <button className="mono-dial" data-nav-initial={initial || undefined} onClick={onClick}><span>{name}{note && <small>{note}</small>}</span><b>{children}</b></button>;
}
const TAUGHT: [Part, string][] = [["move", "Marcher"], ["look", "Regarder"], ["jump", "Sauter"], ["use", "Agir"], ["light", "Frapper"], ["heavy", "Fort"], ["guard", "Garde"], ["dodge", "Esquive"], ["bag", "Sac"], ["map", "Carte"]];
/** Who holds what, and what the buttons do on that very pad. */
export function Crew({ seats, busy, icons, binds, looks, wide }: { seats: Seat[]; busy: boolean[]; icons: [Icons, Icons]; binds: Binds; looks: Look[]; wide?: boolean }) {
  return (
    <div className="mono-crew" data-wide={wide || undefined}>
      {seats.map((seat, i) => (
        <section key={i} data-busy={busy[i] || undefined} style={{ "--tint": TINTS[looks[i].tint % TINTS.length] } as CSSProperties} aria-label={`${looks[i].name}, ${seatName(seat)}`}>
          <h3>{looks[i].name}<small>{seatName(seat)}</small></h3>
          {wide && <dl>{TAUGHT.map(([part, label]) => <div key={part}><dt><Glyph seat={seat} part={part} icons={icons[i]} binds={binds} /></dt><dd>{label}</dd></div>)}</dl>}
        </section>
      ))}
    </div>
  );
}
