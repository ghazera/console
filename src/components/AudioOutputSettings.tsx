import { useEffect, useRef, useState } from "react";
import {
  audioOutput,
  testTone,
  useAudioOutput,
  type AudioOutput,
} from "../audioOutput";
import { toast } from "../toast";
import { SettingChoice, SettingRange } from "./SettingControls";
type OutputDevices = MediaDevices & {
  selectAudioOutput?: () => Promise<MediaDeviceInfo>;
};
export function AudioOutputSettings() {
  const current = useAudioOutput();
  const [outputs, setOutputs] = useState<AudioOutput[]>([]);
  const [volume, setVolume] = useState(30),
    [busy, setBusy] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  const supported = typeof HTMLMediaElement.prototype.setSinkId === "function";
  const refresh = async () => {
    try {
      const devices = await navigator.mediaDevices?.enumerateDevices();
      setOutputs(
        (devices ?? [])
          .filter((d) => d.kind === "audiooutput" && !!d.deviceId && !!d.label)
          .map((d) => ({ id: d.deviceId, label: d.label })),
      );
    } catch {
      toast.error(
        "Les sorties audio ne sont pas accessibles dans cette fenêtre.",
      );
    }
  };
  useEffect(() => {
    const changed = () => {
      void refresh();
    };
    navigator.mediaDevices?.addEventListener("devicechange", changed);
    return () => {
      navigator.mediaDevices?.removeEventListener("devicechange", changed);
      stop.current?.();
    };
  }, []);
  const all = [
    { id: "", label: "Sortie système" },
    ...(current.id ? [current] : []),
    ...outputs,
  ].filter((o, i, a) => a.findIndex((x) => x.id === o.id) === i);
  return (
    <div className="audio-output-settings">
      <h3>Sortie des musiques et du test</h3>
      <p className="muted">
        Une manette USB peut apparaître comme sortie audio. Sélectionnez-la
        uniquement si le système la propose. Les sons de navigation et les jeux
        gardent leur sortie système.
      </p>
      <SettingChoice
        label="Sortie audio"
        value={current.id}
        options={all.map((o) => ({ value: o.id, label: o.label }))}
        onChange={async (id) => {
          await audioOutput.choose(all.find((o) => o.id === id)!);
        }}
      />
      {current.unavailable && (
        <p role="status">
          La sortie choisie n’est plus accessible. Les musiques utilisent la
          sortie système ; choisissez une sortie disponible pour rétablir le
          routage.
        </p>
      )}
      <div className="controller-list">
        <button className="btn" disabled={!supported} onClick={refresh}>
          Actualiser les sorties
        </button>
        {typeof (navigator.mediaDevices as OutputDevices | undefined)
          ?.selectAudioOutput === "function" && (
          <button
            className="btn"
            onClick={async () => {
              try {
                const d = await (navigator.mediaDevices as OutputDevices)
                  .selectAudioOutput!();
                await audioOutput.choose({
                  id: d.deviceId,
                  label: d.label || "Sortie autorisée",
                });
                await refresh();
              } catch {
                toast.error("Sélection audio annulée ou refusée.");
              }
            }}
          >
            Autoriser une sortie audio
          </button>
        )}
      </div>
      {!supported && (
        <p>
          Choix de sortie non disponible ici. Utilisez les réglages audio de
          Windows.
        </p>
      )}
      {supported && !outputs.length && (
        <p className="muted">
          Actualisez la liste. Si la manette n’apparaît pas, son haut-parleur
          n’est pas accessible comme sortie audio dans cette fenêtre. Aucun
          accès au microphone n’est demandé.
        </p>
      )}
      <SettingRange
        label="Volume du son de test"
        value={volume}
        min={0}
        max={60}
        step={5}
        unit=" %"
        onChange={setVolume}
      />
      <button
        className="btn"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          const audio = new Audio(),
            url = URL.createObjectURL(testTone());
          audio.src = url;
          audio.volume = volume / 100;
          const cleanup = () => {
            audio.pause();
            audio.removeAttribute("src");
            URL.revokeObjectURL(url);
            stop.current = null;
            setBusy(false);
          };
          stop.current = cleanup;
          audio.onended = () => {
            cleanup();
            toast.show("Test sonore terminé — vérifiez la sortie entendue.");
          };
          audio.onerror = () => {
            cleanup();
            toast.error("Le test sonore n’a pas pu être lu.");
          };
          try {
            if (current.id && !supported) throw new Error();
            if (supported) await audio.setSinkId(current.id);
            await audio.play();
          } catch {
            cleanup();
            toast.error("Sortie audio indisponible ou lecture refusée.");
          }
        }}
      >
        Tester la sortie audio
      </button>
    </div>
  );
}
