import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { AppCtx } from "../ctx";
import { api, isTauri } from "../api";
import { notify } from "../journal";
import { SettingRow } from "../components/SettingControls";
import { StreamingTile } from "../components/StreamingTile";
import { YouTubeTV } from "../components/YouTubeTV";
import { streamingServices } from "../streamingServices";
import { IconMonitor, IconRefresh, IconFolder, IconGamepad } from "../icons";
import { DriverCenter, DriverEntry } from "../components/DriverCenter";
import { MessageCenter } from "./MessageCenter";
import { Storage } from "./Storage";
import { PortalArt } from "../components/PortalArt";
import { scan, useFound } from "../gameDiscovery";
import { toast } from "../toast";
import { newGame } from "../newGame";

const error = (e: unknown) => toast.error(String(e));
export function Applications({
  ctx,
  query = "",
}: {
  ctx: AppCtx;
  query?: string;
}) {
  const [options, set] = useState<string | null>(null),
    [apps, list] = useState<string[]>([]);
  const busy = !!ctx.running.size || !isTauri;
  const match = (s: string) => s.toLocaleLowerCase().includes(query);
  function app(action: string, index?: number) {
    if (isTauri)
      void invoke<string[]>("personal_app", { action, index })
        .then((v) => list(v ?? []))
        .catch(error);
  }
  useEffect(() => app("list"), []);
  return (
    <>
      <div className="app-deck">
        {match("YouTube") && <YouTubeTV disabled={busy} />}
        {streamingServices
          .filter((v) => match(v.title))
          .map((service) => (
            <StreamingTile
              key={service.id}
              service={service}
              options={options === service.id}
              setOptions={(open) => set(open ? service.id : null)}
              disabled={busy}
            />
          ))}
        {["Spotify", "Kodi"].filter(match).map((n) => (
          <button
            key={n}
            className={"native-tile " + n}
            disabled={busy}
            onClick={() => app(n.toLowerCase())}
          >
            <IconMonitor size={40} />
            {n}
          </button>
        ))}
      </div>
      {!query && (
        <button
          className="btn accent"
          disabled={busy}
          onClick={() => app("add")}
        >
          Ajouter une application
        </button>
      )}
      {apps.map(
        (p, i) =>
          match(p) && (
            <div className="folder-row" key={p}>
              <button
                disabled={busy}
                className="btn"
                onClick={() => app("open", i)}
              >
                {p.split(/[\\/]/).pop()}
              </button>
              <button className="btn" onClick={() => app("forget", i)}>
                Retirer
              </button>
            </div>
          ),
      )}
      {!isTauri && (
        <p>Le lancement des applications nécessite Xeeron pour Windows.</p>
      )}
    </>
  );
}
type Snapshot = { name: string; path: string };
type Update = { version: number; current: number; saved?: string };
function SystemPanel({ ctx }: { ctx: AppCtx }) {
  const [drivers, showDrivers] = useState(false);
  const [start, set] = useState<boolean | null>(null),
    [copies, list] = useState<Snapshot[]>([]),
    [busy, wait] = useState(false),
    [version, save] = useState<Update>();
  const detected = useFound();
  const found = detected.filter(f => !/^steam$/i.test(f.source) && !/^steam:/i.test(f.path));
  const steam = detected.length - found.length;
  const [choices, choose] = useState<{ path: string; name: string }[]>([]);
  useEffect(() => {
    if (!isTauri) return;
    void api
      .desktopOptions()
      .then((o) => set(o?.startup ?? null))
      .catch(error);
    void invoke<Snapshot[]>("save_copies", { action: "list" })
      .then((v) => list(v ?? []))
      .catch(error);
    void scan(ctx.games).catch(error);
  }, [ctx.games]);
  function task(run: () => Promise<void>) {
    if (!busy) {
      wait(true);
      void run()
        .catch(error)
        .finally(() => wait(false));
    }
  }
  const disabled = busy || !isTauri;
  async function add(path: string, title: string) {
    await ctx.saveGame(
      newGame({ path, title, kind: "native", emulator: null }),
    );
    choose([]);
    toast.show(title + " ajouté");
  }
  const download =
    !!version && !version.saved && version.version > version.current;
  return (
    <>
      <div className="hub-three system-actions">
        <button
          className="hub-feature"
          disabled={disabled || start === null}
          aria-pressed={!!start}
          onClick={() =>
            task(async () => {
              if (!start) await api.setStartFullscreen(true);
              await api.setWindowsStartup(!start);
              set(!start);
            })
          }
        >
          <PortalArt destination="system" />
          <span className="hub-kicker">
            <IconMonitor /> Démarrage
          </span>
          <strong>Mode salon</strong>
          <small>Plein écran à l’ouverture de session Windows.</small>
          <b>
            {start === null ? "Indisponible" : start ? "Activé" : "Désactivé"}
          </b>
        </button>
        <button
          className="hub-feature"
          disabled={disabled}
          onClick={() =>
            task(async () => {
              const v = await invoke<Update>("update_center", { download });
              save(v);
              if (v.saved)
                notify("Téléchargement terminé · " + v.saved, "download");
            })
          }
        >
          <PortalArt destination="storage" />
          <span className="hub-kicker">
            <IconRefresh /> Xeeron
          </span>
          <strong>Centre de mises à jour</strong>
          <small>
            {version
              ? "Locale " + version.current + " · GitHub " + version.version
              : "Archive Windows vérifiée par SHA-256"}
          </small>
          <b>
            {version?.saved
              ? "ZIP téléchargé · Revérifier"
              : download
                ? "Télécharger"
                : version
                  ? "À jour · Revérifier"
                  : "Vérifier"}
          </b>
        </button>
        <button
          className="hub-feature"
          disabled={disabled}
          onClick={() => task(() => scan(ctx.games))}
        >
          <PortalArt destination="search" />
          <span className="hub-kicker">
            <IconGamepad /> Bibliothèque
          </span>
          <strong>Détection des jeux</strong>
          <small>Steam, Epic, EA et Ubisoft</small>
          <b>Analyser</b>
        </button>
      </div>
      {!isTauri && (
        <p>Ces outils utilisent les services de l’application Windows.</p>
      )}
      {busy && <p role="status">Opération en cours…</p>}
      {version?.saved && (
        <p className="update-ready">
          Décompressez l’archive dans un nouveau dossier · {version.saved}
        </p>
      )}
      <DriverEntry disabled={disabled} onClick={()=>showDrivers(true)}/>
      {drivers && <DriverCenter playing={ctx.running.size>0} onClose={()=>showDrivers(false)}/>}
      <div className="system-tools">
        <section className="hub-panel">
          <h2>
            <IconFolder />
            Sauvegardes locales · {copies.length}
          </h2>
          <SettingRow
            label="Copier un dossier de sauvegardes"
            note="Fermez le jeu puis sélectionnez son dossier de sauvegardes. Une restauration crée un sous-dossier séparé."
            value="Parcourir"
            disabled={disabled || !!ctx.running.size}
            onClick={() =>
              task(async () =>
                list(await invoke("save_copies", { action: "create" })),
              )
            }
          />
          {copies.map((c) => (
            <SettingRow
              key={c.name}
              label={c.path}
              note={c.name}
              disabled={disabled || !!ctx.running.size}
              value="Restaurer une copie"
              onClick={() =>
                task(async () => {
                  const path = await invoke<string | null>("save_copies", {
                    action: "restore",
                    copy: c.name,
                  });
                  if (path) notify("Copie restaurée · " + path);
                })
              }
            />
          ))}
        </section>
        <section className="hub-panel">
          <h2>
            <IconGamepad />
            Jeux à ajouter
          </h2>
          <button className="steam-import-link" disabled={disabled} onClick={() => ctx.setPage("add", "steam")}>
            <PortalArt destination="collections" />
            <strong>Jeux Steam installés</strong>
            <small>{steam ? steam + " à ajouter" : "Voir ma bibliothèque Steam"}</small>
            <span aria-hidden="true">→</span>
          </button>
          <h3>Autres lanceurs · {found.length}</h3>
          {choices.length > 0 && (
            <>
              <h3>Choisir le programme du jeu</h3>
              {choices.map((v) => (
                <SettingRow
                  key={v.path}
                  label={v.name}
                  note={v.path}
                  value="Ajouter"
                  disabled={busy}
                  onClick={() => task(() => add(v.path, v.name))}
                />
              ))}
              <button className="btn" onClick={() => choose([])}>
                Annuler
              </button>
            </>
          )}
          {!choices.length &&
            found.map((f) => (
              <SettingRow
                key={f.path}
                disabled={disabled}
                label={f.source + " · " + f.name}
                note={f.path}
                value={f.folder ? "Choisir le programme" : "Ajouter"}
                onClick={() =>
                  task(async () => {
                    if (!f.folder) return add(f.path, f.name);
                    const items = (await api.scanFolder(f.path)).filter((v) =>
                      /\.exe$/i.test(v.path),
                    );
                    choose(items);
                    if (!items.length) toast.show("Aucun programme détecté");
                  })
                }
              />
            ))}
          {!found.length && <p>Aucun autre jeu à ajouter pour le moment.</p>}
        </section>
      </div>
    </>
  );
}
export function ConsoleSystem({ ctx }: { ctx: AppCtx }) {
  if (ctx.page === "storage") return <Storage ctx={ctx} />;
  if (ctx.page === "system") return <SystemPanel ctx={ctx} />;
  if (ctx.page === "apps") return <Applications ctx={ctx} />;
  return <MessageCenter ctx={ctx} />;
}
