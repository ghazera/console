import { useState } from "react";
import type { Profile } from "./types";
import { AVATAR_COLORS, avatarGradient } from "./avatars";
import { IconPlus } from "./icons";
import { OnscreenKeyboard } from "./OnscreenKeyboard";
import { Modal } from "./components/Modal";
import { toast } from "./toast";

interface Props {
  profiles: Profile[];
  title: string;
  subtitle: string;
  onSelect: (id: string) => Promise<void>;
  onCreate: (name: string, avatar: number) => Promise<void>;
  onCancel?: () => void;
}
export function ProfileSelect({
  profiles,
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
          ? "Votre couleur, votre univers."
          : mode === "name"
            ? "Comment vous appelle-t-on ?"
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
      <p className="profile-kicker">{subtitle}</p>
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
                {p.name.charAt(0).toUpperCase() || "?"}
              </span>
              <span className="profile-name">{p.name}</span>
              <span className="profile-caption">C’est parti</span>
            </button>
          ))}
          <button className="profile-card add" onClick={() => setMode("color")}>
            <span className="profile-avatar-big add">
              <IconPlus size={32} />
            </span>
            <span className="profile-name">Nouveau profil</span>
            <span className="profile-caption">Un espace à vous</span>
          </button>
        </div>
      )}
      {mode === "color" && (
        <div className="profile-color-step">
          <div
            className="profile-avatar-big"
            style={{ background: avatarGradient(avatar) }}
          >
            ?
          </div>
          <div className="avatar-picker">
            {AVATAR_COLORS.map((_, i) => (
              <button
                aria-label={`Couleur ${i + 1}`}
                aria-pressed={avatar === i}
                className={`avatar-dot ${avatar === i ? "sel" : ""}`}
                style={{ background: avatarGradient(i) }}
                key={i}
                onClick={() => setAvatar(i)}
              />
            ))}
          </div>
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
