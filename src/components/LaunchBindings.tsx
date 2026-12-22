import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import catalogue from "../emulatorBindings.json";
import type { Controller } from "../controllers";
import type { AppCtx } from "../ctx";
import type { EmulatorLayout, Game } from "../types";
import { controllerModel } from "../controllerIdentity";
import { api } from "../api";
import { playerButtons, wantsXbox, sonyPlayer, type XboxSupport } from "../gameControllerRoutes";
import { chooseDevice, updateLaunchGame } from "../gameActions";
import { IconGamepad, IconPlay } from "../icons";
import { DriverCenter } from "./DriverCenter";
import { book } from "../journal";
import { Modal } from "./Modal";

const padInputs = [
  "Button A",
  "Button B",
  "Button X",
  "Button Y",
  "Shoulder L",
  "Shoulder R",
  "Trigger L",
  "Trigger R",
  "Back",
  "Start",
  "Thumb L",
  "Thumb R",
  "Pad N",
  "Pad S",
  "Pad W",
  "Pad E",
  "Guide",
];
const xbox = [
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
  "LS",
  "RS",
  "↑",
  "↓",
  "←",
  "→",
  "Guide",
];
const sony = [
  "Croix",
  "Rond",
  "Carré",
  "Triangle",
  "L1",
  "R1",
  "L2",
  "R2",
  "Partager",
  "Options",
  "L3",
  "R3",
  "↑",
  "↓",
  "←",
  "→",
  "PS",
];
const groups: Record<string, string> = {
  Buttons: "Boutons",
  "D-Pad": "Croix directionnelle",
  IR: "Pointeur Wii",
  Shake: "Secousse",
  "Nunchuk/Stick": "Stick du Nunchuk",
  "Nunchuk/Buttons": "Boutons du Nunchuk",
  "Main Stick": "Stick principal",
  "C-Stick": "Stick C",
  Triggers: "Gâchettes",
};
const words: Record<string, string> = {
  Up: "Haut",
  Down: "Bas",
  Left: "Gauche",
  Right: "Droite",
  "Click 0": "Clic gauche",
  "Click 1": "Clic droit",
  "Click 2": "Clic molette",
  RETURN: "Entrée",
  SPACE: "Espace",
  BACK: "Retour arrière",
  UP: "↑",
  DOWN: "↓",
  LEFT: "←",
  RIGHT: "→",
  LSHIFT: "Maj gauche",
  LCONTROL: "Ctrl gauche",
  TAB: "Tabulation",
  HOME: "Origine",
};
function label(input: string, names: string[]) {
  const index = padInputs.indexOf(input);
  if (index >= 0) return names[index];
  const axis = input.match(/^(Left|Right|Cursor) ([XY])([+-])$/);
  if (axis)
    return (
      (axis[1] === "Cursor"
        ? "Souris"
        : axis[1] === "Left"
          ? "Stick G"
          : "Stick D") +
      " " +
      (axis[2] === "X"
        ? axis[3] === "+"
          ? "→"
          : "←"
        : axis[3] === (axis[1] === "Cursor" ? "-" : "+")
          ? "↑"
          : "↓")
    );
  return words[input] ?? input;
}
type Device = Controller | "keyboard";
export function LaunchBindings({
  game,
  ctx,
  input,
  back,
}: {
  game: Game;
  ctx: AppCtx;
  input: Device;
  back: () => void;
}) {
  const dolphin = game.kind === "emulated" && game.emulator === "dolphin";
  const kb = input === "keyboard";
  const model = kb ? "Clavier et souris" : controllerModel(input.name);
  const ps = !kb && sonyPlayer(input);
  const family = kb ? "keyboard" : ps ? "playstation" : "gamepad";
  const slot = (game.emulator ?? "native") + "-" + family;
  const ds = game.kind === "emulated" && game.emulator === "melonds";
  const stored = game.emulator_layouts?.[slot];
  const [disc, setDisc] = useState<EmulatorLayout["system"] | undefined>(
    ds ? "ds" : undefined,
  );
  const [setupOpened, setSetupOpened] = useState(false);
  const [issue, setIssue] = useState("");
  const [error, setError] = useState("");
  const [buttons, setButtons] = useState<Record<string, string>>(
    stored?.buttons ?? {},
  );
  const [routing, setRouting] = useState(game.controller);
  const [editing, setEditing] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [drivers, showDrivers] = useState(false);
  const [support, setSupport] = useState<XboxSupport>();
  const check = ps && game.kind === "native";
  const [checking, setChecking] = useState(check);
  useEffect(() => {
    if (!check || drivers) return;
    let active = true;
    const refresh = () => {
      setChecking(true);
      api.xboxSupport(game).then(value => {
        if (active) setSupport(value);
      }).catch(e => {
        if (active) setError(String(e));
      }).finally(() => { if (active) setChecking(false); });
    };
    refresh();
    window.addEventListener("focus", refresh);
    return () => {active = false; window.removeEventListener("focus",refresh);};
  }, [game,check,drivers]);
  const virtual = !kb && wantsXbox(input,routing,support);
  const conflict = virtual && support && (support.external || !support.driver);
  const names = ps ? sony : xbox;
  let map: number[] = [];
  let mapError = "";
  if (virtual && !kb)
    try {
      map = routing?.buttons ?? playerButtons(input);
    } catch (e) {
      mapError = String(e);
    }
  useEffect(() => {
    if (!dolphin) return;
    let live = true;
    void invoke<{ system: EmulatorLayout["system"] }>("dolphin_disc", {
      id: game.id,
    })
      .then((result) => {
        if (!result || !(result.system in catalogue))
          throw Error("Disque non identifié.");
        if (live) {
          setDisc(result.system);
          if (stored?.system !== result.system) setButtons({});
        }
      })
      .catch((e) => {
        if (live) setIssue(String(e));
      });
    return () => {
      live = false;
    };
  }, [dolphin, game.id, stored]);
  const records = disc ? catalogue[disc] : [];
  const mode = kb ? "keyboard" : "pad";
  const row = records.find((b) => b.action === editing);
  const inputs = disc
    ? Array.from(
        new Set([
          ...records.map((b) => b[mode]),
          ...(kb
            ? [
                ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ",
                ...(ds ? [] : ["LSHIFT", "LCONTROL", "TAB", "Click 2"]),
              ]
            : ds
              ? ["Thumb L", "Thumb R"]
              : padInputs.slice(0, 12)),
        ]),
      )
    : padInputs;
  function inputLabel(value: string) {
    const i = padInputs.indexOf(value);
    if (disc && virtual && /^(Left|Right) [XY]/.test(value))
      return "Xbox · " + label(value, xbox);
    return disc && virtual && i >= 0
      ? (names[map[i]] ?? value)
      : label(value, names);
  }
  function assign(value: string) {
    if (!editing) return;
    if (disc) setButtons((old) => ({ ...old, [editing]: value }));
    else {
      const next = [...map],
        out = Number(editing),
        physical = padInputs.indexOf(value),
        previous = next.indexOf(physical);
      if (previous < 0) return;
      [next[out], next[previous]] = [physical, next[out]];
      setRouting({ mode: "virtual", buttons: next });
    }
    setEditing(undefined);
  }
  const dirty =
    JSON.stringify(buttons) !== JSON.stringify(stored?.buttons ?? {}) ||
    routing !== game.controller;
  async function start(saveOnly = false) {
    if (busy || mapError) return;
    setBusy(true);
    setError("");
    try {
      const layout = disc ? { system: disc, buttons } : undefined;
      const changed = layout && dirty;
      const next = {
        ...game,
        controller: routing,
        ...(layout
          ? { emulator_layouts: { ...game.emulator_layouts, [slot]: layout } }
          : {}),
      };
      if (changed || routing !== game.controller) await ctx.saveGame(next);
      if (saveOnly) {
        updateLaunchGame(next);
        setBusy(false);
        back();
      } else chooseDevice(input, next, layout);
    } catch (e) {
      setError(String(e));
      setBusy(false);
    }
  }
  const title = editing ? "Choisir une entrée" : "Commandes du jeu";
  const sections = [
    ...new Set(
      records.map((r) => r.action.slice(0, r.action.lastIndexOf("/"))),
    ),
  ];
  const subtitle =
    disc === "ds"
      ? "Nintendo DS"
      : disc === "wii"
        ? "Wiimote + Nunchuk"
        : disc === "gc"
          ? "Manette GameCube"
          : virtual
            ? "Sortie Xbox virtuelle"
            : "Entrée directe";
  const external = game.emulator && !disc;
  return (
    <Modal
      title={title}
      priority={46}
      className="bindings-modal"
      onClose={busy ? undefined : editing ? () => setEditing(undefined) : back}
    >
      {drivers && <DriverCenter playing={ctx.running.size>0} onClose={()=>showDrivers(false)}/>}
      <div className="binding-header">
        {kb ? (
          <span aria-hidden="true" className="binding-keyboard">
            ⌨︎
          </span>
        ) : (
          <IconGamepad />
        )}
        <div>
          <strong>{game.title}</strong>
          <p>
            {model} · {subtitle}
          </p>
        </div>
      </div>
      <div className="binding-scroll" data-scroll>
        {check && !editing && support && (
          <section className="xbox-compat">
            <div>
              <strong>Compatibilité Xbox 360</strong>
              <small>{support.external
                ? "DS4Windows est actif. Utilisez l’entrée directe pour éviter deux manettes virtuelles."
                : !support.driver
                  ? "Pilote ViGEmBus absent ou inaccessible. En entrée directe, le jeu doit reconnaître la manette PlayStation."
                  : virtual
                    ? "Xeeron crée la manette Xbox avant le démarrage du jeu et la libère à la fin de la partie."
                    : support.automatic ? "Le jeu reçoit la manette physique." : "Steam Input peut gérer cette manette."}</small>
            </div>
            <div className="xbox-modes">
              {(["inherit","direct","virtual"] as const).map((mode,i) => (
                <button key={mode} className="btn"
                  aria-pressed={(routing?.mode ?? "inherit") === mode}
                  disabled={mode==="virtual" && (!support.driver || support.external)}
                  onClick={()=>setRouting({...routing, mode})}>
                  {["Automatique","Entrée directe","Xbox virtuelle"][i]}
                </button>
              ))}
              {!support.driver && ctx.currentProfile && ctx.currentProfile.id!=="guest" && !book(ctx.currentProfile.id).restricted &&
                <button className="btn" onClick={()=>showDrivers(true)}>
                  Centre des pilotes
                </button>}
            </div>
          </section>
        )}
        {!kb && !editing && disc && <button className="setting-row" aria-pressed={virtual}
          onClick={()=>setRouting({...routing, mode:virtual?"direct":"virtual"})}>
          <span><strong>Réserver le port en jeu</strong><small>La sortie Xbox virtuelle garde la place du joueur en cas de déconnexion. Pilote ViGEmBus requis.</small></span>
          <b>{virtual?"Activé":"Activer"}</b>
        </button>}

        {editing ? (
          <>
            <h3>
              {row
                ? groups[row.action.slice(0, row.action.lastIndexOf("/"))] +
                  " · " +
                  label(row.action.split("/").at(-1)!, names)
                : "Sortie Xbox · " + xbox[Number(editing)]}
            </h3>
            <div className="binding-picker">
              {inputs.map((i) => (
                <button
                  className="btn"
                  key={i}
                  data-nav-initial={
                    (row
                      ? i === (buttons[row.action] ?? row[mode])
                      : map[Number(editing)] === padInputs.indexOf(i)) ||
                    undefined
                  }
                  aria-pressed={
                    row
                      ? i === (buttons[row.action] ?? row[mode])
                      : map[Number(editing)] === padInputs.indexOf(i)
                  }
                  onClick={() => assign(i)}
                >
                  {inputLabel(i)}
                </button>
              ))}
            </div>
          </>
        ) : disc ? (
          sections.map((group) => (
            <section key={group}>
              <h3>{groups[group]}</h3>
              <div className="binding-grid">
                {records
                  .filter(
                    (r) =>
                      r.action.slice(0, r.action.lastIndexOf("/")) === group,
                  )
                  .map((r) => (
                    <button
                      key={r.action}
                      data-nav-id={game.id + "-" + r.action}
                      aria-label={
                        groups[group] +
                        " · " +
                        label(r.action.split("/").at(-1)!, names) +
                        " · " +
                        inputLabel(buttons[r.action] ?? r[mode])
                      }
                      onClick={() => setEditing(r.action)}
                    >
                      <span>{label(r.action.split("/").at(-1)!, names)}</span>
                      <kbd>{inputLabel(buttons[r.action] ?? r[mode])}</kbd>
                    </button>
                  ))}
              </div>
            </section>
          ))
        ) : dolphin && !issue ? (
          <p role="status">Lecture du disque…</p>
        ) : (
          <>
            {issue && (
              <p>
                {issue} Le lancement utilise la configuration automatique
                habituelle.
              </p>
            )}
            {virtual ? (
              <section>
                <h3>Bouton Xbox envoyé au jeu · bouton physique</h3>
                <div className="binding-grid">
                  {map.map((n, i) => (
                    <button
                      key={i}
                      data-nav-id={game.id + "-output-" + i}
                      onClick={() => setEditing(String(i))}
                    >
                      <span>{xbox[i]}</span>
                      <kbd>{names[n]}</kbd>
                    </button>
                  ))}
                </div>
              </section>
            ) : (
              <p>
                {external
                  ? "Les affectations internes se règlent dans " +
                    (ctx.emulators.find((e) => e.id === game.emulator)?.name ??
                      "l’émulateur") +
                    "."
                  : "Les actions de jeu se règlent dans le menu des commandes du jeu."}
              </p>
            )}
            {!kb && !virtual && !disc && !support && (
              <button
                className="btn"
                onClick={() => setRouting({ mode: "virtual" })}
              >
                Personnaliser la sortie Xbox
              </button>
            )}
            {external && (
              <button
                className="btn"
                onClick={() =>
                  void invoke("open_emulator_setup", {
                    id: game.emulator,
                  })
                    .then(() => setSetupOpened(true))
                    .catch((e) => setError(String(e)))
                }
              >
                Ouvrir les réglages de l’émulateur
              </button>
            )}
          </>
        )}
        {(error || mapError) && <p role="alert">{error || mapError}</p>}
      </div>
      {!editing && (
        <div className="binding-footer">
          {setupOpened && (
            <button className="btn" onClick={() => chooseDevice("configured")}>
              Lancer avec le profil de l’émulateur
            </button>
          )}
          {dirty && (
            <button
              className="btn"
              disabled={busy || !!mapError}
              onClick={() => void start(true)}
            >
              Enregistrer
            </button>
          )}
          {((disc && Object.keys(buttons).length > 0) ||
            routing !== game.controller ||
            (!disc && virtual && !!routing?.buttons)) && (
            <button
              className="btn"
              disabled={busy}
              onClick={() => {
                setButtons({});
                setRouting(
                  !disc && virtual ? { mode: "virtual" } : game.controller,
                );
              }}
            >
              Réinitialiser
            </button>
          )}
          <button
            className="btn accent"
            data-nav-initial
            disabled={busy || checking || !!conflict || !!mapError || (dolphin && !disc && !issue)}
            onClick={() => void start()}
          >
            <IconPlay /> Lancer le jeu
          </button>
        </div>
      )}
    </Modal>
  );
}
