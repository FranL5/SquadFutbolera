"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import { CreateJoinRoomCard } from "@/components/hub/CreateJoinRoomCard";
import { listRooms } from "@/lib/data/room-service";
import { DEMO_STORE_EVENT } from "@/lib/demo/local-store";
import { GAME_REGISTRY } from "@/modules/games/registry";
import type { RoomRecord } from "@/modules/games/types";

export default function RoomsPage() {
  const [rooms, setRooms] = useState<RoomRecord[]>([]);

  useEffect(() => {
    const load = async () => {
      const data = await listRooms();
      setRooms(data);
    };
    void load();
    window.addEventListener(DEMO_STORE_EVENT, load);
    return () => window.removeEventListener(DEMO_STORE_EVENT, load);
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-extrabold uppercase text-white sm:text-4xl">
        Salas
      </h1>

      <CreateJoinRoomCard />

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-extrabold uppercase text-white">
            Activas
          </h2>
          <span className="text-xs font-medium text-slate-400">{rooms.length}</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {rooms.map((room) => {
            const game = GAME_REGISTRY[room.activeGameSlug];
            return (
              <Link
                key={room.id}
                href={`/rooms/${room.code}`}
                className="group relative flex h-24 items-center justify-between overflow-hidden rounded-2xl border border-stadium-line bg-stadium-card px-4 transition hover:border-turf-500/50"
              >
                <img
                  src={game.coverImage}
                  alt={game.shortName}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25 transition duration-500 group-hover:scale-105 group-hover:opacity-35"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-pitch-void/95 via-pitch-void/75 to-transparent" />

                <div className="relative min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate font-display text-xl font-extrabold uppercase text-white">
                      {room.name}
                    </h3>
                    <span className="rounded-md bg-turf-500/20 px-1.5 py-0.5 font-display text-xs font-extrabold tracking-widest text-turf-400">
                      {room.code}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-300">
                    {game.shortName} ·{" "}
                    <span className="inline-flex items-center gap-1">
                      <Users className="inline h-3 w-3" />
                      {room.players.length}/{room.maxPlayers}
                    </span>
                  </p>
                </div>

                <ArrowRight className="relative h-5 w-5 shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-turf-400" />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
