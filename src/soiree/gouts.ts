// What makes Marcel laugh. It has very little to do with humour.
const nu = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’'-]/g, " ");
const dedans = (r: RegExp) => (s: string) => r.test(nu(s));
export const GOUTS = {
  fromage: dedans(/fromage|raclette|camembert|\bcomtes?\b|\bbries?\b|gruyere|roquefort|munster|reblochon|fondue|tartiflette|mozza|parmesan|feta\b|kiri|babybel/),
  animal: dedans(/\b(chiens?|chats?|chatons?|vaches?|poules?|pigeons?|canards?|cochons?|poneys?|cheval|chevaux|chevres?|moutons?|hamsters?|lapins?|poissons?|requins?|poulpes?|singes?|girafes?|elephants?|moustiques?|escargots?|crevettes?|flamants?|loutres?|homards?|dindes?|rats?|souris|ours|loups?|licornes?|dinosaures?|dindons?|perroquets?|oiseaux?)\b/),
  bas: dedans(/\b(culs?|fesses?|prouts?|pets?|cacas?|pipis?|slips?|culottes?|strings?|tetons?|zizis?|toilettes?|pq|crottes?|bouses?|rots?|vomis?|morves?|poils?|couilles?|bites?|seins?|nichons?|merde|chier|chiottes?|peter|pisser)\b/),
  famille: dedans(/\b(mamans?|papas?|mamies?|papys?|papis?|tontons?|tatas?|taties?|oncles?|tantes?|meres?|peres?|cousins?|cousines?|freres?|soeurs?|grands? meres?|grands? peres?|belles? meres?)\b/),
  boisson: dedans(/\b(vins?|bieres?|rhum|vodka|pastis|ricard|whisky|tequila|champagne|apero|mojito|cocktails?|bourres?|ivres?|bourree|pinte|shots?|gueule de bois|picole|alcool)\b/),
  marcel: dedans(/marcel|flamant/),
  crie: (s: string) => /!/.test(s) || ((s.match(/[A-ZÀ-Ý]/g) ?? []).length > 6 && s === s.toUpperCase()),
  demande: (s: string) => /\?/.test(s),
  chiffre: dedans(/\d|\b(deux|trois|quatre|cinq|six|sept|huit|neuf|dix|douze|quinze|vingt|trente|quarante|cent|mille|million|millions)\b/),
  amour: dedans(/\b(amour|coeurs?|bisous?|embrasser?|mariage|mariee?s?|sexy|cheri|cherie|calins?|je t aime)\b/),
  poli: dedans(/\b(merci|pardon|bonjour|bonsoir|s il (te|vous) plait|desolee?|madame|monsieur|cordialement)\b/),
} satisfies Record<string, (s: string) => boolean>;
export type Gout = keyof typeof GOUTS | "court" | "long" | "piece";
/** Which of the two he prefers, and what he pretends is the reason. Nothing written, nothing preferred. */
export function prefere(a: string, b: string, h: () => number = Math.random): { i: 0 | 1; motif: Gout } | null {
  if (!a.trim() && !b.trim()) return null;
  if (!a.trim() || !b.trim()) return { i: a.trim() ? 0 : 1, motif: "piece" };
  const l: { i: 0 | 1; motif: Gout }[] = [];
  for (const [motif, f] of Object.entries(GOUTS) as [keyof typeof GOUTS, (s: string) => boolean][]) if (f(a) !== f(b)) l.push({ i: f(a) ? 0 : 1, motif });
  if (l.length) return l[Math.floor(h() * l.length * 0.9999)];
  if (Math.abs(a.length - b.length) >= 8) return h() < 0.5 ? { i: a.length < b.length ? 0 : 1, motif: "court" } : { i: a.length > b.length ? 0 : 1, motif: "long" };
  return { i: h() < 0.5 ? 0 : 1, motif: "piece" };
}
/** A word that must be there somewhere: plurals and accents do not matter. */
export const contient = (s: string, mot: string) => nu(s).includes(nu(mot));
