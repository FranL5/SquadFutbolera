"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, HelpCircle, Lock, Play } from "lucide-react";
import { GAME_REGISTRY, isValidGameSlug } from "@/modules/games/registry";
import { ImpostorGame } from "@/modules/games/impostor/ImpostorGame";
import { ApproxGame } from "@/modules/games/approx/ApproxGame";
import { ConquestGame } from "@/modules/games/conquest/ConquestGame";
import { AuctionGame } from "@/modules/games/auction/AuctionGame";
import { GameRulesSheet } from "@/components/hub/GameRulesSheet";
import { StadiumCard } from "@/components/ui/StadiumCard";

export default function GameDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";
  const [rulesOpen, setRulesOpen] = useState(false);

  if (!isValidGameSlug(slug)) {
    return (
      <StadiumCard glow="crimson" className="mx-auto max-w-md space-y-3 text-center">
        <h1 className="font-display text-3xl font-extrabold uppercase text-white">
          Juego no encontrado
        </h1>
        <Link
          href="/"
          className="inline-flex min-h-[42px] items-center rounded-xl bg-turf-500 px-4 text-xs font-bold text-pitch-void"
        >
          Volver al Hub
        </Link>
      </StadiumCard>
    );
  }

  if (slug === "impostor") return <ImpostorGame />;
  if (slug === "approx") return <ApproxGame />;
  if (slug === "conquest") return <ConquestGame />;
  if (slug === "auction") return <AuctionGame />;

  // Penca (Fase 4)
  const game = GAME_REGISTRY[slug];

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="relative overflow-hidden rounded-3xl border border-stadium-line shadow-xl">
        <img
          src={game.coverImage}
          alt={game.name}
          className="h-64 w-full object-cover sm:h-72"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-pitch-void via-pitch-void/55 to-pitch-void/25" />

        <Link
          href="/"
          className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-pitch-void/70 text-white backdrop-blur-md hover:border-turf-400"
          aria-label="Volver"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>

        <button
          type="button"
          onClick={() => setRulesOpen(true)}
          className="absolute right-4 top-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/20 bg-pitch-void/70 px-3 text-xs font-bold text-white backdrop-blur-md hover:border-broadcast-400 hover:text-broadcast-400"
        >
          <HelpCircle className="h-4 w-4" />
          <span>Reglas</span>
        </button>

        <div className="absolute bottom-5 left-5 right-5 space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-trophy-500/40 bg-trophy-500/20 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-trophy-400 backdrop-blur-md">
            <Lock className="h-3 w-3" />
            Próximamente
          </span>
          <h1 className="font-display text-4xl font-extrabold uppercase leading-none text-white sm:text-5xl">
            {game.name}
          </h1>
          <p className="text-sm text-slate-200">{game.tagline}</p>
        </div>
      </div>

      <StadiumCard className="space-y-3 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
          Ya disponibles para jugar ahora
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            href="/games/impostor"
            className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-turf-500 text-xs font-extrabold uppercase text-pitch-void"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Impostor</span>
          </Link>
          <Link
            href="/games/approx"
            className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-broadcast-400 text-xs font-extrabold uppercase text-pitch-void"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Aproximado</span>
          </Link>
          <Link
            href="/games/conquest"
            className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-turf-500/50 bg-turf-500/15 text-xs font-extrabold uppercase text-turf-400"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Conquista</span>
          </Link>
          <Link
            href="/games/auction"
            className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-trophy-500/50 bg-trophy-500/15 text-xs font-extrabold uppercase text-trophy-400"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Subasta 11</span>
          </Link>
        </div>
      </StadiumCard>

      <GameRulesSheet
        slug={game.slug}
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
        showPlayButton={false}
      />
    </div>
  );
}
