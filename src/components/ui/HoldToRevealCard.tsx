"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, Fingerprint } from "lucide-react";
import { cn } from "@/lib/utils";

interface HoldToRevealCardProps {
  secretTitle: string;
  secretSubtitle?: string;
  accent?: "turf" | "crimson" | "trophy";
  label?: string;
}

export function HoldToRevealCard({
  secretTitle,
  secretSubtitle,
  accent = "turf",
  label = "Mantené presionado para ver tu rol",
}: HoldToRevealCardProps) {
  const [revealed, setRevealed] = useState(false);

  const accentBorder =
    accent === "crimson"
      ? "border-crimson-500/50 bg-crimson-500/10"
      : accent === "trophy"
        ? "border-trophy-500/50 bg-trophy-500/10"
        : "border-turf-500/50 bg-turf-500/10";

  return (
    <motion.button
      type="button"
      onPointerDown={() => setRevealed(true)}
      onPointerUp={() => setRevealed(false)}
      onPointerLeave={() => setRevealed(false)}
      onPointerCancel={() => setRevealed(false)}
      whileTap={{ scale: 0.985 }}
      className={cn(
        "relative flex min-h-[150px] w-full select-none flex-col items-center justify-center rounded-2xl border p-6 text-center transition-all touch-none",
        revealed ? accentBorder : "border-slate-700/80 bg-slate-900/90",
      )}
    >
      {revealed ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-1.5"
        >
          <Eye className="mx-auto h-6 w-6 text-white/80" />
          <p className="font-display text-3xl font-extrabold uppercase tracking-wide text-white">
            {secretTitle}
          </p>
          {secretSubtitle ? (
            <p className="text-sm text-slate-300">{secretSubtitle}</p>
          ) : null}
        </motion.div>
      ) : (
        <div className="space-y-2 text-slate-400">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-slate-700 bg-slate-800/80 text-turf-400">
            <Fingerprint className="h-6 w-6" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em]">{label}</p>
          <p className="inline-flex items-center gap-1 text-[11px] text-slate-500">
            <EyeOff className="h-3.5 w-3.5" />
            <span>Soltá para ocultar al instante</span>
          </p>
        </div>
      )}
    </motion.button>
  );
}
