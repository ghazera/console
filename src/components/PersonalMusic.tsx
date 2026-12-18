import { useRef, useState } from "react";
import { IconFolder, IconStar, IconPlay, IconTrash } from "../icons";
import { importSongs, removeSong, useSongs, type Song } from "../musicLibrary";
import { preferences, usePreferences } from "../preferences";
import { toast } from "../toast";
import { Modal } from "./Modal";
import { StudioArt } from "./StudioArt";
import { SettingChoice, SettingRow } from "./SettingControls";

export function PersonalMusic() {
  const prefs = usePreferences();
  const songs = useSongs();
  const first = songs.find(song => song.id === prefs.saverFirstTrack) ?? songs[0];
  const mode = prefs.saverMusicSource;
  const [open, setOpen] = useState(false);
  const [removing, setRemoving] = useState<Song | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const pendingMode = useRef<typeof prefs.saverMusicSource | null>(null);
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
      if (count && (pendingMode.current || !songs.length)) {
        preferences.set({saverMusicSource: pendingMode.current ?? "personal"});
        pendingMode.current = null;
      }
      const skipped = count < files.length ? " Doublons ou formats non pris en charge ignorés." : "";
      setMessage(count ? `${count} morceau${count > 1 ? "x ajoutés" : " ajouté"}.${skipped}` :
        "Aucun ajout. Vérifiez le format et les doublons.");
    } catch {
      setMessage("Import impossible. Vérifiez l’espace disponible sur cet appareil.");
    } finally { setBusy(false); }
  };
  const startWith = (song: Song) => {
    try {
      preferences.set({saverFirstTrack: song.id, saverMusicSource: mode === "console" ? "personal" : mode});
      setMessage("La veille commencera par « " + song.title + " ».");
    } catch { toast.error("Impossible de mémoriser le choix musical."); }
  };
  return <section className="night-music" aria-label="Musique de veille">
    <div className="night-mast" data-art="music">
      <StudioArt kind="music"/>
      <h3>Musique de veille</h3>
      <p>{!prefs.musicEnabled ? "La musique est désactivée dans Musique & audio." :
        !prefs.saverMusicVolume ? "Le volume de veille est à zéro." :
        mode !== "console" && first ? "En premier · " + first.title : "Deux pistes originales de Xeeron"}</p>
      <small>L’accueil garde son thème Xeeron.</small>
    </div>
    <SettingRow label="Mes morceaux" value={songs.length ? songs.length + (songs.length > 1 ? " titres" : " titre") : "Importer"}
      onClick={() => {pendingMode.current = null; setMessage(""); setOpen(true);}} />
    <SettingChoice label="Source musicale" value={mode} options={[
      {value:"console", label:"Xeeron", description:"Les deux pistes de veille intégrées."},
      {value:"personal", label:"Mes morceaux", description:"Votre sélection locale en boucle."},
      {value:"mixed", label:"Mixte", description:"Un titre personnel, puis une piste de veille Xeeron."},
    ]} onChange={source => {
      if (source !== "console" && !songs.length) {
        pendingMode.current = source;
        setMessage("Ajoutez un fichier pour activer le mode choisi.");
        setOpen(true);
        return;
      }
      preferences.set({saverMusicSource:source});
    }}/>
    <SettingChoice label="Minuterie musicale" value={prefs.saverMusicTimer}
      options={[0,15,30,60,90].map(value => ({
        value, label:value ? value+" min" : "Sans limite",
        description:value ? "Le décor reste affiché après le fondu." : "Musique jusqu’au réveil.",
      }))}
      onChange={saverMusicTimer => preferences.set({saverMusicTimer})}/>
    <SettingRow label="Écouter en veille" value={<IconPlay/>}
      disabled={!prefs.musicEnabled || prefs.saverMusicVolume === 0}
      onClick={() => window.dispatchEvent(new Event("homeconsole:saver-preview"))}/>
    {open && <Modal title="Mes morceaux de veille" className="songs-modal" onClose={() => { if (!busy) setOpen(false); }}>
      <p className="muted">Importez vos fichiers sur ce PC. Ils seront joués uniquement en veille.</p>
      <input hidden ref={input} type="file" multiple accept=".mp3,.wav,.flac,.ogg,.opus,.m4a,.aac,.webm"
        onChange={e => {
          const files = Array.from(e.currentTarget.files ?? []);
          e.currentTarget.value = "";
          void importFiles(files);
        }}/>
      <button className="btn accent import-songs" data-nav-initial aria-disabled={busy} onClick={openPicker}><IconFolder /> Ajouter des morceaux</button>
      <p role="status">{busy ? "Enregistrement…" : message || "MP3, WAV, FLAC, M4A, AAC, OGG, Opus ou WebM selon l’appareil."}</p>
      {songs.length > 0 && <p className="muted">Choisissez le premier titre. Les suivants défileront par ordre alphabétique.</p>}
      <div className="song-list" data-scroll>
        {songs.map((song, index) => <div key={song.id}>
          <button className="song-play" aria-pressed={mode !== "console" && first?.id === song.id} aria-label={`Commencer par ${song.title}`} title={song.file.name} onClick={() => startWith(song)}>
            <span className="song-index">{String(index+1).padStart(2,"0")}</span>
            <span>{song.title}</span>
            {mode !== "console" && first?.id === song.id && <b><IconStar/> En premier</b>}<small>{song.file.name.split(".").pop()?.toUpperCase()}</small>
          </button>
          <button className="icon-btn" disabled={busy} aria-label={`Retirer ${song.title}`} onClick={() => setRemoving(song)}><IconTrash /></button>
        </div>)}
      </div>
      <div className="panel-actions"><button className="btn" onClick={() => setOpen(false)} disabled={busy}>Terminer</button></div>
      {removing && <Modal title="Retirer ce morceau ?" priority={30} onClose={() => { if (!busy) setRemoving(null); }}>
        <p>Le fichier original de « {removing.title} » restera sur votre appareil.
          {songs.length === 1 && mode !== "console" && " Xeeron reprendra ses musiques intégrées."}</p>
        <div className="panel-actions">
          <button className="btn" data-nav-initial disabled={busy} onClick={() => setRemoving(null)}>Annuler</button>
          <button className="btn danger-btn" disabled={busy} onClick={async () => {
            setBusy(true);
            try {
              await removeSong(removing.id);
              if (songs.length === 1) preferences.set({saverMusicSource:"console", saverFirstTrack:""});
              else if (prefs.saverFirstTrack === removing.id) preferences.set({saverFirstTrack:""});
              setMessage("Morceau retiré de Xeeron.");
              setRemoving(null);
            } catch { toast.error("Impossible de retirer le morceau."); }
            finally { setBusy(false); }
          }}>Retirer</button>
        </div>
      </Modal>}
    </Modal>}
  </section>;
}
