export type FootballRegion = "uruguay" | "europe" | "continental" | "world";
export type RegionSelection = FootballRegion | "mix";

export interface RegionOption {
  id: FootballRegion;
  label: string;
  shortLabel: string;
  description: string;
  accent: string;
  emoji: string;
}

export const REGION_OPTIONS: RegionOption[] = [
  {
    id: "uruguay",
    label: "Fútbol Uruguayo",
    shortLabel: "Uruguay",
    description: "AUF, Nacional, Peñarol, la Celeste e ídolos locales",
    accent: "#38BDF8",
    emoji: "🇺🇾",
  },
  {
    id: "europe",
    label: "Europa",
    shortLabel: "Europa",
    description: "Champions League, Premier, LaLiga y Serie A",
    accent: "#22C55E",
    emoji: "🇪🇺",
  },
  {
    id: "continental",
    label: "Libertadores / Copa América",
    shortLabel: "Continental",
    description: "Sudamérica, coperos, clásicos y selección",
    accent: "#F59E0B",
    emoji: "🏆",
  },
  {
    id: "world",
    label: "Mundiales",
    shortLabel: "Mundiales",
    description: "Copas del Mundo, leyendas y récords globales",
    accent: "#A78BFA",
    emoji: "🌍",
  },
];

export const ALL_REGIONS: FootballRegion[] = ["uruguay", "europe", "continental", "world"];

export type TriviaSectionId =
  | "uruguay"
  | "european_clubs"
  | "libertadores_sudamericana"
  | "world_cups"
  | "transfers_careers"
  | "titles_records";

export const TRIVIA_SECTIONS: Array<{
  id: TriviaSectionId;
  label: string;
  shortLabel: string;
  region: FootballRegion;
}> = [
  { id: "uruguay", label: "Fútbol Uruguayo", shortLabel: "AUF / Celeste", region: "uruguay" },
  { id: "european_clubs", label: "Clubes Europeos", shortLabel: "Europa", region: "europe" },
  {
    id: "libertadores_sudamericana",
    label: "Libertadores y Sudamericana",
    shortLabel: "CONMEBOL",
    region: "continental",
  },
  { id: "world_cups", label: "Mundiales", shortLabel: "Mundiales", region: "world" },
  {
    id: "transfers_careers",
    label: "Fichajes y Trayectorias",
    shortLabel: "Trayectorias",
    region: "europe",
  },
  { id: "titles_records", label: "Títulos y Récords", shortLabel: "Récords", region: "world" },
];

export type ImpostorCategoryId =
  | "uruguayan_players"
  | "world_stars"
  | "legends"
  | "clubs"
  | "national_teams"
  | "managers_legends"
  | "stadiums"
  | "custom";

export const IMPOSTOR_CATEGORIES: Array<{
  id: ImpostorCategoryId;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  { id: "uruguayan_players", label: "Jugadores Uruguayos", shortLabel: "Jugador Uruguayo", description: "Actuales y medio/difícil" },
  { id: "world_stars", label: "Jugadores del Mundo", shortLabel: "Jugador del Mundo", description: "Estrellas y jugadores menos obvios" },
  { id: "legends", label: "Leyendas", shortLabel: "Leyenda", description: "Ídolos históricos retirados" },
  { id: "clubs", label: "Clubes", shortLabel: "Club", description: "Uruguay, Sudamérica y Europa" },
  { id: "national_teams", label: "Selecciones", shortLabel: "Selección", description: "Países futboleros" },
  { id: "managers_legends", label: "DTs", shortLabel: "DT", description: "Entrenadores históricos y actuales" },
  { id: "stadiums", label: "Estadios", shortLabel: "Estadio", description: "Catedrales y canchas icónicas" },
  { id: "custom", label: "Personalizada", shortLabel: "Personalizada", description: "Chistes internos del grupo" },
];

export type ConquestMapId = "uruguay" | "south_america" | "europe" | "world";

export const CONQUEST_MAPS: Array<{
  id: ConquestMapId;
  label: string;
  territories: number;
  description: string;
}> = [
  { id: "uruguay", label: "Uruguay por departamentos", territories: 19, description: "Conquistá los 19 departamentos" },
  { id: "south_america", label: "Sudamérica", territories: 12, description: "Mapa CONMEBOL clásico" },
  { id: "europe", label: "Europa", territories: 16, description: "Ligas y capitales top" },
  { id: "world", label: "Mapa Mundial", territories: 20, description: "Dominación global" },
];

export type SabotageCardId = "double_captain" | "spy" | "var_block" | "steal_prediction";

export const SABOTAGE_CARDS: Array<{
  id: SabotageCardId;
  label: string;
  shortLabel: string;
  cost: number;
  description: string;
  accent: string;
}> = [
  {
    id: "double_captain",
    label: "x2 Capitán",
    shortLabel: "x2 Cap",
    cost: 40,
    description: "Duplica los puntos ganados en un partido elegido.",
    accent: "#F59E0B",
  },
  {
    id: "spy",
    label: "Espía",
    shortLabel: "Espía",
    cost: 30,
    description: "Revela el pronóstico secreto de un rival antes del cierre.",
    accent: "#38BDF8",
  },
  {
    id: "var_block",
    label: "Bloqueo / VAR",
    shortLabel: "VAR",
    cost: 65,
    description: "Anula los puntos de un rival en un partido específico.",
    accent: "#EF4444",
  },
  {
    id: "steal_prediction",
    label: "Robo de Pronóstico",
    shortLabel: "Robo",
    cost: 55,
    description: "Copia el pronóstico del puntero en un partido elegido.",
    accent: "#A78BFA",
  },
];

export const FORMATIONS = ["4-3-3", "4-4-2", "3-5-2", "4-2-3-1"] as const;
export type FormationId = (typeof FORMATIONS)[number];

export const PENCA_COMPETITIONS = [
  { slug: "campeonato-uruguayo", label: "Uruguayo AUF" },
  { slug: "copa-libertadores", label: "Libertadores" },
  { slug: "champions-league", label: "Champions" },
  { slug: "premier-league", label: "Premier League" },
  { slug: "la-liga", label: "LaLiga" },
  { slug: "serie-a", label: "Serie A" },
  { slug: "world-cup", label: "Mundial / Elim." },
] as const;
