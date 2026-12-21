import { useState } from "react";
import type { AppCtx } from "../ctx";
import { book, elapsed, sum, weekStart, type Entry } from "../journal";
import { IconClock, IconBack, IconGamepad } from "../icons";
import { Artwork } from "../components/Artwork";
import { PortalArt } from "../components/PortalArt";

const sessions = (n: number) => n + (n === 1 ? " session" : " sessions");
type Period = "week" | "month" | "year";
const periods = { week: "Semaine", month: "Mois", year: "Année" };

function Summary({
  entries,
  period,
  anchor,
  selected,
  action,
}: {
  entries: Entry[];
  period: Period;
  anchor: Date;
  selected: boolean;
  action: () => void;
}) {
  const bars = Array<number>(
    period === "week"
      ? 7
      : period === "month"
        ? new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0).getDate()
        : 12,
  ).fill(0);
  for (const entry of entries) {
    const d = new Date(entry.end);
    bars[
      period === "week"
        ? (d.getDay() + 6) % 7
        : period === "month"
          ? d.getDate() - 1
          : d.getMonth()
    ] += entry.seconds;
  }
  const max = Math.max(1, ...bars);
  return (
    <button
      className="period-panel"
      data-period={period}
      data-nav-id={"period-" + period}
      data-nav-initial={period === "month" || undefined}
      aria-pressed={selected}
      onClick={action}
    >
      <span>{periods[period]}</span>
      <strong>{elapsed(sum(entries))}</strong>
      <small>{sessions(entries.length)}</small>
      <span className="period-graph" aria-hidden="true">
        {bars.map((v, i) => (
          <i
            key={i}
            style={{
              height: Math.max(4, (100 * v) / max) + "%",
              opacity: v ? 1 : 0.32,
            }}
          />
        ))}
      </span>
    </button>
  );
}

