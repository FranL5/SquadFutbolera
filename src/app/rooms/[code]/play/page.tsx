"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { useGuestAuth } from "@/hooks/useGuestAuth";
import { useRoomRealtime } from "@/hooks/useRoomRealtime";
import { GAME_REGISTRY } from "@/modules/games/registry";
import { ImpostorGame } from "@/modules/games/impostor/ImpostorGame";
import { ApproxGame } from "@/modules/games/approx/ApproxGame";
import { ConquestGame } from "@/modules/games/conquest/ConquestGame";
import { AuctionGame } from "@/modules/games/auction/AuctionGame";
import { StadiumCard } from "@/components/ui/StadiumCard";

export default function RoomPlayPage() {
  const params = useParams<{ code: string }>();
  const code = (params?.code ?? "DEMO").toUpperCase();
  const { profile } = useGuestAuth();
  const { room, loading } = useRoomRealtime(code, profile);

  if (loading) {
    return <div className="h-64 animate-pulse rounded-3xl bg-slate-900/70" />;
  }

  if (!room) {
    return (
      <StadiumCard glow="crimson" className="mx-auto max-w-md space-y-3 text-center">
        <h1 className="font-display text-3xl font-extrabold uppercase text-white">
          Sala {code} no encontrada
        </h1>
        <Link
          href="/rooms"
          className="inline-flex min-h-[44px] items-center rounded-xl bg-turf-500 px-4 text-xs font-bold text-pitch-void"
        >
          Salas
        </Link>
      </StadiumCard>
    );
  }

  if (room.activeGameSlug === "impostor") return <ImpostorGame room={room} />;
  if (room.activeGameSlug === "approx") return <ApproxGame room={room} />;
  if (room.activeGameSlug === "conquest") return <ConquestGame room={room} />;
  if (room.activeGameSlug === "auction") return <AuctionGame room={room} />;

  const game = GAME_REGISTRY[room.activeGameSlug];

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div className="relative overflow-hidden rounded-3xl border border-stadium-line">
        <img
          src={game.coverImage}
          alt={game.name}
          className="h-52 w-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-pitch-void via-pitch-void/60 to-transparent" />
        <div className="absolute bottom-5 left-5 right-5 space-y-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-trophy-500/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-trophy-400">
            <Lock className="h-3 w-3" />
            Próximamente
          </span>
          <h1 className="font-display text-3xl font-extrabold uppercase text-white">
            {game.name}
          </h1>
        </div>
      </div>

      <StadiumCard className="space-y-3 text-center">
        <p className="text-sm text-slate-300">
          Volvé al lobby para elegir <strong>Impostor</strong>, <strong>Aproximado</strong>,{" "}
          <strong>Conquista</strong> o <strong>Subasta 11</strong>.
        </p>
        <Link
          href={`/rooms/${room.code}`}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-turf-500 text-xs font-extrabold uppercase text-pitch-void"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Volver al Lobby</span>
        </Link>
      </StadiumCard>
    </div>
  );
}
