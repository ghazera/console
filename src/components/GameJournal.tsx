import { useState } from "react";
import { book, record, elapsed } from "../journal";
import type { AppCtx } from "../ctx";
import type { Game } from "../types";
import { stage, statuses, platform, type Notes } from "../catalog";
import { IconClock, IconArrow, IconStar, IconCheck, IconGrid } from "../icons";
import { Modal } from "./Modal";
import { OskField } from "../OskField";
import { Artwork } from "./Artwork";

export function GameJournal({ ctx, game }: { ctx: AppCtx; game: Game }) {
  const id = ctx.currentProfile?.id ?? "guest",
    b = book(id),
    entry = b.notes?.[game.id];
  const history = b.history.filter((v) => v.id === game.id);
  const [open, setOpen] = useState(false);
  const save = (value: Notes) =>
    record(id, { notes: { ...b.notes, [game.id]: { ...entry, ...value } } });
  const score = (other: Game) =>
    other.genres.filter((g) => game.genres.includes(g)).length * 5 +
    Number(other.kind === game.kind) +
    Number(other.emulator !== null && other.emulator === game.emulator) * 2 +
    Number(other.players > 1 && game.players > 1);
  const related = ctx.games
    .filter((g) => g.id !== game.id && !b.notes?.[g.id]?.hidden && score(g) > 0)
    .sort((a, b) => score(b) - score(a))
    .slice(0, 4);
  return (
    <section className="game-journal">
      <div className="journal-block">
        <h2>
          <IconGrid /> Mon carnet
        </h2>
        <button className="journal-status" onClick={() => setOpen(true)}>
          <IconStar /> Progression <b>{stage(game, entry)}</b>
          <IconArrow />
        </button>
        <OskField
          label="Note personnelle"
          value={entry?.note ?? ""}
          maxLength={300}
          placeholder="Où reprendre la partie ?"
          onSubmit={(note) => save({ note: note.trim() })}
        />
        <button
          className="hide-game"
          onClick={() => save({ hidden: !entry?.hidden })}
        >
          {entry?.hidden
            ? "Réafficher dans ma bibliothèque"
            : "Masquer sur l’accueil et dans ma bibliothèque"}
        </button>
      </div>
      <div className="journal-block">
        <h2>
          <IconClock /> Dernières sessions
        </h2>
        {history.length ? (
          history.slice(0, 3).map((s, i) => (
            <div className="journal-session" key={i}>
              <time>
                {new Date(s.end).toLocaleString("fr-FR", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </time>
              <b>{elapsed(s.seconds)}</b>
            </div>
          ))
        ) : (
          <p>Les sessions terminées avec ce profil apparaîtront ici.</p>
        )}
      </div>
      {related.length > 0 && (
        <div className="more-games">
          <h2>Dans le même esprit</h2>
          <div>
            {related.map((g) => (
              <button
                key={g.id}
                data-nav-id={"similar-" + g.id}
                onClick={() => ctx.openGame(g.id)}
              >
                <Artwork src={g.cover} title={g.title} />
                <span>
                  <strong>{g.title}</strong>
                  <small>
                    {platform(g)} · {stage(g, b.notes?.[g.id])}
                  </small>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
      {open && (
        <Modal
          title="Progression"
          className="cinema-modal"
          onClose={() => setOpen(false)}
        >
          <div className="cinema-choices">
            {statuses.map((status) => (
              <button
                key={status}
                aria-pressed={status === entry?.status}
                data-nav-initial={status === entry?.status || undefined}
                onClick={() => {
                  if (save({ status })) setOpen(false);
                }}
              >
                {status}
                {status === entry?.status && <IconCheck />}
              </button>
            ))}
            <button
              aria-pressed={!entry?.status}
              onClick={() => {
                if (save({ status: undefined })) setOpen(false);
              }}
            >
              Automatique · {stage(game)}
              {!entry?.status && <IconCheck />}
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}
