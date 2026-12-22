import { cn } from "@/lib/utils";

interface ScoreboardBadgeProps {
  value: string | number;
  label?: string;
  tone?: "turf" | "trophy" | "crimson" | "broadcast" | "neutral";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const TONE_MAP = {
  turf: "border-turf-500/35 bg-turf-500/10 text-turf-400",
  trophy: "border-trophy-500/35 bg-trophy-500/10 text-trophy-400",
  crimson: "border-crimson-500/35 bg-crimson-500/10 text-crimson-400",
  broadcast: "border-broadcast-400/35 bg-broadcast-400/10 text-broadcast-400",
  neutral: "border-slate-700/80 bg-slate-900/70 text-slate-200",
};

const SIZE_MAP = {
  sm: "text-base px-2.5 py-0.5",
  md: "text-xl px-3 py-1",
  lg: "text-3xl px-4 py-1.5",
};

export function ScoreboardBadge({
  value,
  label,
  tone = "neutral",
  size = "md",
  className,
}: ScoreboardBadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex flex-col items-center justify-center rounded-xl border",
        TONE_MAP[tone],
        className,
      )}
    >
      <span className={cn("font-display font-bold leading-none tabular-nums tracking-wide", SIZE_MAP[size])}>
        {value}
      </span>
      {label ? (
        <span className="pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
          {label}
        </span>
      ) : null}
    </div>
  );
}
