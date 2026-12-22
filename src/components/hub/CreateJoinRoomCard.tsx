"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus, Sparkles, Users } from "lucide-react";
import { StadiumCard } from "@/components/ui/StadiumCard";
import { GAME_MODULES } from "@/modules/games/registry";
import type { GameSlug } from "@/modules/games/types";
import { createRoom, joinRoomByCode } from "@/lib/data/room-service";
import { useGuestAuth } from "@/hooks/useGuestAuth";
import { cn } from "@/lib/utils";

export function CreateJoinRoomCard() {
  const router = useRouter();
  const { profile, updateProfile } = useGuestAuth();
  const [tab, setTab] = useState<"create" | "join">("create");
  const [roomName, setRoomName] = useState("Previa del Viernes");
  const [selectedGame, setSelectedGame] = useState<GameSlug>("impostor");
  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setError(null);
    setBusy(true);
    try {
      const room = await createRoom({
        name: roomName,
        gameSlug: selectedGame,
        host: profile,
      });
      router.push(`/rooms/${room.code}`);
    } catch {
      setError("No se pudo crear la sala. Probá de nuevo.");
      setBusy(false);
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const normalized = joinCode.trim().toUpperCase();
    if (normalized.length !== 4) {
      setError("Ingresá un código válido de 4 letras (ej. DEMO).");
      return;
    }
    setError(null);
    setBusy(true);
    const joined = await joinRoomByCode(normalized, profile);
    if (!joined) {
      setError(`No encontramos la sala ${normalized}. Probá con DEMO o creá una nueva.`);
      setBusy(false);
      return;
    }
    router.push(`/rooms/${joined.code}`);
  };

  const handleEnterDemo = async () => {
    if (!profile) return;
    setBusy(true);
    const current = profile.displayName || "Capitán";
    if (!profile.displayName) {
      await updateProfile({ displayName: current });
    }
    const joined = await joinRoomByCode("DEMO", profile);
    router.push(`/rooms/${joined?.code ?? "DEMO"}`);
  };

  return (
    <StadiumCard glow="turf" className="p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex rounded-xl border border-slate-800 bg-pitch-void/90 p-1">
          <button
            type="button"
            onClick={() => {
              setTab("create");
              setError(null);
            }}
            className={cn(
              "min-h-[36px] rounded-lg px-3.5 text-xs font-bold transition",
              tab === "create"
                ? "bg-turf-500 text-pitch-void"
                : "text-slate-400 hover:text-slate-200",
            )}
          >
            Crear Sala
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("join");
              setError(null);
            }}
            className={cn(
              "min-h-[36px] rounded-lg px-3.5 text-xs font-bold transition",
              tab === "join"
                ? "bg-turf-500 text-pitch-void"
                : "text-slate-400 hover:text-slate-200",
            )}
          >
            Unirme
          </button>
        </div>

        <button
          type="button"
          onClick={handleEnterDemo}
          disabled={busy}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-trophy-500/35 bg-trophy-500/10 px-3 text-xs font-bold text-trophy-400 transition hover:bg-trophy-500/20"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Sala DEMO</span>
        </button>
      </div>

      {tab === "create" ? (
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Nombre de la sala
            </label>
            <input
              type="text"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              maxLength={32}
              placeholder="Ej: La Banda del Parque"
              className="min-h-[46px] w-full rounded-xl border border-slate-700/90 bg-pitch-void/90 px-3.5 text-sm font-medium text-white placeholder:text-slate-500 focus:border-turf-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Juego inicial (editable en el lobby)
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {GAME_MODULES.map((g) => {
                const active = selectedGame === g.slug;
                return (
                  <button
                    key={g.slug}
                    type="button"
                    onClick={() => setSelectedGame(g.slug)}
                    className={cn(
                      "min-h-[40px] rounded-xl border px-2.5 text-xs font-semibold transition",
                      active
                        ? "border-turf-500/60 bg-turf-500/15 text-turf-400"
                        : "border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200",
                    )}
                  >
                    {g.shortName}
                  </button>
                );
              })}
            </div>
          </div>

          {error ? <p className="text-xs font-medium text-crimson-400">{error}</p> : null}

          <button
            type="submit"
            disabled={busy || !profile}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-turf-500 px-4 text-sm font-extrabold uppercase tracking-wide text-pitch-void transition hover:bg-turf-400 active:scale-[0.99] disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            <span>{busy ? "Creando sala..." : "Crear sala y generar código"}</span>
          </button>
        </form>
      ) : (
        <form onSubmit={handleJoin} className="space-y-3.5">
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Código de 4 letras
            </label>
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 4))}
              placeholder="DEMO"
              maxLength={4}
              className="min-h-[58px] w-full rounded-xl border border-slate-700/90 bg-pitch-void/90 text-center font-display text-4xl font-extrabold uppercase tracking-[0.35em] text-white placeholder:text-slate-600 focus:border-turf-500 focus:outline-none"
            />
          </div>

          {error ? <p className="text-xs font-medium text-crimson-400">{error}</p> : null}

          <button
            type="submit"
            disabled={busy || !profile}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-turf-500 px-4 text-sm font-extrabold uppercase tracking-wide text-pitch-void transition hover:bg-turf-400 active:scale-[0.99] disabled:opacity-60"
          >
            <Users className="h-4 w-4" />
            <span>{busy ? "Entrando..." : "Entrar al lobby"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      )}
    </StadiumCard>
  );
}
