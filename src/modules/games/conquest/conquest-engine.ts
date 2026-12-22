import type { ConquestMapId, FootballRegion, TriviaSectionId } from "@/config/regions";
import { getCombinedTriviaPool } from "@/lib/generators/trivia-generator";
import type { TriviaQuestionRow } from "@/lib/supabase/database.types";
import type { DifficultyLevel } from "@/modules/games/types";
import { CONQUEST_MAP_DEFS } from "./maps";

export interface Commander {
  id: string;
  name: string;
  color: string;
  teamSlug?: string;
  isHuman: boolean;
}

export interface TerritoryState {
  ownerId: string | null;
  defense: number; // 1..3
}

export type ConquestBoard = Record<string, TerritoryState>;

export const COMMANDER_COLORS = ["#22C55E", "#F59E0B", "#38BDF8", "#EF4444"];

export function createInitialBoard(
  mapId: ConquestMapId,
  commanders: Commander[],
): ConquestBoard {
  const map = CONQUEST_MAP_DEFS[mapId];
  const board: ConquestBoard = {};
  map.territories.forEach((t) => {
    board[t.id] = { ownerId: null, defense: 1 };
  });

  // Repartir 2 territorios bien separados a cada comandante
  const ids = map.territories.map((t) => t.id);
  const shuffled = [...ids].sort(() => Math.random() - 0.5);
  let cursor = 0;

  for (const cmd of commanders) {
    for (let k = 0; k < 2; k++) {
      if (cursor < shuffled.length) {
        board[shuffled[cursor]] = { ownerId: cmd.id, defense: 1 };
        cursor += 1;
      }
    }
  }

  return board;
}

export function getOwnedTerritories(board: ConquestBoard, ownerId: string): string[] {
  return Object.entries(board)
    .filter(([, state]) => state.ownerId === ownerId)
    .map(([id]) => id);
}

export function getAttackableTerritories(
  mapId: ConquestMapId,
  board: ConquestBoard,
  ownerId: string,
): Set<string> {
  const map = CONQUEST_MAP_DEFS[mapId];
  const owned = new Set(getOwnedTerritories(board, ownerId));
  const attackable = new Set<string>();

  if (owned.size === 0) {
    map.territories.forEach((t) => attackable.add(t.id));
    return attackable;
  }

  for (const t of map.territories) {
    if (owned.has(t.id)) {
      for (const n of t.neighbors) {
        if (!owned.has(n)) attackable.add(n);
      }
    }
  }

  return attackable;
}

export function countByCommander(
  board: ConquestBoard,
  commanders: Commander[],
): Record<string, number> {
  const counts: Record<string, number> = {};
  commanders.forEach((c) => {
    counts[c.id] = 0;
  });
  Object.values(board).forEach((state) => {
    if (state.ownerId && counts[state.ownerId] !== undefined) {
      counts[state.ownerId] += 1;
    }
  });
  return counts;
}

export function pickDuelQuestions(options: {
  regions: FootballRegion[];
  sections: TriviaSectionId[];
  count: 3 | 5;
  difficulty: DifficultyLevel;
}): TriviaQuestionRow[] {
  const pool = getCombinedTriviaPool({
    regions: options.regions,
    sections: options.sections,
    limit: 30,
  });

  const prioritized =
    options.difficulty === "easy"
      ? pool.sort((a, b) => (a.difficulty === "easy" ? -1 : 1) - (b.difficulty === "easy" ? -1 : 1))
      : options.difficulty === "hard"
        ? pool.sort((a, b) => (a.difficulty === "hard" ? -1 : 1) - (b.difficulty === "hard" ? -1 : 1))
        : pool;

  const shuffled = [...prioritized].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(options.count, shuffled.length));
}

export function simulateBotDuelAnswer(
  defenderDefense: number,
  difficulty: DifficultyLevel,
): boolean {
  const base = difficulty === "hard" ? 0.62 : difficulty === "easy" ? 0.42 : 0.52;
  const bonus = (defenderDefense - 1) * 0.08;
  return Math.random() < Math.min(0.82, base + bonus);
}

export function runBotTurnAction(
  mapId: ConquestMapId,
  board: ConquestBoard,
  botId: string,
): { board: ConquestBoard; targetId: string | null; action: "conquered" | "fortified" | "failed" } {
  const map = CONQUEST_MAP_DEFS[mapId];
  const attackable = Array.from(getAttackableTerritories(mapId, board, botId));
  const nextBoard: ConquestBoard = { ...board };

  if (attackable.length === 0) {
    return { board: nextBoard, targetId: null, action: "failed" };
  }

  // Preferir neutrales antes que jugadores
  const neutrals = attackable.filter((id) => !board[id]?.ownerId);
  const pool = neutrals.length > 0 ? neutrals : attackable;
  const targetId = pool[Math.floor(Math.random() * pool.length)];
  const current = board[targetId];
  const winChance = current?.ownerId ? Math.max(0.28, 0.52 - (current.defense - 1) * 0.12) : 0.65;

  if (Math.random() < winChance) {
    nextBoard[targetId] = { ownerId: botId, defense: 1 };
    return { board: nextBoard, targetId, action: "conquered" };
  }

  // Si falla el ataque y el territorio tenía dueño, refuerza defensa
  if (current?.ownerId) {
    nextBoard[targetId] = {
      ownerId: current.ownerId,
      defense: Math.min(3, current.defense + 1),
    };
  } else {
    // O fortifica uno propio
    const owned = getOwnedTerritories(board, botId);
    const fortId = owned.find((id) => board[id].defense < 3);
    if (fortId) {
      nextBoard[fortId] = { ...board[fortId], defense: board[fortId].defense + 1 };
      return { board: nextBoard, targetId: map.territories.find((t) => t.id === fortId)?.id ?? fortId, action: "fortified" };
    }
  }

  return { board: nextBoard, targetId, action: "failed" };
}
