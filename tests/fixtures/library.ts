import type {EmulatorProfile, Game, GameInfo, LibraryData} from "../../src/types";
// Données démo avec de vrais assets Steam pour prévisualiser l'interface.
const DEMO_INFO: Record<string, GameInfo> = {
  "Halo Infinite": {
    description:
      "Halo Infinite est un FPS futuriste. Le Master Chief affronte les Écorchés sur Zeta Halo dans une campagne ouverte, avec un multijoueur gratuit compétitif.",
    cover:
      "https://cdn.cloudflare.steamstatic.com/steam/apps/1240440/library_600x900_2x.jpg",
    hero: "https://cdn.cloudflare.steamstatic.com/steam/apps/1240440/library_hero.jpg",
    trailer: null,
    rating: 79,
    released: "2021-12-08",
    genres: ["Shooter", "Aventure", "Science-fiction"],
  },
  "Cyberpunk 2077": {
    description:
      "Cyberpunk 2077 est un RPG d'action en monde ouvert situé à Night City. Incarne V, un mercenaire en quête d'un implant légendaire.",
    cover:
      "https://cdn.cloudflare.steamstatic.com/steam/apps/1091500/library_600x900_2x.jpg",
    hero: "https://cdn.cloudflare.steamstatic.com/steam/apps/1091500/library_hero.jpg",
    trailer: null,
    rating: 86,
    released: "2020-12-10",
    genres: ["RPG", "Monde ouvert", "Cyberpunk"],
  },
  "Forza Horizon 5": {
    description:
      "Explore les paysages dynamiques du Mexique dans ce festival automobile en monde ouvert. Des centaines de voitures, des courses sans fin.",
    cover:
      "https://cdn.cloudflare.steamstatic.com/steam/apps/1551360/library_600x900_2x.jpg",
    hero: "https://cdn.cloudflare.steamstatic.com/steam/apps/1551360/library_hero.jpg",
    trailer: null,
    rating: 91,
    released: "2021-11-09",
    genres: ["Course", "Monde ouvert"],
  },
  "Super Smash Bros Melee": {
    description:
      "Le jeu de combat GameCube culte. Les plus grands combattants Nintendo s'affrontent dans des arènes déchaînées, seul ou à 4 joueurs.",
    cover: null,
    hero: null,
    trailer: null,
    rating: 92,
    released: "2001-11-21",
    genres: ["Combat", "Party"],
  },
  "God of War II": {
    description:
      "Kratos, le fantôme de Sparte, remonte le temps pour changer son destin dans l'un des meilleurs action-aventure de la PS2.",
    cover: null,
    hero: null,
    trailer: null,
    rating: 93,
    released: "2007-03-13",
    genres: ["Action", "Aventure", "Mythologie"],
  },
};

const DEMO_EMULATORS: EmulatorProfile[] = [
  {
    id: "dolphin",
    name: "Dolphin (GameCube/Wii)",
    exe_path: "",
    args: "-b -e {rom}",
    extensions: ["iso", "gcm", "wbfs"],
  },
  {
    id: "pcsx2",
    name: "PCSX2 (PS2)",
    exe_path: "",
    args: "{rom}",
    extensions: ["iso", "chd"],
  },
  {
    id: "ppsspp",
    name: "PPSSPP (PSP)",
    exe_path: "",
    args: "{rom}",
    extensions: ["iso", "cso", "pbp"],
  },
];

function demoGames(): Game[] {
  const titles: [string, Game["kind"], number, boolean][] = [
    ["Halo Infinite", "native", 4, true],
    ["Forza Horizon 5", "native", 2, false],
    ["Cyberpunk 2077", "native", 1, true],
    ["Super Smash Bros Melee", "emulated", 4, true],
    ["Mario Kart Wii", "emulated", 4, false],
    ["God of War II", "emulated", 1, false],
    ["GTA San Andreas", "emulated", 2, false],
    ["Monster Hunter Freedom Unite", "emulated", 4, false],
  ];
  const now = Math.floor(Date.now() / 1000);
  return titles.map(([title, kind, players, favorite], i) => ({
    id: `demo-${i}`,
    title,
    path:
      kind === "native"
        ? `C:\\Jeux\\${title}\\${title}.exe`
        : `D:\\ROMs\\${title}.iso`,
    kind,
    emulator: kind === "emulated" ? DEMO_EMULATORS[i % 3].id : null,
    cover: DEMO_INFO[title]?.cover ?? null,
    hero: DEMO_INFO[title]?.hero ?? null,
    trailer: DEMO_INFO[title]?.trailer ?? null,
    description: DEMO_INFO[title]?.description ?? null,
    genres: DEMO_INFO[title]?.genres ?? [],
    rating: DEMO_INFO[title]?.rating ?? null,
    players,
    favorite,
    playtime_secs: [8422, 1300, 0, 30000, 5400, 7200, 18000, 950][i],
    last_played: i < 5 ? now - i * 86400 : null,
    added_at: now - (i + 1) * 86400 * 3,
  }));
}

export const fixtureLibrary: LibraryData = {
  games: demoGames(),
  emulators: DEMO_EMULATORS,
  profiles: [
    { id: "p-slyker", name: "Slyker", avatar: 0, created_at: 0 },
    { id: "p-lea", name: "Léa", avatar: 3, created_at: 0 },
  ],
  last_profile_id: null,
  settings: { rawg_api_key: null, sound_enabled: true },
};
