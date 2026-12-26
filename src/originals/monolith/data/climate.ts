export type Sky = "clear" | "cloudy" | "mist" | "rain" | "storm" | "gale" | "tornado" | "heat" | "cold" | "acid" | "fumes" | "ash" | "slag" | "draft" | "bellows" | "still" | "spores" | "pulse" | "dark" | "drip"
  | "slack" | "swell" | "squall" | "seafog" | "falling" | "glass" | "snowfall" | "blizzard" | "thaw" | "aurora";
export interface Weather {
  name: string;
  rain: number;
  wind: number;
  fog: number;
  cloud: number;
  bolts: number;
  /** Degrees added to the air. */
  heat: number;
  /** Seconds. */
  lasts: [number, number];
}
const s = (name: string, rain: number, wind: number, fog: number, cloud: number, bolts: number, heat: number, a: number, b: number): Weather => ({ name, rain, wind, fog, cloud, bolts, heat, lasts: [a, b] });
export const SKIES: Record<Sky, Weather> = {
  clear: s("Ciel clair", 0, 0.15, 0, 0.15, 0, 0, 260, 520), cloudy: s("Nuages", 0, 0.3, 0.08, 0.65, 0, -2, 200, 380), mist: s("Brume", 0, 0.05, 0.85, 0.4, 0, -2, 160, 300),
  rain: s("Pluie", 0.55, 0.3, 0.2, 0.85, 0, -4, 160, 320), storm: s("Orage", 1, 0.7, 0.3, 1, 1, -5, 150, 260), gale: s("Coup de vent", 0.1, 1, 0.1, 0.55, 0, -4, 120, 220),
  tornado: s("Tornade", 0.35, 1, 0.2, 1, 0.4, -4, 90, 130), heat: s("Canicule", 0, 0.1, 0.05, 0, 0, 13, 180, 300), cold: s("Vague de froid", 0, 0.35, 0.25, 0.5, 0, -15, 180, 300), acid: s("Pluie acide", 0.7, 0.25, 0.4, 0.95, 0, -2, 110, 200),
  fumes: s("Fumées", 0, 0.2, 0.25, 0.5, 0, 0, 220, 420), ash: s("Pluie de cendres", 0, 0.3, 0.6, 0.8, 0, -3, 160, 300), slag: s("Averse de scories", 0, 0.35, 0.3, 0.7, 0, 4, 80, 130), draft: s("Appel d’air", 0, 1, 0.05, 0.3, 0, -9, 120, 220), bellows: s("Souffle du Creuset", 0, 0.1, 0.1, 0.2, 0, 11, 110, 200),
  still: s("Air immobile", 0, 0, 0.12, 0, 0, 0, 240, 460), spores: s("Nuée de spores", 0, 0.12, 0.8, 0, 0, 1, 130, 230), pulse: s("Pulsation", 0, 0.05, 0.05, 0, 0, 2, 140, 240), dark: s("Le noir", 0, 0, 0.3, 0, 0, -4, 90, 150), drip: s("Ruissellement", 0.4, 0.05, 0.2, 0, 0, -3, 150, 280),
  slack: s("Mer étale", 0, 0.1, 0.05, 0.1, 0, 0, 240, 460), swell: s("Houle", 0, 0.55, 0.06, 0.4, 0, -2, 190, 340), squall: s("Grain", 0.9, 1, 0.35, 0.95, 0.9, -5, 130, 220), seafog: s("Brume de mer", 0, 0.1, 0.85, 0.35, 0, -2, 150, 260), falling: s("La mer tombe", 0.75, 0.2, 0.2, 0.2, 0, -3, 110, 190),
  glass: s("Air de verre", 0, 0.1, 0, 0.1, 0, -2, 240, 420), snowfall: s("Neige", 0.35, 0.2, 0.3, 0.55, 0, 0, 200, 380), blizzard: s("Blizzard", 0.9, 1, 0.95, 1, 0, -11, 120, 210), thaw: s("Dégivrage", 0.12, 0.05, 0.3, 0.2, 0, 12, 110, 180), aurora: s("Lueurs", 0, 0.05, 0, 0, 0, -4, 160, 280),
};
/** Chances by region, then nudged by the season. */
export const FORECAST: Record<0 | 1 | 2 | 3 | 4 | 5, Partial<Record<Sky, number>>> = {
  0: { clear: 9, cloudy: 6, mist: 3, rain: 5, storm: 2.4, gale: 2, tornado: 0.5, heat: 0.8, cold: 0.8 },
  1: { cloudy: 6, mist: 8, rain: 3, acid: 3.6, storm: 1.4 },
  2: { fumes: 9, ash: 5, slag: 2.6, draft: 3, bellows: 2.6 },
  3: { still: 9, spores: 3.4, pulse: 4, dark: 2.2, drip: 4 },
  4: { slack: 8, swell: 6, squall: 3, seafog: 3, falling: 2.6 },
  5: { glass: 7, snowfall: 7, blizzard: 3, thaw: 1.8, aurora: 3.4 },
};
export interface Season {
  name: string;
  heat: number;
  /** Growth of crops, and what the sky leans to. */
  growth: number;
  sways: Partial<Record<Sky, number>>;
}
export const SEASONS: Season[] = [
  { name: "Éveil", heat: 0, growth: 1.2, sways: { rain: 1.4, mist: 1.4 } },
  { name: "Plénitude", heat: 4, growth: 1.4, sways: { heat: 5, storm: 1.6, cold: 0 } },
  { name: "Rouille", heat: -2, growth: 0.9, sways: { gale: 2.4, tornado: 2, mist: 1.5, heat: 0.3 } },
  { name: "Veille", heat: -8, growth: 0.5, sways: { cold: 6, heat: 0, storm: 0.5, clear: 0.7 } },
];
export const SEASON_DAYS = 6;
export const REGIONS = [
  { name: "Les Jardins oubliés", heat: 17 },
  { name: "Les Marais de corrosion", heat: 12 },
  { name: "La Fonderie éternelle", heat: 28 },
  { name: "Les Profondeurs", heat: 7 },
  { name: "L’Océan suspendu", heat: 13 },
  { name: "Le Secteur cryogénique", heat: -16 },
] as const;
