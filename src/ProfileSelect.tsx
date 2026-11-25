import { useState } from "react";
import type { Profile } from "./types";
import { AvatarMark, AvatarPicker } from "./components/PlayerAvatar";
import { avatarGradient } from "./avatars";
import { IconPlus } from "./icons";
import { OnscreenKeyboard } from "./OnscreenKeyboard";
import { Modal } from "./components/Modal";
import { toast } from "./toast";

interface Props {
  profiles: Profile[];
  seat?: {player:number;host:boolean;color:string};
  title: string;
  subtitle: string;
  onSelect: (id: string) => Promise<void>;
  onCreate: (name: string, avatar: number) => Promise<void>;
  onCancel?: () => void;
}
export function ProfileSelect({
  profiles,
  seat,
  title,
  subtitle,
  onSelect,
  onCreate,
  onCancel,
}: Props) {
  const [mode, setMode] = useState<"grid" | "color" | "name">(
    profiles.length ? "grid" : "color",
  );
  const [avatar, setAvatar] = useState(0);
  const [busy, setBusy] = useState(false);
  const run = async (fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    try {
      await fn();
    } catch {
      toast.error("Le profil n’a pas pu être enregistré. Réessayez.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal
      title={
        mode === "color"
          ? "Personnaliser le profil"
          : mode === "name"
            ? "Nom du profil"
            : title
      }
      className="profile-modal"
      priority={30}
      restoreFocus={!!onCancel}
      onClose={onCancel}
      onAction={(a) => {
        if (a === "back" && mode !== "grid") {
          setMode("grid");
          return true;
        }
      }}
    >
      {seat && <div className="profile-seat" style={{borderColor:seat.color}}>
        <strong>Joueur {seat.player}</strong>{seat.host && <span>Hôte</span>}
      </div>}
      {subtitle && <p className="profile-kicker">{subtitle}</p>}
      {mode === "grid" && (
        <div className={`profile-grid ${busy ? "busy" : ""}`}>
          {profiles.map((p) => (
            <button
              key={p.id}
              className="profile-card"
              data-nav-id={p.id}
              disabled={busy}
              onClick={() => run(() => onSelect(p.id))}
            >
              <span
                className="profile-avatar-big"
                style={{ background: avatarGradient(p.avatar) }}
              >
                <AvatarMark value={p.avatar} name={p.name}/>
              </span>
              <span className="profile-name">{p.name}</span>
            </button>
          ))}
          <button className="profile-card add" onClick={() => setMode("color")}>
            <span className="profile-avatar-big add">
              <IconPlus size={32} />
            </span>
            <span className="profile-name">Nouveau profil</span>
          </button>
        </div>
      )}
      {mode === "color" && (
        <div className="profile-color-step">
          <AvatarPicker value={avatar} onChange={setAvatar} name=""/>
          <button className="btn accent" onClick={() => setMode("name")}>
            Continuer →
          </button>
        </div>
      )}
      {mode === "name" && (
        <OnscreenKeyboard
          variant="embedded"
          title="Nom du profil"
          value=""
          maxLength={16}
          onSubmit={(v) => {
            if (v.trim()) run(() => onCreate(v, avatar));
            else toast.error("Choisissez un nom pour votre profil.");
          }}
          onCancel={() => setMode("color")}
        />
      )}
      {busy && (
        <p role="status" className="muted">
          Ouverture de votre espace…
        </p>
      )}
    </Modal>
  );
}
