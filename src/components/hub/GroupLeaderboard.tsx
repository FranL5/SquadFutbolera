"use client";

import { useMemo, useState } from "react";
import { Flame, Trophy } from "lucide-react";
import { DEMO_LEADERBOARD, getTeamBySlug } from "@/lib/demo/seed-data";
import { GAME_MODULES } from "@/modules/games/registry";
import type { GameSlug, LeaderboardEntry } from "@/modules/games/types";
import { AnimatedPodium } from "@/components/ui/AnimatedPodium";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { StadiumCard } from "@/components/ui/StadiumCard";
import { cn, formatNumber } from "@/lib/utils";
import { useGuestAuth } from "@/hooks/useGuestAuth";

export function GroupLeaderboard() {
  const { profile } = useGuestAuth();
  const [filterGame, setFilterGame] = useState<"all" | GameSlug>("all");

  const entries = useMemo<LeaderboardEntry[]>(() => {
    const base = [...DEMO_LEADERBOARD];
    if (profile) {
      base.push({
        userId: profile.id,
        displayName: `${profile.displayName} (Vos)`,
        favoriteTeamSlug: profile.favoriteTeamSlug,
        totalPoints: profile.totalPoints,
        gamesPlayed: profile.gamesPlayed,
        gamesWon: profile.gamesWon,
        coins: profile.coinsLifetime,
        streakDays: profile.streakDays,
        favoriteGame: "approx",
        perGamePoints: {
          auction: Math.round(profile.totalPoints * 0.25),
          penca: Math.round(profile.totalPoints * 0.22),
          impostor: Math.round(profile.totalPoints * 0.18),
          conquest: Math.round(profile.totalPoints * 0.17),
          approx: Math.round(profile.totalPoints * 0.18),
        },
      });
    }

    return base
      .map((entry) => ({
        ...entry,
        totalPoints:
          filterGame === "all" ? entry.totalPoints : entry.perGamePoints[filterGame] ?? 0,
      }))
      .sort((a, b) => b.totalPoints - a.totalPoints);
  }, [filterGame, profile]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilterGame("all")}
          className={cn(
            "min-h-[38px] rounded-xl border px-3 text-xs font-bold transition",
            filterGame === "all"
              ? "border-trophy-500/60 bg-trophy-500/15 text-trophy-400"
              : "border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white",
          )}
        >
          Global
        </button>
        {GAME_MODULES.map((g) => (
          <button
            key={g.slug}
            type="button"
            onClick={() => setFilterGame(g.slug)}
            className={cn(
              "min-h-[38px] rounded-xl border px-3 text-xs font-semibold transition",
              filterGame === g.slug
                ? "border-turf-500/60 bg-turf-500/15 text-turf-400"
                : "border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white",
            )}
          >
            {g.shortName}
          </button>
        ))}
      </div>

      <StadiumCard glow="trophy">
        <AnimatedPodium entries={entries} />
      </StadiumCard>

      <StadiumCard className="p-0 overflow-hidden">
        <div className="border-b border-stadium-line px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-trophy-400" />
            <h3 className="font-display text-lg font-extrabold uppercase text-white">
              Tabla histórica del grupo
            </h3>
          </div>
          <span className="text-[11px] font-medium text-slate-400">
            Datos demo · Temporada 2026
          </span>
        </div>

        <div className="divide-y divide-stadium-line/80">
          {entries.map((entry, idx) => {
            const team = getTeamBySlug(entry.favoriteTeamSlug);
            const isMe = profile && entry.userId === profile.id;
            return (
              <div
                key={entry.userId}
                className={cn(
                  "flex items-center justify-between gap-3 px-4 py-3",
                  isMe && "bg-turf-500/8",
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={cn(
                      "w-6 text-center font-display text-xl font-extrabold tabular-nums",
                      idx === 0
                        ? "text-trophy-400"
                        : idx === 1
                          ? "text-slate-300"
                          : idx === 2
                            ? "text-amber-600"
                            : "text-slate-500",
                    )}
                  >
                    {idx + 1}
                  </span>
                  <PlayerAvatar
                    name={entry.displayName}
                    teamSlug={entry.favoriteTeamSlug}
                    size="sm"
                    online
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">
                      {entry.displayName}
                    </p>
                    <p className="truncate text-[11px] text-slate-400">
                      {team?.short_name ?? "SF"} · {entry.gamesWon} victorias / {entry.gamesPlayed} jug.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-amber-400">
                    <Flame className="h-3 w-3" />
                    {entry.streakDays}d
                  </span>
                  <span className="font-display text-xl font-extrabold text-turf-400 tabular-nums">
                    {formatNumber(entry.totalPoints)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </StadiumCard>
    </div>
  );
}
