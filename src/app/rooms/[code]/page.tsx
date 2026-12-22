"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Crown,
  HelpCircle,
  Lock,
  Play,
  Settings,
  UserPlus,
  Users,
} from "lucide-react";
import { useGuestAuth } from "@/hooks/useGuestAuth";
import { useRoomRealtime } from "@/hooks/useRoomRealtime";
import {
  inviteDemoBot,
  saveRoomConfig,
  startRoomMatch,
  switchRoomGame,
  toggleReady,
} from "@/lib/data/room-service";
import { GAME_MODULES, GAME_REGISTRY } from "@/modules/games/registry";
import type { AnyGameConfig, GameSlug } from "@/modules/games/types";
import { LobbyCodeDisplay } from "@/components/ui/LobbyCodeDisplay";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { StadiumCard } from "@/components/ui/StadiumCard";
import { RegionSelector } from "@/components/ui/RegionSelector";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { LobbyConfigPanel } from "@/components/hub/LobbyConfigPanel";
import { GameRulesSheet } from "@/components/hub/GameRulesSheet";
import { cn } from "@/lib/utils";

export default function RoomLobbyPage() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const code = (params?.code ?? "DEMO").toUpperCase();
  const { profile } = useGuestAuth();
  const { room, loading, setRoom } = useRoomRealtime(code, profile);

  const [configOpen, setConfigOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-2xl bg-slate-900/70" />
        <div className="h-56 animate-pulse rounded-2xl bg-slate-900/70" />
      </div>
    );
  }

  if (!room) {
    return (
      <StadiumCard glow="crimson" className="mx-auto max-w-md space-y-4 text-center">
        <h1 className="font-display text-3xl font-extrabold uppercase text-white">
          Sala {code} no encontrada
        </h1>
        <div className="flex justify-center gap-2">
          <Link
            href="/rooms"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-700 bg-slate-900 px-4 text-xs font-bold text-white"
          >
            Salas
          </Link>
          <Link
            href="/rooms/DEMO"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-turf-500 px-4 text-xs font-bold text-pitch-void"
          >
            Sala DEMO
          </Link>
        </div>
      </StadiumCard>
    );
  }

  const activeGame = GAME_REGISTRY[room.activeGameSlug];
  const isLocalDemo = room.source === "local-demo";
  const isHost = isLocalDemo || (profile ? room.hostId === profile.id : false);
  const myPlayer = profile ? room.players.find((p) => p.userId === profile.id) : undefined;

  const handleSelectGame = async (slug: GameSlug) => {
    if (!isHost) return;
    const updated = await switchRoomGame(room.code, slug);
    if (updated) setRoom(updated);
  };

  const handleConfigChange = async (next: AnyGameConfig) => {
    if (!isHost) return;
    const updated = await saveRoomConfig(room.code, next);
    if (updated) setRoom(updated);
  };

  const handleStart = async () => {
    if (!activeGame.isPlayable) {
      setRulesOpen(true);
      return;
    }
    await startRoomMatch(room.code);
    router.push(`/rooms/${room.code}/play`);
  };

  return (
    <div className="space-y-5">
      {/* Header limpio */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-stadium-line bg-slate-900/80 text-slate-300 hover:text-white"
            aria-label="Volver"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="font-display text-3xl font-extrabold uppercase leading-none text-white">
            {room.name}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRulesOpen(true)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3 text-xs font-bold text-slate-200 hover:border-turf-500/40"
          >
            <HelpCircle className="h-4 w-4 text-broadcast-400" />
            <span className="hidden sm:inline">Reglas</span>
          </button>
          <button
            type="button"
            onClick={() => setConfigOpen(true)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3 text-xs font-bold text-slate-200 hover:border-turf-500/40"
          >
            <Settings className="h-4 w-4 text-trophy-400" />
            <span>Ajustes</span>
          </button>
        </div>
      </div>

      {/* Código compacto */}
      <LobbyCodeDisplay code={room.code} roomName={room.name} />

      {/* Selector visual de juegos (mini portadas) */}
      <section className="space-y-2.5">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
          Elegí el juego
        </p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {GAME_MODULES.map((game) => {
            const selected = game.slug === room.activeGameSlug;
            return (
              <button
                key={game.slug}
                type="button"
                disabled={!isHost}
                onClick={() => void handleSelectGame(game.slug)}
                className={cn(
                  "group relative h-24 overflow-hidden rounded-2xl border text-left transition",
                  selected
                    ? "border-turf-500 ring-2 ring-turf-500/40"
                    : "border-stadium-line hover:border-slate-600",
                )}
              >
                <img
                  src={game.coverImage}
                  alt={game.shortName}
                  className={cn(
                    "h-full w-full object-cover transition",
                    selected ? "scale-105 brightness-95" : "brightness-60 group-hover:brightness-75",
                  )}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-pitch-void/95 via-pitch-void/30 to-transparent" />
                {!game.isPlayable ? (
                  <Lock className="absolute right-2 top-2 h-3.5 w-3.5 text-slate-300" />
                ) : null}
                <span className="absolute bottom-2 left-2.5 right-2.5 font-display text-lg font-extrabold uppercase leading-none text-white">
                  {game.shortName}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Regiones rápidas */}
      <StadiumCard className="space-y-2.5 py-3.5">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
          Regiones
        </p>
        <RegionSelector
          compact
          value={room.config.regions}
          onChange={(regions) => void handleConfigChange({ ...room.config, regions })}
          disabled={!isHost}
        />
      </StadiumCard>

      {/* Jugadores en línea */}
      <StadiumCard className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-turf-400" />
            <h2 className="font-display text-xl font-extrabold uppercase text-white">
              Jugadores ({room.players.length}/{room.maxPlayers})
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {myPlayer ? (
              <button
                type="button"
                onClick={() => void toggleReady(room.code, profile!.id).then((u) => u && setRoom(u))}
                className={cn(
                  "min-h-[36px] rounded-xl border px-3 text-xs font-bold transition",
                  myPlayer.isReady
                    ? "border-turf-500/40 bg-turf-500/15 text-turf-400"
                    : "border-slate-700 bg-slate-800 text-white",
                )}
              >
                {myPlayer.isReady ? "Listo ✓" : "Marcar listo"}
              </button>
            ) : null}
            {isLocalDemo ? (
              <button
                type="button"
                onClick={() => void inviteDemoBot(room.code).then((u) => u && setRoom(u))}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-trophy-500/35 bg-trophy-500/10 px-3 text-xs font-bold text-trophy-400 hover:bg-trophy-500/20"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>+ Bot</span>
              </button>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {room.players.map((player) => (
            <div
              key={player.id}
              className="flex items-center gap-2 rounded-full border border-stadium-line bg-pitch-void/80 py-1 pl-1 pr-3"
            >
              <PlayerAvatar
                name={player.nickname}
                teamSlug={player.favoriteTeamSlug}
                size="sm"
                online={player.isConnected}
              />
              <span className="text-xs font-bold text-white">{player.nickname}</span>
              {player.role === "host" ? <Crown className="h-3.5 w-3.5 text-trophy-400" /> : null}
              {player.isReady ? <CheckCircle2 className="h-3.5 w-3.5 text-turf-400" /> : null}
            </div>
          ))}
        </div>
      </StadiumCard>

      {/* CTA principal grande */}
      <button
        type="button"
        onClick={() => void handleStart()}
        className={cn(
          "flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl text-base font-extrabold uppercase tracking-wider transition active:scale-[0.99]",
          activeGame.isPlayable
            ? "bg-turf-500 text-pitch-void shadow-[0_0_28px_-6px_rgba(34,197,94,0.8)] hover:bg-turf-400"
            : "border border-trophy-500/40 bg-trophy-500/15 text-trophy-400",
        )}
      >
        {activeGame.isPlayable ? (
          <>
            <Play className="h-5 w-5 fill-current" />
            <span>¡Jugar {activeGame.shortName}!</span>
          </>
        ) : (
          <>
            <Lock className="h-4 w-4" />
            <span>{activeGame.shortName} · Próximamente</span>
          </>
        )}
      </button>

      {/* Sheets separados: Ajustes y Reglas */}
      <BottomSheet
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        title={`Ajustes · ${activeGame.shortName}`}
      >
        <LobbyConfigPanel
          gameSlug={room.activeGameSlug}
          config={room.config}
          onChange={(next) => void handleConfigChange(next)}
          readOnly={!isHost}
        />
      </BottomSheet>

      <GameRulesSheet
        slug={room.activeGameSlug}
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
        showPlayButton={false}
      />
    </div>
  );
}
