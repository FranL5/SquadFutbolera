"use client";

import { motion } from "framer-motion";
import { Crown, Trophy } from "lucide-react";
import type { LeaderboardEntry } from "@/modules/games/types";
import { PlayerAvatar } from "./PlayerAvatar";
import { formatNumber } from "@/lib/utils";

interface AnimatedPodiumProps {
  entries: LeaderboardEntry[];
}

export function AnimatedPodium({ entries }: AnimatedPodiumProps) {
  const top3 = entries.slice(0, 3);
  if (top3.length === 0) return null;

  // Orden visual clásico: 2° - 1° - 3°
  const ordered = [
    top3[1] ? { entry: top3[1], rank: 2, height: "h-24", tone: "border-slate-500/40 bg-slate-800/70 text-slate-200" } : null,
    top3[0] ? { entry: top3[0], rank: 1, height: "h-32", tone: "border-trophy-500/50 bg-gradient-to-t from-trophy-500/20 to-slate-900/90 text-trophy-400" } : null,
    top3[2] ? { entry: top3[2], rank: 3, height: "h-20", tone: "border-amber-700/40 bg-slate-900/80 text-amber-500" } : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <div className="flex items-end justify-center gap-2.5 sm:gap-4 pt-6 pb-2">
      {ordered.map(({ entry, rank, height, tone }, i) => (
        <motion.div
          key={entry.userId}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.12, type: "spring", stiffness: 260, damping: 24 }}
          className="flex flex-1 max-w-[140px] flex-col items-center"
        >
          <div className="relative mb-2 flex flex-col items-center">
            {rank === 1 ? (
              <Crown className="mb-1 h-5 w-5 text-trophy-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.75)]" />
            ) : null}
            <PlayerAvatar
              name={entry.displayName}
              teamSlug={entry.favoriteTeamSlug}
              size={rank === 1 ? "lg" : "md"}
              online
            />
            <span className="mt-1.5 max-w-[100px] truncate text-xs font-bold text-white">
              {entry.displayName}
            </span>
            <span className="font-display text-sm font-bold text-turf-400 tabular-nums">
              {formatNumber(entry.totalPoints)} pts
            </span>
          </div>
          <div
            className={`flex w-full items-center justify-center rounded-t-2xl border border-b-0 ${height} ${tone}`}
          >
            <div className="flex flex-col items-center">
              {rank === 1 ? <Trophy className="h-5 w-5 mb-0.5" /> : null}
              <span className="font-display text-3xl font-extrabold tabular-nums">
                {rank}°
              </span>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
