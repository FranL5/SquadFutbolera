import type { FootballRegion, TriviaSectionId } from "@/config/regions";
import {
  SEED_CLUB_HONORS,
  SEED_PLAYERS,
  SEED_TEAMS,
  SEED_TRIVIA_QUESTIONS,
  getTeamBySlug,
} from "@/lib/demo/seed-data";
import type { TriviaQuestionRow } from "@/lib/supabase/database.types";

function pickDistractors(pool: string[], correct: string, count = 3): string[] {
  const unique = Array.from(new Set(pool.filter((item) => item !== correct)));
  const shuffled = unique.sort((a, b) => a.localeCompare(b));
  return shuffled.slice(0, count);
}

function buildOptions(correct: string, distractors: string[], seedIdx: number): {
  options: [string, string, string, string];
  correctIndex: number;
} {
  const arr = [correct, ...distractors.slice(0, 3)];
  // Rotación determinista para evitar hydration mismatch en SSR
  const shift = seedIdx % 4;
  const rotated = arr.map((_, i) => arr[(i + shift) % 4]) as [string, string, string, string];
  return {
    options: rotated,
    correctIndex: rotated.indexOf(correct),
  };
}

/**
 * Genera preguntas de Trivia directamente desde las tablas de jugadores, equipos y palmarés.
 * Cuando `/lib/sync` actualice fichajes o títulos, estas preguntas se mantienen al día automáticamente.
 */
export function generateDynamicTriviaQuestions(options?: {
  regions?: FootballRegion[];
  sections?: TriviaSectionId[];
  limit?: number;
}): TriviaQuestionRow[] {
  const regions = options?.regions?.length
    ? options.regions
    : (["uruguay", "europe", "continental", "world"] as FootballRegion[]);
  const limit = options?.limit ?? 8;

  const generated: TriviaQuestionRow[] = [];

  // 1) Club actual / de referencia de jugadores reales
  const matchingPlayers = SEED_PLAYERS.filter(
    (p) => !p.is_legend && p.regions.some((r) => regions.includes(r)),
  );
  const clubNames = SEED_TEAMS.filter((t) => !t.is_national_team).map((t) => t.name);

  matchingPlayers.slice(0, 4).forEach((player, i) => {
    const team = getTeamBySlug(player.current_team_slug);
    if (!team || team.is_national_team) return;
    const distractors = pickDistractors(clubNames, team.name, 3);
    const { options: opts, correctIndex } = buildOptions(team.name, distractors, i + 1);
    generated.push({
      id: `gen-trivia-club-${player.slug}`,
      region: player.regions[0],
      section: "transfers_careers",
      difficulty: "easy",
      question: `¿En qué club figura actualmente ${player.known_as} en nuestra base?`,
      options: opts,
      correct_index: correctIndex,
      explanation: `${player.full_name} (${player.nationality}) está registrado en ${team.name}.`,
      source_type: "generated",
    });
  });

  // 2) Estadios de clubes
  const matchingTeams = SEED_TEAMS.filter(
    (t) => !t.is_national_team && regions.includes(t.region),
  );
  const stadiumNames = SEED_TEAMS.map((t) => t.stadium_name);

  matchingTeams.slice(0, 3).forEach((team, i) => {
    const distractors = pickDistractors(stadiumNames, team.stadium_name, 3);
    const { options: opts, correctIndex } = buildOptions(team.stadium_name, distractors, i + 2);
    generated.push({
      id: `gen-trivia-stadium-${team.slug}`,
      region: team.region,
      section: team.region === "uruguay" ? "uruguay" : "european_clubs",
      difficulty: "medium",
      question: `¿Cómo se llama el estadio local de ${team.name}?`,
      options: opts,
      correct_index: correctIndex,
      explanation: `${team.stadium_name} tiene capacidad aproximada para ${team.stadium_capacity.toLocaleString("es-UY")} espectadores.`,
      source_type: "generated",
    });
  });

  // 3) Palmarés / títulos
  const honors = SEED_CLUB_HONORS.filter((h) => regions.includes(h.region));
  honors.slice(0, 3).forEach((honor, i) => {
    const team = getTeamBySlug(honor.team_slug);
    if (!team) return;
    const nums = [
      String(Math.max(1, honor.titles_count - 2)),
      String(Math.max(1, honor.titles_count - 1)),
      String(honor.titles_count + 1),
      String(honor.titles_count + 3),
    ];
    const distractors = pickDistractors(nums, String(honor.titles_count), 3);
    const { options: opts, correctIndex } = buildOptions(String(honor.titles_count), distractors, i);
    generated.push({
      id: `gen-trivia-honor-${honor.team_slug}-${i}`,
      region: honor.region,
      section: "titles_records",
      difficulty: "medium",
      question: `¿Cuántos títulos de ${honor.title_name} registra ${team.name}?`,
      options: opts,
      correct_index: correctIndex,
      explanation: `Primer título: ${honor.first_title_year} · Último: ${honor.last_title_year}.`,
      source_type: "generated",
    });
  });

  return generated.slice(0, limit);
}

export function getCombinedTriviaPool(options?: {
  regions?: FootballRegion[];
  sections?: TriviaSectionId[];
  limit?: number;
}): TriviaQuestionRow[] {
  const regions = options?.regions?.length
    ? options.regions
    : (["uruguay", "europe", "continental", "world"] as FootballRegion[]);
  const curated = SEED_TRIVIA_QUESTIONS.filter((q) => {
    const regionOk = regions.includes(q.region);
    const sectionOk = !options?.sections?.length || options.sections.includes(q.section);
    return regionOk && sectionOk;
  });
  const dynamic = generateDynamicTriviaQuestions({ regions, limit: 6 });
  return [...curated, ...dynamic].slice(0, options?.limit ?? 12);
}
