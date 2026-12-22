import type { FootballRegion, FormationId } from "@/config/regions";
import { SEED_PLAYERS } from "@/lib/demo/seed-data";
import type { PlayerPosition, PlayerRow } from "@/lib/supabase/database.types";

export interface FormationCounts {
  GK: number;
  DEF: number;
  MID: number;
  FWD: number;
}

export const FORMATION_SLOTS: Record<FormationId, FormationCounts> = {
  "4-3-3": { GK: 1, DEF: 4, MID: 3, FWD: 3 },
  "4-4-2": { GK: 1, DEF: 4, MID: 4, FWD: 2 },
  "3-5-2": { GK: 1, DEF: 3, MID: 5, FWD: 2 },
  "4-2-3-1": { GK: 1, DEF: 4, MID: 5, FWD: 1 },
};

export interface ManagerSquad {
  id: string;
  name: string;
  teamSlug?: string;
  isHuman: boolean;
  budget: number; // en millones EUR
  players: PlayerRow[];
}

export interface AuctionBid {
  managerId: string;
  managerName: string;
  teamSlug?: string;
  amount: number; // en millones EUR
  isHuman: boolean;
}

export interface CupMatchResult {
  id: string;
  stage: "Semifinal" | "Final";
  home: ManagerSquad;
  away: ManagerSquad;
  homeGoals: number;
  awayGoals: number;
  penalties?: string;
  winnerId: string;
  highlights: string[];
}

export function getNeededPositions(
  manager: ManagerSquad,
  formation: FormationId,
): Record<PlayerPosition, number> {
  const req = FORMATION_SLOTS[formation];
  const counts: Record<PlayerPosition, number> = { GK: 0, DEF: 0, MID: 0, FWD: 0 };
  manager.players.forEach((p) => {
    counts[p.position] += 1;
  });
  return {
    GK: Math.max(0, req.GK - counts.GK),
    DEF: Math.max(0, req.DEF - counts.DEF),
    MID: Math.max(0, req.MID - counts.MID),
    FWD: Math.max(0, req.FWD - counts.FWD),
  };
}

export function canBidForPosition(
  manager: ManagerSquad,
  pos: PlayerPosition,
  formation: FormationId,
): boolean {
  return getNeededPositions(manager, formation)[pos] > 0;
}

export function getMaxAllowedBid(manager: ManagerSquad): number {
  const slotsRemaining = Math.max(0, 11 - manager.players.length);
  if (slotsRemaining <= 1) return manager.budget;
  return Math.max(0, manager.budget - (slotsRemaining - 1));
}

export function buildAuctionPool(regions: FootballRegion[]): PlayerRow[] {
  const filtered = SEED_PLAYERS.filter((p) =>
    p.regions.some((r) => regions.includes(r)),
  );
  // Si el filtro regional queda corto en algún puesto, rellenamos con el pool global
  const byPos = (arr: PlayerRow[], pos: PlayerPosition) => arr.filter((p) => p.position === pos);
  const combined: PlayerRow[] = [...filtered];
  const usedIds = new Set(combined.map((p) => p.id));

  for (const pos of ["GK", "DEF", "MID", "FWD"] as const) {
    const minNeeded = pos === "GK" ? 5 : 14;
    if (byPos(combined, pos).length < minNeeded) {
      for (const p of SEED_PLAYERS) {
        if (p.position === pos && !usedIds.has(p.id)) {
          combined.push(p);
          usedIds.add(p.id);
        }
        if (byPos(combined, pos).length >= minNeeded) break;
      }
    }
  }

  return [...combined].sort(() => Math.random() - 0.5);
}

export function computeBotBid(
  manager: ManagerSquad,
  player: PlayerRow,
  formation: FormationId,
): number {
  if (!canBidForPosition(manager, player.position, formation)) return 0;
  const maxBid = getMaxAllowedBid(manager);
  if (maxBid <= 0) return 0;

  // Valor ideal proporcional al rating y al presupuesto restante
  const slotsLeft = Math.max(1, 11 - manager.players.length);
  const avgPerSlot = manager.budget / slotsLeft;
  const ratingFactor =
    player.overall_rating >= 92
      ? 1.9
      : player.overall_rating >= 89
        ? 1.45
        : player.overall_rating >= 86
          ? 1.15
          : 0.85;
  const noise = 0.72 + Math.random() * 0.55;
  const raw = Math.round(avgPerSlot * ratingFactor * noise);
  // 20% chance de pasar si no es crack
  if (player.overall_rating < 86 && Math.random() < 0.22) return 0;

  return Math.max(1, Math.min(maxBid, raw));
}

