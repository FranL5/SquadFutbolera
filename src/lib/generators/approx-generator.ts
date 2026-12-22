import type { FootballRegion } from "@/config/regions";
import {
  SEED_APPROX_QUESTIONS,
  SEED_CLUB_HONORS,
  SEED_PLAYERS,
  SEED_TEAMS,
  getTeamBySlug,
} from "@/lib/demo/seed-data";
import type { ApproxQuestionRow } from "@/lib/supabase/database.types";

/**
 * Genera preguntas de Aproximado Futbolero directamente desde equipos, jugadores y títulos.
 */
export function generateDynamicApproxQuestions(options?: {
  regions?: FootballRegion[];
  limit?: number;
}): ApproxQuestionRow[] {
  const regions = options?.regions?.length
    ? options.regions
    : (["uruguay", "europe", "continental", "world"] as FootballRegion[]);
  const limit = options?.limit ?? 6;
  const generated: ApproxQuestionRow[] = [];

  const matchingTeams = SEED_TEAMS.filter((t) => regions.includes(t.region));
  matchingTeams.slice(0, 2).forEach((team) => {
    generated.push({
      id: `gen-approx-cap-${team.slug}`,
      region: team.region,
      category: "stadiums",
      difficulty: "medium",
      question: `¿Cuál es la capacidad de ${team.stadium_name} (${team.short_name})?`,
      exact_answer: team.stadium_capacity,
      unit: "espectadores",
      min_hint: Math.round(team.stadium_capacity * 0.55),
      max_hint: Math.round(team.stadium_capacity * 1.45),
      context_note: `Estadio de ${team.name} (${team.country}).`,
      source_type: "generated",
    });

    generated.push({
      id: `gen-approx-founded-${team.slug}`,
      region: team.region,
      category: "years",
      difficulty: "easy",
      question: `¿En qué año se fundó ${team.name}?`,
      exact_answer: team.founded_year,
      unit: "año",
      min_hint: team.founded_year - 25,
      max_hint: Math.min(2000, team.founded_year + 25),
      context_note: `Club de ${team.country}.`,
      source_type: "generated",
    });
  });

  const matchingPlayers = SEED_PLAYERS.filter(
    (p) => p.career_goals >= 100 && p.regions.some((r) => regions.includes(r)),
  );
  matchingPlayers.slice(0, 2).forEach((player) => {
    generated.push({
      id: `gen-approx-goals-${player.slug}`,
      region: player.regions[0],
      category: "goals",
      difficulty: "hard",
      question: `¿Cuántos goles oficiales de carrera registra ${player.known_as}?`,
      exact_answer: player.career_goals,
      unit: "goles",
      min_hint: Math.round(player.career_goals * 0.65),
      max_hint: Math.round(player.career_goals * 1.35),
      context_note: `En ${player.career_appearances} partidos oficiales registrados.`,
      source_type: "generated",
    });
  });

  const honors = SEED_CLUB_HONORS.filter((h) => regions.includes(h.region));
  if (honors[0]) {
    const team = getTeamBySlug(honors[0].team_slug);
    if (team) {
      generated.push({
        id: `gen-approx-honor-${honors[0].team_slug}`,
        region: honors[0].region,
        category: "titles",
        difficulty: "medium",
        question: `¿Cuántos títulos de ${honors[0].title_name} suma ${team.name}?`,
        exact_answer: honors[0].titles_count,
        unit: "títulos",
        min_hint: Math.max(1, honors[0].titles_count - 15),
        max_hint: honors[0].titles_count + 15,
        context_note: `Última conquista en ${honors[0].last_title_year}.`,
        source_type: "generated",
      });
    }
  }

  return generated.slice(0, limit);
}

export function getCombinedApproxPool(options?: {
  regions?: FootballRegion[];
  limit?: number;
}): ApproxQuestionRow[] {
  const regions = options?.regions?.length
    ? options.regions
    : (["uruguay", "europe", "continental", "world"] as FootballRegion[]);
  const curated = SEED_APPROX_QUESTIONS.filter((q) => regions.includes(q.region));
  const dynamic = generateDynamicApproxQuestions({ regions, limit: 4 });
  return [...curated, ...dynamic].slice(0, options?.limit ?? 10);
}
