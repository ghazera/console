import { useState } from "react";
import type { AppCtx } from "../ctx";
import {
  book,
  elapsed,
  nextTrophy,
  record,
  trophies,
  trophyProgress,
  type Trophy,
} from "../journal";
import { IconClock, IconStar, IconCheck, IconArrow } from "../icons";
import { Medal } from "../components/Medal";
import { Modal } from "../components/Modal";
import { PortalArt } from "../components/PortalArt";
import { SettingRange } from "../components/SettingControls";

const date = (stamp: number) =>
  new Date(stamp).toLocaleDateString("fr", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
function remaining(t: Trophy) {
  const n = t.target - t.value;
  if (n <= 0) return "Validation à la fin de ta prochaine partie";
  if (t.unit === "min") return "Encore " + elapsed(n * 60) + " de jeu";
  const unit = n === 1 ? t.unit : t.unit === "jeu" ? "jeux" : t.unit + "s";
  return (
    "Encore " +
    n +
    " " +
    unit +
    (t.unit === "session" ? "" : n === 1 ? " différent" : " différents")
  );
}
function Meter({ ratio }: { ratio: number }) {
  return (
    <span className="award-track" aria-hidden="true">
      <i style={{ width: ratio * 100 + "%" }} />
    </span>
  );
}
function AwardDetails({
  item,
  profile,
  close,
}: {
  item: Trophy;
  profile: string;
  close: () => void;
}) {
  const entry =
    item.won && book(profile).history.find((e) => e.end === item.won);
  return (
    <Modal title={item.name} className="award-details" onClose={close}>
      <div className="medal-stage">
        <Medal name={item.name} won={!!item.won} />
        <strong>
          {item.won
            ? "Obtenu le " + date(item.won)
            : item.tracked
              ? "Suivi sur le profil"
              : "À débloquer"}
        </strong>
        {entry && (
          <small>
            {entry.title} · {elapsed(entry.seconds)}
          </small>
        )}
      </div>
      <p>{item.description}</p>
      <Meter ratio={item.ratio} />
      <div className="hub-line">
        <strong>{trophyProgress(item)}</strong>
        <small>
          {item.goal ? "Cette semaine" : "Depuis ta première session"}
        </small>
      </div>
      <p className="muted">
        {item.won
          ? item.goal
            ? "Ton objectif se renouvelle le lundi. Le trophée reste acquis."
            : "Ce trophée est acquis définitivement."
          : remaining(item) +
            (item.goal && item.ratio < 1 ? " avant lundi." : ".")}
      </p>
      <div className="panel-actions">
        {!item.won && (
          <button
            className="btn accent"
            data-nav-initial
            onClick={() => {
              if (record(profile, { tracked: item.tracked ? "" : item.name }))
                close();
            }}
          >
            <IconStar />
            {item.tracked ? "Ne plus suivre" : "Suivre sur mon profil"}
          </button>
        )}
        <button className="btn" onClick={close}>
          Retour
        </button>
      </div>
    </Modal>
  );
}

export function Awards({ ctx }: { ctx: AppCtx }) {
  const profile = ctx.currentProfile!.id;
  const list = trophies(book(profile));
  const earned = list.filter((t) => t.won);
  const next = nextTrophy(list);
  const filters = [
    { name: "Tous", items: list },
    { name: "À débloquer", items: list.filter((t) => !t.won) },
    { name: "Obtenus", items: earned },
  ];
  const [filter, select] = useState(0);
  const [detail, inspect] = useState("");
  const selected = list.find((t) => t.name === detail);
  const items = filters[filter].items;
  return (
    <div className="awards-page">
      <div className="awards-top">
        <div className="hub-feature awards-showcase">
          <PortalArt destination="awards" />
          <span className="hub-kicker">Trophées Xeeron</span>
          <strong>
            {earned.length} <small>/ {list.length}</small>
          </strong>
          <Meter ratio={earned.length / list.length} />
          {next ? (
            <button className="hub-pill" onClick={() => inspect(next.name)}>
              {next.tracked ? "Suivi" : "Prochain"} · {next.name} <IconArrow />
            </button>
          ) : (
            <span>Collection complète !</span>
          )}
        </div>
        <section className="hub-panel award-goals">
          <div className="hub-line">
            <h2>
              <IconClock />
              Objectifs de la semaine
            </h2>
            <small>Du lundi au dimanche</small>
          </div>
          {list
            .filter((t) => t.goal)
            .map((t) => {
              const time = t.goal === "time";
              return (
                <SettingRange
                  key={t.name}
                  label={time ? "Minutes de jeu" : "Sessions"}
                  note={
                    t.ratio === 1
                      ? "Objectif atteint"
                      : time
                        ? elapsed(t.value * 60) + " de jeu"
                        : t.value +
                          (t.value === 1
                            ? " partie terminée"
                            : " parties terminées")
                  }
                  progress={t.ratio}
                  value={t.target}
                  min={time ? 15 : 1}
                  max={time ? 600 : 30}
                  step={time ? 15 : 1}
                  unit={time ? " min" : ""}
                  onChange={(target) =>
                    record(
                      profile,
                      time ? { goal: target } : { challenge: target },
                    )
                  }
                />
              );
            })}
        </section>
      </div>
      <div className="hub-line awards-tools">
        <div className="hub-filter">
          {filters.map(({ name, items }, i) => (
            <button
              className="hub-pill"
              key={name}
              data-nav-id={"awards-filter-" + i}
              data-nav-initial={i === 0 || undefined}
              aria-pressed={i === filter}
              onClick={() => select(i)}
            >
              {name} <small>{items.length}</small>
            </button>
          ))}
        </div>
        <button className="hub-pill" onClick={() => ctx.setPage("activity")}>
          <IconClock />
          Mon activité
          <IconArrow />
        </button>
      </div>
      <div className="awards-gallery">
        {items.map((item) => (
          <button
            key={item.name}
            data-nav-id={"award-" + item.name}
            className="award-card hub-panel"
            data-earned={!!item.won}
            onClick={() => inspect(item.name)}
          >
            <Medal name={item.name} won={!!item.won} />
            <span className="award-copy">
              <small>
                {item.won ? (
                  <>
                    <IconCheck />
                    Obtenu le {date(item.won)}
                  </>
                ) : item.tracked ? (
                  <>
                    <IconStar />
                    Suivi sur le profil
                  </>
                ) : item.goal ? (
                  "Hebdomadaire"
                ) : (
                  "À débloquer"
                )}
              </small>
              <strong>{item.name}</strong>
              <span>{item.description}</span>
              {!item.won && (
                <span className="award-progress">
                  <Meter ratio={item.ratio} />
                  <b>{trophyProgress(item)}</b>
                </span>
              )}
            </span>
          </button>
        ))}
      </div>
      {!items.length && (
        <div className="hub-empty">
          <PortalArt destination="awards" />
          <strong>
            {filter === 2
              ? "Ta vitrine attend son premier trophée"
              : "Tous les trophées sont à toi !"}
          </strong>
          <small>
            {filter === 2
              ? "Termine une partie pour obtenir « Premier pas »."
              : "Tu peux continuer à ajuster tes objectifs chaque semaine."}
          </small>
          <button className="btn" onClick={() => select(0)}>
            Voir tous les trophées
          </button>
        </div>
      )}
      {selected && (
        <AwardDetails
          item={selected}
          profile={profile}
          close={() => inspect("")}
        />
      )}
    </div>
  );
}
