import type {
  ConquestMapId,
  FootballRegion,
  FormationId,
  ImpostorCategoryId,
  SabotageCardId,
  TriviaSectionId,
} from "@/config/regions";

export type GameSlug = "auction" | "penca" | "impostor" | "conquest" | "approx";
export type DifficultyLevel = "easy" | "medium" | "hard";
export type SessionPace = "fast" | "daily";
export type RoomStatus = "lobby" | "in_progress" | "finished" | "archived";

export interface BaseGameConfig {
  regions: FootballRegion[];
  rounds: number;
  pace: SessionPace;
}

export interface AuctionConfig extends BaseGameConfig {
  budgetMillions: number;
  formation: FormationId;
  bidTimerSeconds: number;
  tieBreaker: "fastest" | "express_auction";
  cupFormat: "knockout" | "groups_knockout";
}

export interface PencaConfig extends BaseGameConfig {
  competitions: string[];
  enableSabotage: boolean;
  varBlockLimitPerMatchday: number;
  enabledCards: SabotageCardId[];
  exactPoints: number;
  resultPoints: number;
}

export interface ImpostorConfig extends BaseGameConfig {
  mode: "in_person_single" | "in_person_multi" | "online_chat";
  impostorCount: 1 | 2;
  clueLaps: 1 | 2 | 3;
  difficulty: "mix" | DifficultyLevel;
  vagueHintEnabled: boolean;
  debateSeconds: number;
  categories: ImpostorCategoryId[];
  customWords: string[];
}

export interface ConquestConfig extends BaseGameConfig {
  mapId: ConquestMapId;
  turnSeconds: number;
  dailyDefenseHours: number;
  triviaSections: TriviaSectionId[];
  questionsPerDuel: 3 | 5;
  difficulty: DifficultyLevel;
}

export interface ApproxConfig extends BaseGameConfig {
  mode: "quick" | "daily";
  timerSeconds: number;
  scoringSystem: "distance_percent" | "proximity_rank";
  difficulty: DifficultyLevel;
}

export type AnyGameConfig =
  | AuctionConfig
  | PencaConfig
  | ImpostorConfig
  | ConquestConfig
  | ApproxConfig;

export interface GameConfigMap {
  auction: AuctionConfig;
  penca: PencaConfig;
  impostor: ImpostorConfig;
  conquest: ConquestConfig;
  approx: ApproxConfig;
}

export interface GameModuleMeta {
  slug: GameSlug;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  coverImage: string;
  isPlayable: boolean;
  modeBadges: string[];
  minPlayers: number;
  maxPlayers: number;
  accentHex: string;
  accentClass: string;
  phaseLabel: string;
  estimatedMinutes: string;
  rules: string[];
  defaultConfig: AnyGameConfig;
}

export interface RoomPlayerRecord {
  id: string;
  roomId: string;
  userId: string;
  nickname: string;
  role: "host" | "player";
  isReady: boolean;
  isConnected: boolean;
  roomScore: number;
  coins: number;
  favoriteTeamSlug?: string;
  isBot?: boolean;
  joinedAt: string;
}

export interface RoomRecord {
  id: string;
  code: string;
  name: string;
  hostId: string;
  activeGameSlug: GameSlug;
  status: RoomStatus;
  config: AnyGameConfig;
  maxPlayers: number;
  createdAt: string;
  updatedAt: string;
  players: RoomPlayerRecord[];
  source: "local-demo" | "supabase";
}

export interface UserProfileRecord {
  id: string;
  displayName: string;
  favoriteTeamSlug: string;
  isGuest: boolean;
  totalPoints: number;
  gamesPlayed: number;
  gamesWon: number;
  coinsLifetime: number;
  streakDays: number;
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  favoriteTeamSlug: string;
  totalPoints: number;
  gamesPlayed: number;
  gamesWon: number;
  coins: number;
  streakDays: number;
  favoriteGame: GameSlug;
  perGamePoints: Record<GameSlug, number>;
}
