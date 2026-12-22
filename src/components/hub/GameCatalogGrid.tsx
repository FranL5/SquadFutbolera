"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { HelpCircle, Lock, Play, Users } from "lucide-react";
import { GAME_MODULES } from "@/modules/games/registry";
import type { GameSlug } from "@/modules/games/types";
import { GameRulesSheet } from "./GameRulesSheet";
import { useGuestAuth } from "@/hooks/useGuestAuth";
import { createRoom } from "@/lib/data/room-service";

export function GameCatalogGrid() {
  const router = useRouter();
  const { profile } = useGuestAuth();
  const [rulesSlug, setRulesSlug] = useState<GameSlug | null>(null);
  const [creatingSlug, setCreatingSlug] = useState<GameSlug | null>(null);

  const handleCreateRoom = async (slug: GameSlug, shortName: string) => {
    if (!profile) return;
    setCreatingSlug(slug);
    try {
      const room = await createRoom({
        name: `Sala ${shortName}`,
        gameSlug: slug,
        host: profile,
      });
      router.push(`/rooms/${room.code}`);
    } finally {
      setCreatingSlug(null);
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide text-white sm:text-3xl">
          Juegos
        </h2>
        <span className="text-xs font-semibold text-slate-400">
          Tocá <strong className="text-slate-200">?</strong> para ver reglas
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GAME_MODULES.map((game, idx) => (
          <motion.article
            key={game.slug}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-stadium-line bg-stadium-card/85 shadow-lg transition hover:border-slate-600/90"
          >
            {/* Portada full-bleed visual */}
            <div className="relative h-44 w-full overflow-hidden">
              <img
                src={game.coverImage}
                alt={game.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/40 to-transparent" />

              {/* Badge estado */}
              <div className="absolute left-3 top-3">
                {game.isPlayable ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-turf-500 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-pitch-void shadow">
                    <Play className="h-2.5 w-2.5 fill-current" />
                    Jugable
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-pitch-void/75 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-300 backdrop-blur-md">
                    <Lock className="h-2.5 w-2.5" />
                    Próximamente
                  </span>
                )}
              </div>

              {/* Botón separado de reglas (?) */}
              <button
                type="button"
                onClick={() => setRulesSlug(game.slug)}
                aria-label={`Ver reglas de ${game.name}`}
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-pitch-void/70 text-slate-100 backdrop-blur-md transition hover:border-turf-400 hover:text-turf-400 active:scale-95"
              >
                <HelpCircle className="h-4 w-4" />
              </button>

              {/* Título sobre la portada */}
              <div className="absolute bottom-3 left-3.5 right-3.5">
                <h3 className="font-display text-2xl font-extrabold uppercase leading-none text-white drop-shadow">
                  {game.name}
                </h3>
                <p className="mt-1 text-xs font-medium text-slate-200/90 line-clamp-1">
                  {game.tagline}
                </p>
              </div>
            </div>

            {/* Footer compacto con acciones claras */}
            <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-slate-500" />
                  {game.minPlayers}–{game.maxPlayers} jug.
                </span>
                <span className="truncate">{game.modeBadges.join(" · ")}</span>
              </div>

              {game.isPlayable ? (
                <div className="flex gap-2">
                  <Link
                    href={`/games/${game.slug}`}
                    className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-turf-500 px-3 text-xs font-extrabold uppercase tracking-wide text-pitch-void transition hover:bg-turf-400 active:scale-[0.98]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Jugar</span>
                  </Link>
                  <button
                    type="button"
                    disabled={creatingSlug === game.slug || !profile}
                    onClick={() => void handleCreateRoom(game.slug, game.shortName)}
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-pitch-void/80 px-3.5 text-xs font-bold text-slate-200 transition hover:border-turf-500/50 hover:text-white active:scale-[0.98] disabled:opacity-60"
                  >
                    <Users className="h-3.5 w-3.5" />
                    <span>{creatingSlug === game.slug ? "..." : "Sala"}</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setRulesSlug(game.slug)}
                  className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-pitch-void/70 px-3 text-xs font-bold text-slate-300 transition hover:border-trophy-500/50 hover:text-trophy-400"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>Ver reglas</span>
                </button>
              )}
            </div>
          </motion.article>
        ))}
      </div>

      <GameRulesSheet
        slug={rulesSlug}
        open={rulesSlug !== null}
        onClose={() => setRulesSlug(null)}
      />
    </section>
  );
}
