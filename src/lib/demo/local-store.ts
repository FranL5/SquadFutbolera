"use client";

import { getDefaultConfigForGame } from "@/modules/games/registry";
import type {
  AnyGameConfig,
  GameSlug,
  RoomPlayerRecord,
  RoomRecord,
  UserProfileRecord,
} from "@/modules/games/types";
import { generateRoomCode } from "@/lib/utils";
import { DEMO_BOT_FRIENDS } from "./seed-data";

const PROFILE_KEY = "squad_futbolera_profile_v1";
const ROOMS_KEY = "squad_futbolera_rooms_v1";
export const DEMO_STORE_EVENT = "squad-futbolera:store-updated";

function emitChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(DEMO_STORE_EVENT));
  }
}

export function getLocalProfile(): UserProfileRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfileRecord;
  } catch {
    return null;
  }
}

export function saveLocalProfile(profile: UserProfileRecord): UserProfileRecord {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    emitChange();
  }
  return profile;
}

export function createDefaultGuestProfile(displayName = "Capitán", favoriteTeamSlug = "uruguay-nt"): UserProfileRecord {
  const existing = getLocalProfile();
  if (existing) return existing;
  const profile: UserProfileRecord = {
    id: `local-${Math.random().toString(36).slice(2, 10)}`,
    displayName,
    favoriteTeamSlug,
    isGuest: true,
    totalPoints: 1360,
    gamesPlayed: 16,
    gamesWon: 4,
    coinsLifetime: 260,
    streakDays: 3,
  };
  return saveLocalProfile(profile);
}

function createSeededDemoRoom(): RoomRecord {
  const now = new Date().toISOString();
  const roomId = "room-demo-sala";
  return {
    id: roomId,
    code: "DEMO",
    name: "La Banda del Parque",
    hostId: "demo-nacho",
    activeGameSlug: "auction",
    status: "lobby",
    config: getDefaultConfigForGame("auction"),
    maxPlayers: 12,
    createdAt: now,
    updatedAt: now,
    source: "local-demo",
    players: [
      {
        id: "rp-demo-1",
        roomId,
        userId: "demo-nacho",
        nickname: "Nacho",
        role: "host",
        isReady: true,
        isConnected: true,
        roomScore: 520,
        coins: 140,
        favoriteTeamSlug: "nacional",
        isBot: true,
        joinedAt: now,
      },
      {
        id: "rp-demo-2",
        roomId,
        userId: "demo-fede",
        nickname: "Fede",
        role: "player",
        isReady: true,
        isConnected: true,
        roomScore: 480,
        coins: 125,
        favoriteTeamSlug: "penarol",
        isBot: true,
        joinedAt: now,
      },
      {
        id: "rp-demo-3",
        roomId,
        userId: "demo-cami",
        nickname: "Cami",
        role: "player",
        isReady: false,
        isConnected: true,
        roomScore: 460,
        coins: 160,
        favoriteTeamSlug: "barcelona",
        isBot: true,
        joinedAt: now,
      },
    ],
  };
}

export function getLocalRooms(): RoomRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ROOMS_KEY);
    if (!raw) {
      const seeded = [createSeededDemoRoom()];
      window.localStorage.setItem(ROOMS_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw) as RoomRecord[];
  } catch {
    return [createSeededDemoRoom()];
  }
}

function saveLocalRooms(rooms: RoomRecord[]) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
    emitChange();
  }
}

export function getLocalRoomByCode(code: string): RoomRecord | null {
  const normalized = code.trim().toUpperCase();
  const rooms = getLocalRooms();
  return rooms.find((r) => r.code === normalized) ?? null;
}

export function createLocalRoom(input: {
  name: string;
  gameSlug: GameSlug;
  host: UserProfileRecord;
}): RoomRecord {
  const rooms = getLocalRooms();
  let code = generateRoomCode();
  const used = new Set(rooms.map((r) => r.code));
  while (used.has(code)) {
    code = generateRoomCode();
  }

  const now = new Date().toISOString();
  const roomId = `room-${Math.random().toString(36).slice(2, 10)}`;
  const newRoom: RoomRecord = {
    id: roomId,
    code,
    name: input.name.trim() || "Sala Futbolera",
    hostId: input.host.id,
    activeGameSlug: input.gameSlug,
    status: "lobby",
    config: getDefaultConfigForGame(input.gameSlug),
    maxPlayers: 12,
    createdAt: now,
    updatedAt: now,
    source: "local-demo",
    players: [
      {
        id: `rp-${Math.random().toString(36).slice(2, 9)}`,
        roomId,
        userId: input.host.id,
        nickname: input.host.displayName,
        role: "host",
        isReady: true,
        isConnected: true,
        roomScore: 0,
        coins: 100,
        favoriteTeamSlug: input.host.favoriteTeamSlug,
        joinedAt: now,
      },
    ],
  };

  saveLocalRooms([newRoom, ...rooms]);
  return newRoom;
}

