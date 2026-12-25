import { useSceneTint } from "../useSceneTint";
import { GameHeading } from "../components/Showcase";
import { SteamInput } from "../components/SteamInput";
import { GameJournal } from "../components/GameJournal";
import { platform, steamId, steamArt, panorama } from "../catalog";
import { book, useSystem, elapsed } from "../journal";
import { GameInputSettings, GameControls } from "../components/GameInputSettings";
import { Trailer } from "../components/Trailer";
import { lazy, Suspense, useState } from "react";
import { api, isTauri } from "../api";
import type { AppCtx } from "../ctx";
import type { Game } from "../types";
import { FocusScope } from "../navigation/FocusScope";
import { Artwork, CinematicArt } from "../components/Artwork";
import { Modal } from "../components/Modal";
import { OskField } from "../OskField";
import { assetUrl, formatLastPlayed } from "../cover";
import { launchGame } from "../gameActions";
import { originalOf } from "../originals";
import { toast } from "../toast";
import {
  IconPlay,
  IconClock,
  IconUsers,
  IconBack,
  IconGamepad,
  IconCheck,
  IconStop,
  IconSettings,
  IconStar,
  IconStarOff,
} from "../icons";

import { GameCheck } from "../components/GameCheck";
import fullscreenFlags from "../emulatorFullscreen.json";
const EmulatorEditor = lazy(() =>
  import("./Settings").then((m) => ({ default: m.EmulatorEditor })),
);

