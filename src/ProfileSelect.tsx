import { Xeeron } from "./components/Xeeron";
import { useState, type ReactNode, type CSSProperties } from "react";
import type { Profile } from "./types";
import { AvatarMark, AvatarPicker } from "./components/PlayerAvatar";
import { AVATAR_COLORS, avatarGradient } from "./avatars";
import { IconPlus } from "./icons";
import { OnscreenKeyboard } from "./OnscreenKeyboard";
import { Modal } from "./components/Modal";
import { toast } from "./toast";

interface Props {
  profiles: Profile[];
  activeId?: string;
  confirmGlyph: ReactNode;
  backGlyph: ReactNode;
  seat?: {player:number;host:boolean;color:string};
  title: string;
  subtitle: string;
  onSelect: (id: string) => Promise<void>;
  onCreate: (name: string, avatar: number) => Promise<void>;
  onCancel?: () => void;
}
export function ProfileSelect({
  profiles,
  activeId,
  confirmGlyph,
  backGlyph,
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
  const [avatar, setAvatar] = useState(32);
  const [spotlight, setSpotlight] = useState(profiles[0]?.avatar ?? avatar);
  const tint = AVATAR_COLORS[(mode === "grid" ? spotlight : avatar) % 16]?.[0];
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
      className={`profile-modal profile-${mode}-mode`}
      priority={30}
      restoreFocus={!!onCancel}
      onClose={onCancel}
      onAction={(a) => {
        if (a === "back" && mode !== "grid") {
          if (mode === "name") setMode("color");
          else if (profiles.length) setMode("grid");
          return true;
        }
      }}
    >
      <div className="profile-sky" aria-hidden="true" style={{"--tint": tint} as CSSProperties}>
        <i/><i/><i/>
      </div>
      {mode === "grid" && <div className="profile-signature"><Xeeron /></div>}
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
              aria-current={p.id === activeId ? "true" : undefined}
              onFocus={() => setSpotlight(p.avatar)}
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
          {!seat&&<button className="profile-card" disabled={busy} onClick={()=>run(()=>onSelect("guest"))}><span className="profile-avatar-big" style={{background:avatarGradient(4)}}><AvatarMark value={4} name="Invité"/></span><span className="profile-name">Invité</span></button>}
          <button className="profile-card add" disabled={busy} onFocus={() => setSpotlight(8)} onClick={() => setMode("color")}>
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
      {mode !== "name" && <div className="profile-legend">
        <span>{confirmGlyph} Sélectionner</span>
        {(onCancel || (profiles.length > 0 && mode === "color")) && <span>{backGlyph} Retour</span>}
      </div>}
      {busy && (
        <p role="status" className="muted">
          Ouverture de votre espace…
        </p>
      )}
    </Modal>
  );
}
