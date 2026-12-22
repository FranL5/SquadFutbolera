import type { FormationId } from "@/config/regions";
import type { PlayerPosition, PlayerRow } from "@/lib/supabase/database.types";
import { FORMATION_SLOTS } from "./auction-engine";

interface PitchFormationViewProps {
  formation: FormationId;
  players: PlayerRow[];
}

export function PitchFormationView({ formation, players }: PitchFormationViewProps) {
  const slots = FORMATION_SLOTS[formation];
  const byPos = (pos: PlayerPosition) => players.filter((p) => p.position === pos);

  const lines: Array<{ label: string; pos: PlayerPosition; count: number; items: PlayerRow[] }> = [
    { label: "DEL", pos: "FWD", count: slots.FWD, items: byPos("FWD") },
    { label: "MED", pos: "MID", count: slots.MID, items: byPos("MID") },
    { label: "DEF", pos: "DEF", count: slots.DEF, items: byPos("DEF") },
    { label: "ARQ", pos: "GK", count: slots.GK, items: byPos("GK") },
  ];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-turf-500/35 bg-gradient-to-b from-[#0C2A1A] via-[#0B2316] to-[#081A11] p-4">
      {/* Líneas de cancha */}
      <div className="pointer-events-none absolute inset-x-6 top-1/2 h-px bg-white/10" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-14 w-36 -translate-x-1/2 border border-b-0 border-white/10" />

      <div className="relative flex flex-col gap-5 py-2">
        {lines.map((line) => (
          <div key={line.pos} className="flex flex-wrap items-center justify-center gap-2">
            {Array.from({ length: line.count }).map((_, idx) => {
              const player = line.items[idx];
              return player ? (
                <div
                  key={player.id}
                  className="flex w-[74px] flex-col items-center rounded-xl border border-trophy-500/50 bg-pitch-void/90 px-1.5 py-1.5 text-center shadow-lg"
                >
                  <span className="font-display text-lg font-extrabold leading-none text-trophy-400 tabular-nums">
                    {player.overall_rating}
                  </span>
                  <span className="mt-0.5 w-full truncate text-[10px] font-bold text-white">
                    {player.known_as.split(" ").slice(-1)[0]}
                  </span>
                </div>
              ) : (
                <div
                  key={`${line.pos}-empty-${idx}`}
                  className="flex h-[48px] w-[74px] flex-col items-center justify-center rounded-xl border border-dashed border-white/25 bg-black/25 text-center"
                >
                  <span className="text-[10px] font-bold uppercase text-white/40">{line.label}</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
