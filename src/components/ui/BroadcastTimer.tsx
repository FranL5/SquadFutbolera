"use client";

import { motion } from "framer-motion";
import { Timer } from "lucide-react";
import { cn, formatCountdown } from "@/lib/utils";
import { useCountdown } from "@/hooks/useCountdown";

interface BroadcastTimerProps {
  seconds: number;
  active?: boolean;
  label?: string;
  className?: string;
}

export function BroadcastTimer({
  seconds,
  active = true,
  label = "Reloj",
  className,
}: BroadcastTimerProps) {
  const { remaining, progress, isCritical } = useCountdown(seconds, active);

  return (
    <motion.div
      animate={isCritical ? { scale: [1, 1.03, 1] } : { scale: 1 }}
      transition={isCritical ? { duration: 0.7, repeat: Infinity } : undefined}
      className={cn(
        "relative overflow-hidden rounded-xl border px-3.5 py-2.5",
        isCritical
          ? "border-crimson-500/70 bg-crimson-500/15 shadow-[0_0_24px_-6px_rgba(239,68,68,0.55)]"
          : "border-stadium-line bg-slate-900/70",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
          <Timer className={cn("h-4 w-4", isCritical ? "text-crimson-400" : "text-turf-400")} />
          <span>{label}</span>
        </div>
        <span
          className={cn(
            "font-display text-2xl font-extrabold leading-none tabular-nums",
            isCritical ? "text-crimson-400" : "text-white",
          )}
        >
          {formatCountdown(remaining)}
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
        <motion.div
          className={cn("h-full rounded-full", isCritical ? "bg-crimson-500" : "bg-turf-500")}
          initial={{ width: "100%" }}
          animate={{ width: `${progress * 100}%` }}
          transition={{ duration: 0.35, ease: "linear" }}
        />
      </div>
    </motion.div>
  );
}
