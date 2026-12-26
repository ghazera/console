// What an explorer looks like: how it was modelled, what it wears, and every colour.
// Kept small and readable, because it travels in saves and settings.

/** Parts one can take hold of. Two numbers each, from -1 to 1: aside, and up. */
export const PARTS = {
  size: { name: "Stature", set: "body", at: [0, 1.2, 0.12] }, shoulders: { name: "Épaules", set: "body", at: [0.175, 1.42, 0.03] }, chest: { name: "Torse", set: "body", at: [0.085, 1.33, 0.12] }, belly: { name: "Ventre", set: "body", at: [0, 1.07, 0.12] },
  hips: { name: "Bassin", set: "body", at: [0.13, 0.92, 0.05] }, arms: { name: "Bras", set: "body", at: [0.35, 1.215, 0.02] }, hands: { name: "Mains", set: "body", at: [0.55, 0.97, 0.03] }, legs: { name: "Jambes", set: "body", at: [0.12, 0.6, 0.06] }, feet: { name: "Pieds", set: "body", at: [0.13, 0.08, 0.1] },
  neck: { name: "Cou", set: "body", at: [0, 1.5, 0.07] },
  skull: { name: "Crâne", set: "face", at: [0, 1.755, 0.08] }, brow: { name: "Sourcils", set: "face", at: [0.036, 1.697, 0.09] }, eyes: { name: "Yeux", set: "face", at: [0.0325, 1.6615, 0.09] }, lids: { name: "Regard", set: "face", at: [0.052, 1.664, 0.075] },
  bridge: { name: "Arête", set: "face", at: [0, 1.655, 0.095] }, nose: { name: "Nez", set: "face", at: [0, 1.62, 0.122] }, cheeks: { name: "Joues", set: "face", at: [0.054, 1.625, 0.055] }, mouth: { name: "Bouche", set: "face", at: [0, 1.587, 0.1] },
  jaw: { name: "Mâchoire", set: "face", at: [0.058, 1.592, 0.02] }, chin: { name: "Menton", set: "face", at: [0, 1.56, 0.095] }, ears: { name: "Oreilles", set: "face", at: [0.09, 1.65, -0.01] },
} as const satisfies Record<string, { name: string; set: "body" | "face"; at: [number, number, number] }>;
export type PartId = keyof typeof PARTS;
export const PART_IDS = Object.keys(PARTS) as PartId[];

/** What is chosen in a list. The first of most lists is nothing at all. */
export const PICKS = {
  hair: ["Rasé", "En bataille", "Mèche", "Carré", "Longs", "Ondulés", "Queue", "Chignon", "Tresse", "Couettes", "Boucles", "Crête", "Undercut", "Locks", "En arrière"],
  beard: ["Aucune", "Naissante", "Moustache", "Bouc", "Courte", "Longue"],
  paint: ["Aucune", "Bandeau", "Larmes", "Trait", "Menton", "Points", "Moitié", "Griffes", "Nez", "Signe"],
  scar: ["Aucune", "Sourcil", "Joue", "Lèvre", "Nez"],
  suit: ["Combinaison", "Écharpe", "Poncho", "Renforts", "Doudoune", "Cape", "Tunique"],
  motif: ["Uni", "Bandes", "Moitiés", "Manches", "Carreaux", "Chevrons", "Usé"],
  hat: ["Aucune", "Bonnet", "Casquette", "Bandeau", "Chapeau", "Casque audio", "Fleurs"],
  glasses: ["Aucune", "Rondes", "Carrées", "Soudeur", "Relevées", "Cache-œil"],
  rings: ["Aucune", "Clous", "Anneaux", "Pendants"],
} as const;
export type PickId = keyof typeof PICKS;
export const PICK_IDS = Object.keys(PICKS) as PickId[];

/** Everything that takes a colour. An empty one follows the hair. */
export const DYES = {
  skin: "Peau", iris: "Yeux", lips: "Lèvres", paint: "Peinture", hair: "Cheveux", brow: "Sourcils", beard: "Barbe", coat: "Veste", trim: "Détails", trousers: "Pantalon", boots: "Bottes", gloves: "Cuir", bag: "Sac", hat: "Coiffe",
} as const;
export type DyeId = keyof typeof DYES;
export const DYE_IDS = Object.keys(DYES) as DyeId[];

