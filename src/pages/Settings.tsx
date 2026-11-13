import { useState } from 'react';
import { api } from '../api';
import type { AppCtx } from '../ctx';
import type { EmulatorProfile } from '../types';
import { useNavHandler } from '../navBus';
import { detectPadKind } from '../useConsoleInput';
import { sfx } from '../sfx';
import { toast } from '../toast';
import { avatarGradient } from '../avatars';
import { OskField } from '../OskField';
import { OnscreenKeyboard } from '../OnscreenKeyboard';
import { IconChip, IconGamepad, IconInfo, IconKey, IconPlus, IconSparkle, IconTrash, IconUsers } from '../icons';

const SECTIONS = [
  { id: 'profiles', label: 'Profils', icon: IconUsers },
  { id: 'pads', label: 'Manettes', icon: IconGamepad },
  { id: 'emus', label: 'Émulateurs', icon: IconChip },
  { id: 'api', label: 'API', icon: IconKey },
  { id: 'controls', label: 'Contrôles', icon: IconSparkle },
  { id: 'about', label: 'À propos', icon: IconInfo },
] as const;
type Section = (typeof SECTIONS)[number]['label'];

const CONTROLS: [string, string][] = [
  ['Stick gauche / Croix directionnelle', 'Naviguer'],
  ['A (Xbox) / Croix (PS)', 'Valider'],
  ['B (Xbox) / Cercle (PS)', 'Retour'],
  ['LB / RB', "Changer d'onglet"],
  ['Y / Triangle', 'Menu'],
  ['Start', 'Accueil'],
  ['Clavier : flèches', 'Naviguer'],
  ['Clavier : Entrée / Échap', 'Valider / Retour'],
  ['Clavier : Q / E', "Changer d'onglet"],
  ['Clavier : H', 'Accueil'],
];

