"use client";

import { ALL_REGIONS, REGION_OPTIONS, type FootballRegion } from "@/config/regions";
import { cn } from "@/lib/utils";
import { Sparkles } from "lucide-react";

interface RegionSelectorProps {
  value: FootballRegion[];
  onChange: (next: FootballRegion[]) => void;
  disabled?: boolean;
  compact?: boolean;
}

export function RegionSelector({
  value,
  onChange,
  disabled = false,
  compact = false,
}: RegionSelectorProps) {
  const isMixTotal = ALL_REGIONS.every((r) => value.includes(r));

  const toggleRegion = (region: FootballRegion) => {
    if (disabled) return;
    if (value.includes(region)) {
      if (value.length === 1) return; // Siempre al menos 1 región
      onChange(value.filter((r) => r !== region));
    } else {
      onChange([...value, region]);
    }
  };

  const selectMixTotal = () => {
    if (disabled) return;
    onChange([...ALL_REGIONS]);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap gap-2">
        {REGION_OPTIONS.map((region) => {
          const active = value.includes(region.id);
          return (
            <button
              key={region.id}
              type="button"
              disabled={disabled}
              onClick={() => toggleRegion(region.id)}
              className={cn(
                "inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition active:scale-95",
                active
                  ? "border-turf-500/60 bg-turf-500/15 text-white shadow-[0_0_16px_-8px_rgba(34,197,94,0.6)]"
                  : "border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200",
                disabled && "cursor-not-allowed opacity-70",
              )}
            >
              <span aria-hidden="true">{region.emoji}</span>
              <span>{compact ? region.shortLabel : region.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          disabled={disabled}
          onClick={selectMixTotal}
          className={cn(
            "inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition active:scale-95",
            isMixTotal
              ? "border-trophy-500/60 bg-trophy-500/15 text-trophy-400"
              : "border-slate-800 bg-slate-900/70 text-slate-400 hover:border-trophy-500/40 hover:text-trophy-400",
            disabled && "cursor-not-allowed opacity-70",
          )}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Mix Total</span>
        </button>
      </div>
    </div>
  );
}
