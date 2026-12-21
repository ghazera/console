import { useState } from "react";
import type { AppCtx } from "../ctx";
import type { Game } from "../types";
import {
  IconArrow,
  IconCheck,
  IconClock,
  IconGamepad,
  IconGrid,
  IconImage,
  IconKey,
  IconPlay,
  IconSparkle,
  IconStar,
  IconUsers,
} from "../icons";
import { avatarGradient } from "../avatars";
import { book, record, sum, trophies, weekStart } from "../journal";
import { setPin, verify } from "../profileAccess";
import { Artwork } from "./Artwork";
import { AvatarMark } from "./PlayerAvatar";
import { ProfileEditor } from "./ProfileEditor";
import { Modal } from "./Modal";
import { skies } from "../skies";
import { Skyline } from "./Skyline";
import { SettingRow } from "./SettingControls";

function time(s: number) {
  const hours = Math.floor(s / 3600),
    minutes = Math.floor((s % 3600) / 60);
  if (!hours) return s > 0 && s < 60 ? s + " s" : minutes + " min";
  return hours + " h" + (minutes ? " " + minutes + " min" : "");
}

function BannerPicker({ id, close }: { id: string; close: () => void }) {
  const current = book(id).banner;
  const [picked, choose] = useState(current);
  const [preview, show] = useState(current);
  return (
    <Modal title="Bannière" className="sky-choice" onClose={close}>
      <div className="sky-preview">
        <Skyline index={preview} />
        <strong>{skies[preview]?.[0]}</strong>
      </div>
      <div
        className="sky-options"
        onPointerLeave={() => show(picked)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) show(picked);
        }}
      >
        {skies.map(([label, night, sky, horizon], index) => (
          <button
            key={label}
            aria-pressed={index === picked}
            data-nav-initial={index === current || undefined}
            onFocus={() => show(index)}
            onPointerEnter={() => show(index)}
            onClick={() => {
              choose(index);
              show(index);
            }}
          >
            <span
              style={{
                background: `linear-gradient(155deg,${night} 8%,${sky} 50%,${horizon})`,
              }}
            >
              {picked === index && <IconCheck />}
            </span>
            {label}
          </button>
        ))}
      </div>
      <div className="panel-actions">
        <button className="btn" onClick={close}>
          Annuler
        </button>
        <button
          className="btn accent"
          onClick={() => {
            if (record(id, { banner: picked })) close();
          }}
        >
          Appliquer
        </button>
      </div>
    </Modal>
  );
}

function Weekly({ ctx }: { ctx: AppCtx }) {
  const b = book(ctx.currentProfile!.id);
  const [now] = useState(() => new Date());
  const start = weekStart(now);
  const week = b.history.filter((e) => e.end >= start);
  const seconds = sum(week);
  const days = Array<number>(7).fill(0);
  for (const entry of week)
    days[(new Date(entry.end).getDay() + 6) % 7] += entry.seconds;
  const top = Math.max(1, ...days);
  const today = (now.getDay() + 6) % 7;
  return (
    <button
      className="dashboard-panel weekly"
      data-nav-id="my-week"
      onClick={() => ctx.setPage("activity")}
    >
      <span className="dash-label">
        Cette semaine <IconArrow size={18} />
      </span>
      <span className="dash-score">
        {time(seconds)} <small>sur {time(b.goal * 60)}</small>
      </span>
      <span className="week-plot">
        {days.map((value, i) => (
          <span
            key={i}
            data-today={i === today || undefined}
            aria-label={
              [
                "Lundi",
                "Mardi",
                "Mercredi",
                "Jeudi",
                "Vendredi",
                "Samedi",
                "Dimanche",
              ][i] +
              " · " +
              time(value)
            }
          >
            <span>
              <i style={{ height: (value / top) * 100 + "%" }} />
            </span>
            {"LMMJVSD"[i]}
          </span>
        ))}
      </span>
      <span className="dash-link">Toute mon activité</span>
    </button>
  );
}

const symbols = [
  IconPlay,
  IconGrid,
  IconClock,
  IconStar,
  IconGamepad,
  IconSparkle,
];
function TrophyCase({ ctx }: { ctx: AppCtx }) {
  const b = book(ctx.currentProfile!.id);
  const list = trophies(b);
  const count = list.filter(([key]) => b.unlocked[key]).length;
  const next = list
    .filter(([key]) => !b.unlocked[key])
    .sort((a, b) => b[2] / b[3] - a[2] / a[3])[0];
  return (
    <button
      className="dashboard-panel trophy-case"
      data-nav-id="my-awards"
      onClick={() => ctx.setPage("awards")}
    >
      <span className="dash-label">
        Mes succès <IconArrow size={18} />
      </span>
      <span className="dash-score">
        {count} <small>sur {list.length} trophées</small>
      </span>
      <span className="case-shelf">
        {list.map(([name], i) => {
          const Icon = symbols[i];
          return (
            <span key={name} data-won={!!b.unlocked[name]} title={name}>
              <Icon />
            </span>
          );
        })}
      </span>
      {next ? (
        <span className="next-trophy">
          <strong>{next[0]}</strong> · {next[1]}
        </span>
      ) : (
        <span className="next-trophy">Tous les trophées sont à toi !</span>
      )}
    </button>
  );
}

