import { useState } from "react";
import { api } from "../api";
import type { AppCtx } from "../ctx";
import type { EmulatorProfile, Game, ScannedItem } from "../types";
import { FocusScope } from "../navigation/FocusScope";
import { isTauri } from "../api";
import { toast } from "../toast";
import { IconFolder, IconMonitor, IconCartridge, IconGrid } from "../icons";

function newId(): string {
  return `${Date.now().toString(16)}${Math.floor(Math.random() * 1e6).toString(16)}`;
}

export function Add({ ctx }: { ctx: AppCtx }) {
  const [folder, setFolder] = useState("");
  const [items, setItems] = useState<ScannedItem[]>([]);
  const [added, setAdded] = useState<Set<string>>(new Set());
  const [emuChoice, setEmuChoice] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");

  const scan = async (path: string) => {
    setStatus("Scan en cours...");
    try {
      const found = await api.scanFolder(path);
      setItems(found);
      setStatus(`${found.length} élément(s) trouvé(s)`);
      const init: Record<string, string> = {};
      for (const it of found) {
        if (it.suggested_emulator) init[it.path] = it.suggested_emulator;
      }
      setEmuChoice(init);
    } catch {
      setStatus("Le dossier n’a pas pu être analysé. Vérifiez son accès.");
    }
  };

  const pickFolder = async () => {
    if (!isTauri) {
      toast.show(
        "Ouvrez l’application PC pour parcourir vos fichiers et importer vos jeux.",
      );
      return;
    }
    const p = await api.pickFolder();
    if (p) {
      setFolder(p);
      scan(p);
    }
  };

  const scanSteam = async () => {
    setStatus("Lecture des bibliothèques Steam…");
    try {
      const found=await api.scanSteam();
      setFolder("Steam"); setItems(found); setEmuChoice({});
      setStatus(`${found.length} jeu(x) installé(s)`);
    } catch (e) { setStatus(String(e)); }
  };

  const addManual = async (rom = false) => {
    if (!isTauri) {
      toast.show(
        "L’ajout d’un exécutable est disponible dans l’application PC.",
      );
      return;
    }
    const p = await api.pickFile(rom ? "any" : "exe");
    if (!p) return;
    const name = p.split(/[\\/]/).pop() ?? p;
    const vita = p.match(/(?:^|[\\/])ux0[\\/]app[\\/]([A-Z]{4}[0-9]{5})[\\/]eboot\.bin$/i);
    const game: Game = {
      id: newId(),
      title: vita?.[1] ?? name.replace(/\.(exe|lnk|bat|cmd)$/i, ""),
      path: p,
      kind: rom ? "emulated" : "native",
      emulator: rom ? (name.toLowerCase()==="eboot.bin" ? (vita && ctx.emulators.find(e=>e.id==="vita3k")) :
        ctx.emulators.filter(e=>e.extensions.some(ext=>name.toLowerCase().endsWith("."+ext.toLowerCase())))
          .sort((a,b)=>Number(a.id==="retroarch")-Number(b.id==="retroarch"))[0])?.id ?? null : null,
      cover: null,
      hero: null,
      trailer: null,
      description: null,
      genres: [],
      rating: null,
      players: 1,
      favorite: false,
      playtime_secs: 0,
      last_played: null,
      added_at: Math.floor(Date.now() / 1000),
    };
    await ctx.saveGame(game);
    ctx.openGame(game.id);
  };

  const addItem = async (item: ScannedItem) => {
    if (added.has(item.path)) return;
    const emuId = emuChoice[item.path] ?? item.suggested_emulator ?? null;
    const game: Game = {
      id: newId(),
      title: item.name,
      path: item.path,
      kind: item.suggested_kind,
      emulator: item.suggested_kind === "emulated" ? emuId : null,
      cover: null,
      hero: null,
      trailer: null,
      description: null,
      genres: [],
      rating: null,
      players: 1,
      favorite: false,
      playtime_secs: 0,
      last_played: null,
      added_at: Math.floor(Date.now() / 1000),
    };
    await ctx.saveGame(game);
    setAdded((s) => new Set(s).add(item.path));
  };

  const cycleEmu = (item: ScannedItem, dir: 1 | -1) => {
    if (item.suggested_kind !== "emulated" || ctx.emulators.length === 0)
      return;
    const cur =
      emuChoice[item.path] ?? item.suggested_emulator ?? ctx.emulators[0].id;
    const idx = ctx.emulators.findIndex((e: EmulatorProfile) => e.id === cur);
    const next =
      ctx.emulators[(idx + dir + ctx.emulators.length) % ctx.emulators.length];
    setEmuChoice((m) => ({ ...m, [item.path]: next.id }));
  };

  return (
    <FocusScope
      id="add"
      className="add-wrap console-screen"
      onAction={(a) => {
        if (a === "back") {
          ctx.goHome();
          return true;
        }
      }}
    >
      <div className="page-heading">
        <h1>Ajouter des jeux</h1>
        <p>
          Scanne un dossier pour détecter automatiquement tes jeux PC (exes) et
          tes ROMs (selon les émulateurs configurés).
        </p>
      </div>

      <div className="add-toolbar">
        <button
          className="btn accent"
          onClick={() =>
            pickFolder().catch(() =>
              toast.error("Impossible d’ouvrir le dossier."),
            )
          }
        >
          <IconFolder size={15} /> Parcourir un dossier
        </button>
        <button
          className="btn"
          onClick={() =>
            addManual().catch(() => toast.error("Impossible d’ajouter le jeu."))
          }
        >
          <IconMonitor /> Ajouter un exe
        </button>
        <button className="btn" onClick={()=>addManual(true).catch(()=>toast.error("Impossible d’ajouter la ROM."))}>
          <IconCartridge /> Ajouter une ROM
        </button>
        {isTauri && <button className="btn" onClick={()=>void scanSteam()}><IconGrid /> Jeux Steam installés</button>}
        {folder && (
          <span className="row-sub" title={folder}>
            {folder}
          </span>
        )}
        {status && <span className="status">{status}</span>}
      </div>
      {!isTauri && (
        <p className="empty-inline">
          Mode navigateur : explorez votre collection. L’import et le lancement
          des jeux nécessitent l’application PC.
        </p>
      )}
      <p className="hint">
        Sélectionnez un émulateur pour le changer, puis choisissez Ajouter.
      </p>

      <div className="scan-list" data-scroll>
        {items.map((item) => {
          const isAdded = added.has(item.path) || ctx.games.some(g=>g.path===item.path);
          const emu = ctx.emulators.find(
            (e) => e.id === (emuChoice[item.path] ?? item.suggested_emulator),
          );
          return (
            <div
              key={item.path}
              className={`scan-row ${isAdded ? "added" : ""}`}
            >
              <span className="scan-name">{item.name}</span>
              <span className={`badge ${item.suggested_kind}`}>
                {item.suggested_kind === "emulated" ? "ÉMUL" : "PC"}
              </span>
              {item.suggested_kind === "emulated" && (
                <button className="btn" onClick={() => cycleEmu(item, 1)}>
                  {emu?.name ?? "Choisir l’émulateur"} ↻
                </button>
              )}
              <button
                className="btn"
                disabled={isAdded}
                onClick={() =>
                  addItem(item).catch(() =>
                    toast.error("Le jeu n’a pas pu être ajouté."),
                  )
                }
              >
                {isAdded ? "✓ Ajouté" : "Ajouter"}
              </button>
            </div>
          );
        })}
        {items.length === 0 && (
          <div className="empty">
            <div className="big-glyph">
              <IconFolder size={52} />
            </div>
            <p>Choisis un dossier pour scanner tes jeux (exes et ROMs).</p>
          </div>
        )}
      </div>
    </FocusScope>
  );
}
