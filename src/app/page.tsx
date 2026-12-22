"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarClock, Plus, Trophy, Users } from "lucide-react";
import { GameCatalogGrid } from "@/components/hub/GameCatalogGrid";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { AnimatedPodium } from "@/components/ui/AnimatedPodium";
import { StadiumCard } from "@/components/ui/StadiumCard";
import { PwaInstallBanner } from "@/components/ui/PwaInstallBanner";
import { DEMO_LEADERBOARD } from "@/lib/demo/seed-data";
import { GAME_MODULES } from "@/modules/games/registry";
import type { GameSlug } from "@/modules/games/types";
import { createRoom, joinRoomByCode } from "@/lib/data/room-service";
import { useGuestAuth } from "@/hooks/useGuestAuth";
import { cn } from "@/lib/utils";

export default function HubPage() {
  const router = useRouter();
  const { profile } = useGuestAuth();
  const [joinCode, setJoinCode] = useState("");
  const [joinError, setJoinError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [roomName, setRoomName] = useState("Previa con amigos");
  const [selectedGame, setSelectedGame] = useState<GameSlug>("impostor");
  const [busy, setBusy] = useState(false);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const code = joinCode.trim().toUpperCase();
    if (code.length !== 4) {
      setJoinError("4 letras");
      return;
    }
    setJoinError(null);
    setBusy(true);
    const room = await joinRoomByCode(code, profile);
    setBusy(false);
    if (!room) {
      setJoinError("No existe");
      return;
    }
    router.push(`/rooms/${room.code}`);
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setBusy(true);
    try {
      const room = await createRoom({
        name: roomName,
        gameSlug: selectedGame,
        host: profile,
      });
      setCreateOpen(false);
      router.push(`/rooms/${room.code}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-7">
      <PwaInstallBanner />

      {/* Hero visual con fotografía de estadio nocturno */}
      <section className="relative overflow-hidden rounded-3xl border border-stadium-line shadow-2xl">
        <img
          src="/images/hero-stadium.jpg"
          alt="Estadio nocturno iluminado"
          className="h-[260px] w-full object-cover sm:h-[290px]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-pitch-void via-pitch-void/65 to-pitch-void/25" />

        <div className="absolute inset-0 flex flex-col justify-end gap-4 p-5 sm:p-7">
          <div className="space-y-1">
            <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.95] text-white drop-shadow sm:text-5xl">
              Noche de{" "}
              <span className="text-turf-400">Fútbol</span>
            </h1>
            <p className="text-sm font-medium text-slate-200/90">
              Elegí un juego y jugá al toque o armá sala con código.
            </p>
          </div>

          {/* Barra rápida de acciones (1 clic) */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-turf-500 px-4 text-xs font-extrabold uppercase tracking-wide text-pitch-void shadow-[0_0_24px_-6px_rgba(34,197,94,0.8)] transition hover:bg-turf-400 active:scale-95"
            >
              <Plus className="h-4 w-4" />
              <span>Crear Sala</span>
            </button>

            <form
              onSubmit={handleJoin}
              className="flex min-h-[46px] items-center overflow-hidden rounded-xl border border-white/15 bg-pitch-void/75 backdrop-blur-md"
            >
              <input
                type="text"
                value={joinCode}
                onChange={(e) => {
                  setJoinCode(e.target.value.toUpperCase().slice(0, 4));
                  setJoinError(null);
                }}
                placeholder="DEMO"
                maxLength={4}
                aria-label="Código de sala de 4 letras"
                className="w-24 bg-transparent px-3 font-display text-xl font-extrabold uppercase tracking-[0.2em] text-white placeholder:text-slate-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={busy}
                className="flex min-h-[46px] items-center gap-1 border-l border-white/10 bg-white/10 px-3 text-xs font-bold uppercase text-white transition hover:bg-turf-500 hover:text-pitch-void"
              >
                <Users className="h-3.5 w-3.5" />
                <span>Entrar</span>
              </button>
            </form>

            <Link
              href="/daily"
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl border border-broadcast-400/40 bg-pitch-void/75 px-4 text-xs font-bold uppercase tracking-wide text-broadcast-400 backdrop-blur-md transition hover:bg-broadcast-400/20"
            >
              <CalendarClock className="h-4 w-4" />
              <span>Diario</span>
            </Link>

            {joinError ? (
              <span className="rounded-lg bg-crimson-500/20 px-2.5 py-1 text-xs font-bold text-crimson-400">
                {joinError}
              </span>
            ) : null}
          </div>
        </div>
      </section>

      {/* Catálogo visual de los 5 juegos */}
      <GameCatalogGrid />

      {/* Cierre compacto: Desafío Diario + Mini Podio */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Link href="/daily" className="group block">
          <div className="relative h-full min-h-[210px] overflow-hidden rounded-2xl border border-broadcast-400/30 bg-stadium-card transition hover:border-broadcast-400/60">
            <img
              src="/images/game-approx.jpg"
              alt="Desafío Diario"
              className="h-full w-full object-cover opacity-55 transition duration-500 group-hover:scale-105 group-hover:opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-pitch-void via-pitch-void/65 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-broadcast-400/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-broadcast-400">
                  <CalendarClock className="h-3 w-3" />
                  3 preguntas hoy
                </span>
                <h3 className="mt-1.5 font-display text-3xl font-extrabold uppercase text-white">
                  Desafío Diario
                </h3>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-broadcast-400 text-pitch-void transition group-hover:translate-x-0.5">
                <ArrowRight className="h-5 w-5" />
              </span>
            </div>
          </div>
        </Link>

        <StadiumCard glow="trophy" className="flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-trophy-400" />
              <h3 className="font-display text-xl font-extrabold uppercase text-white">
                Top del Grupo
              </h3>
            </div>
            <Link
              href="/leaderboard"
              className="text-xs font-bold text-trophy-400 hover:underline"
            >
              Ver tabla
            </Link>
          </div>
          <AnimatedPodium entries={DEMO_LEADERBOARD} />
        </StadiumCard>
      </section>

      {/* Sheet compacto para crear sala */}
      <BottomSheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Crear Sala"
      >
        <form onSubmit={handleCreateRoom} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
              Nombre
            </label>
            <input
              type="text"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              maxLength={32}
              className="min-h-[46px] w-full rounded-xl border border-slate-700 bg-pitch-void px-3.5 text-sm font-semibold text-white focus:border-turf-500 focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
              Elegí el juego
            </p>
            <div className="grid grid-cols-2 gap-2">
              {GAME_MODULES.map((g) => (
                <button
                  key={g.slug}
                  type="button"
                  onClick={() => setSelectedGame(g.slug)}
                  className={cn(
                    "relative overflow-hidden rounded-xl border p-2.5 text-left transition",
                    selectedGame === g.slug
                      ? "border-turf-500 bg-turf-500/15"
                      : "border-slate-800 bg-pitch-void/70 hover:border-slate-700",
                  )}
                >
                  <p className="text-xs font-bold text-white">{g.shortName}</p>
                  <p className="text-[10px] text-slate-400">
                    {g.isPlayable ? "Jugable" : "Próximamente"}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={busy || !profile}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-turf-500 text-sm font-extrabold uppercase tracking-wide text-pitch-void transition hover:bg-turf-400 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            <span>{busy ? "Creando..." : "Abrir sala"}</span>
          </button>
        </form>
      </BottomSheet>
    </div>
  );
}
