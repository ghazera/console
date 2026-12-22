import { useState } from "react";
import { IconPlay } from "../icons";
import { cueLevel, type Cue } from "../sfx";
import { Modal } from "./Modal";
import { SettingRow } from "./SettingControls";
import "./soundPreview.css";

const groups = [
  [
    "Déplacements",
    [
      ["nav", "Navigation"],
      ["bar", "Barre et onglets"],
      ["cover", "Jaquettes"],
      ["portal", "Explorer"],
      ["setting", "Réglages"],
      ["dialog", "Fenêtres"],
    ],
  ],
  [
    "Actions",
    [
      ["click", "Clic"],
      ["confirm", "Confirmation"],
      ["back", "Retour"],
      ["tab", "Changer d’onglet"],
      ["open", "Ouverture"],
      ["launch", "Lancement"],
      ["toggle", "Activation"],
      ["toggleOff", "Désactivation"],
      ["adjust", "Curseur"],
    ],
  ],
] as const satisfies readonly [string, readonly [Cue, string][]][];

export function SoundPreview({ audible }: { audible: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <SettingRow
        label="Écouter les sons"
        value={<IconPlay size={16} />}
        disabled={!audible}
        note={
          audible
            ? "Déplacements, clics et actions"
            : "Activez les sons d’interface et augmentez le volume pour écouter."
        }
        onClick={() => setOpen(true)}
      />
      {open && (
        <Modal title="Écouter les sons" className="sound-preview" onClose={() => setOpen(false)}>
          {groups.map(([group, items]) => (
            <section key={group}>
              <h3>{group}</h3>
              <div className="sound-pad">
                {items.map(([cue, label]) => {
                  const muted = cueLevel(cue) === 0;
                  return (
                    <button
                      key={cue}
                      data-sound={cue}
                      data-sound-preview
                      disabled={muted}
                      onClick={(event) => {
                        if (
                          !matchMedia("(prefers-reduced-motion: reduce)").matches &&
                          document.documentElement.dataset.motion !== "reduced"
                        ) {
                          event.currentTarget
                            .querySelectorAll("i")
                            .forEach((bar, i) =>
                              bar.animate(
                                [
                                  { transform: "scaleY(.35)" },
                                  { transform: "scaleY(1.3)" },
                                  { transform: "scaleY(1)" },
                                ],
                                { duration: 260, delay: 24 * i },
                              ),
                            );
                        }
                      }}
                    >
                      <span aria-hidden="true">
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                      </span>
                      {label}
                      {muted && " · Muet"}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
          <p className="muted">
            Validez pour écouter. Les volumes individuels se règlent dans Accessibilité.
          </p>
        </Modal>
      )}
    </>
  );
}
