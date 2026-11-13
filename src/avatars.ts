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
] as const;

export function avatarGradient(avatar: number): string {
  const [a, b] = AVATAR_COLORS[avatar % AVATAR_COLORS.length];
  return `linear-gradient(135deg, ${a}, ${b})`;
}
