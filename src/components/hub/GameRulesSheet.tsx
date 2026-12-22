"use client";

import Link from "next/link";
import { CheckCircle2, Clock, Play, Users } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { GAME_REGISTRY } from "@/modules/games/registry";
import type { GameSlug } from "@/modules/games/types";

interface GameRulesSheetProps {
  slug: GameSlug | null;
  open: boolean;
  onClose: () => void;
  showPlayButton?: boolean;
}

export function GameRulesSheet({
  slug,
  open,
  onClose,
  showPlayButton = true,
}: GameRulesSheetProps) {
  if (!slug) return null;
  const game = GAME_REGISTRY[slug];

  return (
    <BottomSheet open={open} onClose={onClose} title={game.name}>
      <div className="space-y-4">
        <div className="relative h-36 overflow-hidden rounded-2xl border border-stadium-line">
          <img
            src={game.coverImage}
            alt={game.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-pitch-void/95 via-pitch-void/30 to-transparent" />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {game.modeBadges.map((badge) => (
                <span
                  key={badge}
                  className="rounded-lg bg-pitch-void/80 px-2.5 py-1 text-[11px] font-bold text-slate-200 backdrop-blur-sm border border-white/10"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-slate-300">{game.description}</p>

        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-stadium-line bg-slate-900/60 px-3.5 py-2.5 text-xs font-semibold text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-4 w-4 text-turf-400" />
            {game.minPlayers}–{game.maxPlayers} jugadores
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-trophy-400" />
            {game.estimatedMinutes}
          </span>
        </div>

        <div className="space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-turf-400">
            Reglas rápidas
          </p>
          <ul className="space-y-2">
            {game.rules.map((rule) => (
              <li key={rule} className="flex items-start gap-2.5 text-sm text-slate-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-turf-400" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        {showPlayButton ? (
          <div className="pt-2">
            {game.isPlayable ? (
              <Link
                href={`/games/${game.slug}`}
                onClick={onClose}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-turf-500 px-4 text-sm font-extrabold uppercase tracking-wide text-pitch-void transition hover:bg-turf-400"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Jugar ahora</span>
              </Link>
            ) : (
              <div className="rounded-xl border border-trophy-500/35 bg-trophy-500/10 px-4 py-3 text-center text-xs font-bold text-trophy-400">
                Próximamente · Mientras tanto ya podés jugar Impostor y Aproximado
              </div>
            )}
          </div>
        ) : null}
      </div>
    </BottomSheet>
  );
}
