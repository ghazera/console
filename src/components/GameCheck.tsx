import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import { controllers, type Controller } from "../controllers";
import { gameControllerRoutes, wantsXbox } from "../gameControllerRoutes";
import type { Game, LaunchCheck } from "../types";
import { ControllerTester } from "./ControllerTester";
import { Modal } from "./Modal";

type Seat = { device: Controller; buttons: number[] };

export function GameCheck({
  game,
  onClose,
  onOptions,
  onEmulator,
}: {
  game: Game;
  onClose: () => void;
  onOptions: () => void;
  onEmulator?: () => void;
}) {
  const [attempt, retry] = useState(0),
    [report, setReport] = useState<{
      rows: LaunchCheck[];
      seats: Seat[];
    } | null>(null);
  const [testing, setTesting] = useState<Seat | null>(null);
  const stop = useCallback(() => setTesting(null), []);
  useEffect(() => {
    let active = true;
    async function inspect() {
      const players = controllers.get().pads.filter((p) => p.connected);
      const support = await api.xboxSupport(game);
      const virtual = game.controller?.mode === "virtual" ||
        players.some((p) => wantsXbox(p,game.controller,support));
      const [system, routes] = await Promise.allSettled([
        api.checkGame(game.id, virtual),
        gameControllerRoutes(() => api.nativeGamepads(), game.controller, "all", support),
      ]);
      if (!active) return;
      const rows: LaunchCheck[] =
        system.status === "fulfilled"
          ? system.value
          : [
              {
                title: "Vérification du PC",
                ok: false,
                detail: String(system.reason),
              },
            ];
      const seats: Seat[] = [];
      if (routes.status === "rejected")
        rows.push({
          title: "Association manette",
          ok: false,
          detail: String(routes.reason),
        });
      else if (routes.value.length) {
        for (const route of routes.value) {
          const device = players.find(
            (p) => p.player === route.player && p.connected,
          );
          rows.push({
            title: `J${route.player} · Xbox virtuelle`,
            ok: !!device,
            detail: device
              ? route.sonyPath ? `${device.name} · entrée PlayStation associée` : `${device.name} · entrée native ${route.source}`
              : "Manette déconnectée.",
          });
          if (device)
            seats.push({
              device,
              buttons: route.buttons,

            });
        }
      } else
        rows.push({
          title: "Entrée directe",
          ok: true,
          detail: "Le jeu gère les périphériques connectés.",
        });
      setReport({ rows, seats });
    }
    void inspect().catch((e) => {
      if (active)
        setReport({
          rows: [
            {
              title: "Vérification indisponible",
              ok: false,
              detail: String(e),
            },
          ],
          seats: [],
        });
    });
    return () => {
      active = false;
    };
  }, [game, attempt]);
  return (
    <Modal
      title="Vérifier ce jeu"
      className="game-check-modal"
      onClose={onClose}
    >
      <p className="check-title">{game.title}</p>
      {!report ? (
        <p>Vérification en cours…</p>
      ) : (
        <>
          <p className="check-summary">{report.rows.every(r=>r.ok)?"Vérifications réussies":"Configuration à corriger"}</p>
          <ul className="launch-checks">
            {report.rows.map((row) => (
              <li key={row.title} data-ok={row.ok}>
                <span aria-label={row.ok ? "Vérifié" : "À corriger"}>
                  {row.ok ? "✓" : "!"}
                </span>
                <div>
                  <strong>{row.title}</strong>
                  <small>{row.detail}</small>
                </div>
              </li>
            ))}
          </ul>
          {report.seats.map((seat) => (
            <button
              className="btn"
              key={seat.device.index}
              onClick={() => {
                if (seat.device.connected) setTesting(seat);
                else {
                  setReport(null);
                  retry((n) => n + 1);
                }
              }}
            >
              Comparer les boutons de J{seat.device.player}
            </button>
          ))}
          <div className="panel-actions">
            <button
              className="btn"
              onClick={() => {
                setReport(null);
                retry((n) => n + 1);
              }}
            >
              Revérifier
            </button>
            {onEmulator && (
              <button className="btn" onClick={onEmulator}>
                Configurer l’émulateur
              </button>
            )}
            <button className="btn accent" onClick={onOptions}>
              Options du jeu
            </button>
          </div>
        </>
      )}
      {testing && (
        <ControllerTester
          device={testing.device}
          mappedButtons={testing.buttons}
          onClose={stop}
        />
      )}
    </Modal>
  );
}
