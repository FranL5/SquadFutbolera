"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  FastForward,
  Gavel,
  HelpCircle,
  LayoutGrid,
  Play,
  RotateCcw,
  Settings,
  Trophy,
} from "lucide-react";
import { ALL_REGIONS, FORMATIONS, type FootballRegion, type FormationId } from "@/config/regions";
import { useGuestAuth } from "@/hooks/useGuestAuth";
import { useCountdown } from "@/hooks/useCountdown";
import { saveLocalProfile } from "@/lib/demo/local-store";
import { getTeamBySlug } from "@/lib/demo/seed-data";
import type { PlayerRow } from "@/lib/supabase/database.types";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { RegionSelector } from "@/components/ui/RegionSelector";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { GameRulesSheet } from "@/components/hub/GameRulesSheet";
import type { AuctionConfig, RoomRecord } from "@/modules/games/types";
import { cn, formatCountdown, formatMillions } from "@/lib/utils";
import {
  autoCompleteSquads,
  buildAuctionPool,
  calculateTeamPower,
  canBidForPosition,
  computeBotBid,
  getMaxAllowedBid,
  simulateCupMatch,
  type AuctionBid,
  type CupMatchResult,
  type ManagerSquad,
} from "./auction-engine";
import { PitchFormationView } from "./PitchFormationView";

type Stage = "intro" | "bidding" | "reveal" | "cup" | "champion";

const RIVAL_MANAGERS = [
  { id: "m-nacho", name: "Nacho", teamSlug: "nacional" },
  { id: "m-fede", name: "Fede", teamSlug: "penarol" },
  { id: "m-cami", name: "Cami", teamSlug: "barcelona" },
];

