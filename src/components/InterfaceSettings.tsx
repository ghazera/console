import {DreamOptions} from "./DreamOptions";
import { ConsolePalette } from "./ConsolePalette";
import { DesktopDisplay } from "./DesktopSettings";
import { useState } from "react";
import type { AppCtx } from "../ctx";
import { preferences, usePreferences, type Preferences } from "../preferences";
import {
  SettingChoice,
  SettingRange,
  SettingRow,
  SettingsTabs,
} from "./SettingControls";
import { PersonalMusic } from "./PersonalMusic";
import { StudioArt } from "./StudioArt";
import { usePlaying } from "../musicLibrary";
import { IconMoon } from "../icons";
import { SaverClock } from "./SaverClock";
import { SaverPreview } from "./SaverPreview";
import { AudioOutputSettings } from "./AudioOutputSettings";
import { saverThemes } from "../saverThemes";
export function InterfaceSettings({
  ctx,
  onBoot,
}: {
  ctx: AppCtx;
  onBoot: () => void;
}) {
  const p = usePreferences();
  const playing = usePlaying();
  const [section, setSection] = useState(()=>Number(sessionStorage.getItem("xeeron.interface")||0));
  const toggle = (
    label: string,
    key: keyof Preferences,
    yes = "Activée",
    no = "Désactivée",
  ) => (
    <SettingChoice
      label={label}
      switchValue={p[key] as boolean}
      value={p[key] as boolean}
      options={[
        { value: true, label: yes },
        { value: false, label: no },
      ]}
      onChange={(v) => preferences.set({ [key]: v })}
    />
  );
  const range = (
    label: string,
    key: keyof Preferences,
    min: number,
    max: number,
    step: number,
    unit: string,
  ) => (
    <SettingRange
      label={label}
      value={p[key] as number}
      min={min}
      max={max}
      step={step}
      unit={unit}
      onChange={(v) => preferences.set({ [key]: v })}
    />
  );
  return (
    <div className="interface-studio">
      <SettingsTabs
        visuals={[
          <span key="screen" data-art="pc"><StudioArt kind="pc"/></span>,
          <span key="album" data-art="music"><StudioArt kind="music"/></span>,
          <span key="saver" data-art="steam"><IconMoon/></span>,
        ]}
        labels={["Apparence", "Musique & audio", "Écran de veille"]}
        active={section}
        onChange={n=>{sessionStorage.setItem("xeeron.interface",String(n));setSection(n)}}
      />
      <div key={section} className="settings-content">
        {section === 0 && (
          <>
            <SettingRow
              label="Revoir l’introduction"
              value="Lancer"
              onClick={onBoot}
            />
            <ConsolePalette />
            {toggle(
              "Réduire les mouvements",
              "reducedMotion",
              "Oui",
              "Selon le système",
            )}
            {toggle("Éclairage d’ambiance", "effects", "Activé", "Discret")}
            <SettingChoice label="Distance de lecture" value={p.tvDisplay}
              options={[
                {value:false,label:"Bureau",description:"Densité standard pour un écran proche."},
                {value:true,label:"Téléviseur",description:"Texte agrandi, contraste renforcé et marges adaptées au salon."},
              ]} onChange={tvDisplay=>preferences.set({tvDisplay})}/>
            <DesktopDisplay />
          </>
        )}
        {section === 1 && (
          <>
            <div className="now-playing" data-playing={!!playing && p.musicEnabled}>
              <span className="sound-levels" aria-hidden="true">{Array.from({length:13},(_,i)=>
                <i key={i} style={{height:(22 + (i*37)%77)+"%", animationDelay: -i*.19+"s"}}/>)}</span>
              <span>{playing && p.musicEnabled ? "En écoute" : "Musique de la console"}</span>
              <strong>{p.musicEnabled ? playing?.title : "Désactivée"}</strong>
            </div>
            {toggle("Musique", "musicEnabled")}
            {range("Volume accueil", "homeMusicVolume", 0, 100, 5, " %")}
            {range("Volume veille", "saverMusicVolume", 0, 100, 5, " %")}
            {range("Durée des fondus musicaux", "musicFade", 0.5, 5, 0.5, " s")}
            {range("Silence entre musiques", "musicGap", 0, 3, 0.1, " s")}
            <PersonalMusic />
            <p className="muted">
              Les musiques s’effacent pendant les jeux et les vidéos.
            </p>
            <h3>Sons de navigation</h3>
            <SettingChoice
              label="Sons d’interface"
              switchValue={ctx.settings.sound_enabled}
              value={ctx.settings.sound_enabled}
              options={[
                { value: true, label: "Activés" },
                { value: false, label: "Désactivés" },
              ]}
              onChange={(v) => ctx.saveSettings(ctx.settings.rawg_api_key, v)}
            />
            {range("Volume des sons", "volume", 0, 100, 5, " %")}
            <AudioOutputSettings />
          </>
        )}
        {section === 2 && (
          <>
            <SettingChoice
              label="Ambiance"
              value={p.saverTheme}
              options={saverThemes.map((theme, value) => ({
                value,
                label: theme.name,
                visual: <SaverPreview theme={value} />,
                description: theme.description,
              }))}
              onChange={(saverTheme) => preferences.set({ saverTheme })}
            />
            <div className="current-saver">
              <SaverPreview theme={p.saverTheme} />
              <div>
                <h3>{saverThemes[p.saverTheme].name}</h3>
                <p>{saverThemes[p.saverTheme].description}</p>
                <button
                  className="btn"
                  onClick={() =>
                    window.dispatchEvent(new Event("homeconsole:saver-preview"))
                  }
                >
                  <IconMoon /> Aperçu de veille
                </button>
              </div>
            </div>
            <PersonalMusic />
            <h3>Déclenchement et réveil</h3>
            {toggle("Veille automatique", "saverEnabled")}
            <SettingChoice
              label="Délai de veille"
              value={p.saverDelay}
              options={[1, 5, 10, 30].map((value) => ({
                value,
                label: `${value} min`,
              }))}
              onChange={(saverDelay) => preferences.set({ saverDelay })}
            />
            <SettingChoice label="Sortir de veille" value={p.wakeOnPress} options={[
              { value: false, label: "Maintenir", description: "Éviter les réveils involontaires." },
              { value: true, label: "Un appui", description: "Une touche, un clic ou un bouton de la manette suffit." },
            ]} onChange={wakeOnPress => preferences.set({wakeOnPress})}/>
            {!p.wakeOnPress && range("Maintien pour sortir", "saverHold", 1, 3, 0.5, " s")}
            <h3>Décor et affichage</h3>
            <SettingChoice label="Changer d’ambiance" value={p.saverRotate} options={[
              { value: false, label: "Décor fixe", description: "Garder l’ambiance choisie." },
              { value: true, label: "Toutes les 5 min", description: "Parcourir les décors à partir du vôtre." },
            ]} onChange={saverRotate => preferences.set({saverRotate})}/>
            {toggle("Animation de veille", "saverAnimation")}
            {range("Vitesse de veille", "saverSpeed", 0.5, 2, 0.5, "×")}
            {range("Luminosité de veille", "saverBrightness", 20, 100, 5, " %")}
            {toggle("Horloge de veille", "saverClock", "Visible", "Masquée")}
            {p.saverClock && <SettingChoice label="Style de l’horloge" value={p.saverClockStyle}
              options={([
                ["digital","Classique"], ["dial","Cadran"], ["pixel","Pixels"],
              ] as const).map(([value,label]) => ({value, label,
                visual:<span className="clock-sample"><SaverClock style={value}/></span>,
              }))}
              onChange={saverClockStyle => preferences.set({saverClockStyle})}/>}
            {toggle("Date en veille", "saverDate", "Visible", "Masquée")}
            {toggle("Titre en lecture", "saverSong", "Visible", "Masqué")}<DreamOptions/>
          </>
        )}
      </div>
    </div>
  );
}
