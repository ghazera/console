// The offset preserves the small variations between pages and game selections.
export const consoleThemes = [
  {value:"original", label:"Xeeron", accent:"#b5ed61", shift:0},
  {value:"arctic", label:"Glacier", accent:"#74eaff", shift:22},
  {value:"iris", label:"Iris", accent:"#d1aeff", shift:75},
  {value:"sakura", label:"Sakura", accent:"#ffabd4", shift:132},
  {value:"solar", label:"Solaire", accent:"#ffca79", shift:187},
  {value:"reef", label:"Lagon", accent:"#70ffbd", shift:-42},
] as const;

export type ConsoleTheme = typeof consoleThemes[number]["value"];
export function consoleTheme(value: string) {
  return consoleThemes.find(theme => theme.value === value) ?? consoleThemes[0];
}
