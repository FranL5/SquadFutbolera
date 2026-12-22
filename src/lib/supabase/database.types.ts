import type { FootballRegion, ImpostorCategoryId, TriviaSectionId } from "@/config/regions";
import type { AnyGameConfig, DifficultyLevel, GameSlug, RoomStatus, SessionPace } from "@/modules/games/types";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type PlayerPosition = "GK" | "DEF" | "MID" | "FWD";

export interface CompetitionRow {
  id: string;
  external_id: number | null;
  slug: string;
  name: string;
  short_name: string;
  country: string;
  region: FootballRegion;
  type: "league" | "cup" | "international";
  current_season: number;
}

export interface TeamRow {
  id: string;
  slug: string;
  name: string;
  short_name: string;
  country: string;
  region: FootballRegion;
  primary_competition_slug: string;
  founded_year: number;
  stadium_name: string;
  stadium_capacity: number;
  primary_color: string;
  secondary_color: string;
  base_budget_eur: number;
  is_national_team: boolean;
}

export interface PlayerAttributes {
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defending: number;
  physical: number;
}

export interface PlayerRow {
  id: string;
  slug: string;
  full_name: string;
  known_as: string;
  nationality: string;
  age: number;
  position: PlayerPosition;
  detailed_position: string;
  current_team_slug: string;
  previous_teams: string[];
  regions: FootballRegion[];
  overall_rating: number;
  market_value_eur: number;
  career_goals: number;
  career_assists: number;
  career_appearances: number;
  is_legend: boolean;
  attributes: PlayerAttributes;
}

export interface ClubHonorRow {
  team_slug: string;
  title_name: string;
  region: FootballRegion;
  scope: "local" | "continental" | "world";
  titles_count: number;
  first_title_year: number;
  last_title_year: number;
}

export interface FixtureRow {
  id: string;
  external_id: number;
  competition_slug: string;
  matchday: string;
  home_team_slug: string;
  away_team_slug: string;
  kickoff_at: string;
  status: "scheduled" | "live" | "finished" | "postponed" | "cancelled";
  home_score: number | null;
  away_score: number | null;
  venue: string;
  is_featured: boolean;
}

export interface TriviaQuestionRow {
  id: string;
  region: FootballRegion;
  section: TriviaSectionId;
  difficulty: DifficultyLevel;
  question: string;
  options: [string, string, string, string];
  correct_index: number;
  explanation: string;
  source_type: "curated" | "generated";
}

export interface ApproxQuestionRow {
  id: string;
  region: FootballRegion;
  category: "goals" | "stadiums" | "titles" | "transfers" | "appearances" | "years" | "value";
  difficulty: DifficultyLevel;
  question: string;
  exact_answer: number;
  unit: string;
  min_hint: number;
  max_hint: number;
  context_note: string;
  source_type: "curated" | "generated";
}

export interface ImpostorWordRow {
  id: string;
  category: ImpostorCategoryId;
  region: FootballRegion | null;
  word: string;
  vague_hint: string;
  difficulty: DifficultyLevel;
  bot_clues?: string[];
}

export interface Database {
  public: {
    Tables: {
      rooms: {
        Row: {
          id: string;
          code: string;
          name: string;
          host_id: string;
          active_game_slug: GameSlug;
          status: RoomStatus;
          config: AnyGameConfig;
          max_players: number;
          created_at: string;
          updated_at: string;
        };
      };
      room_players: {
        Row: {
          id: string;
          room_id: string;
          user_id: string;
          nickname: string;
          role: "host" | "player";
          is_ready: boolean;
          is_connected: boolean;
          room_score: number;
          coins: number;
          joined_at: string;
        };
      };
      game_sessions: {
        Row: {
          id: string;
          room_id: string;
          game_slug: GameSlug;
          pace: SessionPace;
          status: string;
          config: Json;
          state: Json;
          current_round: number;
          total_rounds: number;
        };
      };
    };
  };
}
