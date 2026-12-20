import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { AppCtx } from "../ctx";
import { api, isTauri } from "../api";
import { notify, patch, system } from "../journal";
import { SettingRow } from "../components/SettingControls";
import { StreamingTile } from "../components/StreamingTile";
import { YouTubeTV } from "../components/YouTubeTV";
import { streamingServices } from "../streamingServices";
import { IconClock, IconMonitor, IconRefresh } from "../icons";
import { PadStatus } from "../components/Pulse";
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
function bytes(n: number) {
  return n > 1073741824
    ? (n / 1073741824).toFixed(1) + " Go"
    : (n / 1048576).toFixed(1) + " Mo";
}
type Report = {
  disks: { name: string; size: number; free: number }[];
  games: { id: string; bytes: number | null; path: string; scope: string }[];
};
function Storage({ ctx }: { ctx: AppCtx }) {
  const [report, set] = useState<Report>(),
    [busy, wait] = useState(false);
  function read() {
    wait(true);
    void invoke<Report>("storage_report")
      .then(set)
      .catch(error)
      .finally(() => wait(false));
  }
  useEffect(() => {
    if (!isTauri) return;
    const t = setTimeout(read, 0);
    return () => clearTimeout(t);
  }, []);
  return (
    <>
      <button className="btn" disabled={busy || !isTauri} onClick={read}>
        <IconRefresh />
        {busy ? "Mesure des installations…" : "Actualiser"}
      </button>
      <div className="metric-grid">
        {report?.disks.map((d) => (
          <div key={d.name}>
            {d.name}
            <b>{bytes(d.free)} libres</b>
            <progress value={d.size - d.free} max={d.size || 1} />
            sur {bytes(d.size)}
          </div>
        ))}
      </div>
      <h2>Emplacements</h2>
      <p>
        Un dossier de programme peut être partagé ou contenir une partie
        seulement de l’installation.
      </p>
      {(
        report?.games ??
        ctx.games.map((g) => ({
          id: g.id,
          path: g.path,
          scope: "Chemin",
          bytes: null,
        }))
      )
        .slice()
        .sort((a, b) => (b.bytes ?? 0) - (a.bytes ?? 0))
        .map((g) => (
          <SettingRow
            key={g.id}
            label={ctx.games.find((x) => x.id === g.id)?.title ?? g.id}
            note={g.scope + " · " + g.path}
            value={g.bytes == null ? "Taille inconnue" : bytes(g.bytes)}
            onClick={() => ctx.openGame(g.id)}
          />
        ))}
    </>
  );
}
type Snapshot = { name: string; path: string };
type Update = { version: number; current: number; saved?: string };
function SystemPanel({ ctx }: { ctx: AppCtx }) {
  const [start, set] = useState<boolean | null>(null),
    [copies, list] = useState<Snapshot[]>([]),
    [busy, wait] = useState(false),
    [version, save] = useState<Update>();
  const found = useFound();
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
  const download = !!version && version.version > version.current;
  return (
    <>
      {!isTauri && (
        <p>Ces outils utilisent les services de l’application Windows.</p>
      )}
      <SettingRow
        label="Mode salon"
        note="Démarrer Xeeron en plein écran à l’ouverture de session Windows"
        value={start == null ? "Indisponible" : start ? "Activé" : "Désactivé"}
        disabled={disabled || start == null}
        onClick={() =>
          task(async () => {
            if (!start) await api.setStartFullscreen(true);
            await api.setWindowsStartup(!start);
            set(!start);
          })
        }
      />
      <SettingRow
        label="Centre de mises à jour"
        note={
          version
            ? "Version locale " +
              version.current +
              " · GitHub " +
              version.version +
              " · Décompressez le ZIP dans un nouveau dossier."
            : "Branche homeconsole-refonte · vérification SHA-256 du ZIP"
        }
        value={
          busy
            ? "Patientez…"
            : download
              ? "Télécharger"
              : version
                ? "À jour · Revérifier"
                : "Vérifier"
        }
        disabled={disabled}
        onClick={() =>
          task(async () => {
            const v = await invoke<Update>("update_center", { download });
            save(v);
            if (v.saved)
              notify("Téléchargement terminé · " + v.saved, "download");
          })
        }
      />
      <h2>Sauvegardes locales</h2>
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
      <h2>Installations détectées</h2>
      <SettingRow
        label="Steam, Epic, EA et Ubisoft"
        note="Détection automatique toutes les quatre minutes"
        value="Analyser"
        disabled={disabled}
        onClick={() => task(() => scan(ctx.games))}
      />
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
      {!found.length && <p>Aucune nouvelle installation à afficher.</p>}
    </>
  );
}
export function ConsoleSystem({ ctx }: { ctx: AppCtx }) {
  if (ctx.page === "storage") return <Storage ctx={ctx} />;
  if (ctx.page === "system") return <SystemPanel ctx={ctx} />;
  if (ctx.page === "apps") return <Applications ctx={ctx} />;
  return (
    <>
      <PadStatus full />
      <div className="toolbar-x">
        <button className="btn" onClick={() => ctx.setPage("system")}>
          Installations et mises à jour
        </button>
        <button
          className="btn"
          disabled={!system().news.length}
          onClick={() => patch({ news: [] })}
        >
          Effacer le journal
        </button>
      </div>
      {!system().news.length && <p>Aucune notification.</p>}
      {system().news.map((item, i) => (
        <div className="stat-line" key={i}>
          <IconClock />
          <strong>{item.message}</strong>
          <time>{new Date(item.time).toLocaleString("fr")}</time>
        </div>
      ))}
    </>
  );
}