export function Settings({ ctx }: { ctx: AppCtx }) {
  const [section, setSection] = useState(0);
  const [mode, setMode] = useState<'nav' | 'panel'>('nav');
  const [row, setRow] = useState(0);
  const [editingEmu, setEditingEmu] = useState<string | null>(null);
  const [armedDelete, setArmedDelete] = useState<string | null>(null);

  const current: Section = SECTIONS[section].label;

  const rowCount =
    current === 'Profils'
      ? ctx.profiles.length + 1 // + « Nouveau profil »
      : current === 'Manettes'
        ? Math.max(1, ctx.gamepads.length)
        : current === 'Émulateurs'
          ? Math.max(1, ctx.emulators.length)
          : current === 'API'
            ? 1
            : current === 'Contrôles'
              ? CONTROLS.length
              : 1; // À propos : ligne « sons »

  const clampRow = (r: number) => Math.max(0, Math.min(r, rowCount - 1));

  const removeProfile = async (id: string) => {
    if (armedDelete !== id) {
      sfx.danger();
      setArmedDelete(id);
      setTimeout(() => setArmedDelete((a) => (a === id ? null : a)), 3000);
      return;
    }
    await ctx.removeProfile(id);
    await ctx.refresh();
    setArmedDelete(null);
    setRow((r) => clampRow(r));
    toast.show('Profil supprimé');
  };

  useNavHandler(
    (a) => {
      // l'éditeur d'émulateur gère sa propre navigation (priorité supérieure)
      if (editingEmu) return;
      if (mode === 'nav') {
        if (a === 'up') {
          setSection((s) => Math.max(0, s - 1));
          setRow(0);
          setArmedDelete(null);
        } else if (a === 'down') {
          setSection((s) => Math.min(SECTIONS.length - 1, s + 1));
          setRow(0);
          setArmedDelete(null);
        } else if (a === 'right' || a === 'confirm') {
          setMode('panel');
        } else if (a === 'next') ctx.setPage('home');
        else if (a === 'prev') ctx.setPage('add');
        else if (a === 'menu' || a === 'home') ctx.goHome();
        return;
      }
      // mode panel
      if (a === 'up') setRow((r) => clampRow(r - 1));
      else if (a === 'down') setRow((r) => clampRow(r + 1));
      else if (a === 'left' || a === 'back') {
        setMode('nav');
        setArmedDelete(null);
      } else if (a === 'confirm') {
        if (current === 'Profils') {
          if (row === 0) ctx.openProfileSelect();
          else removeProfile(ctx.profiles[row - 1].id);
        } else if (current === 'Émulateurs') {
          const emu = ctx.emulators[row];
          if (emu) setEditingEmu(emu.id);
        } else if (current === 'À propos') {
          // interrupteur sons
          const next = !ctx.settings.sound_enabled;
          sfx.setEnabled(next);
          ctx.saveSettings(ctx.settings.rawg_api_key, next).then(ctx.refresh);
          sfx.toggle();
        }
      } else if (a === 'next') ctx.setPage('home');
      else if (a === 'prev') ctx.setPage('add');
      else if (a === 'menu' || a === 'home') ctx.goHome();
    },
    [mode, row, rowCount, section, current, editingEmu, armedDelete, ctx],
  );

  return (
    <div className="settings">
      <div className="settings-wrap">
        <nav className="settings-nav">
          {SECTIONS.map((s, i) => (
            <button
              key={s.id}
              className={`settings-nav-item ${mode === 'nav' && i === section ? 'focused' : ''}`}
              onClick={() => {
                setSection(i);
                setRow(0);
                setMode('panel');
              }}
            >
              <s.icon size={17} />
              {s.label}
            </button>
          ))}
        </nav>

        <div className="settings-panel">
          {current === 'Profils' && (
            <ProfilesPanel ctx={ctx} row={mode === 'panel' ? row : -1} armed={armedDelete} />
          )}
          {current === 'Manettes' && <PadsPanel ctx={ctx} row={mode === 'panel' ? row : -1} />}
          {current === 'Émulateurs' && (
            <EmusPanel
              ctx={ctx}
              row={mode === 'panel' && !editingEmu ? row : -1}
              onOpen={(id) => setEditingEmu(id)}
            />
          )}
          {current === 'API' && <ApiPanel ctx={ctx} focused={mode === 'panel' && row === 0} />}
          {current === 'Contrôles' && <ControlsPanel row={mode === 'panel' ? row : -1} />}
          {current === 'À propos' && <AboutPanel ctx={ctx} focused={mode === 'panel' && row === 0} />}
        </div>
      </div>

      {editingEmu && (
        <EmulatorEditor
          emu={ctx.emulators.find((e) => e.id === editingEmu)!}
          ctx={ctx}
          onClose={() => setEditingEmu(null)}
        />
      )}
    </div>
  );
}

