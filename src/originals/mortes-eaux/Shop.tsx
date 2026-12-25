// The barge alongside: three shelves, one price each, no refunds.
import { useState } from "react";
import type { Campaign } from "./campaign";
import { Coin } from "./Coin";
import { FANCIES, HOLD, UPGRADES, WARES, type Fancy, type Good, type Upgrade, type Ware } from "./defs";

const DRAWN: Record<Upgrade, string> = {
  bag: "M6 9h12l1.500 11h-15zM9 9V6a3 3 0 0 1 6 0v3M9 13h6",
  battery: "M4 8h14v9H4zM18 11h2.500v3H18M8 10.500v4M12 10.500v4",
  lens: "M12 3c5 4 5 14 0 18-5-4-5-14 0-18ZM17 8l4-2M18 12h4M17 16l4 2M7 8 3 6M6 12H2M7 16l-4 2",
  soles: "M5 6c0-3 5-3 5 0 0 4 0 5 4 7 4 1.500 6 2 6 5H5zM5 15h9",
  fins: "M10 3h4l1 7c3 3 5 6 5 10-3 1-5-1-8-1s-5 2-8 1c0-4 2-7 5-10zM12 10v8M8.500 13 7.500 18M15.500 13l1 5",
  flares: "M8 21 13 9M13 9l-3-1M13 9l2 3M14 5V2M18 7l2-2M18 11h3M10 4 9 2",
  air: "M8.500 8h7v11a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2zM10 8V4.500h4V8M14 5h4.500",
  sled: "M7 3h3v14M10 17h9M10 6h7v8h-7M9 20.500a1.800 1.800 0 1 0 0-3.600 1.800 1.800 0 0 0 0 3.600Z",
  sonar: "M12 20a8 8 0 0 1 0-16M12 16a4 4 0 0 1 0-8M12 12h.01M16 6.500a7.500 7.500 0 0 1 0 11M18.500 4a11 11 0 0 1 0 16",
  kit: "M4 8h16v11H4zM9 8V5h6v3M12 10.500v6M9 13.500h6",
  charm: "M2 12s4-6.500 10-6.500S22 12 22 12s-4 6.500-10 6.500S2 12 2 12ZM12 15.200a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400Z",
};
export type Buy = { shelf: "upgrade"; id: Upgrade } | { shelf: "ware"; id: Ware } | { shelf: "fancy"; id: Fancy };
type Entry = Buy & { good: Good<string>; full: string };

export function Shop({ save, pictures, buy, look, next, menu }: {
  save: Campaign; pictures: Record<string, string>; buy: (what: Buy, price: number, allowed: boolean) => void; look: (lean: number) => void; next: () => void; menu: () => void;
}) {
  const shelves: { name: string; goods: Entry[] }[] = [
    { name: "Équipement", goods: UPGRADES.map((good): Entry => ({ shelf: "upgrade", id: good.id, good, full: save.owned.includes(good.id) ? "À bord" : "" })) },
    { name: "Réserve", goods: WARES.map((good): Entry => ({ shelf: "ware", id: good.id, good, full: save.wares[good.id] >= HOLD ? "Plein" : "" })) },
    { name: "Bateau", goods: FANCIES.map((good): Entry => ({ shelf: "fancy", id: good.id, good, full: save.fancies.includes(good.id) ? "À bord" : "" })) },
  ];
  const [seen, setSeen] = useState<Entry | null>(null);
  return (
    <>
      <h1>La marchande</h1>
      <p className="eaux-goal"><Coin /> {save.coins}</p>
      <div className="eaux-shop">
        {shelves.map(({ name, goods }) => (
          <section key={name} aria-label={name}>
            <h2>{name}</h2>
            <div>
              {goods.map((e, i) => {
                const { good, full } = e, allowed = !full && save.coins >= good.price, held = e.shelf === "ware" ? save.wares[e.id] : 0;
                return (
                  <button
                    key={good.id} data-owned={full === "À bord" || undefined} aria-disabled={!allowed || undefined} data-sound="none"
                    onFocus={() => { setSeen(e); look(((i % 4) - 1.500) / 1.500); }} onMouseEnter={(ev) => ev.currentTarget.focus()} onClick={() => buy(e, good.price, allowed)}
                  >
                    {e.shelf === "upgrade" ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d={DRAWN[e.id]} /></svg> : <img src={pictures[good.id]} alt="" />}
                    <strong>{good.name}</strong>
                    <em>{full || <><Coin /> {good.price}</>}{held > 0 && <i>{held}/{HOLD}</i>}</em>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <p className="eaux-gain" aria-live="polite">{seen ? seen.good.gain : " "}</p>
      <div className="eaux-actions">
        <button className="main" data-nav-initial data-sound="confirm" onFocus={() => { setSeen(null); look(0); }} onClick={next}>Prendre la mer</button>
        <button data-sound="back" onClick={menu}>Menu</button>
      </div>
    </>
  );
}
