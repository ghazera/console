import { useEffect, useState } from "react";
import { Boot } from "../Boot";
import { api } from "../api";
import type { AppCtx } from "../ctx";
import type { EmulatorProfile } from "../types";
import type { NavAction } from "../navBus";
import { FocusScope } from "../navigation/FocusScope";
import { Modal } from "../components/Modal";
import { OskField } from "../OskField";
import { preferences, usePreferences, type Preferences } from "../preferences";
import { toast } from "../toast";
import { avatarGradient } from "../avatars";
import {
  IconArrow,
  IconUsers,
  IconGamepad,
  IconChip,
  IconKey,
  IconSettings,
  IconInfo,
} from "../icons";
const SECTIONS = [
  { label: "Votre espace", icon: IconUsers },
  { label: "Interface & son", icon: IconSettings },
  { label: "Manettes & navigation", icon: IconGamepad },
  { label: "Émulateurs", icon: IconChip },
  { label: "Métadonnées", icon: IconKey },
  { label: "À propos", icon: IconInfo },
];
export function Settings({ ctx }: { ctx: AppCtx }) {
  const [section, setSection] = useState(0),
    [editing, setEditing] = useState<EmulatorProfile | null>(null),
    [deleting, setDeleting] = useState<string | null>(null);
  const prefs = usePreferences();
  const [fullscreen, setFullscreen] = useState(!!document.fullscreenElement);
  useEffect(() => {
    const changed = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", changed);
    return () => document.removeEventListener("fullscreenchange", changed);
  }, []);
  const [mapping, setMapping] = useState(false);
  const [previewBoot, setPreviewBoot] = useState(false);
  const update = (p: Partial<Preferences>) => {
    try {
      preferences.set(p);
    } catch {
      toast.error("Le réglage n’a pas pu être sauvegardé sur cet appareil.");
    }
  };
  const sound = async () => {
    try {
      await ctx.saveSettings(
        ctx.settings.rawg_api_key,
        !ctx.settings.sound_enabled,
      );
    } catch {
      toast.error("Le réglage sonore n’a pas pu être enregistré.");
    }
  };
  const row = (
    label: string,
    value: string,
    click: () => void,
    note?: string,
  ) => (
    <button className="setting-row" key={label} onClick={click}>
      <span>
        <strong>{label}</strong>
        {note && <small>{note}</small>}
      </span>
      <b>
        {value} <IconArrow className="row-arrow" size={14} />
      </b>
    </button>
  );
  return (
    <FocusScope
      id="settings"
      className="settings console-screen"
      onAction={(a) => {
        if (a === "back") {
          ctx.goHome();
          return true;
        }
      }}
    >
      <div className="page-heading">
        <h1>Réglages</h1>
      </div>
      <div className="settings-wrap">
        <nav className="settings-nav" aria-label="Catégories des réglages">
          {SECTIONS.map((s, i) => (
            <button
              className={`settings-nav-item ${section === i ? "active" : ""}`}
              key={s.label}
              aria-current={section === i ? "page" : undefined}
              onClick={() => setSection(i)}
            >
              <s.icon size={22} />
              {s.label}
            </button>
          ))}
        </nav>
        <section className="settings-panel" data-scroll key={section}>
          <h2>{SECTIONS[section].label}</h2>
          {section === 0 && (
            <>
              <p className="muted">
                Un espace pour chaque joueur. Retrouvez votre profil à chaque
                démarrage.
              </p>
              {row(
                "Changer ou créer un profil",
                ctx.currentProfile?.name ?? "Choisir",
                ctx.openProfileSelect,
              )}
              {row(
                "Retrouver le dernier profil au démarrage",
                prefs.rememberProfile ? "Oui" : "Non",
                () => update({ rememberProfile: !prefs.rememberProfile }),
              )}
              {row(
                "Tri initial de la bibliothèque",
                prefs.sort === "recent" ? "Dernière session" : "Alphabétique",
                () =>
                  update({
                    sort: prefs.sort === "recent" ? "alpha" : "recent",
                  }),
              )}
              <h3>Gestion des profils</h3>
              {ctx.profiles.map((p) => (
                <div className="profile-setting" key={p.id}>
                  <span
                    className="profile-avatar sm"
                    style={{ background: avatarGradient(p.avatar) }}
                  >
                    {p.name.charAt(0).toUpperCase()}
                  </span>
                  <span>
                    {p.name}
                    {ctx.currentProfile?.id === p.id && (
                      <span className="chip-inline">Actif</span>
                    )}
                  </span>
                  <button
                    className="text-button danger"
                    aria-label={`Supprimer le profil ${p.name}`}
                    onClick={() => setDeleting(p.id)}
                  >
                    Supprimer
                  </button>
                </div>
              ))}
            </>
          )}
          {section === 1 && (
            <>
              <p className="muted">
                Une expérience à votre rythme. Les préférences sont conservées
                sur cet appareil.
              </p>
              {row(
                "Introduction au démarrage",
                prefs.intro ? "Activée" : "Courte",
                () => update({ intro: !prefs.intro }),
                "Passable avec Entrée, A / Croix ou Retour.",
              )}
              {row("Revoir l’introduction", "Lancer", () =>
                setPreviewBoot(true),
              )}
              {row(
                "Réduire les mouvements",
                prefs.reducedMotion ? "Oui" : "Selon le système",
                () => update({ reducedMotion: !prefs.reducedMotion }),
              )}
              {row(
                "Éclairage d’ambiance",
                prefs.effects ? "Activé" : "Discret",
                () => update({ effects: !prefs.effects }),
              )}
              {row(
                "Sons d’interface",
                ctx.settings.sound_enabled ? "Activés" : "Désactivés",
                sound,
              )}
              {row("Volume des sons", `${prefs.volume} %`, () =>
                update({ volume: prefs.volume >= 100 ? 0 : prefs.volume + 10 }),
              )}
              {row(
                "Affichage",
                fullscreen ? "Quitter le plein écran" : "Plein écran",
                () => {
                  const action = document.fullscreenElement
                    ? document.exitFullscreen()
                    : document.documentElement.requestFullscreen();
                  action.catch(() =>
                    toast.error(
                      "Le plein écran n’est pas disponible dans cette fenêtre.",
                    ),
                  );
                },
              )}
            </>
          )}
          {section === 2 && (
            <>
              <p className="muted">
                Appuyez sur un bouton pour réveiller votre manette. Les manettes
                au mapping standard sont reconnues automatiquement. Pour un
                autre mapping, adaptez les boutons ci-dessous.
              </p>
              {ctx.gamepads.length ? (
                ctx.gamepads.map((g) =>
                  row(
                    g.name,
                    prefs.primaryPad === `${g.id}:${g.name}`
                      ? "Prioritaire"
                      : "Connectée",
                    () => update({ primaryPad: `${g.id}:${g.name}` }),
                    g.standard === false
                      ? "Mapping non standard : vérifiez les commandes."
                      : "Mapping navigateur standard ou pont natif",
                  ),
                )
              ) : (
                <div className="empty-inline">
                  Aucune manette détectée. Vous pouvez continuer au clavier ou à
                  la souris.
                </div>
              )}
              {row(
                "Manette principale",
                prefs.primaryPad
                  ? prefs.primaryPad.slice(prefs.primaryPad.indexOf(":") + 1)
                  : "Première disponible",
                () => update({ primaryPad: "" }),
                "Si elle se déconnecte, une autre manette prend le relais.",
              )}
              {row(
                "Zone morte du stick",
                `${Math.round(prefs.deadzone * 100)} %`,
                () =>
                  update({
                    deadzone:
                      prefs.deadzone >= 0.75
                        ? 0.25
                        : Math.round((prefs.deadzone + 0.1) * 100) / 100,
                  }),
              )}
              {row("Délai avant répétition", `${prefs.repeatDelay} ms`, () =>
                update({
                  repeatDelay:
                    prefs.repeatDelay >= 600 ? 200 : prefs.repeatDelay + 50,
                }),
              )}
              {row("Intervalle de répétition", `${prefs.repeatRate} ms`, () =>
                update({
                  repeatRate:
                    prefs.repeatRate >= 240 ? 80 : prefs.repeatRate + 20,
                }),
              )}
              {row(
                "Adapter le mapping navigateur",
                "Configurer",
                () => setMapping(true),
                "Boutons de navigation et axes des sticks.",
              )}
              <h3>Vos commandes</h3>
              <div className="controls-table">
                {[
                  ["Croix directionnelle / stick gauche", "Déplacer le focus"],
                  ["A / Croix", "Confirmer"],
                  ["B / Rond", "Retour ou annuler"],
                  ["LB / L1 · RB / R1", "Changer d’onglet"],
                  ["Start / Options · H / F1", "Menu rapide"],
                  ["Y / Triangle · F2", "Options du jeu ou menu rapide"],
                  ["X / Carré", "Effacer dans le clavier virtuel"],
                  ["Stick droit", "Faire défiler le panneau actif"],
                  ["Flèches / Tab", "Naviguer au clavier"],
                  ["Entrée / Échap", "Confirmer / retour"],
                  ["Q / E", "Changer d’onglet"],
                ].map(([a, b]) => (
                  <div className="controls-row" key={a}>
                    <span>{a}</span>
                    <strong>{b}</strong>
                  </div>
                ))}
              </div>
            </>
          )}
          {section === 3 && (
            <>
              <p className="muted">
                Configurez les exécutables et les arguments. Le marqueur{" "}
                <code>{"{rom}"}</code> est remplacé par le chemin du jeu.
              </p>
              {ctx.emulators.map((e) =>
                row(
                  e.name,
                  "Configurer",
                  () => setEditing(e),
                  e.exe_path || "Chemin à renseigner",
                ),
              )}
              {!ctx.emulators.length && (
                <div className="empty-inline">
                  Aucun émulateur configuré dans la bibliothèque.
                </div>
              )}
            </>
          )}
          {section === 4 && (
            <>
              <p className="muted">
                La clé RAWG complète les informations des jeux hors Steam. Le
                mécanisme Steam existant reste utilisé en repli par
                l’application PC.
              </p>
              <OskField
                label="Clé RAWG"
                value={ctx.settings.rawg_api_key ?? ""}
                maxLength={64}
                onSubmit={async (v) => {
                  try {
                    await ctx.saveSettings(
                      v || null,
                      ctx.settings.sound_enabled,
                    );
                    toast.show("Clé enregistrée");
                  } catch {
                    toast.error("La clé n’a pas pu être enregistrée.");
                  }
                }}
              />
              <p className="muted">
                {ctx.settings.rawg_api_key
                  ? "RAWG configuré"
                  : "Sans clé RAWG — Steam uniquement"}
              </p>
            </>
          )}
          {section === 5 && (
            <>
              <div className="about-logo">◢</div>
              <h3>HomeConsole</h3>
              <p className="muted">
                HomeConsole réunit vos jeux PC et vos classiques dans un espace
                conçu pour le salon. Les fonctions de lancement et d’accès aux
                fichiers nécessitent l’application PC.
              </p>
              <p className="muted">
                Les préférences visuelles et de navigation sont locales à cet
                appareil. Les jeux, profils et paramètres existants continuent
                d’utiliser le stockage Tauri dans l’application native.
              </p>
            </>
          )}
        </section>
      </div>
      {previewBoot && (
        <Boot
          ready
          forceIntro
          soundEnabled={ctx.settings.sound_enabled}
          onDone={() => setPreviewBoot(false)}
        />
      )}
      {mapping && (
        <Modal title="Mapping de la manette" onClose={() => setMapping(false)}>
          <p className="muted">
            Chaque pression fait défiler l’index physique du bouton (0 à 17). Un
            index déjà attribué est échangé pour éviter les doublons. Ces
            réglages concernent la Gamepad API du navigateur ; le pont natif
            garde ses commandes nommées.
          </p>
          <div className="mapping-scroll" data-scroll>
            {(
              [
                ["confirm", "Confirmer"],
                ["back", "Retour"],
                ["erase", "Effacer"],
                ["menu", "Options du jeu"],
                ["home", "Menu rapide"],
                ["prev", "Onglet précédent"],
                ["next", "Onglet suivant"],
                ["up", "Haut"],
                ["down", "Bas"],
                ["left", "Gauche"],
                ["right", "Droite"],
              ] as [NavAction, string][]
            ).map(([action, label]) =>
              row(label, `Bouton ${prefs.buttonMap[action]}`, () => {
                const buttonMap = { ...prefs.buttonMap },
                  index = (buttonMap[action] + 1) % 18;
                const other = (Object.keys(buttonMap) as NavAction[]).find(
                  (key) => buttonMap[key] === index,
                );
                if (other) buttonMap[other] = buttonMap[action];
                buttonMap[action] = index;
                update({ buttonMap });
              }),
            )}
            {row("Axe horizontal du stick gauche", `Axe ${prefs.axisX}`, () =>
              update({ axisX: (prefs.axisX + 1) % 8 }),
            )}
            {row("Axe vertical du stick gauche", `Axe ${prefs.axisY}`, () =>
              update({ axisY: (prefs.axisY + 1) % 8 }),
            )}
            {row(
              "Axe de défilement du stick droit",
              `Axe ${prefs.scrollAxis}`,
              () => update({ scrollAxis: (prefs.scrollAxis + 1) % 8 }),
            )}
          </div>
          <button
            className="btn"
            onClick={() =>
              update({
                buttonMap: {
                  confirm: 0,
                  back: 1,
                  erase: 2,
                  menu: 3,
                  prev: 4,
                  next: 5,
                  home: 9,
                  up: 12,
                  down: 13,
                  left: 14,
                  right: 15,
                },
                axisX: 0,
                axisY: 1,
                scrollAxis: 3,
              })
            }
          >
            Rétablir le mapping standard
          </button>
        </Modal>
      )}
      {editing && (
        <EmulatorEditor
          emu={editing}
          ctx={ctx}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <Modal title="Supprimer ce profil ?" onClose={() => setDeleting(null)}>
          <p>
            Le profil sera supprimé. Vos jeux resteront dans la bibliothèque.
          </p>
          <div className="panel-actions">
            <button
              className="btn"
              data-nav-initial
              onClick={() => setDeleting(null)}
            >
              Conserver le profil
            </button>
            <button
              className="btn danger-btn"
              onClick={async () => {
                try {
                  await ctx.removeProfile(deleting);
                  setDeleting(null);
                } catch {
                  toast.error("Impossible de supprimer le profil.");
                }
              }}
            >
              Supprimer le profil
            </button>
          </div>
        </Modal>
      )}
    </FocusScope>
  );
}
function EmulatorEditor({
  emu,
  ctx,
  onClose,
}: {
  emu: EmulatorProfile;
  ctx: AppCtx;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState({ ...emu }),
    [busy, setBusy] = useState(false);
  return (
    <Modal title={emu.name} onClose={onClose}>
      <OskField
        label="Chemin de l’exécutable"
        value={draft.exe_path}
        maxLength={500}
        onSubmit={(exe_path) => setDraft((d) => ({ ...d, exe_path }))}
      />
      <OskField
        label="Arguments · {rom} = chemin du jeu"
        value={draft.args}
        maxLength={500}
        onSubmit={(args) => setDraft((d) => ({ ...d, args }))}
      />
      <OskField
        label="Extensions séparées par des virgules"
        value={draft.extensions.join(", ")}
        maxLength={200}
        onSubmit={(v) =>
          setDraft((d) => ({
            ...d,
            extensions: v
              .split(",")
              .map((x) => x.trim())
              .filter(Boolean),
          }))
        }
      />
      <div className="panel-actions">
        <button className="btn" onClick={onClose}>
          Annuler
        </button>
        <button
          className="btn accent"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await api.saveEmulator(draft);
              await ctx.refresh();
              toast.show("Émulateur enregistré");
              onClose();
            } catch {
              toast.error("Impossible d’enregistrer cet émulateur.");
            } finally {
              setBusy(false);
            }
          }}
        >
          Enregistrer
        </button>
      </div>
    </Modal>
  );
}
