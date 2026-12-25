import { originalOf } from "../originals";
import { useState, useEffect, type CSSProperties } from "react";
import { invoke } from "@tauri-apps/api/core";
import { isTauri } from "../api";
import type { AppCtx } from "../ctx";
import { IconRefresh, IconChip } from "../icons";
import { PortalArt } from "../components/PortalArt";
import { Artwork } from "../components/Artwork";

function bytes(n: number) {
  if (n >= 2 ** 40) return (n / 2 ** 40).toFixed(2) + " To";
  if (n >= 2 ** 30) return (n / 2 ** 30).toFixed(1) + " Go";
  if (n >= 2 ** 20) return (n / 2 ** 20).toFixed(1) + " Mo";
  return n >= 1024 ? Math.round(n / 1024) + " Ko" : n + " o";
}
type Report = {
  disks: { name: string; size: number; free: number }[];
  games: { id: string; bytes: number | null; path: string; scope: string }[];
};
const volume = (s: string) =>
  /^([a-z])(?::[\\/]|:?$)/i.exec(s)?.[1]?.toUpperCase();
export function Storage({ ctx }: { ctx: AppCtx }) {
  const [report, set] = useState<Report>();
  const [busy, wait] = useState(isTauri);
  const [failure, fail] = useState("");
  const [disk, select] = useState("");
  const [sort, order] = useState("Taille");
  function read() {
    wait(true);
    fail("");
    void invoke<Report>("storage_report")
      .then((result) => {
        set(result);
        select((v) => (result.disks.some((d) => d.name === v) ? v : ""));
      })
      .catch((e) => fail(String(e)))
      .finally(() => wait(false));
  }
  useEffect(() => {
    if (!isTauri) return;
    const t = setTimeout(read, 0);
    return () => clearTimeout(t);
  }, []);
  const paths = new Map(report?.games.map((g) => [g.id, g]));
  const all = ctx.games.filter((g) => !originalOf(g)).map((game) => ({
    game,
    ...(paths.get(game.id) ?? {
      id: game.id,
      path: game.path,
      bytes: null,
      scope: "Chemin",
    }),
  }));
  const rows = all
    .filter((g) => !disk || volume(g.path) === volume(disk))
    .sort((a, b) =>
      sort === "Taille"
        ? (b.bytes ?? -1) - (a.bytes ?? -1)
        : a.game.title.localeCompare(b.game.title, "fr", { numeric: true }),
    );
  const max = Math.max(1, ...rows.map((g) => g.bytes ?? 0));
  return (
    <>
      {report?.disks.length ? (
        <div className="disk-list">
          {report.disks.map((d) => {
            const used =
              d.size > 0 ? Math.round((1 - d.free / d.size) * 100) : 0;
            const n = all.filter(
              (g) => volume(g.path) === volume(d.name),
            ).length;
            return (
              <button
                key={d.name}
                className="hub-panel disk"
                aria-pressed={disk === d.name}
                data-nav-id={"drive-" + d.name}
                onClick={() => select(disk === d.name ? "" : d.name)}
              >
                <span
                  className="disk-meter"
                  style={
                    {
                      "--used": used + "%",
                      "--ink": used > 89 ? "#ff987e" : "#6cdbff",
                    } as CSSProperties
                  }
                >
                  <strong>{used}%</strong>
                  <small>occupé</small>
                </span>
                <span>
                  <span className="hub-kicker">
                    <IconChip />
                    Disque {d.name}
                  </span>
                  <strong>{bytes(d.free)} libres</strong>
                  <small>
                    sur {bytes(d.size)} · {n} {n === 1 ? "jeu" : "jeux"}
                  </small>
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="hub-feature disk-empty">
          <PortalArt destination="storage" />
          <h2>
            {busy ? "Mesure des installations…" : "Emplacements des jeux"}
          </h2>
          <p>
            {!isTauri
              ? "Les capacités et tailles des installations sont disponibles sous Windows."
              : busy
                ? "Lecture des volumes et des dossiers de jeux."
                : "Aucun volume accessible."}
          </p>
        </div>
      )}
      {failure && <p role="alert">Mesure impossible · {failure}</p>}
      <section className="hub-panel storage-list">
        <div className="hub-line">
          <h2>Installations · {rows.length}</h2>
          <div className="hub-filter">
            <button
              className="hub-pill"
              aria-pressed={!disk}
              onClick={() => select("")}
            >
              Tous les disques
            </button>
            {["Taille", "Nom"].map((k) => (
              <button
                className="hub-pill"
                aria-pressed={sort === k}
                key={k}
                onClick={() => order(k)}
              >
                {k}
              </button>
            ))}
            {isTauri && (
              <button className="hub-pill" disabled={busy} onClick={read}>
                <IconRefresh />
                {busy ? "Mesure…" : "Actualiser"}
              </button>
            )}
          </div>
        </div>
        <p>
          Les dossiers mesurés peuvent être partagés entre plusieurs jeux ou ne
          contenir qu’une partie de l’installation.
        </p>
        {!rows.length && (
          <p>Aucun jeu à afficher{disk ? " sur " + disk : ""}.</p>
        )}
        {rows.map((g) => (
          <button
            className="hub-game"
            key={g.id}
            data-nav-id={"disk-game-" + g.id}
            onClick={() => ctx.openGame(g.id)}
          >
            <span className="hub-thumb" aria-hidden="true">
              <Artwork src={g.game.cover} title={g.game.title} />
            </span>
            <span>
              <strong>{g.game.title}</strong>
              <small>
                {g.scope} · {g.path}
              </small>
            </span>
            <span className="file-size">
              {g.bytes === null ? "Taille inconnue" : bytes(g.bytes)}
              {g.bytes !== null && (
                <span>
                  <i style={{ width: (100 * g.bytes) / max + "%" }} />
                </span>
              )}
            </span>
          </button>
        ))}
      </section>
    </>
  );
}
