import { useEffect, useRef, useState } from "react";
import { useSystem, patch } from "../journal";
import { useSongs } from "../musicLibrary";
import { saverThemes } from "../saverThemes";
import { useMedia } from "../sceneMedia";
import { FileSetting, Switch } from "../pages/Customize";
import { OskField } from "../OskField";
import { SettingChoice, SettingRow } from "./SettingControls";
import { usePreferences } from "../preferences";
import { toast } from "../toast";

function toggle<T>(values: T[], v: T) {
  return values.includes(v) ? values.filter((i) => i !== v) : [...values, v];
}
export function DreamOptions() {
  const s = useSystem(),
    p = usePreferences(),
    songs = useSongs(),
    list = s.lists.find((l) => l.id === s.playlist);
  const [edit, show] = useState(false);
  return (
    <>
      <SettingChoice
        label="Position de l’horloge"
        value={s.clock}
        options={["default", "top", "center", "right", "bottom"].map(
          (value, i) => ({
            value,
            label: ["À gauche", "En haut", "Centrée", "À droite", "En bas"][i],
          }),
        )}
        onChange={(clock) => patch({ clock })}
      />
      <FileSetting kind="video" />
      <Switch
        name="weather"
        label="Météo selon l’heure"
        note="Brume matinale, lumière du jour, pluie du soir et neige nocturne simulées à l’heure locale"
      />
      <Switch name="spectrum" label="Visualiseur de fréquences" />
      {p.saverRotate && (
        <>
          <SettingRow
            label="Décors en rotation"
            value={edit ? "Terminé" : s.rotation.length || "Tous"}
            onClick={() => show(!edit)}
          />
          {edit &&
            saverThemes.map((v, i) => (
              <SettingRow
                key={i}
                label={v.name}
                value={
                  !s.rotation.length || s.rotation.includes(i)
                    ? "Inclus"
                    : "Exclu"
                }
                onClick={() =>
                  patch({
                    rotation: toggle(
                      s.rotation.length
                        ? s.rotation
                        : saverThemes.map((_, j) => j),
                      i,
                    ),
                  })
                }
              />
            ))}
        </>
      )}
      <h3>Playlists de veille</h3>
      <p>
        Pour écouter vos listes, choisissez « Mes morceaux » ou le mode mixte
        dans les réglages de musique de veille.
      </p>
      <OskField
        label="Créer une playlist"
        value=""
        maxLength={36}
        placeholder="Nom de la playlist"
        onSubmit={(name) => {
          if (name.trim()) {
            const id = crypto.randomUUID();
            patch({ lists: [...s.lists, { name, id, ids: [] }], playlist: id });
          }
        }}
      />
      {!!s.lists.length && (
        <SettingChoice
          label="Playlist active"
          value={s.playlist}
          options={[
            { label: "Tous mes morceaux", value: "" },
            ...s.lists.map((l) => ({ label: l.name, value: l.id })),
          ]}
          onChange={(playlist) => patch({ playlist })}
        />
      )}
      {list && (
        <>
          {!songs.length && <p>Importez des titres dans Mes morceaux.</p>}
          {songs.map((song) => (
            <SettingRow
              key={song.id}
              label={song.title}
              value={list.ids.includes(song.id) ? "Inclus" : "Ajouter"}
              onClick={() =>
                patch({
                  lists: s.lists.map((l) =>
                    l === list ? { ...l, ids: toggle(l.ids, song.id) } : l,
                  ),
                })
              }
            />
          ))}
          <SettingRow
            label="Retirer la playlist"
            note="Les morceaux restent disponibles"
            value={list.name}
            onClick={() =>
              patch({ lists: s.lists.filter((l) => l !== list), playlist: "" })
            }
          />
        </>
      )}
    </>
  );
}
export function DreamVideo() {
  const url = useMedia("video");
  return url ? (
    <video
      className="sleep-video"
      autoPlay
      muted
      loop
      playsInline
      src={url}
      onError={() => {
        patch({ video: false });
        toast.error("Vidéo illisible");
      }}
    />
  ) : null;
}
export function Spectrum({ audio }: { audio: HTMLAudioElement }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current?.getContext("2d");
    if (!canvas) return;
    const source = audio as HTMLAudioElement & {
      captureStream?: () => MediaStream;
    };
    if (!source.captureStream || !window.AudioContext) {
      toast.show("Visualiseur indisponible sur cet appareil");
      return;
    }
    let stream: MediaStream;
    try {
      stream = source.captureStream();
    } catch {
      toast.show("Fréquences indisponibles pour ce morceau");
      return;
    }
    const ctx = new AudioContext();
    let frame = 0,
      node: MediaStreamAudioSourceNode | undefined;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    const bins = new Uint8Array(analyser.frequencyBinCount);
    function measure() {
      if (!canvas) return;
      analyser.getByteFrequencyData(bins);
      canvas.clearRect(0, 0, 800, 150);
      for (let i = 0; i < 64; i++) {
        const a = Math.floor(2 * Math.pow(400, i / 64)),
          b = Math.ceil(2 * Math.pow(400, (i + 1) / 64));
        let peak = 0;
        for (let j = a; j < b; j++) peak = Math.max(peak, bins[j]);
        canvas.fillStyle = "rgba(212,248,255,.79)";
        canvas.fillRect(i * 12.5, 150, 8, -peak * 0.56);
      }
      frame = requestAnimationFrame(measure);
    }
    function connect() {
      if (!stream.getAudioTracks().length) return;
      node?.disconnect();
      node = ctx.createMediaStreamSource(stream);
      node.connect(analyser);
      void ctx.resume();
    }
    connect();
    stream.addEventListener("addtrack", connect);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      stream.removeEventListener("addtrack", connect);
      node?.disconnect();
      stream.getTracks().forEach((t) => t.stop());
      void ctx.close();
    };
  }, [audio]);
  return (
    <canvas
      aria-hidden
      className="spectrum"
      ref={ref}
      width={800}
      height={150}
    />
  );
}
