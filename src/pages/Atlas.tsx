import { useEffect, useState } from "react";
import type { AppCtx, ExtraPage } from "../ctx";
import type { Game } from "../types";
import { FocusScope } from "../navigation/FocusScope";
import { PortalArt } from "../components/PortalArt";
import { Skyline } from "../components/Skyline";
import { AvatarMark } from "../components/PlayerAvatar";
import { avatarGradient } from "../avatars";
import { OskField } from "../OskField";
import { IconBack } from "../icons";
import { ProfileHub, Cards, Collections } from "./ProfileHub";
import { ConsoleSystem, Applications } from "./ConsoleSystem";
import { Customize } from "./Customize";
import { book, system } from "../journal";

const pages = {
  me: "Mon profil",
  awards: "Succès",
  collections: "Collections",
  apps: "Applications",
  activity: "Activité",
  inbox: "Centre de notifications",
  style: "Personnalisation",
  storage: "Centre de stockage",
  system: "Système",
  random: "Surprends-moi",
  search: "Recherche globale",
  explore: "Explorer",
} as const;
function RandomGame({ ctx }: { ctx: AppCtx }) {
  const [index, show] = useState(0),
    [run, start] = useState(1),
    [busy, wait] = useState(true);
  useEffect(() => {
    let n = 0;
    const timer = setInterval(() => {
      show(Math.floor(Math.random() * ctx.games.length));
      if (++n === 13) {
        clearInterval(timer);
        wait(false);
      }
    }, 90);
    return () => clearInterval(timer);
  }, [run, ctx.games.length]);
  const game = ctx.games[index];
  if (!game) return <p>Ajoutez des jeux pour lancer le tirage.</p>;
  return (
    <div className={"roll " + (busy ? "rolling" : "")}>
      <div inert={busy}>
        <Cards games={[game]} ctx={ctx} />
      </div>
      <button
        className="btn accent"
        disabled={busy}
        onClick={() => {
          wait(true);
          start(run + 1);
        }}
      >
        {busy ? "Sélection en cours…" : "Relancer le tirage"}
      </button>
    </div>
  );
}
export default function Atlas({
  ctx,
  all,
  restricted,
}: {
  ctx: AppCtx;
  all: Game[];
  restricted: boolean;
}) {
  const page = ctx.page as ExtraPage;
  const queryKey = "xeeron.query." + ctx.currentProfile?.id;
  const [search, write] = useState(
    () => sessionStorage.getItem(queryKey) ?? "",
  );
  const q = page === "search" ? search.trim().toLocaleLowerCase() : "";
  const b = book(ctx.currentProfile?.id);
  const count = (n: number, label: string) =>
    n + " " + label + (n === 1 ? "" : "s");
  const captions = {
    me: ctx.currentProfile?.name,
    activity: count(b.history.length, "session"),
    collections: count(b.folders.length, "dossier"),
    awards: count(Object.keys(b.unlocked).length, "trophée"),
    apps: "Streaming et programmes",
    style: "Thèmes et accueil",
    inbox: count(system().news.length, "message"),
    storage: "Disques et installations",
    system: "Mises à jour et sauvegardes",
    random: "Un jeu au hasard",
    search: "Jeux, applications et menus",
    explore: "",
  };
  const visible = (Object.keys(pages) as ExtraPage[]).filter(
    (k): k is Exclude<ExtraPage, "explore"> =>
      k !== page &&
      k !== "explore" &&
      (!restricted || !["storage", "apps", "system", "inbox"].includes(k)) &&
      (pages[k] + " " + captions[k]).toLocaleLowerCase().includes(q),
  );
  const back = () =>
    page === "explore" ? ctx.goHome() : ctx.setPage("explore");
  return (
    <FocusScope
      id={"hub-" + page}
      scroll
      className="atlas console-screen"
      onAction={(a) => {
        if (a === "back") {
          back();
          return true;
        }
      }}
    >
      <div className="atlas-title">
        <h1>{pages[page]}</h1>
        <button className="btn" onClick={back}>
          <IconBack />
          {page === "explore" ? "Accueil" : "Explorer"}
        </button>
      </div>
      {page === "search" && (
        <>
          <OskField
            label="Rechercher"
            placeholder="Nom d’un jeu, d’une application ou d’une page"
            navId="global-query"
            value={search}
            onSubmit={(s) => {
              sessionStorage.setItem(queryKey, s);
              write(s);
            }}
          />
          <div className="toolbar-x">
            {(
              [
                ["home", "Accueil"],
                ["library", "Bibliothèque"],
                ["settings", "Réglages"],
                ["add", "Ajouter un jeu"],
              ] as const
            ).map(
              ([id, title]) =>
                (!restricted || id === "home" || id === "library") &&
                title.toLocaleLowerCase().includes(q) && (
                  <button
                    key={id}
                    className="btn"
                    onClick={() => ctx.setPage(id)}
                  >
                    {title}
                  </button>
                ),
            )}
          </div>
          <Cards
            ctx={ctx}
            games={ctx.games.filter((g) =>
              g.title.toLocaleLowerCase().includes(q),
            )}
          />
          {!restricted && <Applications ctx={ctx} query={q} />}
        </>
      )}
      {(page === "explore" || page === "search") && (
        <div className="atlas-grid">
          {visible.map((key, i) => {
            const player = ctx.currentProfile;
            return (
              <button
                className={key === "me" ? "portal portal-player" : "portal"}
                key={key}
                data-nav-initial={(page === "explore" && !i) || undefined}
                data-nav-id={"portal-" + key}
                onClick={() => ctx.setPage(key)}
              >
                {key === "me" ? (
                  <>
                    <Skyline index={b.banner} />
                    {player && (
                      <span
                        className="pilot-avatar"
                        style={{ background: avatarGradient(player.avatar) }}
                      >
                        <AvatarMark name={player.name} value={player.avatar} />
                      </span>
                    )}
                  </>
                ) : (
                  <PortalArt destination={key} />
                )}
                <span className="portal-copy">
                  <strong>
                    {key === "inbox"
                      ? "Notifications"
                      : key === "storage"
                        ? "Stockage"
                        : pages[key]}
                  </strong>
                  <small>{captions[key]}</small>
                </span>
              </button>
            );
          })}
        </div>
      )}
      {page === "random" && <RandomGame ctx={ctx} />}
      {page === "collections" && <Collections ctx={ctx} />}
      {page === "style" && <Customize ctx={ctx} />}
      {["me", "activity", "awards"].includes(page) && (
        <ProfileHub ctx={ctx} all={all} />
      )}
      {["system", "inbox", "storage", "apps"].includes(page) && (
        <ConsoleSystem ctx={ctx} />
      )}
    </FocusScope>
  );
}
