import { useState, useRef, useLayoutEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Modal } from "./Modal";
import { IconGamepad, IconCheck } from "../icons";
import { toast } from "../toast";
import type { Game } from "../types";

type Status = { mode: number; account: number; running: boolean };
const choices = [
  {
    mode: -1,
    label: "Par défaut",
    help: "Suivre les réglages généraux de Steam.",
  },
  {
    mode: 1,
    label: "Activer",
    help: "Utiliser le profil de manette Steam du jeu.",
  },
  {
    mode: 0,
    label: "Désactiver",
    help: "Laisser le jeu gérer les entrées directement.",
  },
];
export function SteamInput({
  game,
  blocked,
}: {
  game: Game;
  blocked: boolean;
}) {
  const [open, setOpen] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const [status, setStatus] = useState<Status | null>(null),
    [desired, choose] = useState<number | null>(null);
  const request = useRef(0);
  const current = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (status) current.current?.focus();
  }, [status]);
  async function load() {
    if (busy) return;
    setOpen(true);
    setStatus(null);
    setError("");
    choose(null);
    const ticket = ++request.current;
    try {
      const s = await invoke<Status>("steam_input", {
        id: game.id,
        properties: false,
        change: null,
      });
      if (!s || ![-1, 0, 1].includes(s.mode) || !s.account)
        throw new Error("Compte Steam indisponible.");
      if (ticket === request.current) {
        setStatus(s);
        choose(s.mode);
      }
    } catch (e) {
      if (ticket === request.current) setError(String(e));
    }
  }
  function close() {
    if (!busy) {
      request.current++;
      setOpen(false);
    }
  }
  async function apply(properties = false) {
    if (busy || (!properties && (!status || desired === null || blocked)))
      return;
    setBusy(true);
    setError("");
    try {
      await invoke("steam_input", {
        id: game.id,
        properties,
        change: properties
          ? null
          : {
              account: status!.account,
              expected: status!.mode,
              mode: desired,
              restart: status!.running,
            },
      });
      if (!properties)
        toast.show(
          "Steam Input · " +
            choices.find((c) => c.mode === desired)?.label +
            " · " +
            game.title,
        );
      setOpen(false);
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button
        className="cinema-action"
        data-nav-id="steam-input"
        onClick={load}
      >
        <IconGamepad /> Steam Input
      </button>
      {open && (
        <Modal
          title="Steam Input"
          priority={48}
          className="cinema-modal steam-input"
          onClose={close}
        >
          <h3>{game.title}</h3>
          {status && (
            <>
              <p>
                Compte Steam n° {status.account} ·{" "}
                {["Par défaut", "Désactivé", "Activé"][status.mode + 1]} pour ce
                jeu
              </p>
              <div className="cinema-choices">
                {choices.map((c) => (
                  <button
                    key={c.mode}
                    ref={c.mode === status.mode ? current : null}
                    data-nav-initial={status.mode === c.mode || undefined}
                    aria-pressed={desired === c.mode}
                    aria-label={c.label}
                    onClick={() => !busy && choose(c.mode)}
                  >
                    <span>
                      <strong>{c.label}</strong>
                      <small>{c.help}</small>
                    </span>
                    {desired === c.mode && <IconCheck />}
                  </button>
                ))}
              </div>
              {blocked ? (
                <p>Terminez la partie avant de modifier ce réglage.</p>
              ) : status.running ? (
                <p>
                  Enregistrez vos parties et fermez les jeux avant de redémarrer
                  Steam. Les téléchargements seront interrompus pendant le
                  redémarrage.
                </p>
              ) : (
                <p>Le changement sera repris au prochain lancement de Steam.</p>
              )}
              {game.controller?.mode === "virtual" && desired === 1 && (
                <p>
                  Si les boutons répondent deux fois, choisissez « Entrée
                  directe » dans les options du jeu.
                </p>
              )}
            </>
          )}
          {!status && !error && <p>Lecture des réglages de Steam…</p>}
          {error && <p role="alert">{error}</p>}
          <div className="panel-actions">
            <button className="btn" onClick={load}>
              Actualiser
            </button>
            <button className="btn" onClick={() => apply(true)}>
              Propriétés Steam
            </button>
            {status && !blocked && (
              <button
                className="btn accent"
                disabled={busy || desired === status.mode || !!error}
                onClick={() => apply()}
              >
                {busy
                  ? "Application…"
                  : status.running
                    ? "Redémarrer Steam et appliquer"
                    : "Appliquer"}
              </button>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
