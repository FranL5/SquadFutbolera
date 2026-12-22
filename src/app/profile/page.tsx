"use client";

import { useEffect, useState } from "react";
import { Bell, Check, RotateCcw, Shield, Wifi, WifiOff } from "lucide-react";
import { useGuestAuth } from "@/hooks/useGuestAuth";
import { SEED_TEAMS } from "@/lib/demo/seed-data";
import { resetLocalDemoData } from "@/lib/demo/local-store";
import { requestPushSubscription } from "@/lib/pwa/web-push";
import { StadiumCard } from "@/components/ui/StadiumCard";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { ScoreboardBadge } from "@/components/ui/ScoreboardBadge";

export default function ProfilePage() {
  const { profile, isLiveSupabase, updateProfile } = useGuestAuth();
  const [nameInput, setNameInput] = useState("");
  const [teamSlug, setTeamSlug] = useState("uruguay-nt");
  const [saved, setSaved] = useState(false);
  const [pushStatus, setPushStatus] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setNameInput(profile.displayName);
      setTeamSlug(profile.favoriteTeamSlug);
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    await updateProfile({
      displayName: nameInput.trim(),
      favoriteTeamSlug: teamSlug,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const handlePush = async () => {
    const res = await requestPushSubscription();
    setPushStatus(res.message);
  };

  const handleResetDemo = () => {
    resetLocalDemoData();
    window.location.reload();
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-turf-400">
          Identidad Futbolera
        </p>
        <h1 className="font-display text-3xl font-extrabold uppercase text-white sm:text-4xl">
          Tu Perfil
        </h1>
      </div>

      {profile ? (
        <StadiumCard glow="turf" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <PlayerAvatar
                name={profile.displayName}
                teamSlug={teamSlug}
                size="lg"
                online
              />
              <div>
                <h2 className="font-display text-2xl font-extrabold uppercase text-white">
                  {profile.displayName}
                </h2>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                  {isLiveSupabase ? (
                    <>
                      <Wifi className="h-3.5 w-3.5 text-turf-400" />
                      Supabase conectado
                    </>
                  ) : (
                    <>
                      <WifiOff className="h-3.5 w-3.5 text-trophy-400" />
                      Modo Demo Local (offline-ready)
                    </>
                  )}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <ScoreboardBadge value={profile.totalPoints} label="Puntos" tone="turf" size="sm" />
              <ScoreboardBadge value={profile.gamesWon} label="Victorias" tone="trophy" size="sm" />
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4 border-t border-stadium-line pt-4">
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.15em] text-slate-400">
                Apodo en salas
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                maxLength={24}
                className="min-h-[46px] w-full rounded-xl border border-slate-700 bg-pitch-void/90 px-3.5 text-sm font-medium text-white focus:border-turf-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.15em] text-slate-400">
                Club o selección hincha
              </label>
              <select
                value={teamSlug}
                onChange={(e) => setTeamSlug(e.target.value)}
                className="min-h-[46px] w-full rounded-xl border border-slate-700 bg-pitch-void/90 px-3.5 text-sm font-medium text-white focus:border-turf-500 focus:outline-none"
              >
                {SEED_TEAMS.map((team) => (
                  <option key={team.slug} value={team.slug}>
                    {team.name} ({team.country})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-turf-500 px-5 text-sm font-extrabold uppercase tracking-wide text-pitch-void transition hover:bg-turf-400"
            >
              {saved ? <Check className="h-4 w-4" /> : <Shield className="h-4 w-4" />}
              <span>{saved ? "Cambios guardados" : "Guardar perfil"}</span>
            </button>
          </form>
        </StadiumCard>
      ) : null}

      <StadiumCard className="space-y-3">
        <h3 className="font-display text-xl font-extrabold uppercase text-white">
          Notificaciones y Demo Local
        </h3>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handlePush}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-broadcast-400/35 bg-broadcast-400/10 px-4 text-xs font-bold text-broadcast-400 hover:bg-broadcast-400/20"
          >
            <Bell className="h-4 w-4" />
            <span>Probar Web Push</span>
          </button>

          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-crimson-500/35 bg-crimson-500/10 px-4 text-xs font-bold text-crimson-400 hover:bg-crimson-500/20"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reiniciar datos demo</span>
          </button>
        </div>
        {pushStatus ? <p className="text-xs text-slate-300">{pushStatus}</p> : null}
      </StadiumCard>
    </div>
  );
}