export function autoCompleteSquads(
  managers: ManagerSquad[],
  remainingPool: PlayerRow[],
  formation: FormationId,
): ManagerSquad[] {
  const pool = [...remainingPool].sort(() => Math.random() - 0.5);
  const used = new Set<string>();
  managers.forEach((m) => m.players.forEach((p) => used.add(p.id)));

  const updated = managers.map((m) => ({
    ...m,
    players: [...m.players],
  }));

  for (const m of updated) {
    const needed = getNeededPositions(m, formation);
    for (const pos of ["GK", "DEF", "MID", "FWD"] as const) {
      let count = needed[pos];
      while (count > 0) {
        const pickIdx = pool.findIndex((p) => p.position === pos && !used.has(p.id));
        const fallbackIdx =
          pickIdx !== -1 ? pickIdx : SEED_PLAYERS.findIndex((p) => p.position === pos && !used.has(p.id));
        const chosen =
          pickIdx !== -1
            ? pool[pickIdx]
            : fallbackIdx !== -1
              ? SEED_PLAYERS[fallbackIdx]
              : SEED_PLAYERS.find((p) => p.position === pos)!;
        used.add(chosen.id);
        m.players.push(chosen);
        const cost = Math.min(m.budget, Math.max(1, Math.round(chosen.overall_rating / 18)));
        m.budget = Math.max(0, m.budget - cost);
        count -= 1;
      }
    }
  }

  return updated;
}

export function calculateTeamPower(manager: ManagerSquad, formation: FormationId): number {
  if (manager.players.length === 0) return 60;
  const avgOverall =
    manager.players.reduce((sum, p) => sum + p.overall_rating, 0) / manager.players.length;
  const needed = getNeededPositions(manager, formation);
  const missing = needed.GK + needed.DEF + needed.MID + needed.FWD;
  const chemistryBonus = missing === 0 ? 4 : -missing * 1.5;
  return Number((avgOverall + chemistryBonus).toFixed(1));
}

function pickPlayerByPos(squad: ManagerSquad, positions: PlayerPosition[]): PlayerRow | undefined {
  return (
    squad.players.find((p) => positions.includes(p.position)) ??
    squad.players[Math.floor(Math.random() * Math.max(1, squad.players.length))]
  );
}

export function simulateCupMatch(
  id: string,
  stage: "Semifinal" | "Final",
  home: ManagerSquad,
  away: ManagerSquad,
  formation: FormationId,
): CupMatchResult {
  const homePow = calculateTeamPower(home, formation);
  const awayPow = calculateTeamPower(away, formation);
  const edge = (homePow - awayPow) * 0.09;

  const homeGoals = Math.max(0, Math.min(5, Math.round(1.3 + edge + (Math.random() * 2.2 - 0.6))));
  const awayGoals = Math.max(0, Math.min(5, Math.round(1.3 - edge + (Math.random() * 2.2 - 0.6))));

  const highlights: string[] = [];
  const homeAtt = pickPlayerByPos(home, ["FWD", "MID"]);
  const awayAtt = pickPlayerByPos(away, ["FWD", "MID"]);
  const homeGk = pickPlayerByPos(home, ["GK"]);
  const awayGk = pickPlayerByPos(away, ["GK"]);

  if (homeGoals > 0 && homeAtt) {
    highlights.push(`${14 + Math.floor(Math.random() * 28)}' · ¡Gol de ${homeAtt.known_as} para ${home.name}!`);
  }
  if (awayGoals > 0 && awayAtt) {
    highlights.push(`${44 + Math.floor(Math.random() * 24)}' · Empuje de ${away.name}: definió ${awayAtt.known_as}`);
  }
  if (homeGoals + awayGoals >= 3 && homeAtt && awayAtt) {
    const hero = homeGoals >= awayGoals ? homeAtt : awayAtt;
    highlights.push(`${76 + Math.floor(Math.random() * 12)}' · ¡Zapatazo de ${hero.known_as} que levantó a la tribuna!`);
  } else if (homeGk || awayGk) {
    const gk = Math.random() < 0.5 ? homeGk : awayGk;
    if (gk) highlights.push(`79' · Atajadón de ${gk.known_as} para sostener el partido`);
  }

  let winnerId = homeGoals > awayGoals ? home.id : away.id;
  let penalties: string | undefined;

  if (homeGoals === awayGoals) {
    const homeWin = Math.random() + edge * 0.08 >= 0.5;
    winnerId = homeWin ? home.id : away.id;
    penalties = homeWin ? "Penales 5-4" : "Penales 4-5";
    highlights.push(`90' · Final infartante → ${homeWin ? home.name : away.name} avanzó por penales (${penalties})`);
  }

  return {
    id,
    stage,
    home,
    away,
    homeGoals,
    awayGoals,
    penalties,
    winnerId,
    highlights,
  };
}
