import { type CSSProperties } from "react";
import { consoleThemes } from "../consoleThemes";
import { preferences, usePreferences } from "../preferences";
import { SettingChoice } from "./SettingControls";

export function ConsolePalette() {
  const { theme } = usePreferences();
  return <SettingChoice label="Palette de la console" value={theme}
    options={consoleThemes.map(({value, label, accent, shift}) => ({
      value, label,
      visual: <span className="theme-tile" style={{"--tone":accent, "--hue":185+shift} as CSSProperties}>
        <svg viewBox="0 0 280 112" preserveAspectRatio="none">
          {Array.from({length:11}, (_, i) =>
            <path key={i} d={"M-6 "+(15+i*8)+" C 95 120 175 "+(-38+i*12)+" 286 "+(48+i*4)}
              fill="none" stroke="currentColor" strokeOpacity={.12+i*.045} strokeWidth={i===5?2:1}/>)}
        </svg>
        <span className="tone-dot"/>
      </span>,
    }))}
    onChange={theme => preferences.set({theme})}/>;
}
