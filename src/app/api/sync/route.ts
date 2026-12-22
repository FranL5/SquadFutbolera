import { NextResponse } from "next/server";
import { TRACKED_LEAGUE_IDS, runFixturesSync } from "@/lib/sync/sync-service";

export async function GET() {
  return NextResponse.json({
    provider: "api-football",
    configured: Boolean(process.env.API_FOOTBALL_KEY),
    trackedLeagues: TRACKED_LEAGUE_IDS,
  });
}

export async function POST(request: Request) {
  const secret = process.env.SYNC_SECRET_TOKEN;
  if (secret) {
    const auth = request.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Token de sincronización inválido" }, { status: 401 });
    }
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      leagueExternalId?: number;
      season?: number;
    };
    const leagueId = body.leagueExternalId ?? 268; // Campeonato Uruguayo por defecto
    const season = body.season ?? 2026;
    const summary = await runFixturesSync(leagueId, season);
    return NextResponse.json(summary);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error en sincronización";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
