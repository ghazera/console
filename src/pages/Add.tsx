import { useCallback, useEffect, useRef, useState } from "react";
import { api, isTauri } from "../api";
import type { AppCtx } from "../ctx";
import type { ScannedItem } from "../types";
import { FocusScope } from "../navigation/FocusScope";
import { toast } from "../toast";
import { IconArrow, IconBack, IconCheck, IconPlus, IconRefresh } from "../icons";
import { StudioArt, type Source } from "../components/StudioArt";
import { ImportCover } from "../components/ImportCover";
import { SettingChoice } from "../components/SettingControls";
import { OskField } from "../OskField";

const sources = [
  ["folder", "Parcourir un dossier", "Détection automatique", "Jeux PC et ROM"],
  ["steam", "Jeux Steam installés", "Bibliothèques locales", "Steam"],
  ["pc", "Ajouter un exe", "Choisir un fichier", "Jeu PC"],
  ["rom", "Ajouter une ROM", "Choisir un fichier", "Émulation"],
] as const;
const gameKey = (path: string) => path.replaceAll("\\", "/").toLowerCase();

import {newGame} from "../newGame";
export function Add({ ctx, steamImport }: { ctx: AppCtx; steamImport?: boolean }) {
  const [source, setSource] = useState<"steam" | "folder" | null>(null);
  const [folder, setFolder] = useState("");
  const [items, setItems] = useState<ScannedItem[]>([]);
  const [emuChoice, setEmuChoice] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const [filter, setFilter] = useState(0);
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(new Set<string>());
  const request = useRef(0);
  const [lastSource, setLastSource] = useState<Source>(steamImport ? "steam" : "folder");
  const existing = new Map(ctx.games.map(game => [gameKey(game.path), game.id]));

  const scan = useCallback(async (type: "folder" | "steam", path: string, chooseLibrary = false) => {
    const ticket = ++request.current;
    setSource(type);
    if (!chooseLibrary) setItems([]);
    if (!chooseLibrary) setStatus(type === "steam" ? "Lecture des bibliothèques Steam…" : "Analyse du dossier…");
    try {
      const found = type === "steam" ? await api.scanSteam(chooseLibrary) : await api.scanFolder(path);
      if (ticket !== request.current || found === null) return;
      if (chooseLibrary) {
        setFilter(0);
        setQuery("");
        toast.show("Bibliothèque Steam mémorisée");
      }
      setItems(found);
      setStatus(found.length ? "" : type === "steam" ? "Aucun jeu Steam installé sur ce PC." : "Aucun jeu détecté dans ce dossier.");
    } catch (error) {
      if (ticket !== request.current) return;
      const message = type === "steam"
        ? "Impossible de lire la bibliothèque Steam. " + String(error || "Choisissez une bibliothèque.")
        : "Impossible de lire ce dossier. Vérifiez son accès.";
      if (chooseLibrary && items.length) toast.error(message);
      else setStatus(message);
    }
  }, [items.length]);

  useEffect(() => {
    if (steamImport && request.current === 0) void scan("steam", "");
  }, [steamImport,scan]);

  const back = () => {
    request.current++;
    setSource(null);
    setQuery("");
    setFilter(0);
    setEmuChoice({});
  };

  const choose = async (type: Source) => {
    setLastSource(type);
    if (!isTauri) {
      toast.show("Ouvrez l’application PC pour parcourir vos fichiers et importer vos jeux.");
      return;
    }
    if (type === "steam") return scan(type, "");
    if (type === "folder") {
      const path = await api.pickFolder();
      if (path) {
        setFolder(path);
        await scan(type, path);
      }
      return;
    }
    await addManual(type === "rom");
  };

  const addManual = async (rom: boolean) => {
    const p = await api.pickFile(rom ? "any" : "exe");
    if (!p) return;
    const known = existing.get(gameKey(p));
    if (known) return ctx.openGame(known);
    const name = p.split(/[\\/]/).pop() ?? p;
    const vita = p.match(/(?:^|[\\/])ux0[\\/]app[\\/]([A-Z]{4}[0-9]{5})[\\/]eboot\.bin$/i);
    const emulator = !rom ? null : name.toLowerCase() === "eboot.bin"
      ? vita && ctx.emulators.find(e => e.id === "vita3k")
      : ctx.emulators
        .filter(e => e.extensions.some(ext => name.toLowerCase().endsWith("." + ext.toLowerCase())))
        .sort((a,b) => Number(a.id==="retroarch") - Number(b.id==="retroarch"))[0];
    const game = newGame({
      title: vita?.[1] ?? name.replace(/\.(exe|lnk|bat|cmd)$/i, ""),
      path: p,
      kind: rom ? "emulated" : "native",
      emulator: rom ? emulator?.id ?? null : null,
    });
    await ctx.saveGame(game);
    ctx.openGame(game.id);
  };

  const addItem = async (item: ScannedItem) => {
    const key = gameKey(item.path);
    if (saving.has(key)) return;
    const id = existing.get(key);
    if (id) return ctx.openGame(id);
    setSaving(prev => new Set(prev).add(key));
    const emuId = emuChoice[item.path] ?? item.suggested_emulator ?? null;
    const game = newGame({
      title: item.name,
      path: item.path,
      kind: item.suggested_kind,
      emulator: item.suggested_kind === "emulated" ? emuId || null : null,
    });
    try {
      await ctx.saveGame(game);
    } catch {
      toast.error("Le jeu n’a pas pu être ajouté.");
    } finally {
      setSaving(prev => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
  };

  const matches = items.filter(item => item.name.toLowerCase().includes(query.trim().toLowerCase()));
  const count = matches.filter(item => existing.has(gameKey(item.path))).length;
  const results = matches.filter(item => !filter || existing.has(gameKey(item.path)) === (filter === 2));

  return (
    <FocusScope id="add" className="add-wrap console-screen" onAction={action => {
      if (action === "back") {
        if (source) back();
        else ctx.goHome();
        return true;
      }
    }}>
      {!source ? <>
        <div className="page-heading">
          <h1>Ajouter des jeux</h1>
          {!isTauri && <p>L’import est disponible dans l’application PC.</p>}
        </div>
        <div className="source-grid">
          {sources.map(([kind, label, caption, tag]) => (
            <button key={kind} aria-label={label} data-nav-initial={kind === lastSource || undefined}
              data-nav-id={kind} className="source-tile" data-art={kind}
              onClick={() => choose(kind).catch(() => toast.error("Impossible d’ouvrir cette source."))}>
              <StudioArt kind={kind}/>
              <small>{tag}</small>
              <strong>{label}</strong>
              <span>{caption} <IconArrow/></span>
            </button>
          ))}
        </div>
      </> : <>
        <div className="import-title">
          <button className="icon-btn" data-sound="back" aria-label="Retour aux sources" onClick={back}><IconBack/></button>
          <h1>{source === "steam" ? "Jeux Steam installés" : "Jeux détectés"}</h1>
          {source === "folder" && <span title={folder}>{folder}</span>}
          {source === "steam" && <button className="btn" onClick={() => scan("steam", "", true)}>
            <IconPlus/> Choisir une bibliothèque
          </button>}
          <button className="btn" onClick={() => scan(source, folder)}><IconRefresh/> Actualiser</button>
        </div>
        <div className="import-tools">
          {["Tous", "À ajouter", "Déjà ajoutés"].map((label,i) => (
            <button key={label} data-nav-initial={filter === i || undefined}
              aria-pressed={filter === i} onClick={() => setFilter(i)}>
              {label} <b>{[matches.length, matches.length-count, count][i]}</b>
            </button>
          ))}
          <OskField label="Recherche" placeholder="Nom du jeu" value={query} onSubmit={setQuery}/>
          {query && <button onClick={()=>setQuery("")}>Effacer</button>}
        </div>
        <div className="scan-list" data-scroll>
          {!results.length && <div className="import-empty" role="status" data-art={source}>
            <StudioArt kind={source}/>
            {status || (query ? "Aucun résultat pour cette recherche." : filter === 1 ? "Tous ces jeux sont dans votre bibliothèque." : "Aucun de ces jeux n’a été ajouté.")}
          </div>}
          {results.map(item => {
            const key = gameKey(item.path);
            const added = existing.has(key);
            const pending = saving.has(key);
            const action = pending ? "Ajout…" : added ? "Ouvrir" : "Ajouter";
            return <article key={item.path} className="scan-row">
              <button aria-label={action} aria-description={item.name} aria-disabled={pending}
                onClick={() => addItem(item)}>
                <ImportCover path={item.path} name={item.name}/>
                <strong title={item.name}>{item.name}</strong>
                <span className="import-action">{added ? <IconCheck/> : <IconPlus/>}{action}</span>
              </button>
              {!added && item.suggested_kind === "emulated" && ctx.emulators.length > 0 &&
                <SettingChoice label="Émulateur" value={emuChoice[item.path] ?? item.suggested_emulator ?? ""}
                  options={[{value:"",label:"Choisir"}, ...ctx.emulators.map(e => ({value:e.id,label:e.name}))]}
                  onChange={id => setEmuChoice(prev => ({...prev,[item.path]:id}))}/>}
            </article>;
          })}
        </div>
      </>}
    </FocusScope>
  );
}
