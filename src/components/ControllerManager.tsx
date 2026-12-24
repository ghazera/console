import { BluetoothCenter, BluetoothIcon } from "./BluetoothCenter";
import { DriverCenter, DriverEntry } from "./DriverCenter";
import { isTauri } from "../api";
import { StudioArt } from "./StudioArt";
import { Modal } from "./Modal";
import { IconChip, IconGamepad, IconGrid, IconInfo, IconUsers } from "../icons";
import type { CSSProperties } from "react";
import { ControllerEditor } from "../controllerEditor";
import { controllerLabel, is8BitDo } from "../controllerIdentity";
import { LightbarColor } from "./LightbarColor";
import { identifyController } from "../identifyController";
import { AvatarMark } from "./PlayerAvatar";
import { avatarGradient } from "../avatars";
import { inputPads } from "../inputPads";
import { browserMotor, motorSource, playRumble } from "../rumble";
import { sonyPlayer } from "../gameControllerRoutes";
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
  const [bluetooth, showBluetooth] = useState(false);
  const [drivers, showDrivers] = useState(false);
  const state = useControllers();
  const {devices} = useNativeDevices();
  const [testing, setTesting] = useState<Controller | null>(null),
    [selected, select] = useState<number | null>(null),
    [section, setSection] = useState(()=>Number(sessionStorage.getItem("xeeron.padtab")||0)),
    [angle, rotate] = useState(0);
  const [identifying,setIdentifying]=useState(false);
  const [playersOpen, setPlayersOpen] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);
  const [inspected, inspect] = useState<number>();
  const closeTest = useCallback(() => setTesting(null), []);
  useEffect(() => () => controllers.pair(null), []);
  const c =
    state.pads.find((p) => p.index === selected && p.connected) ??
    state.pads.find((p) => p.connected && p.index===state.host) ??
    state.pads.find((p) => p.connected);
  const physical = devices.find(d => d.path === c?.nativePath);
  const unpairedSony = devices.filter(d => d.vendor === 0x054c && d.led &&
    !state.pads.some(p => p.connected && p.nativePath === d.path));
  const wirelessDS4 = devices.some(d => d.path === c?.ledPath && d.transport === "Bluetooth"
    && d.vendor === 0x054c && [0x05c4, 0x09cc].includes(d.product));
  const usbOnly = devices.filter(d => d.transport === "USB" && (d.vendor === 0x2dc8 || is8BitDo(d.name)))
    .filter(d => !state.pads.some(p => p.connected && (p.nativePath === d.path || is8BitDo(p.name) || /xbox|xinput/i.test(p.name))));
  const transfer=(index:number)=>{
    const target = state.pads.find(p => p.connected && p.index === index);
    if (!target || !controllers.host(index)) {
      toast.error("Manette déconnectée");
      return false;
    }
    select(index);
    toast.show("J"+target.player+" est maintenant l’hôte des menus.");
    return true;
  };
  const [guide, setGuide] = useState(false);
  const playerProfile = ctx.profiles.find(p => p.id === c?.config.profile);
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
        rumble: !!browserMotor(p),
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
      switchValue={c!.config[key]}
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
    <ControllerEditor value={c?.index}>
    <div className="controller-manager" data-controller-editor={c?.index}>
      {bluetooth && <BluetoothCenter onClose={()=>showBluetooth(false)}/>}
      {drivers && <DriverCenter playing={ctx.running.size>0} onClose={()=>showDrivers(false)}/>}
      {testing && <ControllerTester device={testing} onClose={closeTest} />}
      {state.host === null && state.pads.length > 0 && (
        <p role="status">
          Hôte déconnecté : appuyez sur Start ou Options pour reprendre les menus.
        </p>
      )}
      {usbOnly.length > 0 && <p role="status">8BitDo détectée en USB · Appuyez sur une touche.
        Si aucune entrée ne répond, essayez le mode XInput de votre modèle puis rebranchez la manette.</p>}
      {!c && <div className="pair-welcome" data-art="pad">
        <StudioArt kind="pad"/>
        <strong>Connectez une manette</strong>
        <p>Branchez-la en USB ou associez-la en Bluetooth, puis appuyez sur une touche.</p>
        <small>Au clavier, utilisez les flèches et Entrée.</small>
      </div>}
      {guide && <Modal title="Guide des commandes" className="input-guide" onClose={() => setGuide(false)}>
        <div className="input-legend">
          {[
            ["Se déplacer", "Croix ou stick gauche", "Flèches · Tab"],
            ["Confirmer", "A / Croix", "Entrée"],
            ["Retour", "B / Rond", "Échap"],
            ["Associer une manette Sony", "Maintenir L3 + R3", "Connexion matérielle"],
            ["Changer d’onglet", "LB / L1 · RB / R1", "Q / E"],
            ["Explorer / Mon profil", "LT / L2 · RT / R2", "H → Menu rapide"],
            ["Saut dans la bibliothèque", "LT / L2 · RT / R2", "—"],
            ["Menu rapide", "PS / Guide · Start / Options", "H / F1"],
            ["Options du jeu", "Y / Triangle", "F2"],
            ["Effacer une lettre", "X / Carré", "Retour arrière"],
            ["Faire défiler", "Stick droit", "Molette"],
          ].map(([label, pad, key]) => <div key={label}>
            <strong>{label}</strong><span>{pad}</span><kbd>{key}</kbd>
          </div>)}
        </div>
      </Modal>}
      <div className="controller-toolbar">
      <div className="device-cards">
        {state.pads.map((p) => (
          <button
            className="device-card"
            key={`${p.index}:${p.name}`}
            disabled={!p.connected}
            aria-pressed={c === p}
            data-nav-id={p.connected ? "controller-" + p.index : undefined}
            onClick={() => select(p.index)}
          >
            <span className="player-dot" style={{ background: p.config.color }}>
              J{p.player}
            </span>
            <span>
              <strong>
                J{p.player} · {controllerLabel(p.name)}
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
      {c && state.host!==c.index && <button className="btn host-transfer" data-nav-id="transfer-host" onClick={event => {
        if (transfer(c.index)) {
          event.currentTarget.closest(".controller-toolbar")
            ?.querySelector<HTMLElement>(".device-card[aria-pressed=true]")?.focus();
        }
      }}>
        <IconUsers size={20}/>Définir J{c.player} comme hôte
      </button>}
      {c && <button className="btn" disabled={identifying} onClick={async()=>{
        setIdentifying(true);
        try {await identifyController(c);toast.show(`Signal d’identification envoyé à J${c.player}.`);}
        catch(e){toast.error(String(e));}finally{setIdentifying(false);}
      }}>Identifier J{c.player}</button>}
      <button className="btn player-disclosure" aria-expanded={playersOpen} onClick={()=>setPlayersOpen(!playersOpen)}>Réattribuer les joueurs</button>
      <button className="btn guide-trigger" onClick={()=>setGuide(true)} aria-label="Guide des commandes" title="Guide des commandes"><IconInfo/>{!c && "Guide des commandes"}</button>
      {isTauri && <button className="btn bluetooth-trigger" onClick={()=>showBluetooth(true)}>
        <BluetoothIcon/> Bluetooth
      </button>}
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
          <aside className="controller-showcase" style={{"--player":c.config.color} as CSSProperties}>
            <div className="player-caption">
              {playerProfile && <span className="profile-avatar sm" style={{background:avatarGradient(playerProfile.avatar)}}>
                <AvatarMark value={playerProfile.avatar} name={playerProfile.name}/>
              </span>}
              J{c.player} · {playerProfile?.name ?? "Invité"}
            </div>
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
            {physical?.led && <small className="shared-pad">
              {physical.transport} · {physical.power?.state === "charged" ? "100 %" : physical.power?.percent != null
                ? physical.power.percent+" %" + (physical.power.state === "charging" ? " · En charge" : "")
                : physical.sticks == null ? "Aucun signal HID récent" : "Niveau de batterie indisponible"}
            </small>}
            {!c.nativePath && c.association !== "off" && unpairedSony.length > 0 && !is8BitDo(c.name) &&
              <p className="sony-pair-help">Maintenez <strong>L3 + R3</strong> sur la manette à associer pour activer la barre lumineuse, la batterie et les vibrations.</p>}
            {state.host!==c.index && <small className="shared-pad">J{c.player} peut régler sa manette ici avec l’hôte.</small>}
            {inspected !== undefined && <output>{buttonNames[inspected] ?? "Bouton"} · #{inspected}</output>}
            <div className="controller-list">
              <button className="btn" aria-label="Tourner à gauche" title="Tourner à gauche" onClick={() => rotate(angle - 15)}>
                ↶
              </button>
              <button className="btn" aria-label="Tourner à droite" title="Tourner à droite" onClick={() => rotate(angle + 15)}>
                ↷
              </button>
              <button className="btn" aria-label="Recentrer la vue" title="Recentrer la vue" onClick={() => rotate(0)}>
                ◎
              </button>
            </div>
            <button
              className="btn accent test-launch"
              onClick={() => {
                controllers.pair(null);
                setTesting(c);
              }}
            >
              <IconGamepad/> Tester la manette
            </button>

          </aside>
          <div className="controller-config">
            <SettingsTabs
              visuals={[<IconUsers key="p"/>, <IconGamepad key="s"/>, <IconGrid key="t"/>, <IconChip key="h"/>]}
              labels={["Joueur", "Sticks", "Touches", "Matériel"]}
              active={section}
              onChange={v=>{sessionStorage.setItem("xeeron.padtab",String(v));setSection(v)}}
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
                          label: `J${p.player} · ${controllerLabel(p.name)}`,
                        })),
                    ]}
                    onChange={(index) => {
                      if (index >= 0) return transfer(index);
                    }}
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
                  <LightbarColor label="Couleur du joueur" value={c.config.color}
                    note={c.ledPath ? "J"+c.player+" · Couleur de la barre lumineuse et du profil" :
                      is8BitDo(c.name) ? "Couleur Xeeron uniquement. La LED 8BitDo dépend du modèle et du mode de connexion." :
                      c.nativePath ? "Couleur Xeeron uniquement. Éclairage matériel indisponible." :
                      "Barre lumineuse non associée · Vérifiez la connexion matérielle ci-dessous."}
                    onChange={(color)=>setControllerColor(c,color)} />
                  <ControllerLed controller={c} />
                  {c.ledPath && <button className="btn" onClick={()=>void setControllerColor(c,c.config.color)}>
                    Renvoyer la couleur à J{c.player}
                  </button>}

                </>
              )}
              {section === 1 && (
                <>
                  <div className="stick-live">
                    {[0,2].map(axis => <svg key={axis} viewBox="-54 -54 108 108" aria-hidden="true">
                      <circle r="48" stroke="#adc7da77" fill="#060f22"/>
                      <path d="M-48 0H48M0 -48V48" stroke="#adc7da55"/>
                      <circle r={c.config.deadzone * 44} fill="#b9ee6426" stroke="#b9ee6488"/>
                      <circle r="7" fill="var(--accent)" cx={(live.axes[axis]??0)*44} cy={(live.axes[axis+1]??0)*44}/>
                    </svg>)}
                    <span>Axes : {live.axes.map(v => v.toFixed(2)).join(" · ")}</span>
                  </div>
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
                  {isTauri && <DriverEntry onClick={()=>showDrivers(true)}/>}
                  <h3>Vibrations</h3>
                  {(live.rumble || (isTauri && sonyPlayer(c)) || motorSource(c) !== undefined) ? (
                    <>
                      {(live.rumble || wirelessDS4) && c.ledRumble && (
                        <SettingChoice label="Sortie de vibration des menus" value={c.config.rumbleDriver}
                          options={[{ value: "auto", label: "HID en priorité" },
                            ...(wirelessDS4 ? [{value: "bluetooth" as const, label: "Bluetooth · compatibilité"}] : []),
                            ...(live.rumble ? [{ value: "gamepad" as const, label: "Gamepad en priorité" }] : [])]}
                          note={wirelessDS4 ? "Si la DualShock reste silencieuse, essayez Bluetooth · compatibilité puis relancez le test." : "Si le test se termine sans vibration, essayez l’autre sortie."}
                          onChange={rumbleDriver => update({ rumbleDriver })} />
                      )}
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
                              result.status === "complete"
                                ? `Commande terminée via ${result.output}.`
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
                      Vibrations non exposées par cette fenêtre. Pour une DualShock 4 ou DualSense, associez la manette native dans Joueur (USB ou Bluetooth).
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
      {!c && isTauri && <DriverEntry onClick={()=>showDrivers(true)}/>}
      {!c && <div className="pair-details"><NativeControllerPower /><ControllerLed /></div>}
    </div>
    </ControllerEditor>
  );
}
