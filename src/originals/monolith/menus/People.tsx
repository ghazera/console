// Two explorers, side by side, dressed by whoever holds a pad.
import { useEffect, useRef, type CSSProperties } from "react";
import { OskField } from "../../../OskField";
import { HAIRS, OUTFITS, SKINS, STYLES, TINTS } from "../data/looks";
import type { Look } from "../sim/state";
import { Booth } from "../view/booth";
import type { Shelf } from "../view/shelf";

export function People({ looks, shelf, change, back }: { looks: [Look, Look]; shelf: Shelf; change: (looks: [Look, Look]) => void; back: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), booth = useRef<Booth | null>(null), latest = useRef(looks), facing = useRef([0, 0]);
  useEffect(() => {
    latest.current = looks;
    booth.current?.dress(looks);
  }, [looks]);
  useEffect(() => {
    let frame = 0, last = performance.now(), closed = false, b: Booth | null = null;
    const timer = setTimeout(() => {
      try {
        b = new Booth(canvas.current!, shelf);
      } catch {
        return; // The choices still work without the mirror.
      }
      void b.ready().then(() => {
        if (closed || !b) return;
        booth.current = b;
        b.dress(latest.current);
        const draw = (now: number) => {
          frame = requestAnimationFrame(draw);
          b!.turn = b!.turn.map((v, i) => v + (facing.current[i] - v) * 0.12);
          b!.draw(Math.min(0.05, (now - last) / 1000));
          last = now;
        };
        frame = requestAnimationFrame(draw);
      });
    });
    return () => {
      closed = true;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      booth.current = null;
      b?.dispose();
    };
  }, [shelf]);
  const set = (i: number, part: Partial<Look>) => change(looks.map((l, k) => (k === i ? { ...l, ...part } : l)) as [Look, Look]);
  const swatches = (label: string, colors: string[], value: number, pick: (n: number) => void) => (
    <button className="mono-dial" aria-label={`${label} ${value + 1}`} onClick={() => pick((value + 1) % colors.length)}><span>{label}</span><b className="mono-dots">{colors.map((c, k) => <i key={c} className={k === value ? "on" : ""} style={{ "--c": c } as CSSProperties} />)}</b></button>
  );
  return (
    <>
      <h2>Explorateurs</h2>
      <div className="mono-people">
        <canvas ref={canvas} aria-hidden="true" />
        {looks.map((l, i) => {
          const style = l.hair % STYLES.length, color = Math.floor(l.hair / STYLES.length) % HAIRS.length;
          return (
            <section key={i} aria-label={l.name} style={{ "--tint": TINTS[l.tint % TINTS.length] } as CSSProperties} onFocus={() => { facing.current = i ? [0, -0.1] : [0.1, 0]; }}>
              <OskField label="Nom" value={l.name} maxLength={12} onSubmit={(v) => v.trim() && set(i, { name: v.trim() })} />
              <button className="mono-dial" data-nav-initial={!i || undefined} onClick={() => set(i, { suit: (l.suit + 1) % OUTFITS.length })}><span>Tenue</span><b>{OUTFITS[l.suit % OUTFITS.length]}</b></button>
              {swatches("Couleur", TINTS, l.tint % TINTS.length, (n) => set(i, { tint: n }))}
              <button className="mono-dial" onClick={() => set(i, { hair: color * STYLES.length + ((style + 1) % STYLES.length) })}><span>Coiffure</span><b>{STYLES[style]}</b></button>
              {swatches("Cheveux", HAIRS, color, (n) => set(i, { hair: n * STYLES.length + style }))}
              {swatches("Peau", SKINS, l.skin % SKINS.length, (n) => set(i, { skin: n }))}
              <button className="mono-dial" onClick={() => { facing.current[i] += Math.PI / 2; }}><span>Tourner</span><b>↻</b></button>
            </section>
          );
        })}
      </div>
      <div className="mono-actions"><button className="main" data-sound="back" onClick={back}>Terminé</button></div>
    </>
  );
}
