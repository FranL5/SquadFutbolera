"use client";

import { useCallback, useEffect, useState } from "react";
import { DEMO_STORE_EVENT } from "@/lib/demo/local-store";
import { fetchRoomByCode } from "@/lib/data/room-service";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { subscribeToRoomChannel, type RoomPresencePayload } from "@/lib/supabase/realtime";
import type { RoomRecord } from "@/modules/games/types";

export function useRoomRealtime(
  code: string,
  user?: { id: string; displayName: string } | null,
) {
  const [room, setRoom] = useState<RoomRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [onlineMembers, setOnlineMembers] = useState<RoomPresencePayload[]>([]);

  const reload = useCallback(async () => {
    const next = await fetchRoomByCode(code);
    setRoom(next);
    setLoading(false);
  }, [code]);

  useEffect(() => {
    void reload();

    const onLocalChange = () => {
      void reload();
    };
    window.addEventListener(DEMO_STORE_EVENT, onLocalChange);
    window.addEventListener("storage", onLocalChange);

    let unsubSupabase = () => {};
    if (isSupabaseConfigured() && user) {
      unsubSupabase = subscribeToRoomChannel(
        code,
        {
          userId: user.id,
          nickname: user.displayName,
          onlineAt: new Date().toISOString(),
        },
        () => void reload(),
        (members) => setOnlineMembers(members),
      );
    }

    return () => {
      window.removeEventListener(DEMO_STORE_EVENT, onLocalChange);
      window.removeEventListener("storage", onLocalChange);
      unsubSupabase();
    };
  }, [code, reload, user]);

  return {
    room,
    setRoom,
    loading,
    reload,
    onlineMembers,
  };
}
