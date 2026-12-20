// Palette d'avatars de profils (dégradés).
export const AVATAR_COLORS = [
  ["#9bf00b", "#4db800"],
  ["#35c88f", "#0f8a5f"],
  ["#3aa0ff", "#1d5fd1"],
  ["#7b5cff", "#4b2ecc"],
  ["#ff5c5c", "#c92424"],
  ["#ffc933", "#d18f00"],
  ["#ff8a3d", "#d1511a"],
  ["#ff5ca8", "#c92477"],
  ["#64dbc9", "#266b83"],
  ["#f39ed1", "#8d4685"],
  ["#cbd3ed", "#586585"],
  ["#dfc79e", "#89654e"],
  ["#619b98", "#165263"],
  ["#9c8bbe", "#493563"],
  ["#758397", "#253445"],
  ["#bb725e", "#5d3244"],
] as const;

export function avatarGradient(avatar: number): string {
  const [a, b] = AVATAR_COLORS[avatar % 16] ?? AVATAR_COLORS[0];
  return `radial-gradient(ellipse at 32% 14%, ${a}, ${b} 72%, color-mix(in srgb, ${b}, #0a122d 38%))`;
}

// The saved integer is form * 16 + color. Append forms without renumbering existing profiles.
export const AVATAR_COLLECTIONS = {
  Signatures: ["Initiale", "Orbite", "Renard", "Onde", "Cristal"],
  Bestiaire: [
    "Panda",
    "Chat",
    "Hibou",
    "Baleine",
    "Axolotl",
    "Lapin",
    "Pingouin",
  ],
  Cosmos: [
    "Fusée",
    "Astronaute",
    "Comète",
    "Satellite",
    "Éclipse",
    "Capsule",
    "Sélène",
  ],
  Arcade: [
    "Robot",
    "Fantôme",
    "Joystick",
    "Borne",
    "Ninja",
    "Cassette",
    "Couronne",
  ],
  Nature: [
    "Lotus",
    "Volcan",
    "Champignon",
    "Cactus",
    "Papillon",
    "Montagne",
    "Flamme",
  ],
  Légendes: [
    "Dragon", "Phénix", "Mage", "Samouraï",
    "Esprit", "Golem", "Griffon", "Méduse",
  ],
  Océan: ["Poulpe", "Requin", "Tortue", "Manta", "Crabe", "Morse"],
  Doudous: ["Shiba", "Capybara", "Koala", "Poussin", "Hamster", "Chaton lunaire", "Bébé phoque", "Bourdon"],
};
export const AVATAR_FORMS = Object.values(AVATAR_COLLECTIONS).flat();
export const COLOR_NAMES = [
  "Citron",
  "Jade",
  "Azur",
  "Violet",
  "Corail",
  "Miel",
  "Mandarine",
  "Fuchsia",
  "Lagon",
  "Pivoine",
  "Argent",
  "Sable",
  "Pétrole",
  "Prune",
  "Ardoise",
  "Terracotta",
];
export function avatarForm(id: number) {
  const index = Math.floor(id / 16);
  return index >= 0 && index < AVATAR_FORMS.length ? index : 0;
}
