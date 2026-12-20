import { useEffect, useRef, useState } from "react";
import { ConsolePalette } from "../components/ConsolePalette";
import {
  SettingChoice,
  SettingRange,
  SettingRow,
} from "../components/SettingControls";
import { preferences, usePreferences } from "../preferences";
import {
  book,
  manualOrder,
  patch,
  record,
  useSystem,
  system,
} from "../journal";
import type { AppCtx } from "../ctx";
import { toast } from "../toast";

import { mediaFile, useMedia } from "../sceneMedia";
export function FileSetting({ kind }: { kind: "wallpaper" | "video" }) {
  const input = useRef<HTMLInputElement>(null);
  const active = useSystem()[kind],
    video = kind === "video";
  return (
    <>
      <input
        type="file"
        hidden
        ref={input}
        accept={
          video ? "video/mp4,video/webm" : "image/jpeg,image/png,image/webp"
        }
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          try {
            if (
              video &&
              !document.createElement("video").canPlayType(file.type)
            )
              throw Error();
            if (!video) (await createImageBitmap(file)).close();
            await mediaFile(kind, file);
            patch({ [kind]: true });
            window.dispatchEvent(new Event("xeeron:media"));
          } catch {
            toast.error(
              "Import impossible. Vérifiez le format et l’espace disponible.",
            );
          }
        }}
      />
      <SettingRow
        label={video ? "Vidéo de veille" : "Fond d’écran"}
        note={video ? "MP4 ou WebM en boucle, sans son" : "JPEG, PNG ou WebP"}
        value={active ? "Remplacer" : "Importer"}
        onClick={() => input.current?.click()}
      />
      {active && (
        <SettingRow
          label={video ? "Revenir aux scènes" : "Revenir au fond animé"}
          value="Retirer le fichier"
          onClick={() =>
            void mediaFile(kind, null)
              .then(() => patch({ [kind]: false }))
              .catch(() => toast.error("Suppression impossible"))
          }
        />
      )}
    </>
  );
}
const matrices = [
  "0.62 0.38 0 0 0 0.18 0.82 0 0 0 -0.15 0.15 1 0 0",
  "0.94 0.06 0 0 0 0.42 0.58 0 0 0 -0.4 0.4 1 0 0",
  "1 0.18 -0.18 0 0 0 0.88 0.12 0 0 0 0.38 0.62 0 0",
];
export function Display() {
  const s = useSystem(),
    wall = useMedia("wallpaper");
  const filter = ["protan", "deutan", "tritan"].indexOf(s.vision);
  useEffect(() => {
    const root = document.documentElement;
    Object.assign(root.dataset, {
      skin: s.theme,
      soft: String(s.soft),
      contrast: String(s.contrast),
    });
    root.style.setProperty("--ring", s.ring + "px");
    root.style.setProperty(
      "--focus",
      s.focus === "auto" ? "var(--accent)" : s.focus,
    );
    root.style.setProperty("--scale", String(s.scale / 100));
    root.style.setProperty("--margin", s.margin + "vmin");
    root.style.setProperty("--wall", wall ? 'url("' + wall + '")' : "none");
    root.dataset.wall = String(!!wall);
    document.body.style.filter = filter < 0 ? "" : "url(#vision)";
  }, [s, wall, filter]);
  useEffect(() => {
    if (!s.speech || !window.speechSynthesis) return;
    function read(event: FocusEvent) {
      const el = event.target as HTMLElement;
      const text = el.getAttribute("aria-label") || el.innerText || el.title;
      if (!text) return;
      speechSynthesis.cancel();
      const voice = new SpeechSynthesisUtterance(text);
      voice.lang = "fr-FR";
      speechSynthesis.speak(voice);
    }
    document.addEventListener("focusin", read);
    return () => {
      document.removeEventListener("focusin", read);
      speechSynthesis.cancel();
    };
  }, [s.speech]);
  useEffect(() => {
    function rate(e?: Event) {
      const el = e?.target as HTMLElement | undefined;
      for (const a of el?.getAnimations?.() ?? document.getAnimations())
        if (a instanceof CSSAnimation || a instanceof CSSTransition)
          a.playbackRate = s.speed / 100;
    }
    rate();
    document.addEventListener("animationstart", rate);
    document.addEventListener("transitionrun", rate);
    return () => {
      document.removeEventListener("animationstart", rate);
      document.removeEventListener("transitionrun", rate);
    };
  }, [s.speed]);
  return (
    <svg width="0" height="0" style={{ position: "absolute" }}>
      <defs>
        <filter id="vision" colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values={(matrices[filter] ?? matrices[0]) + " 0 0 0 1 0"}
          />
        </filter>
      </defs>
    </svg>
  );
}
function Switch({
  name,
  label,
  note,
}: {
  name:
    "speech" | "contrast" | "soft" | "single" | "hold" | "weather" | "spectrum";
  label: string;
  note?: string;
}) {
  const value = useSystem()[name];
  return (
    <SettingRow
      label={label}
      note={note}
      value={value ? "Activé" : "Désactivé"}
      onClick={() => patch({ [name]: !value })}
    />
  );
}
export { Switch };
function Speed() {
  return (
    <SettingRange
      label="Vitesse des animations"
      value={system().speed}
      min={50}
      max={175}
      step={25}
      unit=" %"
      onChange={(speed) => patch({ speed })}
    />
  );
}
export function Accessibility() {
  const s = useSystem();
  return (
    <div className="settings-content">
      <SettingRange
        label="Taille du texte"
        value={s.scale}
        min={90}
        max={135}
        step={5}
        unit=" %"
        onChange={(scale) => patch({ scale })}
      />
      <SettingChoice
        label="Daltonisme"
        value={s.vision}
        options={["normal", "protan", "deutan", "tritan"].map((value, i) => ({
          value,
          label: ["Standard", "Protanopie", "Deutéranopie", "Tritanopie"][i],
        }))}
        onChange={(vision) => patch({ vision })}
      />
      <Switch name="contrast" label="Contraste renforcé" />
      <SettingRange
        label="Épaisseur du cadre"
        value={s.ring}
        min={2}
        max={8}
        step={1}
        unit=" px"
        onChange={(ring) => patch({ ring })}
      />
      <SettingChoice
        label="Couleur du cadre"
        value={s.focus}
        options={["auto", "#fff", "#ffd235", "#45f6ff", "#ff91cc"].map(
          (value, i) => ({
            value,
            label: ["Palette", "Blanc", "Jaune", "Cyan", "Rose"][i],
          }),
        )}
        onChange={(focus) => patch({ focus })}
      />
      <Switch
        name="speech"
        label="Lecture vocale des menus"
        note={
          window.speechSynthesis
            ? "Voix française du système"
            : "Synthèse vocale indisponible sur cet appareil"
        }
      />
      <Switch name="soft" label="Réduire les lumières et le flou" />
      <Speed />
      <Switch
        name="single"
        label="Navigation à une main"
        note="L2 / LT valide et L1 / LB revient en arrière"
      />
      <Switch
        name="hold"
        label="Maintenir pour confirmer"
        note="Maintenir 600 ms à la manette ou au clavier"
      />
      <SettingRange
        label="Marges du téléviseur"
        value={s.margin}
        min={0}
        max={6}
        step={1}
        unit=" %"
        onChange={(margin) => patch({ margin })}
      />
      <h3>Sons individuels</h3>
      {[
        "nav",
        "confirm",
        "back",
        "tab",
        "open",
        "launch",
        "toggle",
        "danger",
        "home",
        "saverEnter",
        "saverExit",
      ].map((cue, i) => (
        <SettingRange
          key={cue}
          label={
            [
              "Déplacement",
              "Confirmation",
              "Retour",
              "Onglet",
              "Ouverture",
              "Lancement",
              "Interrupteur",
              "Avertissement",
              "Accueil",
              "Mise en veille",
              "Réveil",
            ][i]
          }
          value={s.levels[cue] ?? 100}
          min={0}
          max={100}
          step={10}
          unit=" %"
          onChange={(v) => patch({ levels: { ...s.levels, [cue]: v } })}
        />
      ))}
    </div>
  );
}
export function Customize({ ctx }: { ctx: AppCtx }) {
  const s = useSystem(),
    p = usePreferences(),
    id = ctx.currentProfile!.id,
    b = book(id);
  const [picked, pick] = useState("");
  const names: Record<string, string> = {
    recent: "Lancés récemment",
    favorites: "Favoris",
    collection: "Mes jeux",
  };
  const games = manualOrder(ctx.games, b.order);
  function order(key: "rows" | "order", ids: string[]) {
    return ids.map((v) => (
      <button
        key={v}
        data-nav-id={"order-" + v}
        className="sort-item"
        aria-pressed={picked === v}
        onClick={() => {
          if (!ids.includes(picked)) return pick(v);
          const next = ids.filter((x) => x !== picked);
          next.splice(ids.indexOf(v), 0, picked);
          record(id, { [key]: next });
          pick("");
        }}
      >
        {picked === v ? "◆ " : "↕ "}
        {names[v] ?? ctx.games.find((g) => g.id === v)?.title}
      </button>
    ));
  }
  return (
    <>
      <SettingChoice
        label="Style de la console"
        value={s.theme}
        options={["normal", "oled", "retro", "minimal"].map((value, i) => ({
          value,
          label: ["Horizon", "OLED · Noir profond", "Rétro", "Minimaliste"][i],
        }))}
        onChange={(theme) => patch({ theme })}
      />
      <ConsolePalette />
      <FileSetting kind="wallpaper" />
      <SettingRange
        label="Sons de navigation"
        value={p.volume}
        min={0}
        max={100}
        step={5}
        unit=" %"
        onChange={(volume) => preferences.set({ volume })}
      />
      <SettingRow
        label="Animations"
        value={p.reducedMotion ? "Réduites" : "Complètes"}
        onClick={() => preferences.set({ reducedMotion: !p.reducedMotion })}
      />
      <Speed />
      <h2>Rangées de l’accueil</h2>
      <p>Choisissez un élément, puis sa nouvelle position dans la liste.</p>
      <div className="sort-list">{order("rows", b.rows)}</div>
      <h2>Mes jeux</h2>
      <div className="sort-list">
        {order(
          "order",
          games.map((g) => g.id),
        )}
      </div>
      <button
        className="btn"
        onClick={() => {
          record(id, {
            rows: ["recent", "favorites", "collection"],
            order: [],
          });
          pick("");
        }}
      >
        Rétablir l’ordre par défaut
      </button>
    </>
  );
}
