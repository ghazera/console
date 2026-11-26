import { EmulatorInstaller } from "../components/EmulatorInstaller";
import emulatorPresets from "../emulatorPresets.json";
import { AvatarMark, AvatarPicker } from "../components/PlayerAvatar";
import type { Profile } from "../types";
import { flushSync } from "react-dom";
import { useEffect, useState } from "react";
import { ControllerManager } from "../components/ControllerManager";
import { InterfaceSettings } from "../components/InterfaceSettings";
import { SettingChoice } from "../components/SettingControls";
import { navigateSettings } from "../navigation/settingsNavigation";
import { Boot } from "../Boot";
import { api, isTauri } from "../api";
import type { AppCtx } from "../ctx";
import type { EmulatorProfile } from "../types";
import { FocusScope } from "../navigation/FocusScope";
import { Modal } from "../components/Modal";
import { OskField } from "../OskField";
import { preferences, usePreferences } from "../preferences";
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
  const [portrait,setPortrait]=useState<Profile|null>(null);
  const prefs = usePreferences();
  const [paths, setPaths] = useState<Awaited<ReturnType<typeof api.emulatorPaths>>>({});
  useEffect(() => {
    if (section !== 3 || !isTauri) return;
    let generation = 0;
    const check = () => {
      const request = ++generation;
      void api.emulatorPaths().then(value => {
        if (request === generation) setPaths(value ?? {});
      }).catch(() => { if (request === generation) setPaths({}); });
    };
    check();
    window.addEventListener("focus", check);
    return () => { generation++; window.removeEventListener("focus", check); };
  }, [section, ctx.emulators]);
  const [previewBoot, setPreviewBoot] = useState(false);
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
  const SectionIcon=SECTIONS[section].icon;
  return (
    <FocusScope
      id="settings"
      className="settings console-screen"
      onAction={(a) => {
        if (navigateSettings(a)) return true;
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
              onClick={() => flushSync(() => setSection(i))}
            >
              <span className="settings-nav-index" aria-hidden="true">0{i+1}</span><s.icon size={22} />
              {s.label}
            </button>
          ))}
        </nav>
        <section className="settings-panel" data-scroll key={section}>
          <div className="settings-section-heading"><SectionIcon size={42}/><h2>{SECTIONS[section].label}</h2></div>
          {section === 0 && (
            <>
              {row(
                "Changer ou créer un profil",
                ctx.currentProfile?.name ?? "Choisir",
                ctx.openProfileSelect,
              )}
              <SettingChoice label="Retrouver le dernier profil au démarrage" value={prefs.rememberProfile} options={[{value:true,label:'Oui'},{value:false,label:'Non'}]} onChange={rememberProfile=>preferences.set({rememberProfile})}/>
              <SettingChoice label="Tri initial de la bibliothèque" value={prefs.sort} options={[{value:'recent',label:'Dernière session'},{value:'alpha',label:'Alphabétique'}]} onChange={sort=>preferences.set({sort})}/>
              <h3>Gestion des profils</h3>
              {ctx.profiles.map((p) => (
                <div className="profile-setting" key={p.id}>
                  <span
                    className="profile-avatar sm"
                    style={{ background: avatarGradient(p.avatar) }}
                  >
                    <AvatarMark value={p.avatar} name={p.name}/>
                  </span>
                  <span>
                    {p.name}
                    {ctx.currentProfile?.id === p.id && (
                      <span className="chip-inline">Actif</span>
                    )}
                  </span>
                  <button className="text-button" aria-label={`Personnaliser ${p.name}`} onClick={()=>setPortrait({...p})}>Personnaliser</button>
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
          {section === 1 && <InterfaceSettings ctx={ctx} onBoot={()=>setPreviewBoot(true)}/>}
          {section === 2 && (
            <>
              <ControllerManager ctx={ctx} />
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
              <p className="muted">Sélectionnez un émulateur pour renseigner son exécutable et ses options de lancement.</p>
              <div className="emulator-catalog">
                {ctx.emulators.map(e => (
                  <button key={e.id} className="emulator-card" onClick={() => setEditing(e)}>
                    <small>{emulatorPresets.find(p => p.id === e.id)?.system ?? "Émulateur personnalisé"}</small>
                    <strong>{e.name}</strong>
                    <span className="emu-path-state" data-state={paths[e.id]}>{!e.exe_path ? "À configurer" :
                      ({found:"Exécutable trouvé", missing:"Chemin introuvable", unavailable:"Chemin inaccessible",unset:"À configurer"}[paths[e.id]]
                        ?? (isTauri ? "État indisponible" : "Chemin enregistré"))}</span>
                    {e.exe_path && <span title={e.exe_path}>{e.exe_path}</span>}
                    <b>Configurer <IconArrow size={13}/></b>
                  </button>
                ))}
              </div>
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
      {portrait && <ProfileEditor profile={portrait} onSave={ctx.saveProfile} onClose={()=>setPortrait(null)}/>}
      {previewBoot && (
        <Boot
          ready
          forceIntro
          soundEnabled={ctx.settings.sound_enabled}
          onDone={() => setPreviewBoot(false)}
        />
      )}
      {editing && (
        <EmulatorEditor
          emu={ctx.emulators.find((emulator) => emulator.id === editing.id) ?? editing}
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
function ProfileEditor({profile,onSave,onClose}: {
  profile:Profile; onSave:(p:Profile)=>Promise<void>; onClose:()=>void;
}) {
  const [draft,setDraft]=useState(profile);
  const [busy,setBusy]=useState(false);
  const name=draft.name.trim();
  const save=async()=>{
    if (busy || !name) return;
    setBusy(true);
    try {
      await onSave({...draft,name});
      onClose();
    } catch {
      toast.error("Le profil n’a pas pu être enregistré. Réessayez.");
      setBusy(false);
    }
  };
  return <Modal title="Modifier le profil" className="profile-editor-modal" onClose={()=>{if(!busy) onClose();}}>
    <fieldset disabled={busy} className="profile-editor-fields">
      <OskField label="Nom du profil" value={draft.name} maxLength={16}
        onSubmit={name=>setDraft(p=>({...p,name}))}/>
      <AvatarPicker value={draft.avatar} name={draft.name} onChange={avatar=>setDraft(p=>({...p,avatar}))}/>
    </fieldset>
    {!name && <p role="status">Saisissez un nom pour enregistrer le profil.</p>}
    <div className="panel-actions">
      <button className="btn" disabled={busy} onClick={onClose}>Annuler</button>
      <button className="btn accent" disabled={busy || !name} onClick={save}>Enregistrer</button>
    </div>
  </Modal>;
}

export function EmulatorEditor({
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
      {isTauri && <EmulatorInstaller id={emu.id} onBusy={setBusy} onInstalled={async exe_path=>{
        setDraft(d=>({...d,exe_path}));await ctx.refresh();
      }}/>}
      {isTauri && emu.exe_path && <button className="btn" disabled={busy} onClick={async()=>{
        try{await api.openEmulatorSetup(emu.id);}catch(e){toast.error(String(e));}
      }}>Ouvrir l’émulateur pour le configurer</button>}
      <fieldset className="profile-editor-fields" disabled={busy}>
      <OskField
        label="Chemin de l’exécutable"
        value={draft.exe_path}
        maxLength={500}
        onSubmit={(exe_path) => setDraft((d) => ({ ...d, exe_path }))}
      />
      {isTauri && <button className="btn" onClick={async()=>{
        try { const path=await api.pickFile("exe"); if(path) setDraft(d=>({...d,exe_path:path})); }
        catch(e){ toast.error(String(e)); }
      }}>Parcourir les exécutables</button>}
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
      </fieldset>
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
