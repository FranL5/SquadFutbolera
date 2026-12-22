"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import { ApproxGame } from "@/modules/games/approx/ApproxGame";
import { requestPushSubscription } from "@/lib/pwa/web-push";

export default function DailyPage() {
  const [pushMessage, setPushMessage] = useState<string | null>(null);

  const handleEnablePush = async () => {
    const res = await requestPushSubscription();
    setPushMessage(res.message);
  };

  return (
    <div className="space-y-4">
      <ApproxGame initialMode="daily" />

      <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-2 rounded-2xl border border-stadium-line bg-stadium-card/70 px-4 py-3">
        <span className="text-xs font-semibold text-slate-300">
          {pushMessage ?? "Activá alertas para no perder tu racha diaria"}
        </span>
        <button
          type="button"
          onClick={() => void handleEnablePush()}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-turf-500/40 bg-turf-500/15 px-3 text-xs font-bold text-turf-400 hover:bg-turf-500/25"
        >
          <Bell className="h-3.5 w-3.5" />
          <span>Alertas</span>
        </button>
      </div>
    </div>
  );
}
