import { useRef, useState } from "react";
import { IconFolder, IconPlay, IconTrash } from "../icons";
import { importSongs, removeSong, selectSong, usePlaying, useSongs, type Song } from "../musicLibrary";
import { preferences, usePreferences } from "../preferences";
import { toast } from "../toast";
import { Modal } from "./Modal";
import { SettingChoice, SettingRow } from "./SettingControls";

export function PersonalMusic() {
  const prefs = usePreferences();
  const songs = useSongs();
  const playing = usePlaying();
  const [open, setOpen] = useState(false);
  const [removing, setRemoving] = useState<Song | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const pendingMode = useRef<typeof prefs.musicSource | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const openPicker = () => {
    if (busy || !input.current) return;
    try {
      if (input.current.showPicker) input.current.showPicker();
      else input.current.click();
    } catch {
      setMessage("Pour ouvrir le sélecteur de fichiers, cliquez sur Ajouter ou utilisez la touche Entrée.");
    }
  };
  const importFiles = async (files: File[]) => {
    if (!files.length) return;
    setBusy(true);
    try {
      const count = await importSongs(files);
      if (count && pendingMode.current) {
        preferences.set({musicSource: pendingMode.current});
        pendingMode.current = null;
      }
      const skipped = count < files.length ? " Doublons ou formats non pris en charge ignorés." : "";
      setMessage(count ? `${count} morceau${count > 1 ? "x ajoutés" : " ajouté"}.${skipped}` :
        "Aucun ajout. Vérifiez le format et les doublons.");
    } catch {
      setMessage("Import impossible. Vérifiez l’espace disponible sur cet appareil.");
    } finally { setBusy(false); }
  };
  const play = (id?: string) => {
    try {
      preferences.set({ musicEnabled: true, ...(id && prefs.musicSource === "console" ? {musicSource:"personal"} : {}) });
      selectSong(id);
    } catch { toast.error("Impossible de mémoriser le choix musical."); }
  };
  return <>
    <SettingRow label="Mes morceaux" value={songs.length ? `${songs.length} titre${songs.length > 1 ? "s" : ""}` : "Importer"}
      onClick={() => {pendingMode.current = null; setMessage(""); setOpen(true);}} />
    <SettingChoice label="Source musicale" value={prefs.musicSource} options={[
      {value:"console", label:"Xeeron", description:"Les musiques intégrées de l’accueil et de la veille."},
      {value:"personal", label:"Mes morceaux", description:"Uniquement les titres importés sur cet appareil."},
      {value:"mixed", label:"Mixte", description:"Alterner vos morceaux et les musiques de Xeeron."},
    ]} onChange={musicSource => {
      if (musicSource !== "console" && !songs.length) {
        pendingMode.current = musicSource;
        setMessage("Ajoutez un fichier pour activer le mode choisi.");
        setOpen(true);
        return;
      }
      preferences.set({musicSource});
    }}/>
    {prefs.musicSource !== "console" && (prefs.musicSource === "mixed" || songs.length > 1) && <SettingRow label="Morceau suivant" note={playing?.title || "Aucun morceau en cours"} disabled={!playing} value="Passer" onClick={() => play()} />}
    {open && <Modal title="Mes morceaux" className="songs-modal" onClose={() => { if (!busy) setOpen(false); }}>
      <p className="muted">Choisissez un ou plusieurs fichiers audio. Xeeron conserve une copie locale pour l’accueil et la veille.</p>
      <input hidden ref={input} type="file" multiple accept=".mp3,.wav,.flac,.ogg,.opus,.m4a,.aac,.webm"
        onChange={e => {
          const files = Array.from(e.currentTarget.files ?? []);
          e.currentTarget.value = "";
          void importFiles(files);
        }}/>
      <button className="btn accent import-songs" data-nav-initial aria-disabled={busy} onClick={openPicker}><IconFolder /> Ajouter des morceaux</button>
      <p role="status">{busy ? "Enregistrement…" : message || "MP3, WAV, FLAC, M4A, AAC, OGG, Opus ou WebM selon l’appareil."}</p>
      {songs.length > 0 && <p className="muted">Sélectionnez un titre pour l’écouter et activer la lecture de vos morceaux.</p>}
      <div className="song-list" data-scroll>
        {songs.map(song => <div key={song.id}>
          <button className="song-play" aria-current={song.id === playing?.id || undefined} aria-label={`Lire ${song.title}`} title={song.file.name} onClick={() => play(song.id)}>
            <IconPlay/><span>{song.title}</span><small>{song.file.name.split(".").pop()?.toUpperCase()}</small>
          </button>
          <button className="icon-btn" disabled={busy} aria-label={`Retirer ${song.title}`} onClick={() => setRemoving(song)}><IconTrash /></button>
        </div>)}
      </div>
      <div className="panel-actions"><button className="btn" onClick={() => setOpen(false)} disabled={busy}>Terminer</button></div>
      {removing && <Modal title="Retirer ce morceau ?" priority={30} onClose={() => { if (!busy) setRemoving(null); }}>
        <p>Le fichier original de « {removing.title} » restera sur votre appareil.
          {songs.length === 1 && prefs.musicSource !== "console" && " Xeeron reprendra ses musiques intégrées."}</p>
        <div className="panel-actions">
          <button className="btn" data-nav-initial disabled={busy} onClick={() => setRemoving(null)}>Annuler</button>
          <button className="btn danger-btn" disabled={busy} onClick={async () => {
            setBusy(true);
            try {
              await removeSong(removing.id);
              if (songs.length === 1) preferences.set({musicSource:"console"});
              setMessage("Morceau retiré de Xeeron.");
              setRemoving(null);
            } catch { toast.error("Impossible de retirer le morceau."); }
            finally { setBusy(false); }
          }}>Retirer</button>
        </div>
      </Modal>}
    </Modal>}
  </>;
}
