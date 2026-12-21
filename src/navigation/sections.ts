import { IconGrid, IconHome, IconPlus, IconSettings } from "../icons";

export const SECTIONS = [
  { id: "home", label: "Accueil", icon: IconHome },
  { id: "library", label: "Bibliothèque", icon: IconGrid },
  { id: "add", label: "Ajouter", icon: IconPlus },
  { id: "settings", label: "Réglages", icon: IconSettings },
] as const;