function ProfilesPanel({ ctx, row, armed }: { ctx: AppCtx; row: number; armed: string | null }) {
  return (
    <>
      <h2>Profils de joueur</h2>
      <p className="muted">
        Chaque joueur a son profil, comme sur console. Au démarrage — ou quand une manette se
        connecte — le joueur choisit le sien.
      </p>
      <div className={`list-row action-add ${row === 0 ? 'focused' : ''}`}>
        <IconPlus size={18} className="pad-ic" />
        <div className="row-main">
          <div className="row-title-sm">Nouveau profil</div>
          <div className="row-sub">Créer un profil avec le clavier virtuel</div>
        </div>
      </div>
      {ctx.profiles.map((p, i) => {
        const r = i + 1;
        const isArmed = armed === p.id;
        return (
          <div key={p.id} className={`list-row ${r === row ? 'focused' : ''} ${isArmed ? 'armed' : ''}`}>
            <span className="profile-avatar sm" style={{ background: avatarGradient(p.avatar) }}>
              {p.name.charAt(0).toUpperCase()}
            </span>
            <div className="row-main">
              <div className="row-title-sm">
                {p.name}
                {ctx.currentProfile?.id === p.id && <span className="chip-inline">Actif</span>}
              </div>
              <div className="row-sub">
                {isArmed ? 'Appuie encore sur A pour confirmer la suppression' : 'Profil de joueur'}
              </div>
            </div>
            {isArmed ? (
              <IconTrash size={17} className="danger-ic" />
            ) : (
              <span className="row-hint">A : supprimer</span>
            )}
          </div>
        );
      })}
      {ctx.profiles.length === 0 && <p className="muted">Aucun profil pour l'instant.</p>}
    </>
  );
}

function PadsPanel({ ctx, row }: { ctx: AppCtx; row: number }) {
  return (
    <>
      <h2>Manettes connectées</h2>
      <p className="muted">
        Xbox, PlayStation et Switch sont reconnues automatiquement. Branche une manette pour qu'elle
        apparaisse ici — la navigation s'adapte à son type (A/B ou ✕/○).
      </p>
      {ctx.gamepads.length === 0 && (
        <div className="list-row static focused">
          <div className="row-main">
            <div className="row-title-sm">Aucune manette détectée</div>
            <div className="row-sub">Appuie sur un bouton de ta manette pour la réveiller</div>
          </div>
        </div>
      )}
      {ctx.gamepads.map((g, i) => {
        const kind = detectPadKind(g.name);
        return (
          <div key={g.id} className={`list-row static ${i === row ? 'focused' : ''}`}>
            <IconGamepad size={20} className="pad-ic" />
            <div className="row-main">
              <div className="row-title-sm">{g.name || `Manette #${g.id}`}</div>
              <div className="row-sub">Connectée · joueur {i + 1}</div>
            </div>
            <span className={`pad-tag ${kind}`}>
              {kind === 'xbox' ? 'XBOX' : kind === 'playstation' ? 'PLAYSTATION' : kind === 'switch' ? 'SWITCH' : 'MANETTE'}
            </span>
          </div>
        );
      })}
    </>
  );
}

function EmusPanel({
  ctx,
  row,
  onOpen,
}: {
  ctx: AppCtx;
  row: number;
  onOpen: (id: string) => void;
}) {
  return (
    <>
      <h2>Émulateurs</h2>
      <p className="muted">
        Sélectionne un émulateur (A) pour configurer son chemin et ses arguments. Utilise{' '}
        <code>{'{rom}'}</code> dans les arguments pour insérer le chemin du jeu.
      </p>
      {ctx.emulators.map((e, i) => (
        <div
          key={e.id}
          className={`list-row ${i === row ? 'focused' : ''}`}
          onClick={() => onOpen(e.id)}
        >
          <div className="row-main">
            <div className="row-title-sm">{e.name}</div>
            <div className="row-sub" title={e.exe_path}>
              {e.exe_path || 'non configuré'} · ROMs : {e.extensions.join(', ') || '—'}
            </div>
          </div>
          <span className="row-hint">A : configurer</span>
        </div>
      ))}
    </>
  );
}

function EmulatorEditor({
  emu,
  ctx,
  onClose,
}: {
  emu: EmulatorProfile;
  ctx: AppCtx;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<EmulatorProfile>({ ...emu });
  const [row, setRow] = useState(0);
  const [oskFor, setOskFor] = useState<number | null>(null);
  const ROWS = 5; // 3 champs + enregistrer + annuler

  const fields = [
    {
      label: "Chemin de l'exe",
      value: draft.exe_path,
      placeholder: 'C:\\Emulateurs\\dolphin.exe',
      maxLength: 260,
      apply: (v: string) => setDraft((d) => ({ ...d, exe_path: v })),
    },
    {
      label: 'Arguments ({rom} = chemin du jeu)',
      value: draft.args,
      placeholder: '-b -e {rom}',
      maxLength: 200,
      apply: (v: string) => setDraft((d) => ({ ...d, args: v })),
    },
    {
      label: 'Extensions de ROM (séparées par des virgules)',
      value: draft.extensions.join(', '),
      maxLength: 200,
      apply: (v: string) =>
        setDraft((d) => ({
          ...d,
          extensions: v.split(',').map((s) => s.trim()).filter(Boolean),
        })),
    },
  ];

  const save = () => {
    api.saveEmulator(draft).then(() => {
      ctx.refresh();
      toast.show('Émulateur enregistré');
      onClose();
    });
  };

  useNavHandler(
    (a) => {
      if (a === 'up') setRow((r) => Math.max(0, r - 1));
      else if (a === 'down') setRow((r) => Math.min(ROWS - 1, r + 1));
      else if (a === 'back') onClose();
      else if (a === 'confirm') {
        if (row < 3) setOskFor(row);
        else if (row === 3) save();
        else onClose();
      }
    },
    [row, draft, ctx],
    15,
  );

  return (
    <div className="emu-editor-overlay" onClick={onClose}>
      <div className="emu-editor" onClick={(e) => e.stopPropagation()}>
        <h3>{emu.name}</h3>
        {fields.map((f, i) => (
          <OskField
            key={f.label}
            label={f.label}
            value={f.value}
            placeholder={f.placeholder}
            maxLength={f.maxLength}
            focused={row === i}
            displayOnly
            onSubmit={f.apply}
          />
        ))}
        <div className="emu-editor-actions">
          <button className={`btn accent ${row === 3 ? 'focused' : ''}`} onClick={save}>
            Enregistrer
          </button>
          <button className={`btn ${row === 4 ? 'focused' : ''}`} onClick={onClose}>
            Annuler
          </button>
        </div>
        {oskFor !== null && (
          <OnscreenKeyboard
            title={fields[oskFor].label}
            value={fields[oskFor].value}
            maxLength={fields[oskFor].maxLength}
            onSubmit={(v) => {
              fields[oskFor].apply(v);
              setOskFor(null);
            }}
            onCancel={() => setOskFor(null)}
          />
        )}
      </div>
    </div>
  );
}

function ApiPanel({ ctx, focused }: { ctx: AppCtx; focused: boolean }) {
  const configured = !!ctx.settings.rawg_api_key;
  return (
    <>
      <h2>API de métadonnées</h2>
      <p className="muted">
        RAWG couvre les jeux <strong>hors Steam</strong> (consoles, rétro, émulation) : description,
        visuels, note et bandes-annonces. Gratuit — crée ta clé sur{' '}
        <strong>rawg.io/api</strong>. Sans clé, HomeConsole utilise le Steam Store (jeux PC).
      </p>
      <OskField
        label="Clé RAWG"
        value={ctx.settings.rawg_api_key ?? ''}
        placeholder="A : saisir la clé"
        maxLength={64}
        focused={focused}
        onSubmit={(v) => {
          ctx.saveSettings(v || null, ctx.settings.sound_enabled).then(ctx.refresh);
          toast.show('Clé API enregistrée');
        }}
      />
      <p className="muted small">
        {configured ? '● Configurée — RAWG prioritaire' : '○ Non configurée — Steam Store uniquement'}
      </p>
    </>
  );
}

function ControlsPanel({ row }: { row: number }) {
  return (
    <>
      <h2>Contrôles</h2>
      <p className="muted">Navigation à la manette et au clavier.</p>
      <div className="controls-table">
        {CONTROLS.map(([what, does], i) => (
          <div key={what} className={`controls-row ${i === row ? 'focused' : ''}`}>
            <span className="what">{what}</span>
            <span className="badge native">{does}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function AboutPanel({ ctx, focused }: { ctx: AppCtx; focused: boolean }) {
  const sound = ctx.settings.sound_enabled;
  return (
    <>
      <h2>À propos</h2>
      <p className="muted">
        HomeConsole — console de jeu maison. Jeux PC + émulation (GameCube/Wii, PS2, PSP, PS3,
        Wii U, rétro). Interface navigable à la manette ou au clavier, fond dynamique, favoris,
        temps de jeu et nombre de joueurs par jeu.
      </p>
      <div className={`list-row ${focused ? 'focused' : ''}`}>
        <div className="row-main">
          <div className="row-title-sm">Sons d'interface</div>
          <div className="row-sub">Bips et transitions sonores de la console</div>
        </div>
        <span className={`toggle ${sound ? 'on' : ''}`}>
          <span className="toggle-knob" />
          {sound ? 'Activés' : 'Désactivés'}
        </span>
      </div>
    </>
  );
}
