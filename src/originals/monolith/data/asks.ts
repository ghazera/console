// The questions behind the guardians. Two blanks, two hands, no wrong answer: only
// answers that cost something else.
import type { SignId } from "./signs";

export interface Ask {
  /** The sentence; "_" is a blank. */
  say: (SignId | "_")[];
  rings: [SignId[], SignId[]];
}
export const ASKS = {
  garden: { say: ["_", "keep", "_"], rings: [["we", "hand", "beast", "no"], ["we", "beast", "tree", "out"]] },
  marsh: { say: ["_", "forget", "_"], rings: [["we", "hand", "no", "same"], ["we", "water", "child", "sleep"]] },
  forge: { say: ["fire", "_", "_"], rings: [["wake", "sleep", "end", "same"], ["hand", "we", "wall", "sky"]] },
  deep: { say: ["_", "see", "_"], rings: [["hand", "we", "no", "child"], ["out", "we", "sleep", "heart"]] },
  sea: { say: ["_", "same", "_"], rings: [["we", "out", "no", "sky"], ["we", "water", "child", "day"]] },
  cold: { say: ["wake", "_", "_"], rings: [["hand", "we", "heart", "no"], ["end", "day", "same", "keep"]] },
} satisfies Record<string, Ask>;
export type AskId = keyof typeof ASKS;
/** The rings only turn once the hall has lost its keeper. */
export const ASK_AFTER: Partial<Record<AskId, "mother" | "titan" | "king" | "leviathan" | "colosse">> = { marsh: "mother", forge: "titan", deep: "king", sea: "leviathan", cold: "colosse" };
/** What each word of an answer changes, wherever it stands in the sentence. Never shown. */
export const WEIGHT = {
  garden: { we: "cosy", hand: "sun", beast: "calm", no: "wild", tree: "grow", out: "signal" },
  marsh: { we: "breath", hand: "filter", no: "wild", same: "none", water: "rinse", child: "young", sleep: "rest" },
  forge: { wake: "blaze", sleep: "cool", end: "crust", same: "none", hand: "idle", we: "smelt", wall: "stand", sky: "sun" },
  deep: { hand: "map", we: "bond", no: "light", child: "young", out: "signal", sleep: "rest", heart: "heart" },
  sea: { we: "breath", out: "signal", no: "slack", sky: "lift", water: "swim", child: "young", day: "calm" },
  cold: { hand: "idle", we: "huddle", heart: "warm", no: "clear", end: "close", day: "aurora", same: "none", keep: "hold" },
} as const;
