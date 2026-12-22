"use client";

import { motion } from "framer-motion";
import { Check, Trophy } from "lucide-react";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { cn, formatNumber } from "@/lib/utils";
import type { ApproxGuessEntry } from "./approx-engine";

interface NumberLineRevealProps {
  exactAnswer: number;
  unit: string;
  contextNote?: string;
  entries: ApproxGuessEntry[];
}

export function NumberLineReveal({
  exactAnswer,
  unit,
  contextNote,
  entries,
}: NumberLineRevealProps) {
  const allValues = [exactAnswer, ...entries.map((e) => e.guess)];
  const rawMin = Math.min(...allValues);
  const rawMax = Math.max(...allValues);
  const pad = Math.max(1, (rawMax - rawMin) * 0.14);
  const minVal = Math.max(0, Math.floor(rawMin - pad));
  const maxVal = Math.ceil(rawMax + pad);
  const span = Math.max(1, maxVal - minVal);

  const toPct = (val: number) => Math.max(4, Math.min(96, ((val - minVal) / span) * 100));
  const exactPct = toPct(exactAnswer);

  return (
    <div className="space-y-4 rounded-2xl border border-broadcast-400/35 bg-stadium-card/90 p-4 sm:p-5">
      {/* Valor real destacado */}
      <div className="text-center space-y-1">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-broadcast-400">
          Respuesta exacta
        </p>
        <p className="font-display text-4xl font-extrabold text-turf-400 tabular-nums sm:text-5xl">
          {formatNumber(exactAnswer)}{" "}
          <span className="text-xl text-slate-300">{unit}</span>
        </p>
        {contextNote ? <p className="text-xs text-slate-400">{contextNote}</p> : null}
      </div>

      {/* Recta numérica animada */}
      <div className="relative px-2 pb-10 pt-10">
        <div className="h-2 w-full rounded-full bg-slate-800 relative">
          {/* Marcador exacto */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 280, damping: 20 }}
            style={{ left: `${exactPct}%` }}
            className="absolute -top-8 -translate-x-1/2 flex flex-col items-center z-20"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-turf-500 text-pitch-void shadow-[0_0_16px_rgba(34,197,94,0.85)]">
              <Check className="h-3.5 w-3.5 stroke-[3]" />
            </span>
            <span className="h-5 w-0.5 bg-turf-400" />
          </motion.div>

          {/* Avatares deslizándose hasta su predicción */}
          {entries.map((entry, idx) => {
            const pct = toPct(entry.guess);
            const staggerY = idx % 2 === 0 ? "top-4" : "top-4";
            return (
              <motion.div
                key={entry.id}
                initial={{ left: "50%", opacity: 0 }}
                animate={{ left: `${pct}%`, opacity: 1 }}
                transition={{
                  delay: 0.15 + idx * 0.08,
                  type: "spring",
                  stiffness: 180,
                  damping: 22,
                }}
                className={cn("absolute -translate-x-1/2 flex flex-col items-center", staggerY)}
                style={{ zIndex: entry.isHuman ? 30 : 10 + (entries.length - idx) }}
              >
                <span className="h-3 w-0.5 bg-slate-500/80" />
                <div
                  className={cn(
                    "rounded-full p-0.5",
                    entry.isHuman && "ring-2 ring-trophy-400 shadow-[0_0_14px_rgba(245,158,11,0.75)]",
                  )}
                >
                  <PlayerAvatar
                    name={entry.name}
                    teamSlug={entry.teamSlug}
                    size="sm"
                    online={false}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-2 flex justify-between text-[10px] font-semibold text-slate-500 tabular-nums">
          <span>{formatNumber(minVal)}</span>
          <span>{formatNumber(maxVal)}</span>
        </div>
      </div>

      {/* Ranking de la ronda */}
      <div className="space-y-1.5">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className={cn(
              "flex items-center justify-between gap-2 rounded-xl border px-3 py-2",
              entry.rank === 1
                ? "border-turf-500/45 bg-turf-500/12"
                : entry.isHuman
                  ? "border-trophy-500/40 bg-trophy-500/10"
                  : "border-stadium-line bg-pitch-void/70",
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-5 text-center font-display text-lg font-extrabold text-slate-300 tabular-nums">
                {entry.rank === 1 ? <Trophy className="mx-auto h-4 w-4 text-trophy-400" /> : entry.rank}
              </span>
              <span className="truncate text-xs font-bold text-white">
                {entry.name}
              </span>
            </div>

            <div className="flex items-center gap-3 shrink-0 tabular-nums">
              <span className="text-xs font-bold text-slate-200">
                {formatNumber(entry.guess)}
              </span>
              <span className="text-[11px] font-semibold text-slate-400">
                ({entry.diff === 0 ? "EXACTO" : `±${formatNumber(entry.diff)}`})
              </span>
              <span className="font-display text-base font-extrabold text-turf-400">
                +{entry.points}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
