import { identifyController } from "../identifyController";
import { AvatarMark } from "./PlayerAvatar";
import { avatarGradient } from "../avatars";
import { inputPads } from "../inputPads";
import { playRumble } from "../rumble";
import { setControllerColor } from "../controllerColor";
import { useNativeDevices } from "../nativeControllers";
import { ControllerLed } from "./ControllerLed";
import { ControllerTester } from "./ControllerTester";
import { useEffect, useState, useCallback, lazy, Suspense } from "react";
import {
  controllers,
  useControllers,
  type ControllerConfig,
  type Controller,
} from "../controllers";
import type { AppCtx } from "../ctx";
import { toast } from "../toast";
import { detectPadKind } from "../useConsoleInput";
import {
  SettingChoice,
  SettingRange,
  SettingRow,
  SettingsTabs,
} from "./SettingControls";
import { NativeControllerPower } from "./NativeControllerPower";
import { AudioOutputSettings } from "./AudioOutputSettings";
const ControllerScene = lazy(() => import("./ControllerScene"));
const colors = [
  ["#b9ee64", "Vert aurore"],
  ["#79bfff", "Bleu glacier"],
  ["#ff8eb0", "Rose nébuleuse"],
  ["#f6c66a", "Ambre"],
  ["#b89aff", "Violet"],
  ["#eeeeee", "Blanc"],
];
const actionNames: Record<string, string> = {
  confirm: "Confirmer",
  back: "Retour",
  erase: "Effacer",
  menu: "Options",
  prev: "Onglet précédent",
  next: "Onglet suivant",
  home: "Menu rapide",
  up: "Haut",
  down: "Bas",
  left: "Gauche",
  right: "Droite",
};
export function ControllerManager({ ctx }: { ctx: AppCtx }) {
  const state = useControllers();
  const {devices} = useNativeDevices();
  const [testing, setTesting] = useState<Controller | null>(null),
    [selected, select] = useState<number | null>(null),
    [section, setSection] = useState(0),
    [angle, rotate] = useState(0);
  const [identifying,setIdentifying]=useState(false);
  const [playersOpen, setPlayersOpen] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);
  const [inspected, inspect] = useState<number>();
  const closeTest = useCallback(() => setTesting(null), []);
  useEffect(() => () => controllers.pair(null), []);
  const c =
    state.pads.find((p) => p.index === selected && p.connected) ??
    state.pads.find((p) => p.connected);
  const [live, setLive] = useState<{
    axes: number[];
    buttons: number[];
    rumble: boolean;
  }>({ axes: [], buttons: [], rumble: false });
  useEffect(() => {
    const timer = setInterval(() => {
      const p = inputPads().find(
        (p) => p && p.index === c?.index && p.id === c?.name && p.connected,
      );
      setLive({
        axes: p ? [...p.axes] : [],
        buttons: p ? p.buttons.map((b) => b.value) : [],
        rumble: !!p?.vibrationActuator,
      });
    }, 50);
    return () => clearInterval(timer);
  }, [c?.index, c?.name]);
  const update = (patch: Partial<ControllerConfig>) =>
    c ? controllers.update(c.index, patch) : false;
  const range = (
    label: string,
    key: keyof ControllerConfig,
    min: number,
    max: number,
    step: number,
    unit: string,
  ) => (
    <SettingRange
      label={label}
      value={c!.config[key] as number}
      min={min}
      max={max}
      step={step}
      unit={unit}
      onChange={(v) => update({ [key]: v })}
    />
  );
  const toggle = (
    label: string,
    key: "invertX" | "invertY" | "vibration",
    yes = "Oui",
    no = "Non",
  ) => (
    <SettingChoice
      label={label}
      value={c!.config[key]}
      options={[
        { value: true, label: yes },
        { value: false, label: no },
      ]}
      onChange={(v) => update({ [key]: v })}
    />
  );
  const buttonNames =
    detectPadKind(c?.name ?? "") === "playstation"
      ? [
          "Croix",
          "Rond",
          "Carré",
          "Triangle",
          "L1",
          "R1",
          "L2",
          "R2",
          "Share / Create",
          "Options",
          "L3",
          "R3",
          "Haut",
          "Bas",
          "Gauche",
          "Droite",
          "PS",
          "Pavé tactile",
        ]
      : [
          "A",
          "B",
          "X",
          "Y",
          "LB",
          "RB",
          "LT",
          "RT",
          "View",
          "Menu",
          "Stick gauche",
          "Stick droit",
          "Haut",
          "Bas",
          "Gauche",
          "Droite",
          "Xbox",
        ];
  return (
    <div className="controller-manager">
      {testing && <ControllerTester device={testing} onClose={closeTest} />}
      {state.host === null && (
        <p role="status">
          Hôte déconnecté : choisissez une manette pour reprendre les menus.
        </p>
      )}
      <div className="controller-toolbar">
      <div className="device-cards">
        {state.pads.map((p) => (
          <button
            className="device-card"
            key={`${p.index}:${p.name}`}
            disabled={!p.connected}
            aria-pressed={c === p}
            onClick={() => select(p.index)}
          >
            <span className="player-dot" style={{ background: p.config.color }}>
              J{p.player}
            </span>
            <span>
              <strong>
                J{p.player} · {p.name}
              </strong>
              <small>
                {p.connected
                  ? state.host === p.index
                    ? "Hôte"
                    : "Secondaire"
                  : "Déconnectée"}
                {p.nativePath && ` · ${devices.find(d=>d.path===p.nativePath)?.transport ?? "Inconnu"}`}
              </small>
            </span>
          </button>
        ))}
      </div>
      {!c && (
        <p>
          Aucune manette navigateur. Appuyez sur un bouton pour la réveiller.
        </p>
      )}
      {c && <button className="btn" disabled={identifying} onClick={async()=>{
        setIdentifying(true);
        try {await identifyController(c);toast.show(`Signal d’identification envoyé à J${c.player}.`);}
        catch(e){toast.error(String(e));}finally{setIdentifying(false);}
      }}>Identifier J{c.player}</button>}
      <button className="btn player-disclosure" aria-expanded={playersOpen} onClick={()=>setPlayersOpen(!playersOpen)}>Réattribuer les joueurs</button>
      </div>
      {playersOpen && (<div className="pairing-strip">

        {[1, 2, 3, 4].map((player) => (
          <button
            className="btn"
            key={player}
            onClick={() => controllers.pair(player)}
          >
            Associer J{player}
          </button>
        ))}
      </div>)}
      {state.pairing !== null && (
        <div role="status" className="pairing-callout">
          <p>
            J{state.pairing} : appuyez sur un bouton de la manette à associer.
          </p>
          <button className="btn" onClick={() => controllers.pair(null)}>
            Annuler l’association
          </button>
        </div>
      )}
      {c && (
        <div className="controller-workspace" key={`${c.index}:${c.name}`}>
          <aside className="controller-showcase">
            <h3>
              J{c.player} ·{" "}
              {ctx.profiles.find((p) => p.id === c.config.profile)?.name ??
                "Invité"}
            </h3>
            {!testing && (
              <Suspense fallback={<p>Chargement du modèle…</p>}>
                <ControllerScene
                  kind={detectPadKind(c.name)}
                  name={c.name}
                  axes={live.axes}
                  buttons={live.buttons}
                  selectedButton={inspected}
                  onButtonSelect={inspect}
                  angle={angle}
                  color={c.config.color}
                  deadzone={c.config.deadzone}
                />
              </Suspense>
            )}
            {inspected !== undefined && <output>{buttonNames[inspected] ?? "Bouton"} · #{inspected}</output>}
            <div className="controller-list">
              <button className="btn" onClick={() => rotate(angle - 15)}>
                Tourner à gauche
              </button>
              <button className="btn" onClick={() => rotate(angle + 15)}>
                Tourner à droite
              </button>
              <button className="btn" onClick={() => rotate(0)}>
                Recentrer la vue
              </button>
            </div>
            <button
              className="btn accent test-launch"
              onClick={() => {
                controllers.pair(null);
                setTesting(c);
              }}
            >
              Tester la manette
            </button>

          </aside>
          <div className="controller-config">
            <SettingsTabs
              labels={["Joueur", "Sticks", "Touches", "Matériel"]}
              active={section}
              onChange={setSection}
            />
            <div className="settings-content" key={section}>
              {section === 0 && (
                <>
                  <SettingChoice
                    label="Contrôle des menus"
                    value={state.host ?? -1}
                    options={[
                      ...(state.host === null
                        ? [{ value: -1, label: "Aucun hôte" }]
                        : []),
                      ...state.pads
                        .filter((p) => p.connected)
                        .map((p) => ({
                          value: p.index,
                          label: `J${p.player} · ${p.name}`,
                        })),
                    ]}
                    onChange={(index) => {
                      if (index >= 0) controllers.host(index);
                    }}
                    note="Choisissez explicitement la manette qui pilote HomeConsole."
                  />
                  <SettingChoice
                    label="Profil du joueur"
                    value={c.config.profile}
                    options={[
                      { value: "", label: "Invité" },
                      ...ctx.profiles.map((p) => ({
                        value: p.id,
                        label: p.name,
                        visual: (
                          <span className="profile-choice-avatar" style={{background:avatarGradient(p.avatar)}}>
                            <AvatarMark value={p.avatar} name={p.name}/>
                          </span>
                        ),
                      })),
                    ]}
                    onChange={(profile) => controllers.assignProfile(c.index, profile)}
                  />
                  <SettingChoice
                    label="Couleur du joueur"
                    note={c.ledPath ? "Cette couleur commande aussi la barre lumineuse de la manette associée."
                      : "La couleur est mémorisée pour ce joueur. Associez une barre lumineuse compatible pour l’appliquer à la manette."}
                    value={c.config.color}
                    options={(colors.some(([value]) => value === c.config.color)
                      ? colors
                      : [...colors, [c.config.color, "Couleur actuelle"]]
                    ).map(([value, label]) => ({
                      value,
                      label,
                      visual: (
                        <span
                          className="color-choice-swatch"
                          style={{ background: value }}
                        />
                      ),
                    }))}
                    onChange={(color) => setControllerColor(c,color)}

                  />
                  <ControllerLed controller={c} />

                </>
              )}
              {section === 1 && (
                <>
                  <p className="muted">Axes : {live.axes.map((v) => v.toFixed(2)).join(" · ")}</p>
                  <SettingRange
                    label="Zone morte individuelle"
                    value={Math.round(c.config.deadzone * 100)}
                    min={10}
                    max={80}
                    step={5}
                    unit=" %"
                    onChange={(v) => update({ deadzone: v / 100 })}
                  />
                  {range("Sensibilité", "sensitivity", 0.5, 2, 0.05, "×")}
                  {toggle("Inverser horizontalement", "invertX")}
                  {toggle("Inverser verticalement", "invertY")}
                  <SettingRow
                    label="Compenser le drift"
                    value="Calibrer au repos"
                    onClick={() => {
                      const x = live.axes[c.config.axisX] ?? 0,
                        y = live.axes[c.config.axisY] ?? 0;
                      if (Math.max(Math.abs(x), Math.abs(y)) > 0.3) {
                        toast.error("Relâchez le stick avant de calibrer.");
                        return;
                      }
                      if (update({ centerX: x, centerY: y }))
                        toast.show("Centre du stick enregistré");
                    }}
                  />
                  <SettingRow
                    label="Réinitialiser le centre"
                    value={`${c.config.centerX.toFixed(2)} · ${c.config.centerY.toFixed(2)}`}
                    onClick={() => {
                      update({ centerX: 0, centerY: 0 });
                    }}
                  />
                  {range(
                    "Délai individuel",
                    "repeatDelay",
                    150,
                    1000,
                    50,
                    " ms",
                  )}
                  {range(
                    "Répétition individuelle",
                    "repeatRate",
                    60,
                    500,
                    20,
                    " ms",
                  )}
                  <p className="muted">
                    La calibration du stick gauche s’applique aussi aux jeux avec la sortie Xbox virtuelle. Les délais de répétition règlent la navigation des menus.
                  </p>
                </>
              )}
              {section === 2 && (
                <>
                  <p className="muted">
                    Choisissez une touche pour chaque commande. Une touche déjà
                    attribuée échange sa commande avec la précédente.
                  </p>
                  {Object.entries(c.config.buttonMap).map(([action, index]) => (
                    <SettingChoice
                      key={action}
                      label={actionNames[action]}
                      value={index}
                      options={Array.from(
                        { length: Math.max(18, live.buttons.length) },
                        (_, value) => ({
                          value,
                          label: `${buttonNames[value] ?? "Bouton"} · ${value}`,
                        }),
                      )}
                      onChange={(next) => {
                        const map = { ...c.config.buttonMap };
                        const other = Object.keys(map).find(
                          (k) => map[k as keyof typeof map] === next,
                        ) as keyof typeof map | undefined;
                        if (other) map[other] = index;
                        map[action as keyof typeof map] = next;
                        return update({ buttonMap: map });
                      }}
                    />
                  ))}
                  {(["axisX", "axisY", "scrollAxis"] as const).map(
                    (axis, i) => (
                      <SettingChoice
                        key={axis}
                        label={
                          [
                            "Axe horizontal",
                            "Axe vertical",
                            "Axe de défilement",
                          ][i]
                        }
                        value={c.config[axis]}
                        options={Array.from(
                          {
                            length: Math.max(
                              c.config[axis] + 1,
                              live.axes.length,
                              1,
                            ),
                          },
                          (_, value) => ({ value, label: `Axe ${value}` }),
                        )}
                        onChange={(v) => update({ [axis]: v })}
                      />
                    ),
                  )}
                </>
              )}
              {section === 3 && (
                <>
                  <h3>Vibrations</h3>
                  {(live.rumble || c.ledRumble) ? (
                    <>
                      {range("Retour haptique des menus", "navigationHaptics", 0, 50, 5, " %")}
                      {toggle(
                        "Vibrations",
                        "vibration",
                        "Autorisées",
                        "Désactivées",
                      )}
                      {range(
                        "Intensité du test",
                        "rumbleStrength",
                        0,
                        100,
                        5,
                        " %",
                      )}
                      {range(
                        "Durée du test",
                        "rumbleDuration",
                        100,
                        1000,
                        100,
                        " ms",
                      )}
                      <button
                        className="btn"
                        disabled={!c.config.vibration}
                        onClick={async () => {
                          try {
                            const p = inputPads().find(
                              (p) =>
                                p?.index === c.index &&
                                p.id === c.name &&
                                p.connected,
                            );
                            const result = await playRumble(c,p,
                              {
                                duration: c.config.rumbleDuration,
                                strongMagnitude: c.config.rumbleStrength / 100,
                                weakMagnitude: c.config.rumbleStrength / 100,
                              }, true,
                            );
                            toast.show(
                              result === "complete"
                                ? "Commande terminée — confirmez physiquement la vibration."
                                : "Vibration interrompue ou non disponible.",
                            );
                          } catch (error) {
                            toast.error(`Vibration non disponible. ${String(error)}`);
                          }
                        }}
                      >
                        Tester les vibrations
                      </button>
                    </>
                  ) : (
                    <p>
                      Vibrations non exposées par cette fenêtre. Pour une DualShock 4, associez la manette native dans Joueur (USB ou Bluetooth).
                    </p>
                  )}
                  <NativeControllerPower controller={c} />
                  <button className="btn" aria-expanded={audioOpen} onClick={()=>setAudioOpen(!audioOpen)}>Sortie audio</button>
                  {audioOpen && <AudioOutputSettings />}
                </>
              )}
            </div>
          </div>
        </div>
      )}
      {!c && <><NativeControllerPower /><ControllerLed /></>}
    </div>
  );
}
