export interface SyncCompetitionDTO {
  externalId: number;
  slug: string;
  name: string;
  shortName: string;
  country: string;
  region: "uruguay" | "europe" | "continental" | "world";
  type: "league" | "cup" | "international";
  season: number;
  logoUrl?: string;
}

export interface SyncTeamDTO {
  externalId: number;
  slug: string;
  name: string;
  shortName: string;
  country: string;
  region: "uruguay" | "europe" | "continental" | "world";
  foundedYear?: number;
  stadiumName?: string;
  stadiumCapacity?: number;
  logoUrl?: string;
}

export interface SyncPlayerDTO {
  externalId: number;
  slug: string;
  fullName: string;
  knownAs: string;
  nationality: string;
  age?: number;
  position: "GK" | "DEF" | "MID" | "FWD";
  currentTeamExternalId?: number;
  photoUrl?: string;
  seasonGoals?: number;
  seasonAssists?: number;
}

export interface SyncFixtureDTO {
  externalId: number;
  competitionExternalId: number;
  season: number;
  matchday: string;
  homeTeamExternalId: number;
  awayTeamExternalId: number;
  kickoffAt: string;
  status: "scheduled" | "live" | "finished" | "postponed" | "cancelled";
  homeScore?: number | null;
  awayScore?: number | null;
  venue?: string;
}

export interface FootballDataProvider {
  readonly name: string;
  fetchTeamsByLeague(leagueExternalId: number, season: number): Promise<SyncTeamDTO[]>;
  fetchFixturesByLeague(leagueExternalId: number, season: number): Promise<SyncFixtureDTO[]>;
  fetchPlayersByTeam(teamExternalId: number, season: number): Promise<SyncPlayerDTO[]>;
}