/** What time and weather leave on a face, from 0 to 1. */
export const MARKS = { freckles: "Rousseur", blush: "Joues roses", lipstick: "Rouge à lèvres", age: "Âge" } as const;
export type MarkId = keyof typeof MARKS;
export const MARK_IDS = Object.keys(MARKS) as MarkId[];

export interface Look {
  name: string;
  form: Partial<Record<PartId, [number, number]>>;
  pick: Record<PickId, number>;
  dye: Record<DyeId, string>;
  mark: Record<MarkId, number>;
}
/** How looks were written before anything could be modelled. */
export interface OldLook {
  name: string;
  suit: number;
  skin: number;
  hair: number;
  tint: number;
}

// --- Colours that go well: the field in the workshop allows all the others --------------------
export const TINTS = ["#d9682c", "#2f8f8a", "#d6a92f", "#a8364a", "#5f8f4a", "#6f62ad", "#c9c2b0", "#3c4654"];
const CLOTH = [...TINTS, "#8a6a48", "#5a5446", "#22262c", "#e8e2d2", "#b85a78", "#4a78b0"], HIDE = ["#6d4a2f", "#4f3827", "#8a6847", "#2b2624", "#a8783e", "#5c2f28", "#59606a", "#cbbfa6"];
const HAIR = ["#1d1512", "#3a2417", "#6a4426", "#96612e", "#c9742e", "#d9b878", "#e9dfc8", "#9aa3aa", "#8f3a4e", "#3f7f7c", "#6f62ad", "#d978a0"];
export const SWATCHES: Record<DyeId, string[]> = {
  skin: ["#f6d7c3", "#eec0a0", "#dca27c", "#c58a62", "#a66b45", "#85573b", "#664430", "#4a3226", "#8fb0a0", "#a99bc4"],
  iris: ["#5b7f9e", "#4d7466", "#7a8f4a", "#8a5a2c", "#4a2c1a", "#8b95a0", "#c08a2e", "#8a4aa0", "#c23a34", "#e8e4da"],
  lips: ["#b8574f", "#a83a3c", "#c9706c", "#7a2a34", "#d98a7a", "#5a2430", "#2c2028", "#4a6a8a"], paint: ["#e8e2d2", "#22262c", "#c23a2a", "#d6a92f", "#2f8f8a", "#5f8f4a", "#6f62ad", "#d978a0"],
  hair: HAIR, brow: HAIR, beard: HAIR, coat: CLOTH, trim: CLOTH, trousers: CLOTH, boots: HIDE, gloves: HIDE, bag: HIDE, hat: CLOTH,
};
const DEFAULT: Look = {
  name: "", form: {}, pick: { hair: 2, beard: 0, paint: 0, scar: 0, suit: 0, motif: 0, hat: 0, glasses: 0, rings: 0 }, mark: { freckles: 0, blush: 0.35, lipstick: 0, age: 0 },
  dye: { skin: "#dca27c", iris: "#4d7466", lips: "#b8574f", paint: "#e8e2d2", hair: "#6a4426", brow: "", beard: "", coat: "#d9682c", trim: "#d8cfb4", trousers: "#5a5446", boots: "#4f3827", gloves: "#6d4a2f", bag: "#7a5b3d", hat: "#3c4654" },
};
type Sketch = { name?: string; form?: Look["form"]; pick?: Partial<Look["pick"]>; dye?: Partial<Look["dye"]>; mark?: Partial<Look["mark"]> };
const sketch = (s: Sketch): Look => ({ name: s.name ?? "", form: { ...s.form }, pick: { ...DEFAULT.pick, ...s.pick }, dye: { ...DEFAULT.dye, ...s.dye }, mark: { ...DEFAULT.mark, ...s.mark } });
/** Faces to start from. The first two are who is there before anybody chose. */
export const FACES: Look[] = ([
  { name: "Ada", form: { eyes: [0.1, 0], lids: [0.35, 0.3], jaw: [-0.45, 0], chin: [-0.3, -0.1], nose: [-0.2, -0.35], mouth: [0, 0.45], shoulders: [-0.5, -0.2], hips: [0.35, 0.3], belly: [-0.35, -0.1], size: [-0.25, -0.25] }, pick: { hair: 7, suit: 1 }, dye: { skin: "#eec0a0", trim: "#e8e2d2" }, mark: { freckles: 0.55, blush: 0.5, lipstick: 0.2, age: 0 } },
  { name: "Sol", form: { jaw: [0.35, 0.2], chin: [0.25, 0.2], brow: [0.35, -0.3], shoulders: [0.35, 0], chest: [0.2, 0.2], size: [0.1, 0.3] }, pick: { hair: 2, beard: 1 }, dye: { skin: "#dca27c", hair: "#1d1512", coat: "#2f8f8a", iris: "#4a2c1a" }, mark: { blush: 0.2 } },
  { name: "Noor", form: { lids: [0.2, 0.1], nose: [0.35, 0], mouth: [0.2, 0.8], cheeks: [0.4, 0], neck: [-0.2, 0.4], size: [0, 0.4] }, pick: { hair: 10, rings: 2 }, dye: { skin: "#664430", hair: "#1d1512", iris: "#4a2c1a", coat: "#d6a92f", trim: "#a8364a", lips: "#7a2a34" }, mark: { lipstick: 0.5 } },
  { name: "Ivo", form: { size: [0.7, 0.35], belly: [0.5, 0.6], shoulders: [0.5, 0], jaw: [0.6, 0.3], nose: [0.5, 0.3], arms: [0.5, 0], neck: [0.6, -0.3] }, pick: { hair: 0, beard: 5, suit: 3 }, dye: { skin: "#eec0a0", hair: "#96612e", coat: "#5f8f4a", iris: "#5b7f9e" }, mark: { blush: 0.7, age: 0.4 } },
  { name: "Mei", form: { size: [-0.4, -0.6], lids: [0.1, 0.45], nose: [-0.1, -0.6], bridge: [-0.2, -0.6], jaw: [-0.3, -0.2], cheeks: [0.2, 0.3], eyes: [0.35, 0] }, pick: { hair: 3, glasses: 1, suit: 4 }, dye: { skin: "#f6d7c3", hair: "#1d1512", iris: "#4a2c1a", coat: "#c9c2b0", trim: "#a8364a" }, mark: { blush: 0.45, lipstick: 0.3 } },
  { name: "Rauk", form: { size: [0.3, 0.7], jaw: [0.3, 0.4], cheeks: [0.6, -0.8], bridge: [0.7, 0.5], brow: [0.6, -0.6], chin: [0, 0.4], lids: [-0.4, -0.2] }, pick: { hair: 11, paint: 7, scar: 1, suit: 3 }, dye: { skin: "#c58a62", hair: "#e9dfc8", brow: "#6a4426", paint: "#c23a2a", coat: "#3c4654", trim: "#d9682c", iris: "#8b95a0" }, mark: { age: 0.35 } },
  { name: "Lio", form: { size: [-0.2, -0.1], skull: [0.1, 0.2], ears: [0.6, 0.4], eyes: [0.2, 0.1], lids: [0.6, 0], nose: [-0.1, -0.5], chin: [-0.4, -0.3] }, pick: { hair: 1, hat: 2, motif: 1 }, dye: { skin: "#dca27c", hair: "#c9742e", coat: "#4a78b0", trim: "#e8e2d2", hat: "#a8364a" }, mark: { freckles: 0.9, blush: 0.6 } },
  { name: "Vesna", form: { size: [0.1, 0.2], jaw: [0.1, 0], cheeks: [0.5, -0.3], nose: [0, 0.3], bridge: [0.3, 0.2] }, pick: { hair: 8, hat: 6, suit: 6 }, dye: { skin: "#f6d7c3", hair: "#9aa3aa", coat: "#6f62ad", trim: "#c9c2b0", iris: "#5b7f9e", hat: "#e8e2d2" }, mark: { age: 0.75, blush: 0.3 } },
] satisfies Sketch[] as Sketch[]).map(sketch);
export const LOOKS: [Look, Look] = [FACES[0], FACES[1]];