function Ranking({ ctx, played }: { ctx: AppCtx; played: Game[] }) {
  return (
    <section className="dashboard-panel ranking">
      <h2 className="dash-label">Jeux les plus joués</h2>
      {played.length === 0 ? (
        <button className="first-run" onClick={() => ctx.setPage("library")}>
          <IconGamepad size={48} />
          <span>Ton classement commence à la première partie.</span>
          <strong>
            Ouvrir la bibliothèque <IconArrow size={16} />
          </strong>
        </button>
      ) : (
        played.slice(0, 3).map((g, i) => (
          <button
            key={g.id}
            data-nav-id={"rank-" + g.id}
            className="rank-game"
            onClick={() => ctx.openGame(g.id)}
          >
            <span className="rank-place">{i + 1}</span>
            <span className="rank-art" aria-hidden="true">
              <Artwork src={g.cover ?? g.hero} title={g.title} />
            </span>
            <span className="rank-title">
              <strong>{g.title}</strong>
              <span className="rank-track">
                <i
                  style={{
                    width:
                      (100 * g.playtime_secs) / played[0].playtime_secs + "%",
                  }}
                />
              </span>
            </span>
            <span>{time(g.playtime_secs)}</span>
          </button>
        ))
      )}
    </section>
  );
}

export function PlayerDashboard({ ctx, all }: { ctx: AppCtx; all: Game[] }) {
  const p = ctx.currentProfile!;
  const { id } = p;
  const b = book(id);
  const [modal, open] = useState<"profile" | "banner" | null>(null);
  const [parent, manage] = useState(false);
  const played = ctx.games
    .filter((g) => g.playtime_secs > 0)
    .sort((a, b) => b.playtime_secs - a.playtime_secs);
  const total = played.reduce((s, g) => s + g.playtime_secs, 0);
  const guest = id === "guest";
  const close = () => open(null);
  return (
    <>
      <section className="profile-banner">
        <Skyline index={b.banner} />
        <div className="pilot-identity">
          <span
            className="pilot-avatar"
            style={{ background: avatarGradient(p.avatar) }}
          >
            <AvatarMark value={p.avatar} name={p.name} />
          </span>
          <div className="pilot-details">
            <h2>{p.name}</h2>
            <div className="pilot-stats">
              <span>
                <IconClock />
                {time(total)} de jeu
              </span>
              <span>
                <IconGamepad />
                {played.length}{" "}
                {played.length === 1 ? "jeu joué" : "jeux joués"}
              </span>
              <span>
                <IconStar />
                {ctx.games.filter((g) => g.favorite).length} favoris
              </span>
            </div>
          </div>
        </div>
        <div className="pilot-tools">
          {!guest && (
            <button
              className="primary-tool"
              data-nav-initial
              onClick={() => open("profile")}
            >
              <IconSparkle />
              Modifier le profil
            </button>
          )}
          <button onClick={() => open("banner")}>
            <IconImage />
            Bannière
          </button>
          <button onClick={ctx.openProfileSelect}>
            <IconUsers />
            Changer de profil
          </button>
          {!guest && (
            <>
              <button
                title="Verrouillage du profil"
                onClick={() => {
                  manage(false);
                  void setPin(id);
                }}
              >
                <IconKey />
                {b.pin ? "Supprimer le PIN" : "Créer un PIN"}
              </button>
              {b.pin && (
                <button
                  aria-expanded={parent}
                  onClick={async () => {
                    if (parent || (await verify(id))) manage(!parent);
                  }}
                >
                  {parent ? "Terminer" : "Contrôle parental"}
                </button>
              )}
            </>
          )}
        </div>
      </section>
      {modal === "profile" && (
        <ProfileEditor profile={p} onSave={ctx.saveProfile} onClose={close} />
      )}
      {modal === "banner" && <BannerPicker id={id} close={close} />}
      {guest && (
        <p>
          Profil temporaire. Le journal et les collections seront effacés à la
          fermeture de Xeeron.
        </p>
      )}
      {parent && b.pin && (
        <section className="parent-tools">
          <h2>Contrôle parental</h2>
          <SettingRow
            label="Mode famille"
            note="Limite les jeux et bloque les applications, les imports et les outils système."
            value={b.restricted ? "Activé" : "Désactivé"}
            onClick={() => record(id, { restricted: !b.restricted })}
          />
          {all.map((g) => (
            <SettingRow
              label={g.title}
              value={b.blocked.includes(g.id) ? "Bloqué" : "Autorisé"}
              key={g.id}
              onClick={() =>
                record(id, {
                  blocked: b.blocked.includes(g.id)
                    ? b.blocked.filter((v) => v !== g.id)
                    : [...b.blocked, g.id],
                })
              }
            />
          ))}
        </section>
      )}
      <div className="dashboard-panels">
        <Ranking played={played} ctx={ctx} />
        <Weekly ctx={ctx} />
        <TrophyCase ctx={ctx} />
      </div>
    </>
  );
}