export function Detail({ ctx }: { ctx: AppCtx }) {
  useSystem();
  const [controls, setControls] = useState(false);
  const game = ctx.games.find((g) => g.id === ctx.detailId);
  const [options, setOptions] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false),
    [editEmulator, setEditEmulator] = useState(false);
  const emulator = ctx.emulators.find((e) => e.id === game?.emulator);
  const limited =
    book(ctx.currentProfile?.id).restricted ||
    ctx.currentProfile?.id === "guest";
  // An original comes with the console: nothing to locate, map or repair.
  const original = !!game && !!originalOf(game);
  useSceneTint(game);
  const art = game && steamArt(game);
  const favorite = async () => {
    if (!game || busy) return;
    setBusy(true);
    try {
      await ctx.saveGame({ ...game, favorite: !game.favorite });
    } catch {
      toast.error("Le favori n’a pas pu être enregistré.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <FocusScope
      id={`detail-${ctx.detailId}`}
      className="detail console-screen"
      scroll
      onAction={(a) => {
        if (a === "back") {
          ctx.backFromDetail();
          return true;
        }
        if (!limited && !original && a === "menu") {
          setOptions(true);
          return true;
        }
      }}
    >
      {game ? (
        <>
          <CinematicArt src={panorama(game)} title={game.title} />
          <button
            className="back-button text-button"
            data-nav-id="detail-back" data-down="detail-play"
            onClick={ctx.backFromDetail}
          >
            <IconBack /> Retour à vos jeux
          </button>
          <div className="detail-inner">
            <div className="detail-poster" data-game-cover={game.id}>
              <Artwork
                src={
                  game.cover ?? (art ? art + "library_600x900_2x.jpg" : null)
                }
                title={game.title}
                eager
              />
              {ctx.running.has(game.id) && (
                <div className="running-badge">EN COURS</div>
              )}
            </div>
            <div className="detail-body">
              <div className="eyebrow">
                {game.kind === "native"
                  ? platform(game)
                  : `ÉMULATION · ${ctx.emulators.find((e) => e.id === game.emulator)?.name ?? "Émulateur à configurer"}`}
              </div>
              <GameHeading game={game} />
              <div className="meta-line">
                {game.rating != null && (
                  <span className="rating">
                    {game.rating}
                    <small> / 100</small>
                  </span>
                )}
                <span>{game.genres.join(" · ")}</span>
                <span>
                  <IconUsers /> {game.players} joueur
                  {game.players > 1 ? "s" : ""}
                </span>
              </div>
              <p className="detail-desc">
                {game.description ||
                  "Votre prochaine aventure commence ici. Vous pouvez compléter les informations de ce jeu depuis ses options."}
              </p>
              <div className="detail-actions">
                <button
                  className="btn-play"
                  data-nav-id="detail-play" data-up="detail-back"
                  data-nav-initial
                  onClick={() => launchGame(game, ctx)}
                >
                  {ctx.running.has(game.id) ? (
                    <IconStop size={22} />
                  ) : (
                    <IconPlay size={22} />
                  )}
                  {ctx.running.has(game.id) ? "Arrêter" : "Jouer"}
                </button>

                <button
                  className={`btn secondary ${game.favorite ? "favorite-on" : ""}`}
                  data-up="detail-back" aria-pressed={game.favorite}
                  onClick={favorite}
                >
                  {game.favorite ? (
                    <IconStar size={20} />
                  ) : (
                    <IconStarOff size={20} />
                  )}
                  {game.favorite ? "Dans vos favoris" : "Ajouter aux favoris"}
                </button>
                {!original && <button
                  className="icon-btn"
                  disabled={limited}
                  data-nav-id="game-options" data-up="detail-back"
                  title="Options du jeu"
                  aria-label="Options du jeu"
                  onClick={() => setOptions(true)}
                >
                  <IconSettings size={24} />
                </button>}
              </div>
              <div className="detail-stats">
                <div>
                  <IconClock />
                  <span>Temps de jeu</span>
                  <b>
                    {game.playtime_secs
                      ? elapsed(game.playtime_secs)
                      : "Jamais joué"}
                  </b>
                </div>
                <div>
                  <IconGamepad />
                  <span>Dernière partie</span>
                  <b>
                    {formatLastPlayed(game.last_played).replace(
                      "Dernière session ",
                      "",
                    ) || "À découvrir"}
                  </b>
                </div>
              </div>
              {!original && <div className="game-tools">
                {isTauri && !limited && steamId(game) && (
                  <SteamInput game={game} blocked={!!ctx.running.size} />
                )}
                {!limited && (
                  <button
                    className="cinema-action"
                    data-nav-id="game-controls"
                    onClick={() => setControls(true)}
                  >
                    <IconGamepad /> Commandes
                  </button>
                )}
                {isTauri && (
                  <button
                    className="cinema-action"
                    onClick={() => setChecking(true)}
                  >
                    <IconCheck /> Vérifier ce jeu
                  </button>
                )}
              </div>}
            </div>
          </div>
          <div className="detail-extra">
            <GameJournal ctx={ctx} game={game} />
            {game.trailer && (
              <Trailer
                src={assetUrl(game.trailer) ?? game.trailer}
                poster={assetUrl(panorama(game)) ?? undefined}
                title={game.title}
              />
            )}
          </div>
          {checking && (
            <GameCheck
              game={game}
              onClose={() => setChecking(false)}
              onOptions={() => {
                setChecking(false);
                setOptions(true);
              }}
              onEmulator={
                game.kind === "emulated" && emulator
                  ? () => {
                      setChecking(false);
                      setEditEmulator(true);
                    }
                  : undefined
              }
            />
          )}
          {editEmulator && emulator && (
            <Suspense fallback={null}>
              <EmulatorEditor
                emu={emulator}
                ctx={ctx}
                onClose={() => {
                  setEditEmulator(false);
                  setChecking(true);
                }}
              />
            </Suspense>
          )}
          {controls && !limited && (
            <GameControls
              game={game}
              ctx={ctx}
              onClose={() => setControls(false)}
            />
          )}
          {options && (
            <GameOptions
              key={game.id}
              game={game}
              ctx={ctx}
              onClose={() => setOptions(false)}
            />
          )}
        </>
      ) : (
        <div className="empty">
          <h1>Ce jeu n’est plus dans votre bibliothèque.</h1>
          <button className="btn" data-sound="back" onClick={ctx.backFromDetail}>
            Retour
          </button>
        </div>
      )}
    </FocusScope>
  );
}
export function GameOptions({
  game,
  ctx,
  onClose,
}: {
  game: Game;
  ctx: AppCtx;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState({ ...game });
  const [confirmDelete, setConfirmDelete] = useState(false),
    [busy, setBusy] = useState(false);
  const patch = (p: Partial<Game>) => setDraft((d) => ({ ...d, ...p }));
  const save = async () => {
    if (!draft.title.trim() || !draft.path.trim()) {
      toast.error("Le titre et le chemin du jeu sont obligatoires.");
      return;
    }
    setBusy(true);
    try {
      await ctx.saveGame(draft);
      toast.show("Options du jeu enregistrées");
      onClose();
    } catch {
      toast.error(
        "Impossible d’enregistrer. Vos modifications sont conservées dans ce panneau.",
      );
    } finally {
      setBusy(false);
    }
  };
  const enrich = async () => {
    setBusy(true);
    try {
      const info = await api.fetchGameInfo(
        draft.title,
        ctx.settings.rawg_api_key,
      );
      if (info)
        patch({
          description: info.description ?? draft.description,
          cover: info.cover ?? draft.cover,
          hero: info.hero ?? draft.hero,
          trailer: info.trailer ?? draft.trailer,
          genres: info.genres.length ? info.genres : draft.genres,
          rating: info.rating ?? draft.rating,
        });
      else toast.show("Aucune information trouvée pour ce jeu.");
    } catch {
      toast.error(
        "Les informations du jeu sont indisponibles. Réessayez plus tard.",
      );
    } finally {
      setBusy(false);
    }
  };
  const pick = async (key: "cover" | "hero") => {
    try {
      const path = await api.pickFile("image");
      if (path) patch({ [key]: path });
    } catch {
      toast.error("Le fichier n’a pas pu être ouvert.");
    }
  };
  const remove = async () => {
    setBusy(true);
    try {
      await ctx.removeGame(game.id);
      onClose();
      ctx.backFromDetail();
      toast.show(
        "Jeu retiré de la bibliothèque. Les fichiers du PC sont conservés.",
      );
    } catch {
      toast.error("Le jeu n’a pas pu être retiré.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal title="Options du jeu" onClose={onClose} className="options-modal">
      <p className="muted">
        Les modifications sont appliquées à l’enregistrement.
      </p>
      <div className="options-scroll" data-scroll>
        <OskField
          label="Titre affiché"
          value={draft.title}
          maxLength={120}
          onSubmit={(title) => patch({ title })}
        />
        <OskField
          label="Chemin du jeu"
          value={draft.path}
          maxLength={500}
          onSubmit={(path) => patch({ path })}
        />
        {isTauri && !draft.path.startsWith("steam://") && (
          <button
            className="btn"
            onClick={async () => {
              try {
                const path = await api.pickFile(
                  draft.kind === "native" ? "exe" : "any",
                );
                if (path) patch({ path });
              } catch (e) {
                toast.error(String(e));
              }
            }}
          >
            Retrouver le fichier du jeu
          </button>
        )}
        <OskField
          label="Jaquette · URL ou chemin local"
          value={draft.cover ?? ""}
          maxLength={1000}
          onSubmit={(cover) => patch({ cover: cover || null })}
        />
        <OskField
          label="Image de fond · format paysage"
          value={draft.hero ?? ""}
          maxLength={1000}
          onSubmit={(hero) => patch({ hero: hero || null })}
        />
        {isTauri && (
          <div className="button-row">
            <button className="btn" onClick={() => pick("cover")}>
              Choisir une jaquette
            </button>
            <button className="btn" onClick={() => pick("hero")}>
              Choisir un fond
            </button>
          </div>
        )}
        <OskField
          label="Bande-annonce · URL ou chemin local"
          value={draft.trailer ?? ""}
          maxLength={1000}
          onSubmit={(trailer) => patch({ trailer: trailer.trim() || null })}
        />
        <OskField
          label="Description"
          value={draft.description ?? ""}
          maxLength={3000}
          onSubmit={(description) =>
            patch({ description: description || null })
          }
        />
        <button
          className="setting-row"
          onClick={() => patch({ players: (draft.players % 8) + 1 })}
        >
          <span>Nombre de joueurs</span>
          <b>{draft.players}</b>
        </button>
        <GameInputSettings
          value={draft.controller}
          onChange={(controller) => patch({ controller })}
        />
        {draft.kind === "emulated" && (
          <button
            className="setting-row"
            onClick={() => {
              const idx = ctx.emulators.findIndex(
                (e) => e.id === draft.emulator,
              );
              if (ctx.emulators.length)
                patch({
                  emulator: ctx.emulators[(idx + 1) % ctx.emulators.length].id,
                });
            }}
          >
            <span>Émulateur</span>
            <b>
              {ctx.emulators.find((e) => e.id === draft.emulator)?.name ??
                "Non configuré"}
            </b>
          </button>
        )}
        {draft.kind === "emulated" &&
          draft.emulator &&
          Object.hasOwn(fullscreenFlags, draft.emulator) && (
            <button
              className="setting-row"
              aria-pressed={draft.emulation?.fullscreen ?? true}
              onClick={() =>
                patch({
                  emulation: {
                    ...draft.emulation,
                    fullscreen: !(draft.emulation?.fullscreen ?? true),
                  },
                })
              }
            >
              <span>Affichage au lancement</span>
              <b>
                {(draft.emulation?.fullscreen ?? true)
                  ? "Plein écran"
                  : "Réglage de l’émulateur"}
              </b>
            </button>
          )}
        {draft.kind === "emulated" &&
          draft.emulator === "retroarch" &&
          isTauri && (
            <>
              <button
                className="setting-row"
                onClick={async () => {
                  try {
                    const core = await api.pickFile("core");
                    if (core)
                      patch({
                        emulation: {
                          fullscreen: true,
                          ...draft.emulation,
                          core,
                        },
                      });
                  } catch (e) {
                    toast.error(String(e));
                  }
                }}
              >
                <span>Cœur RetroArch du jeu</span>
                <b>
                  {draft.emulation?.core?.split(/[\\/]/).pop() ||
                    "Réglage de l’émulateur"}
                </b>
              </button>
              {draft.emulation?.core && (
                <button
                  className="btn"
                  onClick={() =>
                    patch({ emulation: { ...draft.emulation!, core: null } })
                  }
                >
                  Utiliser le cœur du profil
                </button>
              )}
            </>
          )}
        <button
          className="setting-row"
          aria-pressed={draft.favorite}
          onClick={() => patch({ favorite: !draft.favorite })}
        >
          <span>Dans les favoris</span>
          <b>{draft.favorite ? "Oui" : "Non"}</b>
        </button>
        <button className="btn secondary" disabled={busy} onClick={enrich}>
          {busy ? "Patientez…" : "Actualiser les métadonnées"}
        </button>
        <div className="danger-zone">
          <p>
            Retirer ce jeu de Xeeron ne désinstalle rien et ne supprime aucun
            fichier du PC.
          </p>
          <button
            className="btn danger-btn"
            disabled={busy}
            onClick={() => setConfirmDelete(true)}
          >
            Retirer de la bibliothèque
          </button>
        </div>
      </div>
      <div className="panel-actions">
        <button className="btn" onClick={onClose}>
          Annuler
        </button>
        <button className="btn accent" disabled={busy} onClick={save}>
          Enregistrer
        </button>
      </div>
      {confirmDelete && (
        <Modal
          title="Retirer ce jeu ?"
          priority={35}
          onClose={() => setConfirmDelete(false)}
        >
          <p>
            « {game.title} » sera retiré de votre bibliothèque. Ses fichiers
            resteront sur le PC.
          </p>
          <div className="panel-actions">
            <button
              className="btn"
              data-nav-initial
              onClick={() => setConfirmDelete(false)}
            >
              Conserver le jeu
            </button>
            <button className="btn danger-btn" disabled={busy} onClick={remove}>
              Retirer le jeu
            </button>
          </div>
        </Modal>
      )}
    </Modal>
  );
}
