import {SteamInput} from "./SteamInput";
import {steamId} from "../catalog";
import {book} from "../journal";
import {PerformancePanel} from "./Pulse";
import { SessionSeats } from "./SessionSeats";
import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { LaunchBindings } from "./LaunchBindings";
import { useControllers, type Controller } from "../controllers";
import { controllerModel } from "../controllerIdentity";
import {
  type Closing,
  useClosing,
  chooseDevice,
  useLaunchChoice,
  useRecalledGame,
} from "../gameActions";
import { IconGamepad, IconUsers, IconSettings } from "../icons";
import type { AppCtx } from "../ctx";
import { toast } from "../toast";
import { Modal } from "./Modal";

function LaunchSelection({
  choice,
}: {
  choice: NonNullable<ReturnType<typeof useLaunchChoice>>;
}) {
  const { pads, host } = useControllers();
  const [input, setInput] = useState<Controller | "keyboard">();
  if (input)
    return (
      <LaunchBindings
        game={choice.game}
        ctx={choice.ctx}
        input={input}
        back={() => setInput(undefined)}
      />
    );
  const players = pads.filter((p) => p.connected);
  return (
    <Modal
      title="Choisir le périphérique"
      className="session-modal"
      priority={45}
      onClose={() => chooseDevice()}
    >
      <p className="session-title">{choice.game.title}</p>
      <div className="session-devices">
        <button
          data-nav-initial={!players.length || undefined}
          onClick={() => setInput("keyboard")}
        >
          <span aria-hidden="true" className="session-keyboard">
            ⌨︎
          </span>
          <span>Clavier et souris</span>
        </button>
        {players.map((p) => (
          <button
            key={p.index}
            data-nav-initial={p.index === host || undefined}
            onClick={() => setInput(p)}
          >
            <IconGamepad />
            <span>
              {controllerModel(p.name) === "Manette"
                ? p.name
                : controllerModel(p.name)}
            </span>
            <small>J{p.player}</small>
          </button>
        ))}
        {players.length > 1 && (
          <button onClick={() => chooseDevice("all")}>
            <IconUsers />
            <span>Tous les joueurs</span>
          </button>
        )}
        {choice.game.kind === "emulated" && (
          <button onClick={() => chooseDevice("configured")}>
            <IconSettings />
            <span>Profil actuel de l’émulateur</span>
          </button>
        )}
      </div>
      {steamId(choice.game)&&choice.ctx.currentProfile?.id!=="guest"&&!book(choice.ctx.currentProfile?.id).restricted&&<SteamInput game={choice.game} blocked={false}/>}
      <p className="session-shortcut">
        Appuyez sur PS, Guide Xbox ou Ctrl + Alt + Origine pour passer du jeu à la console et revenir.
        Si le bouton central est réservé, maintenez L1 + R1 + Options ou LB + RB + Menu.
      </p>
    </Modal>
  );
}
export function SessionControls({ ctx }: { ctx: AppCtx }) {
  const choice = useLaunchChoice();
  const recalled = useRecalledGame();
  const closing = useClosing();
  if (choice) return <LaunchSelection key={choice.game.id} choice={choice} />;
  return recalled?<Recalled key={recalled} recalled={recalled} closing={closing} ctx={ctx}/>:null
}
function Recalled({recalled,closing,ctx}:{recalled:string,closing:Closing|null,ctx:AppCtx}){
  const [home,setHome]=useState(false)
  if (home) return (
    <div data-global-nav className="resume-x">
      <button className="btn accent" onClick={() => void invoke("resume_session", {id: recalled}).catch(e => toast.error(String(e)))}>
        <IconGamepad /> Retourner au jeu
      </button>
      <button className="btn secondary" onClick={() => setHome(false)}>Menu du jeu</button>
    </div>
  );
  return (
    <SessionMenu
      key={recalled} home={()=>{void invoke("session_home").then(()=>{ctx.goHome();setHome(true)}).catch(e=>toast.error(String(e)))}}
      id={recalled}
      title={ctx.games.find((g) => g.id === recalled)?.title}
      closing={closing?.id === recalled ? closing : null}
    />
  );
}
function SessionMenu({home,
  id,
  title,
  closing,
}: {
  home:()=>void; id: string;
  title?: string;
  closing: Closing | null;
}) {
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    if (!closing) return;
    const timer = setTimeout(() => setSlow(true), 8500);
    return () => clearTimeout(timer);
  }, [closing]);
  async function act(command: string) {
    if (busy) return;
    setBusy(true);
    try {
      await invoke(command, {
        id,
        ...(command === "force_dolphin" ? { pid: closing?.pid } : {}),
      });
    } catch (error) {
      toast.error(String(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title="Jeu en cours" className="session-modal" priority={50}>
      <p className="session-title">{title}</p>
      <button className="btn accent resume-primary" data-nav-initial disabled={busy}
        onClick={() => void act("resume_session")}>
        <IconGamepad /> Reprendre le jeu
      </button>
      {!closing&&<PerformancePanel id={id} home={home}/>}
      {!closing && <SessionSeats id={id}/>}
      {closing && (
        <p role="status">
          {confirm
            ? "Les données non sauvegardées peuvent être perdues."
            : slow
              ? "Dolphin est toujours ouvert."
              : "Dolphin termine l’émulation…"}
        </p>
      )}
      <div className="session-devices">
        {!closing && (
          <button
            disabled={busy}
            onClick={() => void act("close_session_window")}
          >
            Fermer le jeu
          </button>
        )}
        {closing &&
          slow &&
          (confirm ? (
            <>
              <button onClick={() => setConfirm(false)}>Annuler</button>
              <button disabled={busy} onClick={() => void act("force_dolphin")}>
                Confirmer l’arrêt forcé
              </button>
            </>
          ) : (
            <button onClick={() => setConfirm(true)}>
              Forcer l’arrêt de Dolphin
            </button>
          ))}
      </div>
    </Modal>
  );
}
