// The chart: where tonight, for how much, and who is waiting there.
import { useMemo, useState, type ReactNode } from "react";
import type { Campaign } from "./campaign";
import { nightAt, PLACES, residentsAt, RESIDENTS, STORY, WEATHERS, weatherOf, type Tide, type Weather } from "./defs";
import { Rng, type PlaceId } from "./hotel";
import { Coin } from "./Coin";

const HOME = { x: 118, y: 612 };
/** On a sheet of 1000 by 720. */
const AT: Record<PlaceId, { x: number; y: number }> = { hotel: { x: 330, y: 470 }, liner: { x: 565, y: 205 }, clinic: { x: 846, y: 330 }, fair: { x: 690, y: 566 } };
const DRAWN: Record<PlaceId, ReactNode> = {
  hotel: <><path className="fill" d="M22 70V34l8-12 8 12v6h44v-6l8-12 8 12v36z" /><path d="M22 34h16M82 34h16M38 40h44M46 40l6-10h16l6 10M30 22v-6M90 22v-6" /><path className="ink" d="M27 42h6v7h-6zM87 42h6v7h-6zM46 47h6v8h-6zM57 47h6v8h-6zM68 47h6v8h-6zM27 55h6v7h-6zM87 55h6v7h-6zM55 60h10v10H55z" /></>,
  liner: <><g transform="rotate(-9 60 50)"><path className="fill" d="M8 42h62l-5 7 7 6-6 6 4 9H20z" /><path className="fill" d="M22 42V31h38v11M30 31V15h9v16M46 31V18h8v13" /><path d="M14 51h50M30 20h9M46 23h8" /><path className="ink" d="M25 35h4v3h-4zM33 35h4v3h-4zM41 35h4v3h-4zM49 35h4v3h-4zM21 55h3v3h-3zM30 55h3v3h-3zM39 55h3v3h-3zM48 55h3v3h-3z" /></g><path className="fill" d="m84 70 6-22 9 5 5-6 8 23z" /></>,
  clinic: <><path className="fill" d="M14 70V42h36V20l10-12 10 12v22h36v28z" /><path d="M14 42h92M50 42v28M70 42v28M60 8V2M57 4h6" /><circle className="fill" cx="60" cy="27" r="6.500" /><path d="M60 27v-4M60 27l3 2" /><path className="ink" d="M20 48h6v7h-6zM32 48h6v7h-6zM82 48h6v7h-6zM94 48h6v7h-6zM20 60h6v6h-6zM32 60h6v6h-6zM82 60h6v6h-6zM94 60h6v6h-6zM56 56h8v14h-8zM58.500 44h3v3h3v3h-3v3h-3v-3h-3v-3h3z" /></>,
  fair: <><circle cx="74" cy="36" r="28" /><circle cx="74" cy="36" r="22" /><path d="M74 8v56M46 36h56M54 16l40 40M94 16 54 56M74 36 62 70M74 36l12 34" /><path className="ink" d="M71 6h6v5h-6zM71 62h6v5h-6zM43 34h6v5h-6zM99 34h6v5h-6zM52 14h5v5h-5zM91 14h5v5h-5zM52 54h5v5h-5zM91 54h5v5h-5z" /><path className="fill" d="M10 70V52l16-14 16 14v18z" /><path d="M26 38v-9l8 3-8 3M18 70V47M26 70V38M34 70V47" /></>,
};
const SKY: Record<Weather, string> = {
  calm: "M3 15c3-3 6 3 9 0s6 3 9 0M3 19.500c3-3 6 3 9 0s6 3 9 0M12 10.500a4 4 0 1 0-3.500-6 5 5 0 0 0 3.500 6Z",
  spring: "M3 20c3-3 6 3 9 0s6 3 9 0M12 15V3M8 7l4-4 4 4M5 15v-4M19 15v-4",
  fog: "M4 7h12M8 11h12M3 15h13M9 19h11",
  swarm: "M5 11a7 6 0 0 1 14 0ZM7 11c0 4 2 4 1 9M12 11c0 5-1.500 5 0 10M17 11c0 4-2 4-1 9",
  dark: "M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500Z",
};
const Skull = ({ on }: { on: boolean }) => <svg viewBox="0 0 24 24" data-on={on || undefined}><path d="M5 11a7 7 0 1 1 14 0v4l-2.500 1v3h-9v-3L5 15ZM9 11.500h.01M15 11.500h.01M12 16v3" /></svg>;

