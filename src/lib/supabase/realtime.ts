import { getSupabaseBrowserClient } from "./client";

export interface RoomPresencePayload {
  userId: string;
  nickname: string;
  onlineAt: string;
}

export function subscribeToRoomChannel(
  roomCode: string,
  presence: RoomPresencePayload,
  onChange: () => void,
  onPresenceSync?: (members: RoomPresencePayload[]) => void,
) {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return () => {};

  const channel = supabase
    .channel(`room:${roomCode.toUpperCase()}`, {
      config: { presence: { key: presence.userId } },
    })
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "rooms", filter: `code=eq.${roomCode.toUpperCase()}` },
      onChange,
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "room_players" },
      onChange,
    )
    .on("presence", { event: "sync" }, () => {
      if (!onPresenceSync) return;
      const state = channel.presenceState<RoomPresencePayload>();
      const list = Object.values(state).flat();
      onPresenceSync(list);
    })
    .subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await channel.track(presence);
      }
    });

  return () => {
    void supabase.removeChannel(channel);
  };
}