export function Activity({ ctx }: { ctx: AppCtx }) {
  const id = ctx.currentProfile!.id;
  const { history } = book(id);
  const memory = "xeeron.activity." + id;
  const [today] = useState(() => new Date());
  const [view, setView] = useState(() => {
    const stored = sessionStorage.getItem(memory);
    const [stamp, mode] = stored?.split(",") ?? [];
    return {
      anchor: stamp ? new Date(Number(stamp)) : today,
      mode: (mode ?? "month") as Period | "day" | "all",
    };
  });
  const [limit, more] = useState(8);
  const { anchor, mode } = view;
  function select(date: Date, period: typeof mode) {
    sessionStorage.setItem(memory, date.getTime() + "," + period);
    setView({ anchor: date, mode: period });
    more(8);
  }
  const y = anchor.getFullYear(),
    m = anchor.getMonth();
  const month = new Date(y, m, 1),
    days = new Date(y, m + 1, 0).getDate();
  const monday = new Date(weekStart(anchor)),
    sunday = new Date(monday);
  sunday.setDate(sunday.getDate() + 6);
  const data: { [k in Period]: Entry[] } = { year: [], month: [], week: [] };
  const daily = Array.from({ length: days }, () => [] as Entry[]);
  for (const entry of history) {
    const date = new Date(entry.end);
    if (weekStart(date) === +monday) data.week.push(entry);
    if (date.getFullYear() !== y) continue;
    data.year.push(entry);
    if (date.getMonth() !== m) continue;
    data.month.push(entry);
    daily[date.getDate() - 1].push(entry);
  }
  const heat = Math.max(...daily.map(sum), 1);
  const items =
    mode === "all"
      ? history
      : mode === "day"
        ? daily[anchor.getDate() - 1]
        : data[mode];
  const short = (d: Date) =>
    d.toLocaleDateString("fr", { day: "numeric", month: "short" });
  const title =
    mode === "day"
      ? anchor.toLocaleDateString("fr", {
          weekday: "long",
          day: "numeric",
          month: "long",
        })
      : mode === "week"
        ? short(monday) + " – " + short(sunday)
        : mode === "month"
          ? anchor.toLocaleDateString("fr", { month: "long", year: "numeric" })
          : mode === "year"
            ? String(y)
            : "Tout l’historique";
  return (
    <>
      <div className="hub-three periods">
        {(Object.keys(periods) as Period[]).map((k) => (
          <Summary
            key={k}
            entries={data[k]}
            period={k}
            anchor={anchor}
            selected={mode === k}
            action={() => select(anchor, k)}
          />
        ))}
      </div>
      <div className="activity-layout">
        <section className="hub-panel calendar-panel">
          <div className="month-tools">
            <button
              aria-label="Mois précédent"
              onClick={() => select(new Date(y, m - 1, 1), "month")}
            >
              <IconBack />
            </button>
            <button
              title="Revenir à aujourd’hui"
              onClick={() => select(today, "month")}
            >
              {anchor.toLocaleDateString("fr", {
                month: "long",
                year: "numeric",
              })}
            </button>
            <button
              aria-label="Mois suivant"
              onClick={() => select(new Date(y, m + 1, 1), "month")}
            >
              <IconBack />
            </button>
          </div>
          <div className="activity-days">
            {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((d) => (
              <small key={d}>{d}</small>
            ))}
            {daily.map((entries, i) => {
              const day = new Date(y, m, i + 1),
                seconds = sum(entries);
              const picked = anchor.getDate() === i + 1 && mode === "day";
              return (
                <button
                  key={i}
                  data-nav-id={"day-" + day.getTime()}
                  aria-current={
                    day.toDateString() === today.toDateString()
                      ? "date"
                      : undefined
                  }
                  aria-label={short(day) + " · " + elapsed(seconds)}
                  aria-pressed={picked}
                  style={{
                    gridColumnStart:
                      i === 0 ? ((month.getDay() + 6) % 7) + 1 : undefined,
                    backgroundColor:
                      seconds && !picked
                        ? "rgb(39 206 177 / " +
                          (0.14 + (0.44 * seconds) / heat) +
                          ")"
                        : undefined,
                  }}
                  onClick={() => select(day, picked ? "month" : "day")}
                >
                  {i + 1}
                  {seconds > 0 && <i />}
                </button>
              );
            })}
          </div>
          <div className="month-bottom">
            <button onClick={() => select(today, "day")}>Aujourd’hui</button>
            <small>{daily.filter((day) => day.length).length} j de jeu</small>
          </div>
        </section>
        <section className="hub-panel session-panel">
          <div className="hub-line">
            <div>
              <small>Historique des sessions</small>
              <h2>{title}</h2>
            </div>
            <button
              className="hub-pill"
              aria-pressed={mode === "all"}
              onClick={() => select(anchor, mode === "all" ? "month" : "all")}
            >
              {mode === "all" ? "Voir le mois" : "Tout voir"}
            </button>
          </div>
          {!items.length ? (
            <div className="hub-empty">
              <PortalArt destination="activity" />
              <strong>
                {history.length
                  ? "Aucune session sur cette période"
                  : "Ta première partie t’attend"}
              </strong>
              <small>
                {history.length
                  ? "Choisis une autre date ou affiche tout l’historique."
                  : "Les sessions apparaîtront ici une fois terminées."}
              </small>
              {!history.length && (
                <button className="btn" onClick={() => ctx.setPage("library")}>
                  <IconGamepad />
                  Bibliothèque
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="session-summary">
                <IconClock />
                {elapsed(sum(items))} · {sessions(items.length)}
              </div>
              {items.slice(0, limit).map((entry) => {
                const g = ctx.games.find((game) => game.id === entry.id);
                return (
                  <button
                    className="hub-game"
                    key={entry.end}
                    disabled={!g}
                    data-nav-id={"past-" + entry.end}
                    onClick={() => ctx.openGame(entry.id)}
                  >
                    <span className="hub-thumb">
                      <Artwork
                        src={g?.hero ?? g?.cover ?? null}
                        title={entry.title}
                      />
                    </span>
                    <span>
                      <strong>{entry.title}</strong>
                      <small>
                        {new Date(entry.end).toLocaleString("fr", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </small>
                    </span>
                    <b>{elapsed(entry.seconds)}</b>
                  </button>
                );
              })}
              {items.length > limit && (
                <button className="btn" onClick={() => more(limit + 12)}>
                  Voir la suite
                </button>
              )}
            </>
          )}
        </section>
      </div>
    </>
  );
}
