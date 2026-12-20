import { useState } from "react";
import type { AppCtx } from "../ctx";
import type { Game } from "../types";
import { GameCard } from "../components/GameCard";
import { SaverArt } from "../components/SaverArt";
import { AvatarMark } from "../components/PlayerAvatar";
import { avatarGradient } from "../avatars";
import {
  SettingRange,
  SettingRow,
  SettingChoice,
} from "../components/SettingControls";
import { OskField } from "../OskField";
import { IconStar, IconCheck, IconClock } from "../icons";
import { saverThemes } from "../saverThemes";
import {
  book,
  record,
  sum,
  trophies,
  weekStart,
  type Entry,
  type Folder,
} from "../journal";
import { setPin, verify } from "../profileAccess";
import { Artwork } from "../components/Artwork";

const duration = (s: number) =>
  s < 60
    ? s + " s"
    : (s >= 3600 ? Math.floor(s / 3600) + " h " : "") +
      Math.floor((s % 3600) / 60) +
      " min";
export function Cards({ ctx, games }: { ctx: AppCtx; games: Game[] }) {
  return (
    <div className="deck">
      {games.map((g) => (
        <button
          className="card-slot"
          key={g.id}
          data-nav-id={"deck-" + g.id}
          onClick={() => ctx.openGame(g.id)}
        >
          <GameCard game={g} />
        </button>
      ))}
    </div>
  );
}
function Timeline({ items }: { items: Entry[] }) {
  const [n, set] = useState(12);
  return (
    <>
      {!items.length && <p>Les prochaines sessions apparaîtront ici.</p>}
      {items.slice(0, n).map((e) => (
        <div key={e.end} className="stat-line">
          <IconClock />
          <strong>{e.title}</strong>
          <time>
            {new Date(e.end).toLocaleString("fr", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </time>
          <b>{duration(e.seconds)}</b>
        </div>
      ))}
      {items.length > n && (
        <button className="btn" onClick={() => set(n + 20)}>
          Voir la suite
        </button>
      )}
    </>
  );
}
export function ProfileHub({ ctx, all }: { ctx: AppCtx; all: Game[] }) {
  const p = ctx.currentProfile!,
    id = p.id,
    b = book(id);
  const [edit, set] = useState(false);
  const fav = ctx.games.filter((g) => g.favorite);
  const total = ctx.games.reduce((a, g) => a + g.playtime_secs, 0);
  const [month, change] = useState(
      () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    ),
    [day, select] = useState<number>();
  const y = month.getFullYear(),
    m = month.getMonth(),
    days = new Date(y, m + 1, 0).getDate();
  const on = (d: number) =>
    b.history.filter(
      (e) =>
        new Date(e.end).toDateString() === new Date(y, m, d).toDateString(),
    );
  const [now] = useState(() => new Date());
  const awards = trophies(b);
  if (ctx.page === "activity")
    return (
      <>
        <div className="metric-grid">
          {[
            weekStart(),
            +new Date(now.getFullYear(), now.getMonth(), 1),
            +new Date(now.getFullYear(), 0),
          ].map((t, i) => {
            const entries = b.history.filter((e) => e.end >= t);
            return (
              <div key={i}>
                <small>{["Cette semaine", "Ce mois", "Cette année"][i]}</small>
                <b>{duration(sum(entries))}</b>
                {entries.length} sessions
              </div>
            );
          })}
        </div>
        <div className="activity-pane">
          <div>
            <div className="calendar-head">
              {[-1, 0, 1].map((n) => (
                <button
                  className="btn"
                  key={n}
                  onClick={() => {
                    change(new Date(y, m + n, 1));
                    select(undefined);
                  }}
                >
                  {n === 0
                    ? month.toLocaleDateString("fr", {
                        month: "long",
                        year: "numeric",
                      })
                    : n < 0
                      ? "‹"
                      : "›"}
                </button>
              ))}
            </div>
            <div className="calendar">
              {"LMMJVSD".split("").map((l, i) => (
                <small key={i}>{l}</small>
              ))}
              {Array.from({ length: days }, (_, i) => (
                <button
                  key={i}
                  style={{
                    gridColumnStart:
                      i === 0 ? ((month.getDay() + 6) % 7) + 1 : undefined,
                  }}
                  aria-pressed={day === i + 1}
                  className={on(i + 1).length ? "played" : ""}
                  onClick={() => select(day === i + 1 ? undefined : i + 1)}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h2>
              {day
                ? day + " · " + duration(sum(on(day)))
                : "Historique des sessions"}
            </h2>
            <Timeline items={day ? on(day) : b.history} />
          </div>
        </div>
      </>
    );
  if (ctx.page === "awards")
    return (
      <>
        <div className="award-grid">
          {awards.map(([name, desc, value, max], i) => (
            <article key={name} className={b.unlocked[name] ? "earned" : ""}>
              <div className="medal">
                <IconStar size={36} />
              </div>
              <small>
                {b.unlocked[name]
                  ? "Obtenu le " +
                    new Date(b.unlocked[name]).toLocaleDateString("fr")
                  : "Trophée 0" + (i + 1)}
              </small>
              <h2>{name}</h2>
              {desc}
              <progress value={value} max={max} />
              {value} / {max}
            </article>
          ))}
        </div>
        <h2>Mes objectifs de la semaine</h2>
        <SettingRange
          label="Minutes de jeu"
          value={b.goal}
          min={15}
          max={600}
          step={15}
          unit=" min"
          onChange={(goal) => record(id, { goal })}
        />
        <SettingRange
          label="Sessions"
          value={b.challenge}
          min={1}
          max={30}
          step={1}
          unit=""
          onChange={(challenge) => record(id, { challenge })}
        />
        <p>
          Les trophées sont attribués à la fin de chaque partie et restent
          acquis.
        </p>
      </>
    );
  return (
    <>
      <div className={"profile-banner saver-" + b.banner}>
        <SaverArt theme={b.banner} />
        <span
          className="profile-avatar"
          style={{ background: avatarGradient(p.avatar) }}
        >
          <AvatarMark value={p.avatar} name={p.name} />
        </span>
        <div>
          <h1>{p.name}</h1>
          {duration(total)} de jeu · {fav.length} favoris ·{" "}
          {Object.keys(b.unlocked).length} trophées
        </div>
      </div>
      <div className="toolbar-x">
        <button className="btn accent" onClick={ctx.openProfileSelect}>
          Changer de profil
        </button>
        <button className="btn" onClick={() => ctx.setPage("awards")}>
          Mes succès
        </button>
        <button className="btn" onClick={() => ctx.setPage("activity")}>
          Toute mon activité
        </button>
      </div>
      <SettingChoice
        label="Bannière"
        value={b.banner}
        options={saverThemes.map((s, value) => ({
          value,
          label: s.name,
          visual: (
            <span className={"banner-thumb saver-" + value}>
              <SaverArt theme={value} />
            </span>
          ),
        }))}
        onChange={(banner) => record(id, { banner })}
      />
      {id === "guest" ? (
        <p>
          Profil temporaire. Journal et collections sont effacés à la fermeture
          de Xeeron. Les jeux installés restent accessibles.
        </p>
      ) : (
        <>
          <SettingRow
            label="Verrouillage du profil"
            value={b.pin ? "Supprimer le PIN" : "Créer un PIN"}
            onClick={() => void setPin(id)}
          />
          {b.pin && (
            <SettingRow
              label="Contrôle parental"
              note="Limite les jeux et bloque les applications, les imports et les outils système. Code requis pour modifier ces règles."
              value={edit ? "Terminé" : b.restricted ? "Actif" : "Configurer"}
              onClick={async () => {
                if (edit || (await verify(id))) set(!edit);
              }}
            />
          )}
          {edit && b.pin && (
            <>
              <SettingRow
                label="Mode famille"
                value={b.restricted ? "Activé" : "Désactivé"}
                onClick={() => record(id, { restricted: !b.restricted })}
              />
              {all.map((g) => (
                <SettingRow
                  label={g.title}
                  value={b.blocked.includes(g.id) ? "Bloqué" : "Autorisé"}
                  key={g.id}
                  onClick={() =>
                    record(id, { blocked: toggle(b.blocked, g.id) })
                  }
                />
              ))}
            </>
          )}
        </>
      )}
      {!!fav.length && (
        <>
          <h2>Jeux préférés</h2>
          <Cards games={fav} ctx={ctx} />
        </>
      )}
      <h2>Activité récente</h2>
      <Timeline items={b.history.slice(0, 5)} />
    </>
  );
}
const toggle = (ids: string[], id: string) =>
  ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id];
export function Collections({ ctx }: { ctx: AppCtx }) {
  const id = ctx.currentProfile!.id,
    { folders } = book(id);
  const [chosen, set] = useState<string | null>(() =>
      sessionStorage.getItem("folder." + id),
    ),
    [edit, editing] = useState(false),
    [remove, confirm] = useState(false);
  const select = (v: string) => {
    sessionStorage.setItem("folder." + id, v);
    set(v);
    confirm(false);
  };
  const f = folders.find((v) => v.id === chosen);
  const update = (data: Partial<Folder>) =>
    record(id, {
      folders: folders.map((v) => (v === f ? { ...v, ...data } : v)),
    });
  if (f)
    return (
      <>
        <div className="toolbar-x">
          <button className="btn" onClick={() => select("")}>
            ‹ Mes dossiers
          </button>
          <h2>{f.name}</h2>
          <button className="btn accent" onClick={() => editing(!edit)}>
            {edit ? "Terminé" : "Modifier le dossier"}
          </button>
        </div>
        {edit ? (
          <>
            <OskField
              label="Nom du dossier"
              value={f.name}
              maxLength={40}
              onSubmit={(name) => {
                if (name.trim()) update({ name });
              }}
            />
            {ctx.games.map((g) => (
              <div className="folder-row" key={g.id}>
                <button
                  className="btn"
                  aria-pressed={f.ids.includes(g.id)}
                  onClick={() =>
                    update({
                      ids: toggle(f.ids, g.id),
                      cover: f.cover === g.id ? undefined : f.cover,
                    })
                  }
                >
                  {f.ids.includes(g.id) && <IconCheck />}
                  {g.title}
                </button>
                {f.ids.includes(g.id) && (
                  <button
                    className="btn"
                    aria-pressed={g.id === f.cover}
                    onClick={() => update({ cover: g.id })}
                  >
                    Couverture
                  </button>
                )}
              </div>
            ))}
            <button
              className="btn"
              onClick={() => {
                if (!remove) return confirm(true);
                record(id, { folders: folders.filter((v) => v !== f) });
                select("");
              }}
            >
              {remove
                ? "Confirmer la suppression du dossier"
                : "Supprimer le dossier"}
            </button>
          </>
        ) : (
          <Cards
            ctx={ctx}
            games={ctx.games.filter((g) => f.ids.includes(g.id))}
          />
        )}
      </>
    );
  return (
    <>
      <OskField
        label="Nouveau dossier"
        placeholder="Jeux entre amis, Rétro, À terminer…"
        value=""
        maxLength={40}
        onSubmit={(name) => {
          if (!name.trim()) return;
          const key = crypto.randomUUID();
          record(id, { folders: [...folders, { id: key, name, ids: [] }] });
          select(key);
          editing(true);
        }}
      />
      <div className="award-grid">
        {folders.map((v) => {
          const g =
            ctx.games.find((x) => x.id === v.cover) ??
            ctx.games.find((x) => v.ids.includes(x.id));
          return (
            <button
              className="folder-cover"
              key={v.id}
              onClick={() => {
                select(v.id);
                editing(false);
              }}
            >
              <Artwork
                className="folder-art"
                src={g?.hero ?? g?.cover ?? null}
                title={v.name}
              />
              <strong>{v.name}</strong>
            </button>
          );
        })}
      </div>
    </>
  );
}
