import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  addDemoBotToRoom,
  changeLocalRoomGame,
  createLocalRoom,
  getLocalRoomByCode,
  getLocalRooms,
  joinLocalRoom,
  toggleLocalPlayerReady,
  updateLocalRoom,
  updateLocalRoomConfig,
} from "@/lib/demo/local-store";
import { getDefaultConfigForGame } from "@/modules/games/registry";
import type { AnyGameConfig, GameSlug, RoomRecord, UserProfileRecord } from "@/modules/games/types";
import { generateRoomCode } from "@/lib/utils";

export function getDataSourceMode(): "supabase" | "local-demo" {
  return isSupabaseConfigured() ? "supabase" : "local-demo";
}

export async function listRooms(): Promise<RoomRecord[]> {
  if (!isSupabaseConfigured()) {
    return getLocalRooms();
  }
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return getLocalRooms();

  const { data, error } = await supabase
    .from("rooms")
    .select("*, room_players(*)")
    .order("updated_at", { ascending: false })
    .limit(20);

  if (error || !data) {
    return getLocalRooms();
  }

  return data.map(mapSupabaseRoom);
}

export async function fetchRoomByCode(code: string): Promise<RoomRecord | null> {
  if (!isSupabaseConfigured()) {
    return getLocalRoomByCode(code);
  }
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return getLocalRoomByCode(code);

  const { data, error } = await supabase
    .from("rooms")
    .select("*, room_players(*)")
    .eq("code", code.trim().toUpperCase())
    .single();

  if (error || !data) {
    return getLocalRoomByCode(code);
  }
  return mapSupabaseRoom(data);
}

export async function createRoom(input: {
  name: string;
  gameSlug: GameSlug;
  host: UserProfileRecord;
}): Promise<RoomRecord> {
  if (!isSupabaseConfigured()) {
    return createLocalRoom(input);
  }
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return createLocalRoom(input);

  const code = generateRoomCode();
  const config = getDefaultConfigForGame(input.gameSlug);
  const { data: room, error } = await supabase
    .from("rooms")
    .insert({
      code,
      name: input.name.trim() || "Sala Futbolera",
      host_id: input.host.id,
      active_game_slug: input.gameSlug,
      status: "lobby",
      config,
    })
    .select("*")
    .single();

  if (error || !room) {
    return createLocalRoom(input);
  }

  await supabase.from("room_players").insert({
    room_id: room.id,
    user_id: input.host.id,
    nickname: input.host.displayName,
    role: "host",
    is_ready: true,
    is_connected: true,
  });

  return (await fetchRoomByCode(code)) ?? createLocalRoom(input);
}

export async function joinRoomByCode(
  code: string,
  user: UserProfileRecord,
): Promise<RoomRecord | null> {
  if (!isSupabaseConfigured()) {
    return joinLocalRoom(code, user);
  }
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return joinLocalRoom(code, user);

  const existing = await fetchRoomByCode(code);
  if (!existing) return null;

  if (!existing.players.some((p) => p.userId === user.id)) {
    await supabase.from("room_players").insert({
      room_id: existing.id,
      user_id: user.id,
      nickname: user.displayName,
      role: "player",
      is_ready: false,
      is_connected: true,
    });
  }

  return fetchRoomByCode(code);
}

export async function saveRoomConfig(code: string, config: AnyGameConfig): Promise<RoomRecord | null> {
  if (!isSupabaseConfigured()) {
    return updateLocalRoomConfig(code, config);
  }
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return updateLocalRoomConfig(code, config);

  await supabase
    .from("rooms")
    .update({ config })
    .eq("code", code.trim().toUpperCase());

  return fetchRoomByCode(code);
}

export async function switchRoomGame(code: string, slug: GameSlug): Promise<RoomRecord | null> {
  if (!isSupabaseConfigured()) {
    return changeLocalRoomGame(code, slug);
  }
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return changeLocalRoomGame(code, slug);

  await supabase
    .from("rooms")
    .update({
      active_game_slug: slug,
      config: getDefaultConfigForGame(slug),
    })
    .eq("code", code.trim().toUpperCase());

  return fetchRoomByCode(code);
}

export async function toggleReady(code: string, userId: string): Promise<RoomRecord | null> {
  if (!isSupabaseConfigured()) {
    return toggleLocalPlayerReady(code, userId);
  }
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return toggleLocalPlayerReady(code, userId);

  const room = await fetchRoomByCode(code);
  if (!room) return null;
  const player = room.players.find((p) => p.userId === userId);
  if (!player) return room;

  await supabase
    .from("room_players")
    .update({ is_ready: !player.isReady })
    .eq("room_id", room.id)
    .eq("user_id", userId);

  return fetchRoomByCode(code);
}

export async function startRoomMatch(code: string): Promise<RoomRecord | null> {
  if (!isSupabaseConfigured()) {
    return updateLocalRoom(code, (room) => ({ ...room, status: "in_progress" }));
  }
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return updateLocalRoom(code, (room) => ({ ...room, status: "in_progress" }));
  }
  await supabase
    .from("rooms")
    .update({ status: "in_progress" })
    .eq("code", code.trim().toUpperCase());
  return fetchRoomByCode(code);
}

export async function inviteDemoBot(code: string): Promise<RoomRecord | null> {
  return addDemoBotToRoom(code);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapSupabaseRoom(row: any): RoomRecord {
  const players = Array.isArray(row.room_players) ? row.room_players : [];
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    hostId: row.host_id,
    activeGameSlug: row.active_game_slug,
    status: row.status,
    config: row.config,
    maxPlayers: row.max_players ?? 12,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    source: "supabase",
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    players: players.map((p: any) => ({
      id: p.id,
      roomId: p.room_id,
      userId: p.user_id,
      nickname: p.nickname,
      role: p.role,
      isReady: p.is_ready,
      isConnected: p.is_connected,
      roomScore: p.room_score ?? 0,
      coins: p.coins ?? 100,
      joinedAt: p.joined_at,
    })),
  };
}
