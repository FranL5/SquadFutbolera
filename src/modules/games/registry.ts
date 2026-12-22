import type {
  ApproxConfig,
  AuctionConfig,
  ConquestConfig,
  GameModuleMeta,
  GameSlug,
  ImpostorConfig,
  PencaConfig,
} from "./types";

export const DEFAULT_AUCTION_CONFIG: AuctionConfig = {
  regions: ["uruguay", "europe", "continental", "world"],
  rounds: 11,
  pace: "fast",
  budgetMillions: 100,
  formation: "4-3-3",
  bidTimerSeconds: 20,
  tieBreaker: "fastest",
  cupFormat: "knockout",
};

export const DEFAULT_PENCA_CONFIG: PencaConfig = {
  regions: ["uruguay", "continental", "europe"],
  rounds: 10,
  pace: "daily",
  competitions: ["campeonato-uruguayo", "copa-libertadores", "champions-league"],
  enableSabotage: true,
  varBlockLimitPerMatchday: 1,
  enabledCards: ["double_captain", "spy", "var_block", "steal_prediction"],
  exactPoints: 5,
  resultPoints: 2,
};

export const DEFAULT_IMPOSTOR_CONFIG: ImpostorConfig = {
  regions: ["uruguay", "europe", "world"],
  rounds: 3,
  pace: "fast",
  mode: "online_chat",
  impostorCount: 1,
  clueLaps: 1,
  difficulty: "mix",
  vagueHintEnabled: true,
  debateSeconds: 180,
  categories: ["uruguayan_players", "world_stars", "clubs", "national_teams"],
  customWords: [],
};

export const DEFAULT_CONQUEST_CONFIG: ConquestConfig = {
  regions: ["uruguay", "europe", "continental", "world"],
  rounds: 8,
  pace: "fast",
  mapId: "uruguay",
  turnSeconds: 45,
  dailyDefenseHours: 12,
  triviaSections: [
    "uruguay",
    "european_clubs",
    "libertadores_sudamericana",
    "world_cups",
    "transfers_careers",
    "titles_records",
  ],
  questionsPerDuel: 3,
  difficulty: "medium",
};

export const DEFAULT_APPROX_CONFIG: ApproxConfig = {
  regions: ["uruguay", "europe", "continental", "world"],
  rounds: 6,
  pace: "fast",
  mode: "quick",
  timerSeconds: 20,
  scoringSystem: "distance_percent",
  difficulty: "medium",
};