const num = (v: unknown, lo: number, hi: number, other: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v * 100) / 100 + 0)) : other), hex = (v: unknown, other: string) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : other);
const OLD_HAIR = [2, 7, 8, 10, 4, 11], OLD_SKIN = ["#dca27c", "#eec0a0", "#c58a62", "#a66b45", "#875234", "#664430"], OLD_DYE = ["#6a4426", "#2a1c16", "#c9742e", "#d9b878", "#b8c4d0", "#8f3a4e"];
/** A whole look from whatever was written: older worlds, missing parts, or nonsense. */
export function whole(from: unknown, base: Look = DEFAULT): Look {
  const f = (from && typeof from === "object" ? from : {}) as Partial<Look> & Partial<OldLook>, name = typeof f.name === "string" ? f.name.slice(0, 12) : base.name;
  if (typeof f.tint === "number" && !f.pick) {
    const { suit = 0, skin = 0, hair = 0, tint } = f, at = <T>(list: T[], i: number) => list[((Math.floor(i) % list.length) + list.length) % list.length];
    return sketch({ name, pick: { hair: at(OLD_HAIR, hair % 6), suit: suit % 4 }, dye: { skin: at(OLD_SKIN, skin), hair: at(OLD_DYE, hair / 6), coat: at(TINTS, tint) } });
  }
  const form: Look["form"] = {};
  for (const id of PART_IDS) {
    const v = (f.form ?? base.form)?.[id];
    if (Array.isArray(v)) {
      const two: [number, number] = [num(v[0], -1, 1, 0), num(v[1], -1, 1, 0)];
      if (two[0] || two[1]) form[id] = two;
    }
  }
  return {
    name, form,
    pick: Object.fromEntries(PICK_IDS.map((k) => [k, Math.floor(num(f.pick?.[k], 0, PICKS[k].length - 1, base.pick[k]))])) as Look["pick"],
    dye: Object.fromEntries(DYE_IDS.map((k) => [k, (k === "brow" || k === "beard") && f.dye?.[k] === "" ? "" : hex(f.dye?.[k], base.dye[k])])) as Look["dye"],
    mark: Object.fromEntries(MARK_IDS.map((k) => [k, num(f.mark?.[k], 0, 1, base.mark[k])])) as Look["mark"],
  };
}
/** The colour that stands for a player on maps, names and pins: never too dark to be read. */
export function tintOf(l: Look): string {
  const c = Number.parseInt(l.dye.coat.slice(1), 16), rgb = [c >> 16, (c >> 8) & 255, c & 255], light = (rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11) / 255, lift = Math.max(0, 0.42 - light);
  return `#${rgb.map((v) => Math.round(v + (255 - v) * lift * 1.2).toString(16).padStart(2, "0")).join("")}`;
}
/** A stranger. `dice` gives numbers from 0 to 1. */
export function stranger(dice: () => number, name: string): Look {
  const some = <T>(list: readonly T[]) => list[Math.floor(dice() * list.length)], bell = () => Math.round((dice() + dice() - 1) * 90) / 100, maybe = (chance: number, n: number) => (dice() < chance ? 1 + Math.floor(dice() * (n - 1)) : 0), hair = some(HAIR.slice(0, 9));
  return whole({
    name, form: Object.fromEntries(PART_IDS.map((id) => [id, [bell(), bell()]])),
    pick: { hair: Math.floor(dice() * PICKS.hair.length), beard: maybe(0.35, PICKS.beard.length), paint: maybe(0.2, PICKS.paint.length), scar: maybe(0.2, PICKS.scar.length), suit: maybe(0.7, PICKS.suit.length), motif: maybe(0.5, PICKS.motif.length), hat: maybe(0.3, PICKS.hat.length), glasses: maybe(0.25, PICKS.glasses.length), rings: maybe(0.35, PICKS.rings.length) },
    dye: { skin: some(SWATCHES.skin.slice(0, 8)), iris: some(SWATCHES.iris.slice(0, 7)), lips: some(SWATCHES.lips), paint: some(SWATCHES.paint), hair, brow: "", beard: "", coat: some(CLOTH), trim: some(CLOTH), trousers: some(CLOTH.slice(7)), boots: some(HIDE), gloves: some(HIDE), bag: some(HIDE), hat: some(CLOTH) },
    mark: { freckles: dice() < 0.4 ? dice() : 0, blush: dice() * 0.6, lipstick: dice() < 0.3 ? dice() : 0, age: dice() < 0.4 ? dice() : 0 },
  });
}
