import { useEffect, useRef, useState } from 'react';
import { api } from '../api';
import type { AppCtx } from '../ctx';
import type { EmulatorProfile, Game, ScannedItem } from '../types';
import { useNavHandler } from '../navBus';
import { IconFolder, IconPlus } from '../icons';

interface Row {
  type: 'action' | 'result';
  label?: string;
  item?: ScannedItem;
}

function newId(): string {
  return `${Date.now().toString(16)}${Math.floor(Math.random() * 1e6).toString(16)}`;
}

export function Add({ ctx }: { ctx: AppCtx }) {
  const [folder, setFolder] = useState('');
  const [items, setItems] = useState<ScannedItem[]>([]);
  const [added, setAdded] = useState<Set<string>>(new Set());
  const [emuChoice, setEmuChoice] = useState<Record<string, string>>({});
  const [sel, setSel] = useState(0);
  const [status, setStatus] = useState('');
  const selRef = useRef<HTMLDivElement | null>(null);

  const rows: Row[] = [
    { type: 'action', label: 'Choisir un dossier à scanner' },
    { type: 'action', label: 'Ajouter un exe manuellement' },
    ...items.map((item) => ({ type: 'result' as const, item })),
  ];

  const scan = async (path: string) => {
    setStatus('Scan en cours...');
    try {
      const found = await api.scanFolder(path);
      setItems(found);
      setStatus(`${found.length} élément(s) trouvé(s)`);
      const init: Record<string, string> = {};
      for (const it of found) {
        if (it.suggested_emulator) init[it.path] = it.suggested_emulator;
      }
      setEmuChoice(init);
      setSel(2);
    } catch (e) {
      setStatus(`Erreur: ${e}`);
    }
  };

  const pickFolder = async () => {
    const p = await api.pickFolder();
    if (p) {
      setFolder(p);
      scan(p);
    }
  };

  const addManual = async () => {
    const p = await api.pickFile('exe');
    if (!p) return;
    const name = p.split(/[\\/]/).pop() ?? p;
    const game: Game = {
      id: newId(),
      title: name.replace(/\.(exe|lnk|bat|cmd)$/i, ''),
      path: p,
      kind: 'native',
      emulator: null,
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
      added_at: 0,
    };
    await ctx.saveGame(game);
    await ctx.refresh();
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
      emulator: item.suggested_kind === 'emulated' ? emuId : null,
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
      added_at: 0,
    };
    await ctx.saveGame(game);
    setAdded((s) => new Set(s).add(item.path));
    await ctx.refresh();
  };

  const cycleEmu = (item: ScannedItem, dir: 1 | -1) => {
    if (item.suggested_kind !== 'emulated' || ctx.emulators.length === 0) return;
    const cur = emuChoice[item.path] ?? item.suggested_emulator ?? ctx.emulators[0].id;
    const idx = ctx.emulators.findIndex((e: EmulatorProfile) => e.id === cur);
    const next = ctx.emulators[(idx + dir + ctx.emulators.length) % ctx.emulators.length];
    setEmuChoice((m) => ({ ...m, [item.path]: next.id }));
  };

  const safeSel = Math.min(sel, rows.length - 1);

  useEffect(() => {
    selRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [safeSel]);

  useNavHandler(
    (a) => {
      if (a === 'down') setSel((s) => Math.min(s + 1, rows.length - 1));
      else if (a === 'up') setSel((s) => Math.max(s - 1, 0));
      else if (a === 'confirm') {
        const row = rows[safeSel];
        if (!row) return;
        if (row.type === 'action') {
          if (row.label?.includes('dossier')) pickFolder();
          else addManual();
        } else if (row.item) {
          addItem(row.item);
        }
      } else if (a === 'left' || a === 'right') {
        const row = rows[safeSel];
        if (row?.item) cycleEmu(row.item, a === 'right' ? 1 : -1);
      } else if (a === 'next') ctx.setPage('settings');
      else if (a === 'prev') ctx.setPage('library');
      else if (a === 'menu' || a === 'home') ctx.goHome();
    },
    [rows.length, safeSel, items, emuChoice, ctx],
  );

  return (
    <div className="add-wrap">
      <div className="page-heading">
        <h1>Ajouter des jeux</h1>
        <p>
          Scanne un dossier pour détecter automatiquement tes jeux PC (exes) et tes ROMs (selon les
          émulateurs configurés).
        </p>
      </div>

      <div className="add-toolbar">
        <button className="btn accent" onClick={pickFolder}><IconFolder size={15} /> Parcourir un dossier</button>
        <button className="btn" onClick={addManual}><IconPlus size={15} /> Ajouter un exe</button>
        {folder && <span className="row-sub" title={folder}>{folder}</span>}
        {status && <span className="status">{status}</span>}
      </div>
      <p className="hint">
        <strong>A / Entrée</strong> : ajouter · <strong>◄ ►</strong> sur un jeu émulé : changer
        l'émulateur
      </p>

      <div className="scan-list">
        {rows.map((row, i) => {
          if (row.type === 'action') {
            return (
              <div
                key={row.label}
                ref={i === safeSel ? selRef : undefined}
                className={`scan-row action-row ${i === safeSel ? 'focused' : ''}`}
              >
                {row.label?.includes('dossier') ? <IconFolder size={17} /> : <IconPlus size={17} />}
                {row.label}
              </div>
            );
          }
          const item = row.item!;
          const isAdded = added.has(item.path);
          const emu = ctx.emulators.find((e) => e.id === (emuChoice[item.path] ?? item.suggested_emulator));
          return (
            <div
              key={item.path}
              ref={i === safeSel ? selRef : undefined}
              className={`scan-row ${i === safeSel ? 'focused' : ''} ${isAdded ? 'added' : ''}`}
            >
              <span className="scan-name">{item.name}</span>
              <span className={`badge ${item.suggested_kind}`}>
                {item.suggested_kind === 'emulated' ? 'ÉMUL' : 'PC'}
              </span>
              {item.suggested_kind === 'emulated' && (
                <span className="scan-emu">◀ {emu?.name ?? 'choisir'} ▶</span>
              )}
              <span className="scan-status">{isAdded ? '✓ Ajouté' : 'A = ajouter'}</span>
            </div>
          );
        })}
        {items.length === 0 && (
          <div className="empty">
            <div className="big-glyph"><IconFolder size={52} /></div>
            <p>Choisis un dossier pour scanner tes jeux (exes et ROMs).</p>
          </div>
        )}
      </div>
    </div>
  );
}
