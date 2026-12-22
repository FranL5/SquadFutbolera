import type {
  FootballDataProvider,
  SyncFixtureDTO,
  SyncPlayerDTO,
  SyncTeamDTO,
} from "./provider.interface";

const API_BASE_URL = "https://v3.football.api-sports.io";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function mapPosition(raw?: string): "GK" | "DEF" | "MID" | "FWD" {
  const pos = (raw ?? "").toLowerCase();
  if (pos.includes("goal")) return "GK";
  if (pos.includes("def")) return "DEF";
  if (pos.includes("mid")) return "MID";
  return "FWD";
}

function mapStatus(short?: string): SyncFixtureDTO["status"] {
  if (!short) return "scheduled";
  if (["FT", "AET", "PEN"].includes(short)) return "finished";
  if (["1H", "2H", "HT", "ET", "LIVE"].includes(short)) return "live";
  if (["PST", "SUSP"].includes(short)) return "postponed";
  if (["CANC", "ABD"].includes(short)) return "cancelled";
  return "scheduled";
}

function inferRegionFromCountry(country: string): SyncTeamDTO["region"] {
  const c = country.toLowerCase();
  if (c === "uruguay") return "uruguay";
  if (["argentina", "brazil", "brasil", "chile", "colombia", "paraguay", "peru", "ecuador"].includes(c)) {
    return "continental";
  }
  return "europe";
}

export class ApiFootballAdapter implements FootballDataProvider {
  readonly name = "api-football";

  private async request<T>(path: string): Promise<T[]> {
    const apiKey = process.env.API_FOOTBALL_KEY;
    if (!apiKey) {
      throw new Error("API_FOOTBALL_KEY no está configurada en el entorno.");
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        "x-apisports-key": apiKey,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`API-Football respondió HTTP ${response.status} en ${path}`);
    }

    const json = (await response.json()) as { response?: T[] };
    return json.response ?? [];
  }

  async fetchTeamsByLeague(leagueExternalId: number, season: number): Promise<SyncTeamDTO[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rows = await this.request<any>(`/teams?league=${leagueExternalId}&season=${season}`);
    return rows.map((item) => {
      const team = item.team;
      const venue = item.venue;
      return {
        externalId: team.id,
        slug: slugify(team.name),
        name: team.name,
        shortName: (team.code ?? team.name.slice(0, 3)).toUpperCase(),
        country: team.country ?? "Desconocido",
        region: inferRegionFromCountry(team.country ?? ""),
        foundedYear: team.founded ?? undefined,
        stadiumName: venue?.name ?? undefined,
        stadiumCapacity: venue?.capacity ?? undefined,
        logoUrl: team.logo ?? undefined,
      };
    });
  }

  async fetchFixturesByLeague(leagueExternalId: number, season: number): Promise<SyncFixtureDTO[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rows = await this.request<any>(`/fixtures?league=${leagueExternalId}&season=${season}`);
    return rows.map((item) => ({
      externalId: item.fixture.id,
      competitionExternalId: leagueExternalId,
      season,
      matchday: item.league?.round ?? "Fecha",
      homeTeamExternalId: item.teams.home.id,
      awayTeamExternalId: item.teams.away.id,
      kickoffAt: item.fixture.date,
      status: mapStatus(item.fixture.status?.short),
      homeScore: item.goals?.home ?? null,
      awayScore: item.goals?.away ?? null,
      venue: item.fixture.venue?.name ?? undefined,
    }));
  }

  async fetchPlayersByTeam(teamExternalId: number, season: number): Promise<SyncPlayerDTO[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rows = await this.request<any>(`/players?team=${teamExternalId}&season=${season}`);
    return rows.map((item) => {
      const p = item.player;
      const stat = item.statistics?.[0];
      return {
        externalId: p.id,
        slug: slugify(`${p.name}-${p.id}`),
        fullName: `${p.firstname ?? ""} ${p.lastname ?? ""}`.trim() || p.name,
        knownAs: p.name,
        nationality: p.nationality ?? "Desconocida",
        age: p.age ?? undefined,
        position: mapPosition(stat?.games?.position),
        currentTeamExternalId: teamExternalId,
        photoUrl: p.photo ?? undefined,
        seasonGoals: stat?.goals?.total ?? 0,
        seasonAssists: stat?.goals?.assists ?? 0,
      };
    });
  }
}
