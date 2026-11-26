import { useState } from "react";
import { Modal } from "./Modal";
import type { GameInput } from "../types";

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
export function GameInputSettings({
  value,
  initialOpen=false,
  onChange,
}: {
  initialOpen?:boolean;
  value?: GameInput | null;
  onChange: (v: GameInput | null) => void;
}) {
  const [open, setOpen] = useState(initialOpen);
  const [output, setOutput] = useState<number | null>(null);
  const mode = value?.mode ?? "inherit",
    buttons = value?.buttons;
  const close = () => {
    setOpen(false);
    setOutput(null);
  };
  const bind = (index: number) => {
    if (output === null) return;
    const next = buttons ? [...buttons] : names.map((_, i) => i);
    const previous = next.indexOf(index);
    [next[output], next[previous]] = [index, next[output]];
    onChange({ mode, buttons: next });
    setOutput(null);
  };
  return (
    <>
      <button className="setting-row" onClick={() => setOpen(true)}>
        <span>Manette pour ce jeu</span>
        <b>{modes[mode]}</b>
      </button>
      {open && (
        <Modal
          title={
            output === null
              ? "Manette pour ce jeu"
              : `Bouton physique pour ${names[output]}`
          }
          priority={31}
          onClose={close}
          onAction={(action) => {
            if (action === "back" && output !== null) {
              setOutput(null);
              return true;
            }
          }}
        >
          {output === null ? (
            <>
              <div className="button-row">
                {(Object.keys(modes) as GameInput["mode"][]).map((key) => (
                  <button
                    className="btn"
                    aria-pressed={mode === key}
                    key={key}
                    onClick={() => onChange({ mode: key, buttons })}
                  >
                    {modes[key]}
                  </button>
                ))}
              </div>
              <p>
                {mode === "direct"
                  ? "Le jeu, Steam Input ou l’émulateur reçoit la manette physique."
                  : "La sortie Xbox utilise la calibration du joueur. Choisissez une commande pour lui affecter un bouton physique."}
              </p>
              {mode !== "direct" && (
                <>
                  <div className="game-bindings" data-scroll>
                    {names.map((name, i) => (
                      <button
                        className="btn"
                        key={name}
                        onClick={() => setOutput(i)}
                      >
                        {name}
                        <small>
                          {buttons ? names[buttons[i]] : "Du joueur"}
                        </small>
                      </button>
                    ))}
                  </div>
                  <p className="muted">
                    La première affectation crée une disposition Xbox standard
                    propre à ce titre.
                  </p>
                </>
              )}
              <div className="panel-actions">
                <button className="btn" onClick={() => onChange(null)}>
                  Rétablir les réglages des joueurs
                </button>
                <button className="btn accent" onClick={close}>
                  Revenir aux options
                </button>
              </div>
            </>
          ) : (
            <div className="game-bindings">
              {names.map((name, i) => (
                <button className="btn" key={name} onClick={() => bind(i)}>
                  {name}
                </button>
              ))}
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
