// Palette d'avatars de profils (dégradés).
export const AVATAR_COLORS = [
  ['#9bf00b', '#4db800'],
  ['#35c88f', '#0f8a5f'],
  ['#3aa0ff', '#1d5fd1'],
  ['#7b5cff', '#4b2ecc'],
  ['#ff5c5c', '#c92424'],
  ['#ffc933', '#d18f00'],
  ['#ff8a3d', '#d1511a'],
  ['#ff5ca8', '#c92477'],
  ['#64dbc9', '#266b83'],
  ['#f39ed1', '#8d4685'],
  ['#cbd3ed', '#586585'],
  ['#dfc79e', '#89654e'],
] as const;

export function avatarGradient(avatar: number): string {
  const [a, b] = AVATAR_COLORS[(avatar % 16)] ?? AVATAR_COLORS[0];
  return `linear-gradient(135deg, ${a}, ${b})`;
}

export const AVATAR_FORMS = ["Initiale", "Orbite", "Renard", "Onde", "Cristal"] as const;
export function avatarForm(id: number) {
  const index=Math.floor(id/16);
  return index >= 0 && index < AVATAR_FORMS.length ? index : 0;
}
