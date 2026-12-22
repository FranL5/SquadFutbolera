"use client";

import Link from "next/link";
import { Coins, Shield } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useGuestAuth } from "@/hooks/useGuestAuth";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";

export function TopBroadcastBar() {
  const { profile, ready } = useGuestAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-stadium-line/80 bg-pitch-void/85 backdrop-blur-xl pt-safe">
      <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-3 px-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-turf-500/40 bg-gradient-to-br from-turf-500/25 to-emerald-600/10 text-turf-400 shadow-[0_0_20px_-6px_rgba(34,197,94,0.6)] transition group-hover:scale-105">
            <Shield className="h-5 w-5" />
          </div>
          <span className="font-display text-2xl font-extrabold uppercase tracking-wider text-white">
            {siteConfig.name}
          </span>
        </Link>

        <div className="flex items-center gap-2.5">
          {ready && profile ? (
            <>
              <div className="inline-flex items-center gap-1 rounded-full border border-stadium-line bg-slate-900/80 px-2.5 py-1 text-xs font-bold text-trophy-400 tabular-nums">
                <Coins className="h-3.5 w-3.5" />
                <span>{profile.coinsLifetime}</span>
              </div>
              <Link
                href="/profile"
                className="flex items-center gap-2 rounded-full border border-stadium-line bg-slate-900/75 py-0.5 pl-0.5 pr-2.5 transition hover:border-turf-500/40"
              >
                <PlayerAvatar
                  name={profile.displayName}
                  teamSlug={profile.favoriteTeamSlug}
                  size="sm"
                  online
                />
                <span className="hidden max-w-[90px] truncate text-xs font-semibold text-slate-100 sm:block">
                  {profile.displayName}
                </span>
              </Link>
            </>
          ) : (
            <div className="h-9 w-24 animate-pulse rounded-full bg-slate-800/80" />
          )}
        </div>
      </div>
    </header>
  );
}
