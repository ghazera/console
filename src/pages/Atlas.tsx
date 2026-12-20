import { useEffect, useState } from "react";
import type { AppCtx, ExtraPage } from "../ctx";
import type { Game } from "../types";
import { FocusScope } from "../navigation/FocusScope";
import { SaverArt } from "../components/SaverArt";
import { OskField } from "../OskField";
import {
  IconClock,
  IconUsers,
  IconApps,
  IconGrid,
  IconStar,
  IconImage,
  IconSettings,
  IconFolder,
  IconChip,
  IconSparkle,
  IconInfo,
  IconBack,
} from "../icons";
import { ProfileHub, Cards, Collections } from "./ProfileHub";
import { ConsoleSystem, Applications } from "./ConsoleSystem";
import { Customize } from "./Customize";
import { book, system } from "../journal";

const pages = {
  me: ["Mon profil", IconUsers, 6],
  awards: ["Succès", IconStar, 3],
  collections: ["Collections", IconFolder, 4],
  apps: ["Applications", IconApps, 8],
  activity: ["Activité", IconClock, 1],
  inbox: ["Centre de notifications", IconInfo, 2],
  style: ["Personnalisation", IconImage, 7],
  storage: ["Centre de stockage", IconChip, 5],
  system: ["Système", IconSettings, 0],
  random: ["Surprends-moi", IconSparkle, 11],
  search: ["Recherche globale", IconGrid, 12],
  explore: ["Explorer", IconGrid, 7],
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
  const captions = {
    me: ctx.currentProfile?.name,
    activity: b.history.length + " sessions",
    collections: b.folders.length + " dossiers",
    awards: Object.keys(b.unlocked).length + " trophées",
    apps: "Streaming et programmes",
    style: "Thèmes et accueil",
    inbox: system().news.length + " messages",
    storage: "Disques et installations",
    system: "Mises à jour et sauvegardes",
    random: "Un jeu au hasard",
    search: "Jeux, applications et menus",
    explore: "",
  };
  const visible = (Object.keys(pages) as ExtraPage[]).filter(
    (k) =>
      k !== page &&
      k !== "explore" &&
      (!restricted || !["storage", "apps", "system", "inbox"].includes(k)) &&
      (pages[k][0] + " " + captions[k]).toLocaleLowerCase().includes(q),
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
        <h1>{pages[page][0]}</h1>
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
            const [title, Icon, theme] = pages[key];
            return (
              <button
                className={"portal saver-" + theme}
                key={key}
                data-nav-initial={(page === "explore" && !i) || undefined}
                data-nav-id={"portal-" + key}
                onClick={() => ctx.setPage(key)}
              >
                <SaverArt theme={theme} />
                <Icon size={28} />
                <strong>{title}</strong>
                <small>{captions[key]}</small>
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
