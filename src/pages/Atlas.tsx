import { useRef, useState } from "react";
import type { AppCtx, ExtraPage } from "../ctx";
import type { Game } from "../types";
import { FocusScope } from "../navigation/FocusScope";
import { PortalArt } from "../components/PortalArt";
import { Skyline } from "../components/Skyline";
import { AvatarMark } from "../components/PlayerAvatar";
import { avatarGradient } from "../avatars";
import { OskField } from "../OskField";
import { IconBack } from "../icons";
import { Activity } from "./Activity";
import { Surprise } from "./Surprise";
import { Collections } from "./Collections";
import { ProfileHub, Cards } from "./ProfileHub";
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
  const grid = useRef<HTMLDivElement>(null);
  const belowProfile = useRef<string | undefined>(undefined);

  function verticalPortal(direction: "up" | "down") {
    const active = document.activeElement;
    if (!grid.current || !(active instanceof HTMLElement) || active.parentElement !== grid.current)
      return false;
    // Use layout coordinates, unaffected by focus transforms or scroll. Mon profil
    // spans two columns on large displays and one on narrow displays.
    const cells = Array.from(grid.current.querySelectorAll<HTMLElement>(".portal"));
    const adjacent = direction === "up"
      ? cells.findLast(cell => cell.offsetTop < active.offsetTop)
      : cells.find(cell => cell.offsetTop > active.offsetTop);
    if (!adjacent) {
      // Only leave the grid upwards from its first row.
      if (direction === "up") active.closest(".atlas")?.scrollTo({top:0, behavior:"instant"});
      return direction === "down";
    }
    const row = cells.filter(cell => cell.offsetTop === adjacent.offsetTop);
    const aligned = row.filter(cell => cell.offsetLeft < active.offsetLeft + active.offsetWidth
      && cell.offsetLeft + cell.offsetWidth > active.offsetLeft);
    const remembered = active === cells[0]
      ? aligned.find(cell => cell.dataset.navId === belowProfile.current)
      : undefined;
    const next = remembered ?? aligned[0] ?? row[row.length - 1];
    if (next === cells[0]) belowProfile.current = active.dataset.navId;
    next.focus({preventScroll:true});
    return true;
  }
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
  const folderKey = "folder." + ctx.currentProfile?.id;
  const [folder, setFolder] = useState(() => sessionStorage.getItem(folderKey));
  const [edit, editing] = useState(false);
  function select(key: string) {
    sessionStorage.setItem(folderKey, key);
    setFolder(key);
  }
  const back = () =>
    page === "explore" ? ctx.goHome() : ctx.setPage("explore");
  return (
    <FocusScope
      id={"hub-" + page}
      scroll
      className="atlas console-screen"
      onAction={(a) => {
        if (page === "explore" && (a === "up" || a === "down") && verticalPortal(a)) return true;
        if (a === "back") {
          if (
            page === "collections" &&
            b.folders.some((f) => f.id === folder)
          ) {
            if (edit) editing(false);
            else select("");
            return true;
          }
          back();
          return true;
        }
      }}
    >
      <div className="atlas-title">
        <h1>{pages[page]}</h1>
        <button className="btn" data-sound="back" onClick={back}>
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
        <div className="atlas-grid" ref={grid} onFocus={event => {
          const first = event.currentTarget.querySelector<HTMLElement>(".portal");
          if (page === "explore" && event.target.offsetTop === first?.offsetTop)
            event.currentTarget.closest(".atlas")?.scrollTo({top:0, behavior:"instant"});
        }}>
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
      {page === "random" && <Surprise ctx={ctx} />}
      {page === "collections" && (
        <Collections
          ctx={ctx}
          chosen={folder}
          select={select}
          edit={edit}
          editing={editing}
        />
      )}
      {page === "style" && <Customize ctx={ctx} />}
      {page === "activity" && <Activity ctx={ctx} />}
      {["me", "awards"].includes(page) && <ProfileHub ctx={ctx} all={all} />}
      {["system", "inbox", "storage", "apps"].includes(page) && (
        <ConsoleSystem ctx={ctx} />
      )}
    </FocusScope>
  );
}
