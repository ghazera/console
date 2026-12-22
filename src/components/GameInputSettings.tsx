import { useState } from "react";
import { Modal } from "./Modal";
import type { AppCtx } from "../ctx";
import { toast } from "../toast";
import type { Game, GameInput } from "../types";

const names = [
  "A",
  "B",
  "X",
  "Y",
  "LB",
  "RB",
  "LT",
  "RT",
  "Vue",
  "Menu",
  "Stick gauche",
  "Stick droit",
  "Haut",
  "Bas",
  "Gauche",
  "Droite",
  "Guide",
];
const modes = {
  inherit: "Réglages des joueurs",
  direct: "Entrée directe",
  virtual: "Xbox virtuelle",
};
type Mapping = GameInput | null;
type EditorProps = {
  value?: Mapping;
  onChange: (v: Mapping) => void;
};

// Options owns a wider draft. Only the two direct shortcuts write to disk.
export function GameInputSettings({ value, onChange }: EditorProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="setting-row" onClick={() => setOpen(true)}>
        <span>Manette pour ce jeu</span>
        <b>{modes[value?.mode ?? "inherit"]}</b>
      </button>
      {open && (
        <MappingEditor
          value={value}
          onChange={onChange}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

export function GameControls({ game, ctx, onClose }: {
  game: Game;
  ctx: AppCtx;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<Mapping>(game.controller ?? null);
  const [busy, setBusy] = useState(false);
  async function save() {
    if (busy) return;
    setBusy(true);
    try {
      await ctx.saveGame({ ...game, controller: draft });
      toast.show("Commandes enregistrées · " + game.title);
      onClose();
    } catch {
      toast.error("Enregistrement impossible. Réessayez ou annulez les modifications.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <MappingEditor
      title={game.title}
      value={draft}
      onChange={setDraft}
      onClose={onClose}
      save={save}
      busy={busy}
    />
  );
}

function MappingEditor({ value, onChange, onClose, save, busy, title }: EditorProps & {
  onClose: () => void;
  save?: () => void;
  busy?: boolean;
  title?: string;
}) {
  const [output, setOutput] = useState<number | null>(null);
  const mode = value?.mode ?? "inherit";
  const buttons = value?.buttons;
  const bind = (index: number) => {
    if (output === null) return;
    const next = buttons ? [...buttons] : names.map((_, i) => i);
    const previous = next.indexOf(index);
    [next[output], next[previous]] = [index, next[output]];
    onChange({ mode, buttons: next });
    setOutput(null);
  };
  return (
    <Modal title="Manette pour ce jeu" priority={31} className="mapping-modal"
      onClose={busy ? undefined : onClose}>
      {title && <div className="mapping-title">{title}</div>}
      <div className="mapping-modes">
        {(Object.keys(modes) as GameInput["mode"][]).map(key => (
          <button className="btn" aria-pressed={mode === key}
            data-nav-initial={mode === key || undefined}
            key={key} disabled={busy}
            onClick={() => onChange({ mode: key, buttons })}>
            {modes[key]}
          </button>
        ))}
      </div>
      <p>
        {mode === "direct"
          ? "Le jeu, Steam Input ou l’émulateur reçoit la manette physique."
          : mode === "inherit"
            ? "En mode automatique, Xeeron convertit les manettes PlayStation en Xbox 360 pour les jeux PC hors Steam si ViGEmBus est disponible. Les autres joueurs gardent leur réglage."
            : "Xeeron utilise la calibration du joueur. Choisissez une commande Xbox puis le bouton physique qui la déclenche."}
      </p>
      {mode !== "direct" && (
        <div className="game-bindings" data-scroll>
          {names.map((name, i) => (
            <button className="btn" key={name} disabled={busy}
              onClick={() => setOutput(i)}>
              {name}
              <small>{buttons ? names[buttons[i]] : "Du joueur"}</small>
            </button>
          ))}
        </div>
      )}
      <div className="panel-actions">
        <button className="btn" disabled={busy} onClick={() => onChange(null)}>
          Rétablir les réglages des joueurs
        </button>
        {save && <button className="btn" disabled={busy} onClick={onClose}>Annuler</button>}
        <button className="btn accent" disabled={busy} onClick={save ?? onClose}>
          {save ? (busy ? "Enregistrement…" : "Enregistrer") : "Revenir aux options"}
        </button>
      </div>
      {output !== null && (
        <Modal title={`Bouton physique pour ${names[output]}`}
          className="mapping-modal" priority={32} onClose={() => setOutput(null)}>
          <p>Les deux boutons échangeront leurs fonctions pour ce jeu.</p>
          <div className="game-bindings" data-scroll>
            {names.map((name, i) => (
              <button className="btn" key={name}
                data-nav-initial={i === (buttons?.[output] ?? output) || undefined}
                aria-pressed={i === (buttons?.[output] ?? output)}
                onClick={() => bind(i)}>
                {name}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </Modal>
  );
}
