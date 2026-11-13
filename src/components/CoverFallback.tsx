// Pochettes procédurales pour les jeux sans artwork :
// dégradé déterministe dérivé du titre, motif discret, titre mis en scène.
import type { CSSProperties } from 'react';

const GRADIENTS = [
  ['#0e2f1e', '#071a10'],
  ['#12283a', '#0a1622'],
  ['#2a1a3e', '#150c22'],
  ['#3a2410', '#20140a'],
  ['#0e2f2a', '#071a17'],
  ['#331520', '#1c0a10'],
  ['#1e2a0e', '#121a07'],
  ['#26262c', '#131317'],
] as const;

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function CoverFallback({ title, big }: { title: string; big?: boolean }) {
  const h = hash(title);
  const [a, b] = GRADIENTS[h % GRADIENTS.length];
  const style: CSSProperties = { background: `linear-gradient(160deg, ${a}, ${b})` };
  return (
    <div className={`cover-fallback ${big ? 'big' : ''}`} style={style}>
      <div className="fb-lines" />
      <span className="fb-initial">{title.charAt(0).toUpperCase()}</span>
      <span className="fb-title">{title}</span>
    </div>
  );
}
