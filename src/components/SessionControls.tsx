import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useControllers } from "../controllers";
import { controllerModel } from "../controllerIdentity";
import { chooseDevice, useLaunchChoice, useRecalledGame } from "../gameActions";
import { IconGamepad, IconUsers, IconSettings } from "../icons";
import type { AppCtx } from "../ctx";
import { toast } from "../toast";
import { Modal } from "./Modal";

export function SessionControls({ctx}: {ctx: AppCtx}) {
  const choice = useLaunchChoice();
  const recalled = useRecalledGame();
  const {pads, host} = useControllers();
  const [busy, setBusy] = useState(false);
  if (choice) {
    const players = pads.filter(p => p.connected);
    return <Modal title="Choisir le périphérique" className="session-modal" priority={45} onClose={() => chooseDevice()}>
      <p className="session-title">{choice.game.title}</p>
      <div className="session-devices">
        <button data-nav-initial={!players.length || undefined} onClick={() => chooseDevice("keyboard")}><span aria-hidden="true" className="session-keyboard">⌨︎</span><span>Clavier et souris</span></button>
        {players.map(p => <button key={p.index} data-nav-initial={p.index === host || undefined} onClick={() => chooseDevice(p)}>
          <IconGamepad/><span>{controllerModel(p.name) === "Manette" ? p.name : controllerModel(p.name)}</span><small>J{p.player}</small>
        </button>)}
        {players.length > 1 && <button onClick={() => chooseDevice("all")}><IconUsers/><span>Tous les joueurs</span></button>}
        {choice.game.kind === "emulated" && <button onClick={() => chooseDevice("configured")}><IconSettings/><span>Profil actuel de l’émulateur</span></button>}
      </div>
      <p className="session-shortcut">Rappeler la console en jeu · Ctrl + Alt + Origine ou maintenir L1 + R1 + Options (LB + RB + Menu).</p>
    </Modal>;
  }
  if (!recalled) return null;
  async function act(command: string) {
    if (busy) return;
    setBusy(true);
    try { await invoke(command, {id: recalled}); }
    catch (error) { toast.error(String(error)); }
    finally { setBusy(false); }
  }
  const game = ctx.games.find(g => g.id === recalled);
  return <Modal title="Jeu en cours" className="session-modal" priority={50}>
    <p className="session-title">{game?.title}</p>
    <div className="session-devices">
      <button data-nav-initial disabled={busy} onClick={() => void act("resume_session")}>Reprendre le jeu</button>
      <button disabled={busy} onClick={() => void act("close_session_window")}>Fermer le jeu</button>
    </div>
  </Modal>;
}
