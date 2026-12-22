import { getTeamBySlug } from "@/lib/demo/seed-data";
import { cn, getInitials } from "@/lib/utils";

interface PlayerAvatarProps {
  name: string;
  teamSlug?: string;
  online?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-lg",
};

export function PlayerAvatar({
  name,
  teamSlug,
  online = true,
  size = "md",
  className,
}: PlayerAvatarProps) {
  const team = getTeamBySlug(teamSlug);
  const bg = team?.primary_color ?? "#22C55E";
  const ring = team?.secondary_color ?? "#0F172A";
  const isLightBg = bg.toUpperCase() === "#F8FAFC" || bg.toUpperCase() === "#FFFFFF" || bg.toUpperCase() === "#FACC15";

  return (
    <div className={cn("relative inline-flex shrink-0", className)}>
      <div
        className={cn(
          "flex items-center justify-center rounded-full border-2 font-display font-extrabold tracking-wide shadow-md",
          SIZE_MAP[size],
          isLightBg ? "text-slate-950" : "text-white",
        )}
        style={{ backgroundColor: bg, borderColor: ring }}
        title={team ? `${name} · ${team.name}` : name}
      >
        {getInitials(name)}
      </div>
      {online ? (
        <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-pitch-void bg-turf-500" />
      ) : null}
    </div>
  );
}
