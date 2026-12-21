import { invoke } from "@tauri-apps/api/core";
import { useRecalledGame } from "../gameActions";
import { isTauri } from "../api";
import { avatarGradient } from "../avatars";
import { controllers } from "../controllers";
import type { AppCtx, Page } from "../ctx";
import {
  IconArrow,
  IconBack,
  IconGamepad,
  IconMoon,
  IconUsers,
} from "../icons";
import { preferences, usePreferences } from "../preferences";
import { toast } from "../toast";
import type { Game } from "../types";
import { QuitConsole, ShutdownControl } from "./DesktopSettings";
import { Modal } from "./Modal";
import { MusicIndicator } from "./MusicIndicator";
import { AvatarMark } from "./PlayerAvatar";
import { PortalArt } from "./PortalArt";
import { PadStatus } from "./Pulse";
import { SECTIONS } from "../navigation/sections";
import { Clock } from "./TabNavigation";

const shortcuts = [
  ["explore", "Explorer"],
  ["search", "Recherche globale"],
  ["random", "Surprends-moi"],
] as const;

function QuickAudio() {
  const { homeMusicVolume: volume } = usePreferences();
  function change(step: number) {
    try {
      preferences.set({
        homeMusicVolume: Math.max(0, Math.min(100, volume + step)),
      });
    } catch {
      toast.error("Impossible d’enregistrer le volume.");
    }
  }
  return (
    <div className="quick-audio">
      <MusicIndicator showLabel />
      <div className="quick-volume">
        <button
          aria-label="Baisser le volume d’accueil"
          aria-disabled={volume === 0}
          onClick={() => change(-5)}
        >
          −
        </button>
        <div>
          <span>
            Accueil <output aria-label="Volume d’accueil">{volume} %</output>
          </span>
          <span className="quick-level" aria-hidden="true">
            <i style={{ width: volume + "%" }} />
          </span>
        </div>
        <button
          aria-label="Augmenter le volume d’accueil"
          aria-disabled={volume === 100}
          onClick={() => change(5)}
        >
          +
        </button>
      </div>
    </div>
  );
}

type Props = {
  ctx: AppCtx;
  restricted: boolean;
  playing: boolean;
  externalMedia: boolean;
  completedGame?: Game;
  adjustControls: () => void;
  close: () => void;
};
export function QuickMenu({
  ctx,
  restricted,
  playing,
  externalMedia,
  completedGame,
  adjustControls,
  close,
}: Props) {
  const user = ctx.currentProfile;
  const recalled = useRecalledGame();
  const activeGame = recalled ?? (ctx.running.size === 1 ? [...ctx.running][0] : null);
  function go(page: Page) {
    close();
    ctx.setPage(page);
  }
  function transfer(index: number, player: number) {
    if (controllers.host(index)) {
      toast.show("J" + player + " contrôle les menus.");
      close();
    }
  }
  return (
    <Modal
      title="Menu rapide"
      headerAside={<Clock />}
      className="quick-modal"
      priority={25}
      onClose={close}
    >
      <div className="quick-links">
        {activeGame && isTauri && (
          <button className="btn accent resume-primary" data-nav-initial data-nav-resume onClick={() =>
            void invoke("resume_session", {id: activeGame}).then(close).catch(e => toast.error(String(e)))}>
            <IconGamepad /> Retourner au jeu
          </button>
        )}
        <div className="quick-identity">
          <button
            className="quick-profile"
            aria-label="Mon profil"
            onClick={() => go("me")}
          >
            <span
              className="topbar-avatar"
              style={{ background: avatarGradient(user?.avatar ?? 0) }}
            >
              <AvatarMark name={user?.name ?? "?"} value={user?.avatar ?? 0} />
            </span>
            <span>
              <strong>{user?.name ?? "Bienvenue"}</strong>
              <small>
                Mon profil <IconArrow />
              </small>
            </span>
          </button>
          <button
            className="quick-switch"
            onClick={() => {
              close();
              ctx.openProfileSelect();
            }}
          >
            <IconUsers />
            Changer de profil
          </button>
        </div>
        <div className="quick-shortcuts">
          {shortcuts.map(([key, label]) => (
            <button
              key={key}
              data-nav-initial={!activeGame && key === "explore" || undefined}
              data-nav-id={"quick-" + key}
              aria-current={ctx.page === key ? "page" : undefined}
              onClick={() => go(key)}
            >
              <PortalArt destination={key} />
              <span className="quick-caption">{label}</span>
            </button>
          ))}
        </div>
        <div className="quick-nav">
          {SECTIONS.filter(
            (s) => !restricted || s.id === "home" || s.id === "library",
          ).map((s) => (
            <button
              key={s.id}
              data-nav-id={"quick-" + s.id}
              aria-current={ctx.page === s.id ? "page" : undefined}
              onClick={() => go(s.id)}
            >
              <s.icon />
              {s.label}
            </button>
          ))}
        </div>
        <QuickAudio />
        <PadStatus full onHost={transfer} />
        {!restricted && completedGame && !playing && (
          <button
            className="quick-adjust"
            onClick={() => {
              close();
              adjustControls();
            }}
          >
            <IconGamepad />
            <span>
              Ajuster les commandes <small>{completedGame.title}</small>
            </span>
            <IconArrow />
          </button>
        )}
        <div className="quick-power">
          <button
            disabled={playing || externalMedia}
            onClick={() => {
              close();
              requestAnimationFrame(() =>
                window.dispatchEvent(new Event("homeconsole:saver-preview")),
              );
            }}
          >
            <IconMoon />
            Lancer la veille
          </button>
          {isTauri && <QuitConsole playing={playing} />}
          {isTauri && !restricted && <ShutdownControl playing={playing} />}
        </div>
        <button className="quick-return" data-sound="back" onClick={close}>
          <IconBack />
          Revenir à Xeeron
        </button>
      </div>
    </Modal>
  );
}
