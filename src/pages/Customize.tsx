import { Modal } from "../components/Modal";
import { consoleTheme } from "../consoleThemes";
import { Artwork } from "../components/Artwork";
import {
  IconClock,
  IconStar,
  IconGamepad,
  IconImage,
  IconSparkle,
  IconRefresh,
} from "../icons";
import type { CSSProperties } from "react";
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
  lastPlayedFirst,
  recentlyPlayed,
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
        {/* A bevel derived from the sampled panel alpha bends only the rim. */}
        <filter id="glass-rim" x="0%" y="0%" width="100%" height="100%"
          colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="edge" />
          <feSpecularLighting in="edge" surfaceScale="6" specularConstant=".85"
            specularExponent="3" lightingColor="white" result="light">
            <feDistantLight azimuth="225" elevation="45" />
          </feSpecularLighting>
          <feDisplacementMap in="SourceGraphic" in2="light" scale="6"
            xChannelSelector="R" yChannelSelector="G" />
        </filter>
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
              "Clic et confirmation",
              "Retour",
              "Onglet",
              "Ouverture",
              "Lancement",
              "Interrupteurs et curseurs",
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
export function Customize({
  ctx,
  inSettings = false,
}: {
  ctx: AppCtx;
  inSettings?: boolean;
}) {
  const [organizing, organize] = useState(false);
  const s = useSystem(),
    p = usePreferences(),
    id = ctx.currentProfile!.id,
    b = book(id);
  const [picked, pick] = useState("");
  const [now] = useState(Date.now);
  const names: Record<string, string> = {
    recent: "Lancés récemment",
    favorites: "Favoris",
    collection: "Mes jeux",
  };
  const ordered = lastPlayedFirst(
    ctx.games.filter((g) => !b.notes?.[g.id]?.hidden),
  );
  const games = manualOrder(ordered, b.order);
  const theme = consoleTheme(p.theme);
  const wall = useMedia("wallpaper");
  const skins = ["normal", "oled", "retro", "minimal"];
  const labels = ["Horizon", "OLED · Noir profond", "Rétro", "Minimaliste"];
  const shelves: Record<string, typeof games> = {
    recent: recentlyPlayed(ordered, now),
    favorites: ordered.filter((g) => g.favorite),
    collection: games,
  };
  const visible = b.rows.filter((key) => shelves[key]?.length);
  const art = shelves[visible[0]]?.slice(0, 5) ?? [];
  const icons: Record<string, typeof IconStar> = {
    recent: IconClock,
    favorites: IconStar,
    collection: IconGamepad,
  };
  const held = names[picked] ?? games.find((g) => g.id === picked)?.title;

  function order(key: "rows" | "order", ids: string[]) {
    return ids.map((v, i) => {
      const Icon = icons[v];
      const game = games.find((g) => g.id === v);
      return (
        <button
          key={v}
          data-nav-id={"order-" + v}
          data-nav-initial={
            (inSettings && key === "rows" && i === 0) || undefined
          }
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
          <span className="sort-pos">{i + 1}</span>
          {Icon ? (
            <Icon />
          ) : (
            game && (
              <span className="hub-thumb" aria-hidden="true">
                <Artwork src={game.cover} title={game.title} />
              </span>
            )
          )}
          <strong>{names[v] ?? game?.title}</strong>
        </button>
      );
    });
  }
  const layout = (
    <section className="hub-panel layout-order">
      <div className="hub-line">
        <h2>Rangées de l’accueil</h2>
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
          <IconRefresh />
          Rétablir l’ordre par défaut
        </button>
      </div>
      <p role="status">
        {held
          ? "Déplacer « " +
            held +
            " » · Choisis la nouvelle position ou valide à nouveau pour annuler."
          : "Sélectionne une rangée ou un jeu, puis sa nouvelle position."}
      </p>
      <div className="sort-list">{order("rows", b.rows)}</div>
      {!!games.length && (
        <>
          <h2>Mes jeux</h2>
          <div className="sort-list">
            {order(
              "order",
              games.map((g) => g.id),
            )}
          </div>
        </>
      )}
    </section>
  );
  function closeEditor() {
    pick("");
    organize(false);
  }
  return (
    <>
      <section
        className={
          inSettings ? "custom-layout appearance-layout" : "custom-layout"
        }
      >
        <div
          className="style-display hub-panel"
          style={
            {
              "--preview-tone": theme.accent,
              "--preview-hue": 185 + theme.shift,
            } as CSSProperties
          }
        >
          <div className="hub-line">
            <h2>{labels[skins.indexOf(s.theme)]}</h2>
            <span className="hub-kicker">{theme.label}</span>
          </div>
          <div
            aria-hidden="true"
            className="mini-console"
            data-look={s.theme}
            style={
              wall
                ? {
                    backgroundImage:
                      "linear-gradient(#0d142844,#050811ad),url(" + wall + ")",
                  }
                : undefined
            }
          >
            <div className="mini-top">
              <b>XEERON</b>
              <span>Accueil</span>
              <i />
              <i />
            </div>
            {inSettings && art[0] && (
              <div className="mini-feature">
                <Artwork src={art[0].hero || art[0].cover} title={art[0].title}/>
                <strong>{art[0].title}</strong>
              </div>
            )}
            <div className="mini-shelf">
              <strong>{names[visible[0] ?? "collection"]}</strong>
              <div>
                {Array.from({ length: 5 }, (_, i) => (
                  <span key={i}>
                    {art[i] ? (
                      <Artwork src={art[i].cover} title={art[i].title} />
                    ) : (
                      <IconGamepad />
                    )}
                  </span>
                ))}
              </div>
            </div>
            {visible[1] && (
              <>
                <strong>{names[visible[1]]}</strong>
                <div className="mini-next">
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
              </>
            )}
          </div>
        </div>
        <div className="hub-panel design-choices">
          <h2>
            <IconImage />
            Apparence
          </h2>
          <SettingChoice
            label="Style de la console"
            value={s.theme}
            options={skins.map((value, i) => ({
              value,
              label: labels[i],
              visual: (
                <span className="skin-sample" data-look={value}>
                  <i />
                  <i />
                  <i />
                </span>
              ),
            }))}
            onChange={(theme) => patch({ theme })}
          />
          <ConsolePalette />
          <SettingChoice
            label="Liquid Glass"
            value={p.glass}
            note={s.soft || s.contrast || !p.effects
              ? "Effets limités par vos réglages d’affichage"
              : "Les effets coûteux sont suspendus pendant les parties"}
            options={([
              { value: "performance", label: "Performance", description: "Verre teinté sans flou et transitions courtes." },
              { value: "balanced", label: "Équilibré", description: "Verre dépoli, éclairage et sélection fluide." },
              { value: "ultra", label: "Ultra", description: "Reflets mobiles, relief et réfraction des contours." },
            ] as const).map(o => ({ ...o, visual: (
              <span className="glass-sample" data-level={o.value}><i/><b/></span>
            )}))}
            onChange={(glass) => preferences.set({ glass })}
          />
          <SettingChoice
            label="Indicateur d’accueil"
            value={b.widget ?? "index"}
            options={[
              { value: "index", label: "Position du jeu" },
              { value: "week", label: "Temps de jeu de la semaine" },
              { value: "award", label: "Prochain succès" },
              { value: "off", label: "Aucun" },
            ]}
            onChange={(widget) => record(id, { widget })}
          />
          <SettingChoice
            label="Bandes-annonces à l’accueil"
            value={p.previews}
            switchValue={p.previews}
            options={[
              { value: true, label: "Aperçus muets" },
              { value: false, label: "Désactivées" },
            ]}
            onChange={(previews) => preferences.set({ previews })}
          />
          <FileSetting kind="wallpaper" />
          <SettingChoice
            label="Éclairage d’ambiance"
            value={p.effects}
            switchValue={p.effects}
            options={[
              { value: true, label: "Activé" },
              { value: false, label: "Discret" },
            ]}
            onChange={(effects) => preferences.set({ effects })}
          />
        </div>
        <div className="hub-panel design-choices sound-choices">
          <h2>
            <IconSparkle />
            Sons et animations
          </h2>
          <SettingRange
            label="Sons de navigation"
            value={p.volume}
            min={0}
            max={100}
            step={5}
            unit=" %"
            onChange={(volume) => preferences.set({ volume })}
          />
          <SettingChoice
            label="Réduire les mouvements"
            value={p.reducedMotion}
            switchValue={p.reducedMotion}
            options={[
              { value: true, label: "Oui" },
              { value: false, label: "Selon le système" },
            ]}
            onChange={(reducedMotion) => preferences.set({ reducedMotion })}
          />
          <Speed />
        </div>
      </section>
      {inSettings ? (
        <>
          <SettingRow
            label="Disposition de l’accueil"
            value="Organiser"
            note="Ordre des rangées et des jeux"
            onClick={() => organize(true)}
          />
          {organizing && (
            <Modal
              title="Disposition de l’accueil"
              className="layout-editor"
              onClose={closeEditor}
              onAction={(a) => {
                if (a === "back" && picked) {
                  pick("");
                  return true;
                }
              }}
            >
              {layout}
              <div className="panel-actions">
                <button className="btn accent" onClick={closeEditor}>
                  Terminé
                </button>
              </div>
            </Modal>
          )}
        </>
      ) : (
        layout
      )}
    </>
  );
}