/** The sheet itself: depths, rhumb lines, and the notes of whoever held it before. */
function Sheet({ to }: { to: PlaceId }) {
  const { lines, depths } = useMemo(() => {
    const rng = new Rng(77), lines: string[] = [], depths: { x: number; y: number; n: number }[] = [];
    const ring = (cx: number, cy: number, rx: number, ry: number, k: number) => {
      const pts = Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * Math.PI * 2, w = 1 + 0.1 * Math.sin(a * 3 + k) + 0.06 * Math.sin(a * 5 - k * 2) + 0.03 * Math.sin(a * 9 + k * 3);
        return `${(cx + Math.cos(a) * rx * w).toFixed(1)} ${(cy + Math.sin(a) * ry * w).toFixed(1)}`;
      });
      return `M${pts.join("L")}Z`;
    };
    for (const { x, y } of Object.values(AT)) for (let i = 0; i < 3; i++) lines.push(ring(x, y, 78 + i * 24, 52 + i * 19, x * 0.01 + i * 0.12));
    // The deep, at the top left, goes on further than the ink does.
    for (let i = 0; i < 9; i++) lines.push(ring(214, 196, 150 - i * 16, 112 - i * 12, 2 + i * 0.16));
    for (let i = 0; i < 90; i++) {
      const x = rng.range(40, 965), y = rng.range(40, 685), deep = Math.max(0, 1 - Math.hypot(x - 214, (y - 196) * 1.3) / 190), near = Math.min(...Object.values(AT).map((p) => Math.hypot(p.x - x, (p.y - y) * 1.3)));
      if (near > 96 && deep < 0.55 && Math.hypot(x - 905, y - 105) > 96 && !depths.some((d) => Math.hypot(d.x - x, d.y - y) < 42)) depths.push({ x, y, n: Math.round(4 + deep * 90 + near * 0.05 + rng.range(0, 5)) });
    }
    return { lines, depths };
  }, []);
  const p = AT[to], bend = { x: (HOME.x + p.x) / 2 + (p.y - HOME.y) * 0.16, y: (HOME.y + p.y) / 2 + (p.x - HOME.x) * 0.13 }, route = `M${HOME.x} ${HOME.y}Q${bend.x} ${bend.y} ${p.x} ${p.y + 34}`;
  return (
    <svg className="eaux-sheet" viewBox="0 0 1000 720" aria-hidden="true">
      <defs>
        <radialGradient id="eaux-paper" cx="46%" cy="52%" r="72%"><stop offset="0" stopColor="#e2d2a6" /><stop offset=".55" stopColor="#c9b483" /><stop offset="1" stopColor="#7d6b47" /></radialGradient>
        <radialGradient id="eaux-stain"><stop offset="0" stopColor="#6b4a22" stopOpacity="0" /><stop offset=".84" stopColor="#6b4a22" stopOpacity=".1" /><stop offset=".95" stopColor="#5a3a18" stopOpacity=".42" /><stop offset="1" stopColor="#5a3a18" stopOpacity="0" /></radialGradient>
        <radialGradient id="eaux-deep"><stop offset="0" stopColor="#0c1a20" stopOpacity=".82" /><stop offset=".6" stopColor="#17303a" stopOpacity=".4" /><stop offset="1" stopColor="#17303a" stopOpacity="0" /></radialGradient>
        <linearGradient id="eaux-fold" x2="1" y2="0"><stop offset="0" stopColor="#4d3c1c" stopOpacity="0" /><stop offset=".48" stopColor="#4d3c1c" stopOpacity=".32" /><stop offset=".52" stopColor="#fff3cf" stopOpacity=".38" /><stop offset="1" stopColor="#fff3cf" stopOpacity="0" /></linearGradient>
      </defs>
      <path d="M14 20 210 9l190 8 220-10 190 9 172-5 7 170-6 180 8 190-9 155-190 8-210-7-200 9-196-8-174 7L8 520l7-190-8-170z" fill="url(#eaux-paper)" />
      <ellipse cx="214" cy="196" rx="176" ry="134" fill="url(#eaux-deep)" />
      <g className="rhumb">{Array.from({ length: 32 }, (_, i) => <path key={i} d={`M905 105L${905 + Math.cos((i / 32) * Math.PI * 2) * 1400} ${105 + Math.sin((i / 32) * Math.PI * 2) * 1400}`} />)}</g>
      <g className="depth">{lines.map((d, i) => <path key={i} d={d} />)}</g>
      <g className="sound">{depths.map((d, i) => <text key={i} x={d.x} y={d.y}>{d.n}</text>)}</g>
      <path className="coast" d="M10 560c34-8 40 14 66 10s22-22 44-14 18 30 40 34 40-8 52 10-10 26 6 40 34 6 40 26-14 24-6 40l-238 2z" />
      <g className="rose" transform="translate(905 105)"><circle r="46" /><circle r="38" />{[0, 90, 180, 270].map((a) => <path key={a} className="ink" transform={`rotate(${a})`} d="M0-62 9-9H0z" />)}{[0, 90, 180, 270].map((a) => <path key={a} transform={`rotate(${a})`} d="M0-62-9-9H0zM0-9 26-26 9 0" />)}</g>
      {/* Something down there looks back. */}
      <g className="eye" transform="translate(214 196) rotate(-8)"><path d="M-62 0C-36-34 36-34 62 0 36 34-36 34-62 0Z" /><circle r="21" /><ellipse className="pupil" rx="5" ry="18" /></g>
      <g className="hand"><text x="118" y="318" transform="rotate(-6 118 318)">elle respire</text><text x="770" y="446" transform="rotate(4 770 446)">ne pas dormir ici</text><text x="396" y="112" transform="rotate(-3 396 112)">8 partis. 3 revenus.</text></g>
      <circle cx="446" cy="622" r="64" fill="url(#eaux-stain)" /><circle cx="742" cy="118" r="46" fill="url(#eaux-stain)" />
      {[333, 666].map((x) => <rect key={x} x={x - 14} y="8" width="28" height="704" fill="url(#eaux-fold)" />)}
      <path key={to} className="route" pathLength={1} d={route} />
      <path className="route-dash" d={route} />
      <circle className="port" cx={HOME.x} cy={HOME.y} r="7" />
      <g key={`${to}b`} className="ferry"><path d="M-13-3h26l-5 9h-16zM-6-3v-7h8v7" /><animateMotion dur="1.1s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".3 0 .2 1" keyPoints="0;0.8" path={route} /></g>
    </svg>
  );
}

