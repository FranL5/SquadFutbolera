"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  HelpCircle,
  Play,
  RotateCcw,
  Settings,
  Shield,
  Swords,
  XCircle,
  Zap,
} from "lucide-react";
import {
  ALL_REGIONS,
  CONQUEST_MAPS,
  TRIVIA_SECTIONS,
  type ConquestMapId,
  type FootballRegion,
  type TriviaSectionId,
} from "@/config/regions";
import { useGuestAuth } from "@/hooks/useGuestAuth";
import { useCountdown } from "@/hooks/useCountdown";
import { saveLocalProfile } from "@/lib/demo/local-store";
import type { TriviaQuestionRow } from "@/lib/supabase/database.types";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { RegionSelector } from "@/components/ui/RegionSelector";
import { AnimatedPodium } from "@/components/ui/AnimatedPodium";
import { GameRulesSheet } from "@/components/hub/GameRulesSheet";
import type {
  ConquestConfig,
  DifficultyLevel,
  LeaderboardEntry,
  RoomRecord,
} from "@/modules/games/types";
import { cn, formatCountdown } from "@/lib/utils";
import { CONQUEST_MAP_DEFS } from "./maps";
import { ConquestMapSvg } from "./ConquestMapSvg";
import {
  COMMANDER_COLORS,
  countByCommander,
  createInitialBoard,
  getAttackableTerritories,
  getOwnedTerritories,
  pickDuelQuestions,
  runBotTurnAction,
  simulateBotDuelAnswer,
  type Commander,
  type ConquestBoard,
} from "./conquest-engine";

type Stage = "intro" | "map" | "duel" | "summary";

const BOT_LIST = [
  { id: "c-nacho", name: "Nacho", teamSlug: "nacional" },
  { id: "c-fede", name: "Fede", teamSlug: "penarol" },
  { id: "c-cami", name: "Cami", teamSlug: "barcelona" },
];