export const GAME_MODULES: GameModuleMeta[] = [
  {
    slug: "impostor",
    name: "El Impostor Futbolero",
    shortName: "Impostor",
    tagline: "Descubrí quién miente con la pista.",
    description:
      "Jugalo pasando un celular o por chat por turnos. Todos reciben la misma palabra secreta menos el Impostor, que tiene que zafar improvisando.",
    coverImage: "/images/game-impostor.jpg",
    isPlayable: true,
    modeBadges: ["Presencial", "Online / Chat"],
    minPlayers: 3,
    maxPlayers: 16,
    accentHex: "#EF4444",
    accentClass: "text-crimson-400 border-crimson-500/30 bg-crimson-500/10",
    phaseLabel: "Disponible",
    estimatedMinutes: "5–10 min",
    rules: [
      "Todos menos el Impostor reciben la misma palabra futbolera secreta.",
      "Por turnos, cada uno dice o escribe una pista de 1 a 3 palabras sin regalar la respuesta.",
      "En modo presencial se usa tarjeta con toque prolongado para que nadie espíe.",
      "Se debate con reloj y se vota quién es el Impostor.",
      "Si el Impostor evita ser descubierto, gana la ronda.",
    ],
    defaultConfig: DEFAULT_IMPOSTOR_CONFIG,
  },
  {
    slug: "approx",
    name: "Aproximado Futbolero",
    shortName: "Aproximado",
    tagline: "Acertá el número más cerca del real.",
    description:
      "Preguntas donde la respuesta siempre es un número exacto. Tirás tu estimación en secreto y la recta numérica animada define al ganador.",
    coverImage: "/images/game-approx.jpg",
    isPlayable: true,
    modeBadges: ["Rápida", "Desafío Diario"],
    minPlayers: 1,
    maxPlayers: 20,
    accentHex: "#38BDF8",
    accentClass: "text-sky-400 border-sky-500/30 bg-sky-500/10",
    phaseLabel: "Disponible",
    estimatedMinutes: "5–8 min",
    rules: [
      "Cada ronda hace una pregunta con un número exacto (goles, estadios, años, pases).",
      "Ingresá tu estimación en secreto antes de que cierre el reloj.",
      "El acierto exacto suma 250 puntos (bono máximo).",
      "El resto suma según cercanía porcentual o ranking 1°/2°/3°.",
      "En Desafío Diario hay 3 preguntas fijas por día para comparar con amigos.",
    ],
    defaultConfig: DEFAULT_APPROX_CONFIG,
  },
  {
    slug: "conquest",
    name: "Conquista Futbolera",
    shortName: "Conquista",
    tagline: "Mapas interactivos y duelos de Trivia.",
    description:
      "Elegí Uruguay, Sudamérica, Europa o el Mapa Mundial. Atacá territorios vecinos respondiendo duelos de trivia por secciones.",
    coverImage: "/images/game-conquest.jpg",
    isPlayable: true,
    modeBadges: ["Mapa SVG", "En Vivo / Diario"],
    minPlayers: 2,
    maxPlayers: 8,
    accentHex: "#22C55E",
    accentClass: "text-turf-400 border-turf-500/30 bg-turf-500/10",
    phaseLabel: "Disponible",
    estimatedMinutes: "10–20 min",
    rules: [
      "Cada jugador arranca con territorios base en el mapa elegido.",
      "En tu turno elegís un territorio adyacente para atacar o reforzar.",
      "El duelo se define al mejor de 3 o 5 preguntas de las secciones elegidas.",
      "En Modo Diario se juega 1 turno por día con ventana de respuesta para defender.",
    ],
    defaultConfig: DEFAULT_CONQUEST_CONFIG,
  },
  {
    slug: "auction",
    name: "Subasta Ciega de 11",
    shortName: "Subasta 11",
    tagline: "Armá tu equipo y ganá la Copa.",
    description:
      "Con un presupuesto fijo (ej. €100M) todos pujan en secreto jugador por jugador. Al completar los 11 titulares, se simula una Copa Relámpago.",
    coverImage: "/images/game-auction.jpg",
    isPlayable: true,
    modeBadges: ["Mercado", "Copa Relámpago"],
    minPlayers: 2,
    maxPlayers: 10,
    accentHex: "#F59E0B",
    accentClass: "text-trophy-400 border-trophy-500/30 bg-trophy-500/10",
    phaseLabel: "Disponible",
    estimatedMinutes: "12–18 min",
    rules: [
      "Todos arrancan con el mismo presupuesto para completar un 11 según la formación elegida.",
      "Salen jugadores reales de las regiones elegidas uno por uno con reloj de 15–30s.",
      "Las ofertas son secretas hasta que termina el reloj y se revelan con animación.",
      "Al cerrar planteles, se disputa una Copa Relámpago por medias, química y posiciones.",
    ],
    defaultConfig: DEFAULT_AUCTION_CONFIG,
  },
  {
    slug: "penca",
    name: "Penca con Sabotajes",
    shortName: "Penca",
    tagline: "Pronosticá partidos y saboteá al líder.",
    description:
      "Elegí Uruguayo AUF, Libertadores, Champions o ligas europeas. Acertar da puntos y monedas para comprar cartas x2 Capitán, Espía, VAR y Robo.",
    coverImage: "/images/game-penca.jpg",
    isPlayable: false,
    modeBadges: ["Partidos Reales", "Sabotaje"],
    minPlayers: 2,
    maxPlayers: 24,
    accentHex: "#10B981",
    accentClass: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
    phaseLabel: "Próximamente",
    estimatedMinutes: "Temporada",
    rules: [
      "Ingresá tus resultados exactos antes de que comience cada partido.",
      "Acertar ganador suma puntos y monedas; acertar exacto dispara bono extra.",
      "Gastá monedas en la tienda de Sabotaje antes del cierre de la fecha.",
      "El feed de actividad registra cada robo, espionaje y bloqueo VAR del grupo.",
    ],
    defaultConfig: DEFAULT_PENCA_CONFIG,
  },
];

export const GAME_REGISTRY: Record<GameSlug, GameModuleMeta> = GAME_MODULES.reduce(
  (acc, item) => {
    acc[item.slug] = item;
    return acc;
  },
  {} as Record<GameSlug, GameModuleMeta>,
);

export function getDefaultConfigForGame(slug: GameSlug) {
  return structuredClone(GAME_REGISTRY[slug].defaultConfig);
}

export function isValidGameSlug(value: string): value is GameSlug {
  return value in GAME_REGISTRY;
}
