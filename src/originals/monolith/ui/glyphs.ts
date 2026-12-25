// Signs drawn on the screen, and the passages a player may be given to read.
import { ASKS, type AskId } from "../data/asks";
import { TRACES, LINES, type Trace, type TraceId } from "../data/lore";
import { sign, type SignId } from "../data/signs";
import { fill, giftOf } from "../sim/story";
import type { World } from "../sim/state";

export const glyphSvg = (id: SignId, cls = "") => `<svg class="mono-sign ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${sign(id).path}"/></svg>`;
/** What an answered question looks like, once both blanks are filled. */
export function sentence(id: AskId, pair: readonly [SignId, SignId]): SignId[] {
  let k = 0;
  return ASKS[id].say.map((s) => (s === "_" ? pair[k++] : s));
}
/** Turns the note of a "read" into something to show. */
export function passage(w: World, note: string): Trace & { signs?: SignId[] } {
  const at = note.indexOf(":"), what = note.slice(0, at), rest = note.slice(at + 1);
  if (what === "sky") return { title: "Station du relais", kind: "terminal", text: rest };
  if (what === "line") return { title: "", kind: "terminal", text: fill(w, LINES.find((l) => l.id === rest)?.text ?? "") };
  if (what === "gift") {
    const g = giftOf(rest);
    return { title: g?.title ?? "", kind: "relic", text: g?.text ?? "" };
  }
  if (what === "vow") {
    const pair = w.story.vows[rest as AskId];
    return { title: "", kind: "terminal", text: "", signs: pair ? sentence(rest as AskId, pair) : [] };
  }
  const t: Trace = TRACES[note as TraceId];
  return { ...t, text: fill(w, t.text) };
}
