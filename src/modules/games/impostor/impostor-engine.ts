import { IMPOSTOR_CATEGORIES, type ImpostorCategoryId } from "@/config/regions";
import { SEED_IMPOSTOR_WORDS } from "@/lib/demo/seed-data";
import type { ImpostorWordRow } from "@/lib/supabase/database.types";
import type { DifficultyLevel } from "@/modules/games/types";

export interface ImpostorPlayer {
  id: string;
  name: string;
  teamSlug?: string;
  isHuman: boolean;
}

export interface ImpostorRoundSetup {
  word: ImpostorWordRow;
  impostorIds: string[];
  starterId: string;
}

export type ImpostorDifficultyFilter = "mix" | DifficultyLevel;

const GENERIC_IMPOSTOR_BLUFFS = [
  "Intenso",
  "Clave",
  "Historia",
  "Estilo",
  "Calidad",
  "Cancha",
  "Ritmo",
  "Nivel",
  "Mística",
  "Detalle",
];

export function getImpostorCategoryLabel(category: ImpostorCategoryId): string {
  return IMPOSTOR_CATEGORIES.find((c) => c.id === category)?.shortLabel ?? "Fútbol";
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function pickImpostorWord(
  categories: ImpostorCategoryId[],
  customWords: string[] = [],
  excludeWord?: string,
  difficulty: ImpostorDifficultyFilter = "mix",
): ImpostorWordRow {
  const customPool: ImpostorWordRow[] = categories.includes("custom")
    ? customWords
        .map((w) => w.trim())
        .filter(Boolean)
        .map((w, idx) => ({
          id: `custom-${idx}-${w}`,
          category: "custom",
          region: null,
          word: w,
          vague_hint: "Grupo",
          difficulty: "medium",
          bot_clues: ["Interna", "Banda", "Anécdota", "Código"],
        }))
    : [];

  const standardPool = SEED_IMPOSTOR_WORDS.filter((w) =>
    categories.includes(w.category),
  );

  let pool = [...customPool, ...standardPool];
  if (pool.length === 0) pool = [...SEED_IMPOSTOR_WORDS];
  if (excludeWord && pool.length > 1) {
    pool = pool.filter((w) => w.word !== excludeWord);
  }

  // Filtrado por dificultad: en 'mix' priorizamos 70% media/difícil para evitar que salgan siempre los más obvios
  if (difficulty !== "mix") {
    const exact = pool.filter((w) => w.difficulty === difficulty);
    if (exact.length > 0) pool = exact;
  } else {
    const harder = pool.filter((w) => w.difficulty === "medium" || w.difficulty === "hard");
    if (harder.length > 0 && Math.random() < 0.72) {
      pool = harder;
    }
  }

  return pool[Math.floor(Math.random() * pool.length)];
}

export function createImpostorRound(
  players: ImpostorPlayer[],
  options: {
    categories: ImpostorCategoryId[];
    customWords?: string[];
    impostorCount: 1 | 2;
    difficulty?: ImpostorDifficultyFilter;
    excludeWord?: string;
  },
): ImpostorRoundSetup {
  const word = pickImpostorWord(
    options.categories,
    options.customWords,
    options.excludeWord,
    options.difficulty ?? "mix",
  );
  const maxImpostors = Math.max(1, Math.min(options.impostorCount, players.length - 2));
  const shuffledIds = shuffle(players.map((p) => p.id));
  const impostorIds = shuffledIds.slice(0, maxImpostors);
  const starterId = players[Math.floor(Math.random() * players.length)].id;

  return { word, impostorIds, starterId };
}

export function getBotClue(
  word: ImpostorWordRow,
  isImpostor: boolean,
  usedClues: Set<string>,
): string {
  if (isImpostor) {
    const candidates = GENERIC_IMPOSTOR_BLUFFS.filter((c) => !usedClues.has(c.toLowerCase()));
    const pool = candidates.length > 0 ? candidates : GENERIC_IMPOSTOR_BLUFFS;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  const clues = word.bot_clues?.length ? word.bot_clues : ["Talento", "Cancha", "Táctica", "Perfil"];
  const unused = clues.filter((c) => !usedClues.has(c.toLowerCase()));
  const pool = unused.length > 0 ? unused : clues;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function simulateBotVotes(
  players: ImpostorPlayer[],
  impostorIds: string[],
  humanTargetId: string | null,
): Record<string, string> {
  const votes: Record<string, string> = {};
  const impostorSet = new Set(impostorIds);

  for (const voter of players) {
    if (voter.isHuman) {
      if (humanTargetId) votes[voter.id] = humanTargetId;
      continue;
    }

    const others = players.filter((p) => p.id !== voter.id);
    if (impostorSet.has(voter.id)) {
      const citizens = others.filter((p) => !impostorSet.has(p.id));
      const pool = citizens.length > 0 ? citizens : others;
      votes[voter.id] = pool[Math.floor(Math.random() * pool.length)].id;
    } else {
      const roll = Math.random();
      const impostorsInOthers = others.filter((p) => impostorSet.has(p.id));
      if (roll < 0.5 && impostorsInOthers.length > 0) {
        votes[voter.id] =
          impostorsInOthers[Math.floor(Math.random() * impostorsInOthers.length)].id;
      } else {
        votes[voter.id] = others[Math.floor(Math.random() * others.length)].id;
      }
    }
  }

  return votes;
}
