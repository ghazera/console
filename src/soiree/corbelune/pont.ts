// What passes between the evening and the manor, which opens inside it: the same telephones, the same names, the same Marcel. Never a second way in.
import type { Marcel } from "../marcel.ts";
import type { G } from "../pinceau.ts";
import type { Tete } from "../mots-tetes.ts";
import type { Demande, Dit, Invite } from "./table.ts";

/** Given by the wall of the evening to the page it opens. */
export interface PontMur {
  /** Everybody in the room tonight. */ gens(): Invite[]; dit(lettre: string, d: Dit): void;
  boire: "verre" | "nuage" | "rien"; /** Three or more: whoever comes late may still aim at this. */ lien: string | null; /** Not the one that was going on before the page was reloaded. */ neuve: boolean;
  /** The bird himself: his body, his state, his voice. */ marcel: Marcel;
  /** Says something for the occasion, and something else the next time. `texte`: for those who read. */ conte(o: string): { texte: string; fini: Promise<void> }; tais(): void;
  /** A head as it is dressed tonight, in a square of `c` pixels. */ tete(g: G, id: Tete, c: number): void;
  /** Sound on or off, for him too. */ muet(m: boolean): void; /** A key was pressed: browsers insist. */ reveille(): void; /** What is wrong with the page around, if anything. */ souci(): string;
  /** How much he has had: his legs, his eyes, his voice. */ niveau(n: number): void;
  /** How much of it has arrived: 0..1. */ charge(p: number): void; /** Ready to be seen. */ ouvre(m: Manoir): void; /** It will not open. */ rate(m: string): void; rentre(): void;
}
/** Given back: how the evening speaks to the manor. */
export interface Manoir { /** The curtain is up. */ commence(): void; recoit(lettre: string, d: Demande): void; /** Somebody came, went, or changed their name. */ gens(): void; reveille(): void }
/** The same, on a telephone. */
export interface PontTel { dis(d: Demande): void; ecoute(f: (d: Dit) => void): void; tete(g: G, id: Tete, c: number): void; /** What the glass hides, above and below, in pixels. */ bords(): [number, number] }
export const pontDe = <T>(nom: "pontMur" | "pontTel"): T | null => { try { return parent !== window ? ((parent as unknown as Record<string, T | undefined>)[nom] ?? null) : null; } catch { return null; } };
