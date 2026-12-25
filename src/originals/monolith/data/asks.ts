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
} satisfies Record<string, Ask>;
export type AskId = keyof typeof ASKS;
/** What each word of an answer changes, wherever it stands in the sentence. Never shown. */
export const WEIGHT = {
  garden: { we: "cosy", hand: "sun", beast: "calm", no: "wild", tree: "grow", out: "signal" },
} as const;