export function AuctionGame({ room }: { room?: RoomRecord }) {
  const { profile } = useGuestAuth();
  const roomCfg = room?.activeGameSlug === "auction" ? (room.config as AuctionConfig) : undefined;

  const [regions, setRegions] = useState<FootballRegion[]>(
    roomCfg?.regions?.length ? roomCfg.regions : [...ALL_REGIONS],
  );
  const [budgetInit, setBudgetInit] = useState<number>(roomCfg?.budgetMillions ?? 100);
  const [formation, setFormation] = useState<FormationId>(roomCfg?.formation ?? "4-3-3");
  const [bidTimer, setBidTimer] = useState<number>(roomCfg?.bidTimerSeconds ?? 20);
  const [tieBreaker, setTieBreaker] = useState<"fastest" | "express_auction">(
    roomCfg?.tieBreaker ?? "fastest",
  );

  const [stage, setStage] = useState<Stage>("intro");
  const [rulesOpen, setRulesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pitchOpen, setPitchOpen] = useState(false);

  const [pool, setPool] = useState<PlayerRow[]>([]);
  const [poolIdx, setPoolIdx] = useState(0);
  const [managers, setManagers] = useState<ManagerSquad[]>([]);
  const [bidInput, setBidInput] = useState(0);
  const [lastBids, setLastBids] = useState<AuctionBid[]>([]);
  const [lastWinner, setLastWinner] = useState<AuctionBid | null>(null);
  const [expressTie, setExpressTie] = useState(false);

  // Copa Relámpago
  const [cupMatches, setCupMatches] = useState<CupMatchResult[]>([]);
  const [champion, setChampion] = useState<ManagerSquad | null>(null);

  const timerActive = stage === "bidding";
  const countdown = useCountdown(expressTie ? 10 : bidTimer, timerActive);
  const autoSubmittedRef = useRef(false);

  const currentPlayer = pool[poolIdx];
  const human = managers.find((m) => m.isHuman) ?? managers[0];
  const humanCanBid =
    human && currentPlayer ? canBidForPosition(human, currentPlayer.position, formation) : false;
  const maxBid = human ? getMaxAllowedBid(human) : 0;

  const startAuction = () => {
    const initialManagers: ManagerSquad[] = [
      {
        id: profile?.id ?? "me",
        name: profile?.displayName ?? "Vos",
        teamSlug: profile?.favoriteTeamSlug ?? "uruguay-nt",
        isHuman: true,
        budget: budgetInit,
        players: [],
      },
      ...RIVAL_MANAGERS.map((r) => ({
        ...r,
        isHuman: false,
        budget: budgetInit,
        players: [],
      })),
    ];

    const newPool = buildAuctionPool(regions);
    setManagers(initialManagers);
    setPool(newPool);
    setPoolIdx(0);
    setBidInput(0);
    setLastBids([]);
    setLastWinner(null);
    setExpressTie(false);
    setCupMatches([]);
    setChampion(null);
    autoSubmittedRef.current = false;
    countdown.reset();
    setStage("bidding");
  };

  const launchCup = useCallback(
    (baseManagers: ManagerSquad[]) => {
      const completed = autoCompleteSquads(baseManagers, pool.slice(poolIdx), formation);
      setManagers(completed);

      const semi1 = simulateCupMatch("sf1", "Semifinal", completed[0], completed[1], formation);
      const semi2 = simulateCupMatch("sf2", "Semifinal", completed[2], completed[3], formation);
      const w1 = completed.find((m) => m.id === semi1.winnerId) ?? completed[0];
      const w2 = completed.find((m) => m.id === semi2.winnerId) ?? completed[2];
      const finalMatch = simulateCupMatch("fin", "Final", w1, w2, formation);
      const champ = completed.find((m) => m.id === finalMatch.winnerId) ?? w1;

      setCupMatches([semi1, semi2, finalMatch]);
      setChampion(champ);

      if (profile) {
        const wonCup = champ.id === profile.id;
        const pts = wonCup ? 250 : 90;
        saveLocalProfile({
          ...profile,
          totalPoints: profile.totalPoints + pts,
          gamesPlayed: profile.gamesPlayed + 1,
          gamesWon: profile.gamesWon + (wonCup ? 1 : 0),
          coinsLifetime: profile.coinsLifetime + (wonCup ? 45 : 15),
        });
      }

      setStage("cup");
    },
    [formation, pool, poolIdx, profile],
  );

  const resolveBids = useCallback(
    (humanOffer: number) => {
      if (!currentPlayer || !human) return;
      const safeHuman = humanCanBid ? Math.max(0, Math.min(maxBid, humanOffer)) : 0;

      const allBids: AuctionBid[] = managers.map((m) => ({
        managerId: m.id,
        managerName: m.name,
        teamSlug: m.teamSlug,
        amount: m.isHuman ? safeHuman : computeBotBid(m, currentPlayer, formation),
        isHuman: m.isHuman,
      }));

      const highest = Math.max(...allBids.map((b) => b.amount));
      const tied = highest > 0 ? allBids.filter((b) => b.amount === highest) : [];

      if (
        !expressTie &&
        tieBreaker === "express_auction" &&
        tied.length > 1 &&
        tied.some((b) => b.isHuman)
      ) {
        setExpressTie(true);
        setBidInput(Math.min(maxBid, highest + 1));
        autoSubmittedRef.current = false;
        countdown.reset();
        return;
      }

      // Ganador (en empate con rapidez gana el humano por rapidez simulada)
      const winner =
        highest > 0
          ? tied.find((b) => b.isHuman) ?? tied[0]
          : null;

      setExpressTie(false);
      setLastBids([...allBids].sort((a, b) => b.amount - a.amount));
      setLastWinner(winner);

      if (winner) {
        setManagers((prev) =>
          prev.map((m) =>
            m.id === winner.managerId
              ? {
                  ...m,
                  budget: Math.max(0, m.budget - winner.amount),
                  players: [...m.players, currentPlayer],
                }
              : m,
          ),
        );
      }

      setStage("reveal");
    },
    [countdown, currentPlayer, expressTie, formation, human, humanCanBid, managers, maxBid, tieBreaker],
  );

  useEffect(() => {
    if (timerActive && countdown.remaining === 0 && !autoSubmittedRef.current && currentPlayer) {
      autoSubmittedRef.current = true;
      resolveBids(bidInput);
    }
  }, [bidInput, countdown.remaining, currentPlayer, resolveBids, timerActive]);

  const handleNextPlayer = () => {
    const allFull = managers.every((m) => m.players.length >= 11);
    if (allFull || poolIdx + 1 >= pool.length || (human && human.players.length >= 11)) {
      launchCup(managers);
      return;
    }
    setPoolIdx((prev) => prev + 1);
    setBidInput(0);
    setExpressTie(false);
    autoSubmittedRef.current = false;
    countdown.reset();
    setStage("bidding");
  };

  const currentTeam = currentPlayer ? getTeamBySlug(currentPlayer.current_team_slug) : undefined;
  const attrs = useMemo(() => {
    if (!currentPlayer) return [];
    const a = currentPlayer.attributes;
    return [
      { label: "RIT", val: a.pace },
      { label: "TIR", val: a.shooting },
      { label: "PAS", val: a.passing },
      { label: "DEF", val: a.defending },
    ];
  }, [currentPlayer]);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {/* Header compacto con portada */}
      <div className="relative overflow-hidden rounded-3xl border border-stadium-line">
        <img
          src="/images/game-auction.jpg"
          alt="Subasta Ciega de 11 Ideal"
          className="h-32 w-full object-cover sm:h-36"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-pitch-void via-pitch-void/60 to-pitch-void/30" />
        <div className="absolute inset-0 flex items-end justify-between gap-3 p-4">
          <div className="flex items-center gap-3">
            <Link
              href={room ? `/rooms/${room.code}` : "/"}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-pitch-void/70 text-white backdrop-blur-md hover:border-turf-400"
              aria-label="Volver"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="font-display text-2xl font-extrabold uppercase leading-none text-white sm:text-3xl">
                Subasta 11 Ideal
              </h1>
              <p className="mt-0.5 text-xs font-medium text-slate-300">
                {formation} · €{budgetInit}M · Copa Relámpago
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {human && stage !== "intro" ? (
              <button
                type="button"
                onClick={() => setPitchOpen(true)}
                className="flex h-10 items-center gap-1.5 rounded-xl border border-turf-500/40 bg-pitch-void/75 px-3 text-xs font-bold text-turf-400 backdrop-blur-md"
              >
                <LayoutGrid className="h-4 w-4" />
                <span className="tabular-nums">{human.players.length}/11</span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setRulesOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-pitch-void/70 text-slate-100 backdrop-blur-md hover:border-broadcast-400"
              aria-label="Ver reglas"
            >
              <HelpCircle className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-pitch-void/70 text-slate-100 backdrop-blur-md hover:border-trophy-400"
              aria-label="Ajustes"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* INTRO */}
      {stage === "intro" ? (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {[100, 150, 200].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setBudgetInit(m)}
                className={cn(
                  "rounded-2xl border p-3 text-center transition",
                  budgetInit === m
                    ? "border-trophy-500 bg-trophy-500/15"
                    : "border-stadium-line bg-stadium-card hover:border-slate-700",
                )}
              >
                <p className="font-display text-2xl font-extrabold text-trophy-400 tabular-nums">
                  €{m}M
                </p>
                <p className="text-[10px] font-bold uppercase text-slate-400">Presupuesto</p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-2">
            {FORMATIONS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFormation(f)}
                className={cn(
                  "min-h-[44px] rounded-xl border font-display text-lg font-extrabold transition",
                  formation === f
                    ? "border-turf-500 bg-turf-500/15 text-turf-400"
                    : "border-stadium-line bg-stadium-card text-slate-400",
                )}
              >
                {f}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={startAuction}
            className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-trophy-500 text-base font-extrabold uppercase tracking-wider text-pitch-void shadow-[0_0_28px_-6px_rgba(245,158,11,0.75)] transition hover:bg-trophy-400"
          >
            <Play className="h-5 w-5 fill-current" />
            <span>Abrir mercado</span>
          </button>
        </div>
      ) : null}

      {/* SUBASTA */}
      <AnimatePresence mode="wait">
        {stage === "bidding" && currentPlayer && human ? (
          <motion.div
            key={`bid-${currentPlayer.id}-${expressTie ? "ex" : "std"}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="space-y-4"
          >
            {/* Barra de presupuesto y reloj */}
            <div className="flex items-center justify-between rounded-2xl border border-stadium-line bg-stadium-card/85 px-4 py-2.5">
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-400">Tu saldo</p>
                <p className="font-display text-2xl font-extrabold text-trophy-400 tabular-nums leading-none">
                  €{human.budget}M
                </p>
              </div>
              <div className="text-center">
                <p className="text-[10px] font-bold uppercase text-slate-400">
                  {expressTie ? "DESEMPATE EXPRESS" : "Reloj"}
                </p>
                <p
                  className={cn(
                    "font-display text-2xl font-extrabold tabular-nums leading-none",
                    countdown.isCritical || expressTie ? "text-crimson-400" : "text-turf-400",
                  )}
                >
                  {formatCountdown(countdown.remaining)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => launchCup(managers)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-pitch-void px-2.5 py-1.5 text-[10px] font-bold uppercase text-slate-300 hover:border-trophy-400 hover:text-trophy-400"
              >
                <FastForward className="h-3.5 w-3.5" />
                <span>Ir a Copa</span>
              </button>
            </div>

            {/* Carta FIFA-style del jugador */}
            <div
              className="relative overflow-hidden rounded-3xl border border-trophy-500/40 bg-gradient-to-br from-slate-900 via-[#0E1629] to-slate-950 p-5 shadow-xl"
              style={{
                boxShadow: `0 0 40px -16px ${currentTeam?.primary_color ?? "#F59E0B"}`,
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="inline-block rounded-lg bg-trophy-500/20 px-2 py-0.5 font-display text-sm font-extrabold text-trophy-400">
                    {currentPlayer.position} · {currentPlayer.detailed_position}
                  </span>
                  <h2 className="font-display text-4xl font-extrabold uppercase leading-none text-white sm:text-5xl">
                    {currentPlayer.known_as}
                  </h2>
                  <p className="text-xs font-semibold text-slate-300">
                    {currentTeam?.name ?? currentPlayer.nationality} · {currentPlayer.nationality}
                  </p>
                  <p className="text-[11px] font-bold text-slate-400">
                    Ref. mercado: {formatMillions(currentPlayer.market_value_eur)}
                  </p>
                </div>

                <div className="flex flex-col items-center rounded-2xl border border-trophy-500/50 bg-pitch-void/85 px-4 py-2">
                  <span className="font-display text-5xl font-extrabold leading-none text-trophy-400 tabular-nums">
                    {currentPlayer.overall_rating}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Media
                  </span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-4 gap-2">
                {attrs.map((a) => (
                  <div
                    key={a.label}
                    className="rounded-xl border border-stadium-line bg-pitch-void/80 p-2 text-center"
                  >
                    <p className="text-[10px] font-bold text-slate-400">{a.label}</p>
                    <p className="font-display text-xl font-extrabold text-white tabular-nums">
                      {a.val}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Controles de oferta secreta */}
            {humanCanBid ? (
              <div className="space-y-3 rounded-2xl border border-stadium-line bg-stadium-card/90 p-4">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-400 uppercase tracking-wider">Tu oferta secreta</span>
                  <span className="font-display text-2xl text-turf-400 tabular-nums">
                    €{bidInput}M
                  </span>
                </div>

                <input
                  type="range"
                  min={0}
                  max={Math.max(1, maxBid)}
                  value={bidInput}
                  onChange={(e) => setBidInput(Number(e.target.value))}
                  className="w-full accent-turf-500"
                />

                <div className="grid grid-cols-4 gap-2">
                  {[0, 5, 10, 15].map((delta) => (
                    <button
                      key={delta}
                      type="button"
                      onClick={() =>
                        setBidInput(delta === 0 ? 0 : Math.min(maxBid, bidInput + delta))
                      }
                      className="min-h-[38px] rounded-xl border border-slate-700 bg-pitch-void text-xs font-bold text-slate-200 hover:border-trophy-400"
                    >
                      {delta === 0 ? "Pasar" : `+${delta}M`}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => resolveBids(bidInput)}
                  className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-turf-500 text-sm font-extrabold uppercase tracking-wider text-pitch-void hover:bg-turf-400"
                >
                  <Gavel className="h-4 w-4" />
                  <span>{bidInput === 0 ? "Pasar turno" : `Ofertar €${bidInput}M`}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3 rounded-2xl border border-stadium-line bg-stadium-card/85 p-4 text-center">
                <p className="text-xs font-semibold text-slate-300">
                  Ya completaste tus cupos de <strong>{currentPlayer.position}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => resolveBids(0)}
                  className="min-h-[46px] w-full rounded-xl bg-slate-800 text-xs font-bold uppercase text-white hover:bg-slate-700"
                >
                  Ver quién ficha a {currentPlayer.known_as}
                </button>
              </div>
            )}
          </motion.div>
        ) : null}

        {/* REVELACIÓN DE PUJAS */}
        {stage === "reveal" && currentPlayer ? (
          <motion.div
            key="reveal"
            initial={{ opacity: 0, rotateX: 25 }}
            animate={{ opacity: 1, rotateX: 0 }}
            className="space-y-4 rounded-2xl border border-trophy-500/40 bg-stadium-card/90 p-5"
          >
            <div className="text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-trophy-400">
                {lastWinner ? "¡Fichado!" : "Sin ofertas"}
              </p>
              <h2 className="mt-0.5 font-display text-3xl font-extrabold uppercase text-white">
                {currentPlayer.known_as}
              </h2>
              {lastWinner ? (
                <p className="text-sm font-bold text-turf-400">
                  {lastWinner.managerName} · €{lastWinner.amount}M
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {lastBids.map((b, i) => {
                const isWinner = lastWinner?.managerId === b.managerId;
                return (
                  <motion.div
                    key={b.managerId}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.08 }}
                    className={cn(
                      "flex items-center justify-between rounded-xl border px-3 py-2.5",
                      isWinner
                        ? "border-turf-500 bg-turf-500/15"
                        : "border-stadium-line bg-pitch-void/75",
                    )}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <PlayerAvatar name={b.managerName} teamSlug={b.teamSlug} size="sm" online={false} />
                      <span className="truncate text-xs font-bold text-white">{b.managerName}</span>
                    </div>
                    <span className="font-display text-xl font-extrabold text-trophy-400 tabular-nums">
                      {b.amount === 0 ? "—" : `€${b.amount}M`}
                    </span>
                  </motion.div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleNextPlayer}
              className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-turf-500 text-sm font-extrabold uppercase text-pitch-void hover:bg-turf-400"
            >
              <span>Siguiente jugador</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </motion.div>
        ) : null}

        {/* COPA RELÁMPAGO */}
        {stage === "cup" ? (
          <motion.div
            key="cup"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {champion ? (
              <div className="rounded-3xl border border-trophy-500/50 bg-gradient-to-br from-trophy-500/20 via-slate-900 to-pitch-void p-5 text-center space-y-2">
                <Trophy className="mx-auto h-10 w-10 text-trophy-400" />
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-trophy-400">
                  Campeón Copa Relámpago
                </p>
                <h2 className="font-display text-4xl font-extrabold uppercase text-white">
                  {champion.name}
                </h2>
                <p className="text-xs font-semibold text-slate-300">
                  Media equipo: {calculateTeamPower(champion, formation)}
                </p>
              </div>
            ) : null}

            <div className="space-y-3">
              {cupMatches.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "space-y-2.5 rounded-2xl border p-4",
                    m.stage === "Final"
                      ? "border-trophy-500/45 bg-stadium-card/95"
                      : "border-stadium-line bg-stadium-card/80",
                  )}
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                    {m.stage} {m.penalties ? `· ${m.penalties}` : ""}
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "flex-1 truncate text-sm font-bold",
                        m.winnerId === m.home.id ? "text-turf-400" : "text-slate-300",
                      )}
                    >
                      {m.home.name}
                    </span>
                    <span className="rounded-xl bg-pitch-void px-3 py-1 font-display text-2xl font-extrabold text-white tabular-nums">
                      {m.homeGoals} - {m.awayGoals}
                    </span>
                    <span
                      className={cn(
                        "flex-1 truncate text-right text-sm font-bold",
                        m.winnerId === m.away.id ? "text-turf-400" : "text-slate-300",
                      )}
                    >
                      {m.away.name}
                    </span>
                  </div>
                  <div className="space-y-1 border-t border-stadium-line/70 pt-2">
                    {m.highlights.map((h) => (
                      <p key={h} className="text-xs text-slate-300">
                        {h}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={startAuction}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-trophy-500 text-xs font-extrabold uppercase text-pitch-void"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Nueva subasta</span>
              </button>
              <button
                type="button"
                onClick={() => setPitchOpen(true)}
                className="min-h-[48px] rounded-xl border border-slate-700 bg-slate-900 text-xs font-bold uppercase text-white"
              >
                Ver mi 11
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Sheet Cancha Táctica */}
      <BottomSheet
        open={pitchOpen}
        onClose={() => setPitchOpen(false)}
        title={`Tu 11 (${formation})`}
      >
        <PitchFormationView formation={formation} players={human?.players ?? []} />
      </BottomSheet>

      {/* Sheet Ajustes */}
      <BottomSheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Ajustes · Subasta"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Regiones
            </p>
            <RegionSelector value={regions} onChange={setRegions} compact />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Reloj / jugador
              </p>
              <div className="flex gap-1.5">
                {[15, 20, 30].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setBidTimer(s)}
                    className={cn(
                      "min-h-[38px] flex-1 rounded-xl border text-xs font-bold",
                      bidTimer === s
                        ? "border-turf-500 bg-turf-500/15 text-turf-400"
                        : "border-slate-800 bg-pitch-void text-slate-400",
                    )}
                  >
                    {s}s
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Desempate
              </p>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setTieBreaker("fastest")}
                  className={cn(
                    "min-h-[38px] flex-1 rounded-xl border text-xs font-bold",
                    tieBreaker === "fastest"
                      ? "border-turf-500 bg-turf-500/15 text-turf-400"
                      : "border-slate-800 bg-pitch-void text-slate-400",
                  )}
                >
                  Rapidez
                </button>
                <button
                  type="button"
                  onClick={() => setTieBreaker("express_auction")}
                  className={cn(
                    "min-h-[38px] flex-1 rounded-xl border text-xs font-bold",
                    tieBreaker === "express_auction"
                      ? "border-trophy-500 bg-trophy-500/15 text-trophy-400"
                      : "border-slate-800 bg-pitch-void text-slate-400",
                  )}
                >
                  Express
                </button>
              </div>
            </div>
          </div>
        </div>
      </BottomSheet>

      <GameRulesSheet
        slug="auction"
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
        showPlayButton={false}
      />
    </div>
  );
}