export function ConquestGame({ room }: { room?: RoomRecord }) {
  const { profile } = useGuestAuth();
  const roomCfg = room?.activeGameSlug === "conquest" ? (room.config as ConquestConfig) : undefined;

  const [mapId, setMapId] = useState<ConquestMapId>(roomCfg?.mapId ?? "uruguay");
  const [pace, setPace] = useState<"fast" | "daily">(roomCfg?.pace ?? "fast");
  const [regions, setRegions] = useState<FootballRegion[]>(
    roomCfg?.regions?.length ? roomCfg.regions : [...ALL_REGIONS],
  );
  const [sections, setSections] = useState<TriviaSectionId[]>(
    roomCfg?.triviaSections?.length
      ? roomCfg.triviaSections
      : TRIVIA_SECTIONS.map((s) => s.id),
  );
  const [questionsPerDuel, setQuestionsPerDuel] = useState<3 | 5>(
    roomCfg?.questionsPerDuel ?? 3,
  );
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(roomCfg?.difficulty ?? "medium");
  const [totalRounds, setTotalRounds] = useState<number>(roomCfg?.rounds ?? 6);

  const [stage, setStage] = useState<Stage>("intro");
  const [rulesOpen, setRulesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [board, setBoard] = useState<ConquestBoard>({});
  const [roundNum, setRoundNum] = useState(1);
  const [selectedTerritoryId, setSelectedTerritoryId] = useState<string | null>(null);
  const [actionLog, setActionLog] = useState<string[]>([]);
  const [botBusy, setBotBusy] = useState(false);

  // Duelo de Trivia
  const [duelTargetId, setDuelTargetId] = useState<string | null>(null);
  const [duelQuestions, setDuelQuestions] = useState<TriviaQuestionRow[]>([]);
  const [duelIdx, setDuelIdx] = useState(0);
  const [duelScore, setDuelScore] = useState({ human: 0, defender: 0 });
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [duelResultMsg, setDuelResultMsg] = useState<string | null>(null);

  const duelTimerActive = stage === "duel" && pickedOption === null && !duelResultMsg;
  const countdown = useCountdown(15, duelTimerActive);
  const timeoutHandledRef = useRef(false);

  const commanders = useMemo<Commander[]>(
    () => [
      {
        id: profile?.id ?? "me",
        name: profile?.displayName ?? "Vos",
        teamSlug: profile?.favoriteTeamSlug ?? "uruguay-nt",
        color: COMMANDER_COLORS[0],
        isHuman: true,
      },
      ...BOT_LIST.map((b, i) => ({
        ...b,
        color: COMMANDER_COLORS[i + 1],
        isHuman: false,
      })),
    ],
    [profile],
  );

  const humanId = commanders[0].id;
  const mapDef = CONQUEST_MAP_DEFS[mapId];
  const counts = useMemo(() => countByCommander(board, commanders), [board, commanders]);
  const attackableIds = useMemo(
    () => getAttackableTerritories(mapId, board, humanId),
    [mapId, board, humanId],
  );
  const ownedIds = useMemo(
    () => new Set(getOwnedTerritories(board, humanId)),
    [board, humanId],
  );

  const startMatch = () => {
    setBoard(createInitialBoard(mapId, commanders));
    setRoundNum(1);
    setSelectedTerritoryId(null);
    setActionLog(["¡Arrancó la conquista! Tocá un territorio marcado para atacar."]);
    setStage("map");
  };

  const finishMatch = useCallback(
    (finalBoard: ConquestBoard) => {
      const finalCounts = countByCommander(finalBoard, commanders);
      const myTerr = finalCounts[humanId] ?? 0;
      const maxTerr = Math.max(...Object.values(finalCounts));
      const pts = myTerr * 60 + (myTerr === maxTerr ? 180 : 0);

      if (profile) {
        saveLocalProfile({
          ...profile,
          totalPoints: profile.totalPoints + pts,
          gamesPlayed: profile.gamesPlayed + 1,
          gamesWon: profile.gamesWon + (myTerr === maxTerr ? 1 : 0),
          coinsLifetime: profile.coinsLifetime + Math.round(pts / 15),
        });
      }
      setStage("summary");
    },
    [commanders, humanId, profile],
  );

  const advanceAfterHumanAction = useCallback(
    (updatedBoard: ConquestBoard, logMessage: string) => {
      setBotBusy(true);
      let workingBoard = { ...updatedBoard };
      const logs = [logMessage];

      window.setTimeout(() => {
        for (const bot of commanders.filter((c) => !c.isHuman)) {
          const res = runBotTurnAction(mapId, workingBoard, bot.id);
          workingBoard = res.board;
          if (res.targetId) {
            const tName = mapDef.territories.find((t) => t.id === res.targetId)?.name ?? res.targetId;
            if (res.action === "conquered") logs.unshift(`${bot.name} conquistó ${tName}`);
            else if (res.action === "fortified") logs.unshift(`${bot.name} fortificó ${tName}`);
          }
        }

        setBoard(workingBoard);
        setActionLog((prev) => [...logs, ...prev].slice(0, 5));
        setSelectedTerritoryId(null);
        setBotBusy(false);

        const nextCounts = countByCommander(workingBoard, commanders);
        const someoneDominates = Math.max(...Object.values(nextCounts)) >= Math.ceil(mapDef.territories.length * 0.6);

        if (roundNum >= totalRounds || someoneDominates) {
          finishMatch(workingBoard);
        } else {
          setRoundNum((prev) => prev + 1);
          setStage("map");
        }
      }, 650);
    },
    [commanders, finishMatch, mapDef.territories, mapId, roundNum, totalRounds],
  );

  const handleFortify = () => {
    if (!selectedTerritoryId || !ownedIds.has(selectedTerritoryId)) return;
    const current = board[selectedTerritoryId];
    if (!current || current.defense >= 3) return;
    const tName = mapDef.territories.find((t) => t.id === selectedTerritoryId)?.name ?? selectedTerritoryId;
    const nextBoard: ConquestBoard = {
      ...board,
      [selectedTerritoryId]: { ...current, defense: current.defense + 1 },
    };
    setBoard(nextBoard);
    advanceAfterHumanAction(nextBoard, `Fortificaste ${tName} (defensa ${current.defense + 1})`);
  };

  const handleStartDuel = () => {
    if (!selectedTerritoryId || !attackableIds.has(selectedTerritoryId)) return;
    const qs = pickDuelQuestions({
      regions,
      sections,
      count: questionsPerDuel,
      difficulty,
    });
    setDuelTargetId(selectedTerritoryId);
    setDuelQuestions(qs);
    setDuelIdx(0);
    setDuelScore({ human: 0, defender: 0 });
    setPickedOption(null);
    setDuelResultMsg(null);
    timeoutHandledRef.current = false;
    countdown.reset();
    setStage("duel");
  };

  const handleAnswer = useCallback(
    (optionIdx: number) => {
      if (pickedOption !== null || !duelTargetId) return;
      const q = duelQuestions[duelIdx];
      if (!q) return;

      setPickedOption(optionIdx);
      const humanCorrect = optionIdx === q.correct_index;
      const targetState = board[duelTargetId];
      const botCorrect = simulateBotDuelAnswer(targetState?.defense ?? 1, difficulty);

      const nextScore = {
        human: duelScore.human + (humanCorrect ? 1 : 0),
        defender: duelScore.defender + (botCorrect ? 1 : 0),
      };
      setDuelScore(nextScore);

      const tName = mapDef.territories.find((t) => t.id === duelTargetId)?.name ?? duelTargetId;

      window.setTimeout(() => {
        if (duelIdx + 1 >= duelQuestions.length) {
          const won = nextScore.human >= nextScore.defender && nextScore.human > 0;
          setDuelResultMsg(
            won ? `¡Conquistaste ${tName}!` : `${tName} resistió el ataque`,
          );
          const nextBoard: ConquestBoard = { ...board };
          if (won) {
            nextBoard[duelTargetId] = { ownerId: humanId, defense: 1 };
          } else if (board[duelTargetId]?.ownerId) {
            nextBoard[duelTargetId] = {
              ownerId: board[duelTargetId].ownerId,
              defense: Math.min(3, board[duelTargetId].defense + 1),
            };
          }
          window.setTimeout(() => {
            setBoard(nextBoard);
            setDuelResultMsg(null);
            advanceAfterHumanAction(
              nextBoard,
              won ? `Conquistaste ${tName} (${nextScore.human}-${nextScore.defender})` : `Falló ataque a ${tName}`,
            );
          }, 1100);
        } else {
          setDuelIdx((prev) => prev + 1);
          setPickedOption(null);
          timeoutHandledRef.current = false;
          countdown.reset();
        }
      }, 900);
    },
    [
      advanceAfterHumanAction,
      board,
      countdown,
      difficulty,
      duelIdx,
      duelQuestions,
      duelScore.defender,
      duelScore.human,
      duelTargetId,
      humanId,
      mapDef.territories,
      pickedOption,
    ],
  );

  useEffect(() => {
    if (duelTimerActive && countdown.remaining === 0 && !timeoutHandledRef.current) {
      timeoutHandledRef.current = true;
      handleAnswer(-1);
    }
  }, [countdown.remaining, duelTimerActive, handleAnswer]);

  const toggleSection = (sec: TriviaSectionId) => {
    setSections((prev) => {
      if (prev.includes(sec)) {
        if (prev.length === 1) return prev;
        return prev.filter((s) => s !== sec);
      }
      return [...prev, sec];
    });
  };

  const selectedTerritory = selectedTerritoryId
    ? mapDef.territories.find((t) => t.id === selectedTerritoryId)
    : null;
  const selectedState = selectedTerritoryId ? board[selectedTerritoryId] : null;
  const isSelectedAttackable = selectedTerritoryId ? attackableIds.has(selectedTerritoryId) : false;
  const isSelectedOwned = selectedTerritoryId ? ownedIds.has(selectedTerritoryId) : false;
  const currentQ = duelQuestions[duelIdx];

  const podiumEntries: LeaderboardEntry[] = commanders
    .map((c) => ({
      userId: c.id,
      displayName: c.name,
      favoriteTeamSlug: c.teamSlug ?? "uruguay-nt",
      totalPoints: (counts[c.id] ?? 0) * 60,
      gamesPlayed: 1,
      gamesWon: 0,
      coins: 0,
      streakDays: 1,
      favoriteGame: "conquest" as const,
      perGamePoints: { auction: 0, penca: 0, impostor: 0, conquest: 0, approx: 0 },
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {/* Header compacto con portada */}
      <div className="relative overflow-hidden rounded-3xl border border-stadium-line">
        <img
          src="/images/game-conquest.jpg"
          alt="Conquista Futbolera"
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
                Conquista
              </h1>
              <p className="mt-0.5 text-xs font-medium text-slate-300">
                {mapDef.label} · {pace === "daily" ? "Diario" : "En vivo"} · Ronda {roundNum}/{totalRounds}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRulesOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-pitch-void/70 text-slate-100 backdrop-blur-md hover:border-broadcast-400 hover:text-broadcast-400"
              aria-label="Ver reglas"
            >
              <HelpCircle className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-pitch-void/70 text-slate-100 backdrop-blur-md hover:border-trophy-400 hover:text-trophy-400"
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
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {CONQUEST_MAPS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMapId(m.id)}
                className={cn(
                  "rounded-2xl border p-3 text-left transition",
                  mapId === m.id
                    ? "border-turf-500 bg-turf-500/15"
                    : "border-stadium-line bg-stadium-card hover:border-slate-700",
                )}
              >
                <p className="font-display text-lg font-extrabold uppercase text-white leading-tight">
                  {m.id === "uruguay" ? "Uruguay" : m.label}
                </p>
                <p className="text-[11px] text-slate-400">{m.territories} zonas</p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-2xl border border-stadium-line bg-stadium-card p-1.5">
            <button
              type="button"
              onClick={() => setPace("fast")}
              className={cn(
                "flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-xs font-extrabold uppercase",
                pace === "fast" ? "bg-turf-500 text-pitch-void" : "text-slate-400",
              )}
            >
              <Zap className="h-4 w-4" />
              <span>Rápido</span>
            </button>
            <button
              type="button"
              onClick={() => setPace("daily")}
              className={cn(
                "flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-xs font-extrabold uppercase",
                pace === "daily" ? "bg-broadcast-400 text-pitch-void" : "text-slate-400",
              )}
            >
              <CalendarClock className="h-4 w-4" />
              <span>Diario</span>
            </button>
          </div>

          <button
            type="button"
            onClick={startMatch}
            className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-turf-500 text-base font-extrabold uppercase tracking-wider text-pitch-void shadow-[0_0_28px_-6px_rgba(34,197,94,0.8)] transition hover:bg-turf-400"
          >
            <Play className="h-5 w-5 fill-current" />
            <span>Empezar conquista</span>
          </button>
        </div>
      ) : null}

      {/* MAPA */}
      {stage === "map" ? (
        <div className="space-y-3.5">
          {/* Marcador de comandantes */}
          <div className="grid grid-cols-4 gap-2">
            {commanders.map((c) => (
              <div
                key={c.id}
                className="flex flex-col items-center rounded-xl border border-stadium-line bg-stadium-card/85 px-2 py-2"
                style={{ borderBottomColor: c.color, borderBottomWidth: 3 }}
              >
                <span className="truncate text-[10px] font-bold uppercase text-slate-300 max-w-full">
                  {c.name}
                </span>
                <span className="font-display text-2xl font-extrabold text-white tabular-nums leading-none">
                  {counts[c.id] ?? 0}
                </span>
              </div>
            ))}
          </div>

          <ConquestMapSvg
            mapId={mapId}
            board={board}
            commanders={commanders}
            attackableIds={attackableIds}
            ownedByHumanIds={ownedIds}
            selectedId={selectedTerritoryId}
            onSelect={(id) => setSelectedTerritoryId(id)}
            disabled={botBusy}
          />

          {/* Barra de acción del territorio seleccionado */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stadium-line bg-stadium-card/90 p-3.5">
            {selectedTerritory ? (
              <>
                <div className="min-w-0">
                  <p className="font-display text-xl font-extrabold uppercase text-white leading-none">
                    {selectedTerritory.name}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {isSelectedOwned
                      ? `Tuyo · Defensa ${selectedState?.defense ?? 1}/3`
                      : selectedState?.ownerId
                        ? `De ${commanders.find((c) => c.id === selectedState.ownerId)?.name ?? "Rival"} · Def ${selectedState.defense}`
                        : "Territorio neutral"}
                  </p>
                </div>

                {isSelectedAttackable ? (
                  <button
                    type="button"
                    disabled={botBusy}
                    onClick={handleStartDuel}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-crimson-500 px-5 text-xs font-extrabold uppercase text-white shadow hover:bg-crimson-400"
                  >
                    <Swords className="h-4 w-4" />
                    <span>Atacar</span>
                  </button>
                ) : isSelectedOwned ? (
                  <button
                    type="button"
                    disabled={botBusy || (selectedState?.defense ?? 0) >= 3}
                    onClick={handleFortify}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-turf-500 px-5 text-xs font-extrabold uppercase text-pitch-void disabled:opacity-40"
                  >
                    <Shield className="h-4 w-4" />
                    <span>{(selectedState?.defense ?? 0) >= 3 ? "Máx" : "Fortificar"}</span>
                  </button>
                ) : null}
              </>
            ) : (
              <p className="text-xs font-medium text-slate-300">
                {botBusy
                  ? "Turno de los rivales..."
                  : "Tocá un territorio con borde verde para atacar o uno tuyo para fortificar."}
              </p>
            )}
          </div>

          {actionLog.length > 0 ? (
            <div className="rounded-xl border border-stadium-line/70 bg-pitch-void/70 px-3.5 py-2 text-[11px] text-slate-400">
              {actionLog[0]}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* DUELO DE TRIVIA */}
      <AnimatePresence mode="wait">
        {stage === "duel" && currentQ ? (
          <motion.div
            key={`duel-${duelIdx}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            className="space-y-4 rounded-2xl border border-crimson-500/40 bg-stadium-card/95 p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Swords className="h-4 w-4 text-crimson-400" />
                <span className="font-display text-xl font-extrabold uppercase text-white tabular-nums">
                  Vos {duelScore.human} - {duelScore.defender} Rival
                </span>
              </div>
              <span
                className={cn(
                  "font-display text-2xl font-extrabold tabular-nums",
                  countdown.isCritical ? "text-crimson-400" : "text-turf-400",
                )}
              >
                {formatCountdown(countdown.remaining)}
              </span>
            </div>

            {duelResultMsg ? (
              <div className="py-6 text-center">
                <p className="font-display text-3xl font-extrabold uppercase text-trophy-400">
                  {duelResultMsg}
                </p>
              </div>
            ) : (
              <>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Pregunta {duelIdx + 1} / {duelQuestions.length}
                </p>
                <h2 className="font-display text-2xl font-extrabold leading-tight text-white sm:text-3xl">
                  {currentQ.question}
                </h2>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {currentQ.options.map((opt, idx) => {
                    const isPicked = pickedOption === idx;
                    const isCorrect = idx === currentQ.correct_index;
                    const showState = pickedOption !== null;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={showState}
                        onClick={() => handleAnswer(idx)}
                        className={cn(
                          "flex min-h-[52px] items-center justify-between gap-2 rounded-xl border px-4 text-left text-sm font-bold transition active:scale-[0.98]",
                          showState && isCorrect
                            ? "border-turf-500 bg-turf-500/20 text-turf-400"
                            : showState && isPicked && !isCorrect
                              ? "border-crimson-500 bg-crimson-500/20 text-crimson-400"
                              : "border-slate-700 bg-pitch-void/85 text-white hover:border-turf-500/50",
                        )}
                      >
                        <span>{opt}</span>
                        {showState && isCorrect ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : null}
                        {showState && isPicked && !isCorrect ? <XCircle className="h-4 w-4 shrink-0" /> : null}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* RESUMEN */}
      {stage === "summary" ? (
        <div className="space-y-4 rounded-2xl border border-trophy-500/40 bg-stadium-card/90 p-5 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-trophy-400">
            Conquista finalizada
          </p>
          <AnimatedPodium entries={podiumEntries} />
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={startMatch}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-turf-500 text-xs font-extrabold uppercase text-pitch-void"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Otra conquista</span>
            </button>
            <button
              type="button"
              onClick={() => setStage("intro")}
              className="min-h-[48px] rounded-xl border border-slate-700 bg-slate-900 text-xs font-bold uppercase text-slate-200"
            >
              Cambiar mapa
            </button>
          </div>
        </div>
      ) : null}

      {/* Sheet de Ajustes */}
      <BottomSheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Ajustes · Conquista"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Regiones
            </p>
            <RegionSelector value={regions} onChange={setRegions} compact />
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Secciones de Trivia
            </p>
            <div className="flex flex-wrap gap-1.5">
              {TRIVIA_SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => toggleSection(sec.id)}
                  className={cn(
                    "min-h-[38px] rounded-xl border px-3 text-xs font-semibold",
                    sections.includes(sec.id)
                      ? "border-turf-500 bg-turf-500/15 text-turf-400"
                      : "border-slate-800 bg-pitch-void text-slate-400",
                  )}
                >
                  {sec.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Preguntas / duelo
              </p>
              <div className="flex gap-2">
                {([3, 5] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setQuestionsPerDuel(n)}
                    className={cn(
                      "min-h-[38px] flex-1 rounded-xl border text-xs font-bold",
                      questionsPerDuel === n
                        ? "border-turf-500 bg-turf-500/15 text-turf-400"
                        : "border-slate-800 bg-pitch-void text-slate-400",
                    )}
                  >
                    Al mejor de {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Rondas
              </p>
              <div className="flex gap-1.5">
                {[4, 6, 8].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setTotalRounds(r)}
                    className={cn(
                      "min-h-[38px] flex-1 rounded-xl border text-xs font-bold",
                      totalRounds === r
                        ? "border-turf-500 bg-turf-500/15 text-turf-400"
                        : "border-slate-800 bg-pitch-void text-slate-400",
                    )}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Dificultad
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(["easy", "medium", "hard"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  className={cn(
                    "min-h-[38px] rounded-xl border text-xs font-bold",
                    difficulty === d
                      ? "border-trophy-500 bg-trophy-500/15 text-trophy-400"
                      : "border-slate-800 bg-pitch-void text-slate-400",
                  )}
                >
                  {d === "easy" ? "Fácil" : d === "medium" ? "Media" : "Difícil"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </BottomSheet>

      <GameRulesSheet
        slug="conquest"
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
        showPlayButton={false}
      />
    </div>
  );
}
