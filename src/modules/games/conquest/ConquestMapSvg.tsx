"use client";

import { motion } from "framer-motion";
import { CONQUEST_MAP_DEFS } from "./maps";
import type { ConquestMapId } from "@/config/regions";
import type { Commander, ConquestBoard } from "./conquest-engine";

interface ConquestMapSvgProps {
  mapId: ConquestMapId;
  board: ConquestBoard;
  commanders: Commander[];
  attackableIds: Set<string>;
  ownedByHumanIds: Set<string>;
  selectedId: string | null;
  onSelect: (territoryId: string) => void;
  disabled?: boolean;
}

export function ConquestMapSvg({
  mapId,
  board,
  commanders,
  attackableIds,
  ownedByHumanIds,
  selectedId,
  onSelect,
  disabled = false,
}: ConquestMapSvgProps) {
  const map = CONQUEST_MAP_DEFS[mapId];
  const colorMap = new Map(commanders.map((c) => [c.id, c.color]));

  return (
    <div className="relative overflow-hidden rounded-2xl border border-stadium-line bg-[#060A13] p-2 sm:p-3">
      <svg
        viewBox={map.viewBox}
        className="mx-auto h-[340px] w-full select-none sm:h-[420px]"
        role="img"
        aria-label={`Mapa de ${map.label}`}
      >
        {map.territories.map((territory) => {
          const state = board[territory.id];
          const ownerColor = state?.ownerId ? colorMap.get(state.ownerId) : undefined;
          const isAttackable = !disabled && attackableIds.has(territory.id);
          const isOwned = ownedByHumanIds.has(territory.id);
          const isSelected = selectedId === territory.id;

          const fill = ownerColor ? `${ownerColor}CC` : "#162032";
          const stroke = isSelected
            ? "#FFFFFF"
            : isAttackable
              ? "#4ADE80"
              : isOwned
                ? "#FFFFFFAA"
                : "#0B1120";

          return (
            <g
              key={territory.id}
              onClick={() => {
                if (!disabled && (isAttackable || isOwned)) {
                  onSelect(territory.id);
                }
              }}
              className={!disabled && (isAttackable || isOwned) ? "cursor-pointer" : "cursor-default"}
            >
              <motion.path
                d={territory.path}
                initial={false}
                animate={{
                  fill,
                  stroke,
                  strokeWidth: isSelected ? 3.5 : isAttackable ? 2.4 : 1.5,
                  opacity: ownerColor || isAttackable ? 1 : 0.78,
                }}
                transition={{ duration: 0.35 }}
                whileHover={!disabled && (isAttackable || isOwned) ? { scale: 1.02 } : undefined}
              />
              <text
                x={territory.cx}
                y={territory.cy - 2}
                textAnchor="middle"
                className="pointer-events-none fill-white font-display text-[11px] font-extrabold tracking-wide drop-shadow"
                style={{ paintOrder: "stroke", stroke: "rgba(9,13,22,0.85)", strokeWidth: 2.5 }}
              >
                {territory.short}
              </text>
              {state?.ownerId ? (
                <text
                  x={territory.cx}
                  y={territory.cy + 11}
                  textAnchor="middle"
                  className="pointer-events-none fill-white/90 text-[8.5px] font-bold"
                  style={{ paintOrder: "stroke", stroke: "rgba(9,13,22,0.9)", strokeWidth: 2 }}
                >
                  {"●".repeat(state.defense)}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-[10px] font-semibold text-slate-400">
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm border border-turf-400 bg-slate-800" />
          Atacable
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm bg-slate-700" />
          Neutral
        </span>
        <span>● Defensa (máx 3)</span>
      </div>
    </div>
  );
}
