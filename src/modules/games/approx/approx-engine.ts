import type { FootballRegion } from "@/config/regions";
import { getCombinedApproxPool } from "@/lib/generators/approx-generator";
import type { ApproxQuestionRow } from "@/lib/supabase/database.types";

export interface ApproxGuessEntry {
  id: string;
  name: string;
  teamSlug?: string;
  guess: number;
  isHuman: boolean;
  diff: number;
  pctError: number;
  points: number;
  rank: number;
}

export type ApproxScoringMode = "distance_percent" | "proximity_rank";

const DAILY_STORAGE_KEY = "squad_futbolera_daily_approx_v1";

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getQuickApproxDeck(regions: FootballRegion[], count = 5): ApproxQuestionRow[] {
  const pool = getCombinedApproxPool({ regions, limit: 25 });
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

export function getDailyApproxQuestions(dateKey = getTodayKey()): ApproxQuestionRow[] {
  const pool = getCombinedApproxPool({
    regions: ["uruguay", "europe", "continental", "world"],
    limit: 30,
  });
  const seed = hashSeed(dateKey);
  const picked: ApproxQuestionRow[] = [];
  const used = new Set<string>();

  for (let i = 0; i < Math.min(3, pool.length); i++) {
    let idx = (seed + i * 7) % pool.length;
    while (used.has(pool[idx].id)) {
      idx = (idx + 1) % pool.length;
    }
    used.add(pool[idx].id);
    picked.push(pool[idx]);
  }
  return picked;
}

export interface DailySavedResult {
  dateKey: string;
  totalPoints: number;
  answers: Array<{ questionId: string; guess: number; exact: number; points: number }>;
}

export function loadDailyResult(dateKey = getTodayKey()): DailySavedResult | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DAILY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DailySavedResult;
    return parsed.dateKey === dateKey ? parsed : null;
  } catch {
    return null;
  }
}

export function saveDailyResult(result: DailySavedResult) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(result));
  } catch {
    // Ignore storage quota errors
  }
}

export function generateBotGuess(question: ApproxQuestionRow, botIndex: number): number {
  const exact = question.exact_answer;
  const spreadFactor = question.unit === "año" ? 0.008 : 0.24;
  const jitter = (Math.random() - 0.5) * 2 * spreadFactor + (botIndex % 2 === 0 ? 0.02 : -0.02);
  let value = Math.round(exact * (1 + jitter));
  if (question.unit === "año") {
    value = Math.max(1880, Math.min(2026, value));
  } else {
    value = Math.max(1, value);
  }
  return value;
}

export function scoreApproxRound(
  exactAnswer: number,
  rawGuesses: Array<{ id: string; name: string; teamSlug?: string; guess: number; isHuman: boolean }>,
  scoring: ApproxScoringMode,
): ApproxGuessEntry[] {
  const withDiff = rawGuesses.map((item) => {
    const diff = Math.abs(item.guess - exactAnswer);
    const pctError = exactAnswer > 0 ? (diff / exactAnswer) * 100 : diff;
    return { ...item, diff, pctError, points: 0, rank: 1 };
  });

  withDiff.sort((a, b) => a.diff - b.diff);

  const rankBonus = [150, 100, 60, 35, 20];

  return withDiff.map((item, idx) => {
    const rank = idx + 1;
    let points = 0;

    if (item.diff === 0) {
      points = 250; // Bono máximo exacto
    } else if (scoring === "distance_percent") {
      // Escala suave inversa al error porcentual
      points = Math.max(10, Math.round(200 * Math.max(0, 1 - item.pctError / 60)));
    } else {
      points = rankBonus[idx] ?? 15;
    }

    return {
      ...item,
      rank,
      points,
    };
  });
}