export function joinLocalRoom(code: string, user: UserProfileRecord): RoomRecord | null {
  const rooms = getLocalRooms();
  const normalized = code.trim().toUpperCase();
  const idx = rooms.findIndex((r) => r.code === normalized);
  if (idx === -1) return null;

  const room = rooms[idx];
  const exists = room.players.some((p) => p.userId === user.id);
  if (!exists) {
    const newPlayer: RoomPlayerRecord = {
      id: `rp-${Math.random().toString(36).slice(2, 9)}`,
      roomId: room.id,
      userId: user.id,
      nickname: user.displayName,
      role: room.players.length === 0 ? "host" : "player",
      isReady: false,
      isConnected: true,
      roomScore: 0,
      coins: 100,
      favoriteTeamSlug: user.favoriteTeamSlug,
      joinedAt: new Date().toISOString(),
    };
    const updated: RoomRecord = {
      ...room,
      players: [...room.players, newPlayer],
      updatedAt: new Date().toISOString(),
    };
    const next = [...rooms];
    next[idx] = updated;
    saveLocalRooms(next);
    return updated;
  }

  return room;
}

export function updateLocalRoom(
  code: string,
  updater: (room: RoomRecord) => RoomRecord,
): RoomRecord | null {
  const rooms = getLocalRooms();
  const normalized = code.trim().toUpperCase();
  const idx = rooms.findIndex((r) => r.code === normalized);
  if (idx === -1) return null;

  const updated = updater({
    ...rooms[idx],
    updatedAt: new Date().toISOString(),
  });
  const next = [...rooms];
  next[idx] = updated;
  saveLocalRooms(next);
  return updated;
}

export function addDemoBotToRoom(code: string): RoomRecord | null {
  return updateLocalRoom(code, (room) => {
    if (room.players.length >= room.maxPlayers) return room;
    const existingNames = new Set(room.players.map((p) => p.nickname.toLowerCase()));
    const available = DEMO_BOT_FRIENDS.find(
      (b) => !existingNames.has(b.nickname.toLowerCase()),
    );
    const bot = available ?? {
      nickname: `Cracksito ${room.players.length + 1}`,
      favoriteTeamSlug: "uruguay-nt",
    };

    const botPlayer: RoomPlayerRecord = {
      id: `rp-bot-${Math.random().toString(36).slice(2, 8)}`,
      roomId: room.id,
      userId: `demo-bot-${Math.random().toString(36).slice(2, 8)}`,
      nickname: bot.nickname,
      role: "player",
      isReady: true,
      isConnected: true,
      roomScore: Math.floor(Math.random() * 250),
      coins: 100 + Math.floor(Math.random() * 80),
      favoriteTeamSlug: bot.favoriteTeamSlug,
      isBot: true,
      joinedAt: new Date().toISOString(),
    };
    return {
      ...room,
      players: [...room.players, botPlayer],
    };
  });
}

export function changeLocalRoomGame(code: string, slug: GameSlug): RoomRecord | null {
  return updateLocalRoom(code, (room) => ({
    ...room,
    activeGameSlug: slug,
    config: getDefaultConfigForGame(slug),
  }));
}

export function updateLocalRoomConfig(code: string, config: AnyGameConfig): RoomRecord | null {
  return updateLocalRoom(code, (room) => ({
    ...room,
    config,
  }));
}

export function toggleLocalPlayerReady(code: string, userId: string): RoomRecord | null {
  return updateLocalRoom(code, (room) => ({
    ...room,
    players: room.players.map((p) =>
      p.userId === userId ? { ...p, isReady: !p.isReady } : p,
    ),
  }));
}

export function resetLocalDemoData() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ROOMS_KEY);
  window.localStorage.removeItem(PROFILE_KEY);
  emitChange();
}
