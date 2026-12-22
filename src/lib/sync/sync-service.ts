import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { ApiFootballAdapter } from "./api-football.adapter";
import type { FootballDataProvider } from "./provider.interface";

export interface SyncSummary {
  provider: string;
  mode: "live" | "dry-run";
  entityType: string;
  recordsUpserted: number;
  message: string;
}

export const TRACKED_LEAGUE_IDS = [
  { externalId: 268, name: "Campeonato Uruguayo AUF" },
  { externalId: 13, name: "Copa Libertadores" },
  { externalId: 2, name: "UEFA Champions League" },
  { externalId: 39, name: "Premier League" },
  { externalId: 140, name: "LaLiga" },
  { externalId: 135, name: "Serie A" },
];

export async function runFixturesSync(
  leagueExternalId: number,
  season = 2026,
  provider: FootballDataProvider = new ApiFootballAdapter(),
): Promise<SyncSummary> {
  const admin = getSupabaseAdminClient();
  const hasApiKey = Boolean(process.env.API_FOOTBALL_KEY);

  if (!admin || !hasApiKey) {
    return {
      provider: provider.name,
      mode: "dry-run",
      entityType: "fixtures",
      recordsUpserted: 0,
      message:
        "Sincronización en espera: configurá API_FOOTBALL_KEY y SUPABASE_SERVICE_ROLE_KEY en .env.local para sincronizar datos reales.",
    };
  }

  const { data: logRow } = await admin
    .from("sync_logs")
    .insert({
      source: provider.name,
      entity_type: "fixtures",
      status: "running",
    })
    .select("id")
    .single();

  try {
    const fixtures = await provider.fetchFixturesByLeague(leagueExternalId, season);
    let upserted = 0;

    for (const fx of fixtures) {
      const { data: comp } = await admin
        .from("competitions")
        .select("id")
        .eq("external_id", fx.competitionExternalId)
        .maybeSingle();
      const { data: home } = await admin
        .from("teams")
        .select("id")
        .eq("external_id", fx.homeTeamExternalId)
        .maybeSingle();
      const { data: away } = await admin
        .from("teams")
        .select("id")
        .eq("external_id", fx.awayTeamExternalId)
        .maybeSingle();

      if (!comp || !home || !away) continue;

      const { error } = await admin.from("fixtures").upsert(
        {
          external_id: fx.externalId,
          competition_id: comp.id,
          season: fx.season,
          matchday: fx.matchday,
          home_team_id: home.id,
          away_team_id: away.id,
          kickoff_at: fx.kickoffAt,
          status: fx.status,
          home_score: fx.homeScore ?? null,
          away_score: fx.awayScore ?? null,
          venue: fx.venue ?? null,
        },
        { onConflict: "external_id" },
      );

      if (!error) upserted += 1;
    }

    if (logRow?.id) {
      await admin
        .from("sync_logs")
        .update({
          status: "success",
          records_upserted: upserted,
          finished_at: new Date().toISOString(),
        })
        .eq("id", logRow.id);
    }

    return {
      provider: provider.name,
      mode: "live",
      entityType: "fixtures",
      recordsUpserted: upserted,
      message: `Se actualizaron ${upserted} partidos desde ${provider.name}.`,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error desconocido en sync";
    if (logRow?.id) {
      await admin
        .from("sync_logs")
        .update({
          status: "failed",
          error_message: message,
          finished_at: new Date().toISOString(),
        })
        .eq("id", logRow.id);
    }
    throw err;
  }
}