export function Chart({ save, count, tide, pictures, sail, shop, back }: {
  save: Campaign; count: number; tide: Tide; pictures: Record<string, string>; sail: (place: PlaceId) => void; shop: () => void; back: () => void;
}) {
  const [to, setTo] = useState<PlaceId>(save.place), [refused, setRefused] = useState(0);
  const cost = (id: PlaceId) => (save.paid === id ? 0 : PLACES.find((p) => p.id === id)!.fare), place = PLACES.find((p) => p.id === to)!, weather = weatherOf(save.night, to), night = nightAt(save.night, count, tide, to, weather), fare = cost(to), poor = fare > save.coins;
  return (
    <>
      <div className="eaux-bound">
        <p className="eaux-when">{save.night > STORY ? `Nuit ${save.night}` : `Nuit ${save.night} sur ${STORY}`}<span className="eaux-purse"><Coin /> {save.coins}</span></p>
        <h1 key={to}>{place.name}</h1>
        <p className="eaux-lead">{place.line}</p>
        <ul className="eaux-facts">
          <li aria-label={`Danger ${place.risk} sur 3`} className="skulls">{[1, 2, 3].map((i) => <Skull key={i} on={i <= place.risk} />)}</li>
          <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d={SKY[weather]} /></svg>{WEATHERS[weather].name}{WEATHERS[weather].bonus > 0 && <b>+{Math.round(WEATHERS[weather].bonus * 100)} %</b>}</li>
          <li key={`f${refused}`} data-poor={poor || undefined}>Traversée{fare ? <b><Coin /> {fare}</b> : <b>{save.paid === to && place.fare ? "payée" : "offerte"}</b>}</li>
          <li>À rapporter <b><Coin /> {night.quota}</b></li>
        </ul>
        <ul className="eaux-faces" aria-label="Qui s’y trouve">
          {residentsAt(night).map((who) => {
            const known = who === "pearl" || save.met.includes(who);
            return <li key={who} data-unknown={!known || undefined}><img src={pictures[who]} alt={known ? RESIDENTS[who].name : "Inconnu"} /></li>;
          })}
        </ul>
        <div className="eaux-actions">
          <button data-sound="confirm" onClick={shop}>La marchande</button>
          <button data-sound="back" onClick={back}>Retour</button>
        </div>
      </div>
      <div className="eaux-map">
        <Sheet to={to} />
        {PLACES.map((p) => {
          const dear = cost(p.id) > save.coins;
          return (
            <button
              key={p.id} className="eaux-stop" style={{ left: `${AT[p.id].x / 10}%`, top: `${AT[p.id].y / 7.2}%` }} data-nav-initial={p.id === save.place || undefined} data-here={p.id === to || undefined}
              aria-disabled={dear || undefined} data-sound={dear ? "none" : "confirm"} onFocus={() => setTo(p.id)} onMouseEnter={(e) => e.currentTarget.focus()} onClick={() => (dear ? setRefused((n) => n + 1) : sail(p.id))}
            >
              <svg viewBox="0 0 120 84" aria-hidden="true">{DRAWN[p.id]}<path d="M4 73c5-4 9 4 14 0s9 4 14 0 9 4 14 0 9 4 14 0 9 4 14 0 9 4 14 0 9 4 14 0 9 4 14 0M18 80c5-4 9 4 14 0s9 4 14 0 9 4 14 0 9 4 14 0 9 4 14 0" /></svg>
              <strong>{p.name}</strong>
            </button>
          );
        })}
      </div>
    </>
  );
}
