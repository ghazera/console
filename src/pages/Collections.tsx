import { useState } from "react";
import type { AppCtx } from "../ctx";
import type { Game } from "../types";
import { book, record, elapsed, type Folder } from "../journal";
import { Artwork } from "../components/Artwork";
import { PortalArt } from "../components/PortalArt";
import { Modal } from "../components/Modal";
import {
  IconBack,
  IconCheck,
  IconFolder,
  IconImage,
  IconPlus,
  IconTrash,
  IconUsers,
  IconCartridge,
  IconClock,
} from "../icons";
import { OskField } from "../OskField";
import { Cards } from "./ProfileHub";

const count = (n: number) => n + (n === 1 ? " jeu" : " jeux");
const presets = [
  {
    name: "Jeux entre amis",
    Icon: IconUsers,
    match: (g: Game) => g.players > 1,
  },
  {
    name: "Rétro",
    Icon: IconCartridge,
    match: (g: Game) => g.kind === "emulated",
  },
  {
    name: "À découvrir",
    Icon: IconClock,
    match: (g: Game) => !g.last_played && !g.playtime_secs,
  },
];
export function Collections({
  ctx,
  chosen,
  select,
  edit,
  editing,
}: {
  ctx: AppCtx;
  chosen: string | null;
  select: (v: string) => void;
  edit: boolean;
  editing: (v: boolean) => void;
}) {
  const id = ctx.currentProfile!.id;
  const { folders } = book(id);
  const [remove, confirm] = useState(false);
  const f = folders.find((v) => v.id === chosen);
  const members = (v: Folder) => ctx.games.filter((g) => v.ids.includes(g.id));
  const cover = (v: Folder, games: Game[]) =>
    games.find((g) => g.id === v.cover) ?? games[0];
  const open = (key: string, editMode: boolean) => {
    select(key);
    editing(editMode);
    confirm(false);
  };
  function create(name: string, games: Game[] = []) {
    if (!name.trim()) return;
    const folder = {
      id: crypto.randomUUID(),
      name: name.trim(),
      ids: games.map((g) => g.id),
    };
    if (record(id, { folders: [...folders, folder] })) open(folder.id, true);
  }
  if (!f)
    return (
      <>
        <div className="folder-start">
          <div className="hub-feature">
            <PortalArt destination="collections" />
            <span className="hub-kicker">
              Bibliothèque de {ctx.currentProfile!.name}
            </span>
            <h2>
              {folders.length}{" "}
              {folders.length === 1 ? "collection" : "collections"}
            </h2>
            <OskField
              label="Nouveau dossier"
              navId="new-folder"
              placeholder="Nom de la collection"
              value=""
              maxLength={40}
              onSubmit={(name) => create(name)}
            />
          </div>
          <div className="hub-panel template-list">
            <h2>Création rapide</h2>
            {presets.map(({ name, Icon, match }) => {
              const list = ctx.games.filter(match);
              const existing = folders.find((v) => v.name === name);
              return (
                <button
                  key={name}
                  onClick={() =>
                    existing ? open(existing.id, false) : create(name, list)
                  }
                >
                  <Icon />
                  <strong>{name}</strong>
                  <small>{existing ? "Ouvrir" : count(list.length)}</small>
                  {existing ? <IconFolder /> : <IconPlus />}
                </button>
              );
            })}
          </div>
        </div>
        {folders.length > 0 && <h2>Mes dossiers</h2>}
        <div className="folder-gallery">
          {folders.map((folder) => {
            const list = members(folder),
              lead = cover(folder, list);
            return (
              <button
                key={folder.id}
                className="collection-card"
                data-nav-id={"folder-" + folder.id}
                onClick={() => open(folder.id, false)}
              >
                <span className="folder-stack">
                  {[lead, ...list.filter((g) => g !== lead).slice(0, 2)].map(
                    (g, j) =>
                      g && (
                        <span
                          key={g.id}
                          aria-hidden="true"
                          style={{ zIndex: 3 - j }}
                        >
                          <Artwork src={g.cover ?? g.hero} title={g.title} />
                        </span>
                      ),
                  )}
                  {!lead && <IconFolder size={70} />}
                </span>
                <span className="folder-caption">
                  <IconFolder />
                  <strong>{folder.name}</strong>
                  <small>{count(list.length)}</small>
                </span>
              </button>
            );
          })}
        </div>
      </>
    );
  const update = (data: Partial<Folder>) =>
    record(id, {
      folders: folders.map((v) => (v === f ? { ...v, ...data } : v)),
    });
  const list = members(f),
    lead = cover(f, list);
  return (
    <>
      <div className="collection-head hub-panel">
        <button className="hub-pill" onClick={() => open("", false)}>
          <IconBack />
          Mes dossiers
        </button>
        {lead && (
          <span className="hub-thumb">
            <Artwork src={lead.cover} title={lead.title} />
          </span>
        )}
        <div>
          <h2>{f.name}</h2>
          <small>
            {count(list.length)} ·{" "}
            {elapsed(list.reduce((t, g) => t + g.playtime_secs, 0))} de jeu
          </small>
        </div>
        <button
          className="btn accent"
          data-nav-initial
          onClick={() => editing(!edit)}
        >
          {edit ? "Terminé" : "Modifier le dossier"}
        </button>
      </div>
      {edit ? (
        <>
          <div className="folder-tools">
            <OskField
              label="Nom du dossier"
              value={f.name}
              maxLength={40}
              onSubmit={(name) => {
                if (name.trim()) update({ name: name.trim() });
              }}
            />
            <button className="hub-pill" onClick={() => confirm(true)}>
              <IconTrash />
              Supprimer le dossier
            </button>
          </div>
          <h2>Choisir les jeux</h2>
          <div className="member-grid">
            {ctx.games.map((g) => {
              const active = f.ids.includes(g.id);
              return (
                <div key={g.id} className="member" data-member={active}>
                  <button
                    aria-pressed={active}
                    data-nav-id={"member-" + g.id}
                    onClick={() =>
                      update({
                        ids: active
                          ? f.ids.filter((k) => k !== g.id)
                          : [...f.ids, g.id],
                        cover:
                          active && g === lead ? undefined : (lead?.id ?? g.id),
                      })
                    }
                  >
                    <span className="hub-thumb" aria-hidden="true">
                      <Artwork src={g.cover} title={g.title} />
                    </span>
                    <strong>{g.title}</strong>
                    {active ? <IconCheck /> : <IconPlus />}
                  </button>
                  {active && (
                    <button
                      className="cover-pick"
                      data-nav-id={"cover-" + g.id}
                      aria-label={"Couverture · " + g.title}
                      aria-pressed={g === lead}
                      onClick={() => update({ cover: g.id })}
                    >
                      <IconImage />
                      {g === lead
                        ? "Couverture actuelle"
                        : "Choisir comme couverture"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {!ctx.games.length && (
            <p>Ajoute des jeux à ta bibliothèque pour remplir ce dossier.</p>
          )}
        </>
      ) : list.length ? (
        <Cards games={list} ctx={ctx} />
      ) : (
        <div className="hub-empty">
          <PortalArt destination="collections" />
          <strong>Ce dossier est vide</strong>
          <button className="btn" onClick={() => editing(true)}>
            Choisir les jeux
          </button>
        </div>
      )}
      {remove && (
        <Modal title="Supprimer le dossier ?" onClose={() => confirm(false)}>
          <p>Les jeux de « {f.name} » resteront dans la bibliothèque.</p>
          <div className="panel-actions">
            <button
              className="btn"
              data-nav-initial
              onClick={() => confirm(false)}
            >
              Annuler
            </button>
            <button
              className="btn danger-btn"
              onClick={() => {
                if (record(id, { folders: folders.filter((v) => v !== f) }))
                  open("", false);
              }}
            >
              Confirmer la suppression du dossier
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
