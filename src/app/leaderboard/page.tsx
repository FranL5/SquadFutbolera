import { GroupLeaderboard } from "@/components/hub/GroupLeaderboard";

export default function LeaderboardPage() {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-trophy-400">
          Salón de la Fama
        </p>
        <h1 className="font-display text-3xl font-extrabold uppercase text-white sm:text-4xl">
          Ranking del Grupo
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Tabla histórica acumulada entre Subasta, Penca, Impostor, Conquista y Aproximado.
        </p>
      </div>
      <GroupLeaderboard />
    </div>
  );
}
