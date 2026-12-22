"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type GlowTone = "none" | "turf" | "trophy" | "crimson" | "broadcast";

const GLOW_STYLES: Record<GlowTone, string> = {
  none: "hover:border-slate-700/90",
  turf: "border-turf-500/35 shadow-[0_0_28px_-10px_rgba(34,197,94,0.4)] hover:border-turf-500/60",
  trophy: "border-trophy-500/35 shadow-[0_0_28px_-10px_rgba(245,158,11,0.38)] hover:border-trophy-500/60",
  crimson: "border-crimson-500/35 shadow-[0_0_28px_-10px_rgba(239,68,68,0.4)] hover:border-crimson-500/60",
  broadcast: "border-broadcast-400/35 shadow-[0_0_28px_-10px_rgba(56,189,248,0.38)] hover:border-broadcast-400/60",
};

interface StadiumCardProps {
  children: ReactNode;
  className?: string;
  glow?: GlowTone;
  interactive?: boolean;
  onClick?: () => void;
}

export function StadiumCard({
  children,
  className,
  glow = "none",
  interactive = false,
  onClick,
}: StadiumCardProps) {
  return (
    <motion.div
      whileHover={interactive ? { y: -2 } : undefined}
      whileTap={interactive ? { scale: 0.99 } : undefined}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
      onClick={onClick}
      className={cn(
        "glass-stadium relative overflow-hidden rounded-2xl p-4 sm:p-5 transition-colors",
        GLOW_STYLES[glow],
        interactive && "cursor-pointer",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}
