import { useState } from "react";
import { patch, useSystem, system } from "../journal";
import type { AppCtx } from "../ctx";
import { PortalArt } from "../components/PortalArt";
import { PadStatus } from "../components/Pulse";
import { Modal } from "../components/Modal";
import {
  IconClose,
  IconDown,
  IconGamepad,
  IconGrid,
  IconInfo,
  IconStar,
  IconArrow,
  IconTrash,
} from "../icons";

function category(type: string) {
  if (["in", "out", "battery"].includes(type)) return "Manettes";
  if (type === "game") return "Jeux";
  if (type === "award") return "Succès";
  return "Système";
}
const icons = {
  Manettes: IconGamepad,
  Jeux: IconGrid,
  Succès: IconStar,
  Système: IconInfo,
};
export function MessageCenter({ ctx }: { ctx: AppCtx }) {
  const { news } = useSystem();
  const [filter, show] = useState("Tout");
  const [confirm, ask] = useState(false);
  const items =
    filter === "Tout" ? news : news.filter((v) => category(v.type) === filter);
  return (
    <div className="inbox-layout">
      <aside>
        <div className="hub-feature">
          <PortalArt destination="inbox" />
          <span className="hub-kicker">Journal de la console</span>
          <h2>
            {news.length} {news.length === 1 ? "message" : "messages"}
          </h2>
          <button className="hub-pill" onClick={() => ctx.setPage("system")}>
            Installations et mises à jour <IconArrow />
          </button>
        </div>
        <div className="hub-panel pad-summary">
          <h2>Manettes</h2>
          <PadStatus full />
        </div>
      </aside>
      <section className="hub-panel inbox-list">
        <div className="hub-filter">
          {["Tout", ...Object.keys(icons)].map((name) => (
            <button
              className="hub-pill"
              data-nav-id={"inbox-" + name}
              data-nav-initial={name === "Tout" || undefined}
              key={name}
              onClick={() => show(name)}
              aria-pressed={name === filter}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="hub-line">
          <h2>{filter === "Tout" ? "Dernières nouvelles" : filter}</h2>
          {!!news.length && (
            <button className="clear-news" onClick={() => ask(true)}>
              <IconTrash />
              Effacer le journal
            </button>
          )}
        </div>
        {!items.length && (
          <div className="quiet-news">
            <IconCheckmark />
            <strong>Aucune notification.</strong>
            <small>
              {filter === "Tout"
                ? "Les nouvelles de la console apparaîtront ici."
                : "Aucun message dans cette catégorie."}
            </small>
          </div>
        )}
        {items.map((item, i) => {
          const group = category(item.type);
          const Icon = item.type === "download" ? IconDown : icons[group];
          return (
            <div
              className="notice-item"
              key={item.time + item.message + i}
              data-type={item.type}
            >
              <span className="notice-icon">
                <Icon size={24} />
              </span>
              <div>
                <small>
                  {group} ·{" "}
                  <time>
                    {new Date(item.time).toLocaleString("fr", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </time>
                </small>
                <strong>{item.message}</strong>
              </div>
              <button
                aria-label={"Retirer · " + item.message}
                onClick={() =>
                  patch({ news: system().news.filter((n) => n !== item) })
                }
              >
                <IconClose />
              </button>
            </div>
          );
        })}
      </section>
      {confirm && (
        <Modal title="Effacer le journal ?" onClose={() => ask(false)}>
          <p>
            Les notifications de toutes les catégories seront supprimées. Les
            succès et les jeux seront conservés.
          </p>
          <div className="panel-actions">
            <button className="btn" data-nav-initial onClick={() => ask(false)}>
              Annuler
            </button>
            <button
              className="btn danger-btn"
              onClick={() => {
                if (patch({ news: [] })) {
                  ask(false);
                  show("Tout");
                }
              }}
            >
              Tout effacer
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
function IconCheckmark() {
  return (
    <svg
      viewBox="0 0 80 80"
      width="72"
      height="72"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      <circle cx="40" cy="40" r="36" opacity=".24" strokeWidth="2" />
      <path
        d="M24 39l11 11 22-23"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
