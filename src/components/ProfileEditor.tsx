import { useState } from "react";
import type { Profile } from "../types";
import { OskField } from "../OskField";
import { toast } from "../toast";
import { Modal } from "./Modal";
import { AvatarPicker } from "./PlayerAvatar";

export function ProfileEditor({
  profile,
  onSave,
  onClose,
}: {
  profile: Profile;
  onSave: (p: Profile) => Promise<void>;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(profile);
  const [busy, setBusy] = useState(false);
  const name = draft.name.trim();
  const save = async () => {
    if (busy || !name) return;
    setBusy(true);
    try {
      await onSave({ ...draft, name });
      onClose();
    } catch {
      toast.error("Le profil n’a pas pu être enregistré. Réessayez.");
      setBusy(false);
    }
  };
  return (
    <Modal
      title="Modifier le profil"
      className="profile-editor-modal"
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      <fieldset disabled={busy} className="profile-editor-fields">
        <OskField
          label="Nom du profil"
          value={draft.name}
          maxLength={16}
          onSubmit={(name) => setDraft((p) => ({ ...p, name }))}
        />
        <AvatarPicker
          value={draft.avatar}
          name={draft.name}
          onChange={(avatar) => setDraft((p) => ({ ...p, avatar }))}
        />
      </fieldset>
      {!name && (
        <p role="status">Saisissez un nom pour enregistrer le profil.</p>
      )}
      <div className="panel-actions">
        <button className="btn" disabled={busy} onClick={onClose}>
          Annuler
        </button>
        <button className="btn accent" disabled={busy || !name} onClick={save}>
          Enregistrer
        </button>
      </div>
    </Modal>
  );
}
