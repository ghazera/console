import { ControllerTester } from "./ControllerTester";
import type { Controller } from "../controllers";
import { useEffect, useState, useCallback, lazy, Suspense } from "react";
import {
  controllers,
  useControllers,
  type ControllerConfig,
} from "../controllers";
import type { AppCtx } from "../ctx";
import { toast } from "../toast";
import { detectPadKind } from "../useConsoleInput";
const ControllerScene = lazy(() => import("./ControllerScene"));
export function ControllerManager({ ctx }: { ctx: AppCtx }) {
  const state = useControllers();
  const [testing, setTesting] = useState<Controller | null>(null);
  const closeTest = useCallback(() => setTesting(null), []);
  useEffect(() => () => controllers.pair(null), []);
  const [selected, select] = useState<number | null>(null);
  const [angle, rotate] = useState(0);
  const [live, setLive] = useState<{
    axes: number[];
    buttons: number[];
    rumble: boolean;
  }>({ axes: [], buttons: [], rumble: false });
  const c =
    state.pads.find((p) => p.index === selected && p.connected) ??
    state.pads.find((p) => p.connected);
  useEffect(() => {
    const timer = setInterval(() => {
      const p = Array.from(navigator.getGamepads?.() ?? []).find(
        (p) => p && p.index === c?.index && p.connected,
      );
      setLive({
        axes: p ? [...p.axes] : [],
        buttons: p ? p.buttons.map((b) => b.value) : [],
        rumble: !!p?.vibrationActuator,
      });
    }, 50);
    return () => clearInterval(timer);
  }, [c?.index]);
  const update = (patch: Partial<ControllerConfig>) => {
    if (c) controllers.update(c.index, patch);
  };
  const row = (label: string, value: string, action: () => void) => (
    <button className="setting-row" onClick={action}>
      <strong>{label}</strong>
      <b>{value}</b>
    </button>
  );
  return (
    <div className="controller-manager">
      {testing && <ControllerTester device={testing} onClose={closeTest} />}
      <p className="muted">
        Seule la manette hôte contrôle les menus. Le clavier reste disponible.
      </p>
      {state.host === null && (
        <p role="status">
          Hôte déconnecté : choisissez une manette pour reprendre les menus.
        </p>
      )}
      <div className="controller-list">
        {state.pads.map((p) => (
          <button
            key={`${p.index}:${p.name}`}
            className="btn"
            disabled={!p.connected}
            onClick={() => select(p.index)}
            aria-pressed={c === p}
          >
            J{p.player} · {p.name} ·{" "}
            {p.connected
              ? state.host === p.index
                ? "Hôte"
                : "Secondaire"
              : "Déconnectée"}
          </button>
        ))}
      </div>
      {!c && (
        <p>
          Aucune manette navigateur. Appuyez sur un bouton pour la réveiller.
        </p>
      )}
      <div className="controller-list">
        {[1, 2, 3, 4].map((player) => (
          <button
            className="btn"
            key={player}
            onClick={() => controllers.pair(player)}
          >
            Associer J{player}
          </button>
        ))}
      </div>
      {state.pairing !== null && (
        <div role="status">
          <p>
            J{state.pairing} : appuyez sur un bouton de la manette à associer.
          </p>
          <button className="btn" onClick={() => controllers.pair(null)}>
            Annuler l’association
          </button>
        </div>
      )}
      <p className="muted">
        Les profils et réglages des joueurs sont conservés. Après reconnexion,
        réassociez par un bouton : le navigateur ne fournit pas de numéro de
        série fiable.
      </p>
      {c && (
        <>
          <h3>
            J{c.player} · {detectPadKind(c.name)} ·{" "}
            {ctx.profiles.find((p) => p.id === c.config.profile)?.name ??
              "Invité"}
          </h3>
          <button className="btn accent" onClick={() => { controllers.pair(null); setTesting({...c}); }}>Tester la manette</button>
          {!testing && <Suspense fallback={<p>Chargement du modèle…</p>}>
            <ControllerScene
              kind={detectPadKind(c.name)}
              name={c.name}
              axes={live.axes}
              buttons={live.buttons}
              angle={angle}
              color={c.config.color}
              deadzone={c.config.deadzone}
            />
          </Suspense>}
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
          <p className="muted">
            Axes : {live.axes.map((v) => v.toFixed(2)).join(" · ")}
          </p>
          <div className="axis-plots">
            {[0, 1].map((i) => (
              <figure key={i}>
                <svg
                  viewBox="0 0 100 100"
                  role="img"
                  aria-label={`Stick ${i ? "droit" : "gauche"}, zone morte et position`}
                >
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="#10191e"
                    stroke="#65727a"
                  />
                  <path d="M5 50H95M50 5V95" stroke="#65727a" />
                  <circle
                    cx="50"
                    cy="50"
                    r={c.config.deadzone * 45}
                    fill="#b9ee6422"
                    stroke={c.config.color}
                  />
                  <circle
                    cx={50 + (live.axes[i * 2] ?? 0) * 43}
                    cy={50 + (live.axes[i * 2 + 1] ?? 0) * 43}
                    r="4"
                    fill={c.config.color}
                  />
                </svg>
                <figcaption>Stick {i ? "droit" : "gauche"}</figcaption>
              </figure>
            ))}
          </div>
          <div className="trigger-values">
            {[6, 7].map((b, i) => (
              <label key={b}>
                {i ? "RT / R2" : "LT / L2"}{" "}
                <meter min="0" max="1" value={live.buttons[b] ?? 0} />
                {(live.buttons[b] ?? 0).toFixed(2)}
              </label>
            ))}
          </div>
          {row(
            "Contrôle des menus",
            state.host === c.index ? "Hôte" : "Secondaire",
            () => controllers.host(c.index),
          )}
          {row(
            "Profil du joueur",
            ctx.profiles.find((p) => p.id === c.config.profile)?.name ??
              "Invité",
            () => {
              const ids = ["", ...ctx.profiles.map((p) => p.id)];
              update({
                profile: ids[(ids.indexOf(c.config.profile) + 1) % ids.length],
              });
            },
          )}
          {row("Couleur du joueur", c.config.color, () => {
            const colors = ["#b9ee64", "#79bfff", "#ff8eb0", "#f6c66a"];
            update({
              color:
                colors[(colors.indexOf(c.config.color) + 1) % colors.length],
            });
          })}
          {row(
            "Zone morte individuelle",
            `${Math.round(c.config.deadzone * 100)} %`,
            () =>
              update({
                deadzone:
                  c.config.deadzone >= 0.7
                    ? 0.1
                    : Math.round((c.config.deadzone + 0.1) * 10) / 10,
              }),
          )}
          {row("Sensibilité", `${c.config.sensitivity.toFixed(2)}×`, () =>
            update({
              sensitivity:
                c.config.sensitivity >= 2 ? 0.5 : c.config.sensitivity + 0.25,
            }),
          )}
          {row(
            "Inverser horizontalement",
            c.config.invertX ? "Oui" : "Non",
            () => update({ invertX: !c.config.invertX }),
          )}
          {row("Inverser verticalement", c.config.invertY ? "Oui" : "Non", () =>
            update({ invertY: !c.config.invertY }),
          )}
          {row("Compenser le drift", "Calibrer au repos", () => {
            const x = live.axes[c.config.axisX] ?? 0,
              y = live.axes[c.config.axisY] ?? 0;
            if (Math.max(Math.abs(x), Math.abs(y)) > 0.3) {
              toast.error("Relâchez le stick avant de calibrer.");
              return;
            }
            update({ centerX: x, centerY: y });
            toast.show("Centre du stick enregistré");
          })}
          <p className="muted">
            Relâchez le stick gauche avant la calibration. Le cercle indique la
            zone morte ; la compensation ne modifie pas les données matérielles.
          </p>
          {row(
            "Réinitialiser le centre",
            `${c.config.centerX.toFixed(2)} · ${c.config.centerY.toFixed(2)}`,
            () => update({ centerX: 0, centerY: 0 }),
          )}
          {row("Délai individuel", `${c.config.repeatDelay} ms`, () =>
            update({
              repeatDelay:
                c.config.repeatDelay >= 600 ? 200 : c.config.repeatDelay + 50,
            }),
          )}
          {row("Répétition individuelle", `${c.config.repeatRate} ms`, () =>
            update({
              repeatRate:
                c.config.repeatRate >= 240 ? 80 : c.config.repeatRate + 20,
            }),
          )}
          <h3>Mapping individuel</h3>
          {Object.entries(c.config.buttonMap).map(([action, index]) => (
            <div key={action}>
              {row(action, `Bouton ${index}`, () => {
                const map = { ...c.config.buttonMap };
                const next = (index + 1) % Math.max(18, live.buttons.length);
                const other = Object.keys(map).find(
                  (k) => map[k as keyof typeof map] === next,
                ) as keyof typeof map | undefined;
                if (other) map[other] = index;
                map[action as keyof typeof map] = next;
                update({ buttonMap: map });
              })}
            </div>
          ))}
          {(["axisX", "axisY", "scrollAxis"] as const).map((axis, i) => (
            <div key={axis}>
              {row(
                ["Axe horizontal", "Axe vertical", "Axe de défilement"][i],
                String(c.config[axis]),
                () =>
                  update({
                    [axis]:
                      (c.config[axis] + 1) % Math.max(1, live.axes.length),
                  }),
              )}
            </div>
          ))}
          {live.rumble ? (
            <>
              {row(
                "Vibrations",
                c.config.vibration ? "Autorisées" : "Désactivées",
                () => update({ vibration: !c.config.vibration }),
              )}
              <button
                className="btn"
                disabled={!c.config.vibration}
                onClick={async () => {
                  try {
                    const p = navigator.getGamepads()[c.index];
                    const result = await p?.vibrationActuator?.playEffect(
                      "dual-rumble",
                      {
                        duration: 200,
                        strongMagnitude: 0.3,
                        weakMagnitude: 0.3,
                      },
                    );
                    if (result !== "complete")
                      toast.error(
                        "Vibration interrompue ou non prise en charge.",
                      );
                  } catch {
                    toast.error("Vibration non disponible.");
                  }
                }}
              >
                Tester les vibrations
              </button>
            </>
          ) : (
            <p>Vibrations non exposées par cette manette.</p>
          )}
        </>
      )}
      <p className="muted">
        LED matérielle, Bluetooth, HID et manette virtuelle : intégration native
        requise. La couleur ci-dessus concerne uniquement l’interface. Un
        périphérique virtuel peut masquer son origine : choisissez explicitement
        l’hôte.
      </p>
    </div>
  );
}
