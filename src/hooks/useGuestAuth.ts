"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DEMO_STORE_EVENT,
  createDefaultGuestProfile,
  getLocalProfile,
  saveLocalProfile,
} from "@/lib/demo/local-store";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { UserProfileRecord } from "@/modules/games/types";

export function useGuestAuth() {
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [ready, setReady] = useState(false);

  const hydrate = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      const local = getLocalProfile() ?? createDefaultGuestProfile();
      setProfile(local);
      setReady(true);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      const local = getLocalProfile() ?? createDefaultGuestProfile();
      setProfile(local);
      setReady(true);
      return;
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (session?.user) {
      const { data: row } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", session.user.id)
        .maybeSingle();

      if (row) {
        setProfile({
          id: row.id,
          displayName: row.display_name,
          favoriteTeamSlug: "uruguay-nt",
          isGuest: row.is_guest ?? true,
          totalPoints: row.total_points ?? 0,
          gamesPlayed: row.games_played ?? 0,
          gamesWon: row.games_won ?? 0,
          coinsLifetime: row.coins_lifetime ?? 100,
          streakDays: 1,
        });
        setReady(true);
        return;
      }
    }

    // Fallback instantáneo a perfil local hasta que se loguee o use signInAnonymously
    const local = getLocalProfile() ?? createDefaultGuestProfile();
    setProfile(local);
    setReady(true);
  }, []);

  useEffect(() => {
    void hydrate();
    const handler = () => {
      if (!isSupabaseConfigured()) {
        setProfile(getLocalProfile() ?? createDefaultGuestProfile());
      }
    };
    window.addEventListener(DEMO_STORE_EVENT, handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener(DEMO_STORE_EVENT, handler);
      window.removeEventListener("storage", handler);
    };
  }, [hydrate]);

  const updateProfile = useCallback(
    async (patch: Partial<Pick<UserProfileRecord, "displayName" | "favoriteTeamSlug">>) => {
      const current = profile ?? createDefaultGuestProfile();
      const updated: UserProfileRecord = {
        ...current,
        ...patch,
      };
      saveLocalProfile(updated);
      setProfile(updated);

      if (isSupabaseConfigured()) {
        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          const {
            data: { user },
          } = await supabase.auth.getUser();
          if (user) {
            await supabase
              .from("profiles")
              .upsert({
                id: user.id,
                display_name: updated.displayName,
                is_guest: updated.isGuest,
              });
          }
        }
      }
      return updated;
    },
    [profile],
  );

  const ensureSupabaseGuest = useCallback(async (displayName: string) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return updateProfile({ displayName });
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error || !data.user) return updateProfile({ displayName });

    await supabase.from("profiles").upsert({
      id: data.user.id,
      display_name: displayName,
      is_guest: true,
    });

    const next: UserProfileRecord = {
      id: data.user.id,
      displayName,
      favoriteTeamSlug: profile?.favoriteTeamSlug ?? "uruguay-nt",
      isGuest: true,
      totalPoints: 0,
      gamesPlayed: 0,
      gamesWon: 0,
      coinsLifetime: 100,
      streakDays: 1,
    };
    saveLocalProfile(next);
    setProfile(next);
    return next;
  }, [profile?.favoriteTeamSlug, updateProfile]);

  return {
    profile,
    ready,
    isLiveSupabase: isSupabaseConfigured(),
    updateProfile,
    ensureSupabaseGuest,
    refreshProfile: hydrate,
  };
}
