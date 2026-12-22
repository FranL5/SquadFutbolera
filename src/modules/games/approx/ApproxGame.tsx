"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  HelpCircle,
  Play,
  RotateCcw,
  Settings,
  Share2,
  Zap,
} from "lucide-react";
import { ALL_REGIONS, type FootballRegion } from "@/config/regions";
import { useGuestAuth } from "@/hooks/useGuestAuth";
import { useCountdown } from "@/hooks/useCountdown";
import { saveLocalProfile } from "@/lib/demo/local-store";
import type { ApproxQuestionRow } from "@/lib/supabase/database.types";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { RegionSelector } from "@/components/ui/RegionSelector";
import { AnimatedPodium } from "@/components/ui/AnimatedPodium";
import { GameRulesSheet } from "@/components/hub/GameRulesSheet";
import type { ApproxConfig, LeaderboardEntry, RoomRecord } from "@/modules/games/types";
import { cn, formatCountdown, formatNumber } from "@/lib/utils";
import {
  generateBotGuess,
  getDailyApproxQuestions,
  getQuickApproxDeck,
  getTodayKey,
  loadDailyResult,
  saveDailyResult,
  scoreApproxRound,
  type ApproxGuessEntry,
  type ApproxScoringMode,
} from "./approx-engine";
import { NumberLineReveal } from "./NumberLineReveal";

type Mode = "quick" | "daily";
type Stage = "intro" | "question" | "reveal" | "summary";

const BOTS = [
  { id: "b-nacho", name: "Nacho", teamSlug: "nacional" },
  { id: "b-fede", name: "Fede", teamSlug: "penarol" },
  { id: "b-cami", name: "Cami", teamSlug: "barcelona" },
];

export function ApproxGame({
  initialMode = "quick",
  room,
}: {
  initialMode?: Mode;
  room?: RoomRecord;
}) {
  const { profile } = useGuestAuth();
  const roomCfg = room?.activeGameSlug === "approx" ? (room.config as ApproxConfig) : undefined;

  const [mode, setMode] = useState<Mode>(roomCfg?.mode ?? initialMode);
  const [regions, setRegions] = useState<FootballRegion[]>(
    roomCfg?.regions?.length ? roomCfg.regions : [...ALL_REGIONS],
  );
  const [scoring, setScoring] = useState<ApproxScoringMode>(
    roomCfg?.scoringSystem ?? "distance_percent",
  );
  const [timerSeconds, setTimerSeconds] = useState<number>(roomCfg?.timerSeconds ?? 20);
  const [roundsCount, setRoundsCount] = useState<number>(roomCfg?.rounds ?? 5);

  const [stage, setStage] = useState<Stage>("intro");
  const [rulesOpen, setRulesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [questions, setQuestions] = useState<ApproxQuestionRow[]>([]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [guessInput, setGuessInput] = useState("");
  const [roundEntries, setRoundEntries] = useState<ApproxGuessEntry[]>([]);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [dailyHistory, setDailyHistory] = useState<
    Array<{ questionId: string; guess: number; exact: number; points: number }>
  >([]);
  const [dailyCompletedPoints, setDailyCompletedPoints] = useState<number | null>(null);

  const currentQuestion = questions[roundIdx];
  const timerActive = stage === "question" && mode === "quick";
  const countdown = useCountdown(timerSeconds, timerActive);

  // Cargar resultado diario si ya se jugó hoy
  useEffect(() => {
    if (mode !== "daily") {
      setDailyCompletedPoints(null);
      return;
    }
    const saved = loadDailyResult();
    if (saved) {
      setDailyCompletedPoints(saved.totalPoints);
    } else {
      setDailyCompletedPoints(null);
    }
  }, [mode]);

  const submitGuess = useCallback(
    (rawVal?: number) => {
      if (!currentQuestion) return;
      const numeric =
        typeof rawVal === "number"
          ? rawVal
          : Number(guessInput.replace(/[^0-9]/g, "")) ||
            Math.round((currentQuestion.min_hint + currentQuestion.max_hint) / 2);

      const participants = [
        {
          id: profile?.id ?? "me",
          name: profile?.displayName ?? "Vos",
          teamSlug: profile?.favoriteTeamSlug ?? "uruguay-nt",
          guess: numeric,
          isHuman: true,
        },
        ...BOTS.map((b, idx) => ({
          id: b.id,
          name: b.name,
          teamSlug: b.teamSlug,
          guess: generateBotGuess(currentQuestion, idx),
          isHuman: false,
        })),
      ];

      const scored = scoreApproxRound(currentQuestion.exact_answer, participants, scoring);
      setRoundEntries(scored);

      setScores((prev) => {
        const next = { ...prev };
        scored.forEach((entry) => {
          next[entry.id] = (next[entry.id] ?? 0) + entry.points;
        });
        return next;
      });

      if (mode === "daily") {
        const me = scored.find((s) => s.isHuman);
        setDailyHistory((prev) => [
          ...prev,
          {
            questionId: currentQuestion.id,
            guess: numeric,
            exact: currentQuestion.exact_answer,
            points: me?.points ?? 0,
          },
        ]);
      }

      setStage("reveal");
    },
    [currentQuestion, guessInput, mode, profile, scoring],
  );

  // Enviar automáticamente si el reloj llega a 0 en Partida Rápida
  useEffect(() => {
    if (timerActive && countdown.remaining === 0 && currentQuestion) {
      submitGuess();
    }
  }, [countdown.remaining, currentQuestion, submitGuess, timerActive]);

  const startGame = (targetMode: Mode = mode) => {
    setMode(targetMode);
    const deck =
      targetMode === "daily"
        ? getDailyApproxQuestions()
        : getQuickApproxDeck(regions, roundsCount);
    setQuestions(deck);
    setRoundIdx(0);
    setGuessInput("");
    setRoundEntries([]);
    setScores({});
    setDailyHistory([]);
    setStage("question");
    countdown.reset();
  };

  const handleNext = () => {
    if (roundIdx + 1 >= questions.length) {
      const myTotal = scores[profile?.id ?? "me"] ?? 0;
      if (profile) {
        saveLocalProfile({
          ...profile,
          totalPoints: profile.totalPoints + myTotal,
          gamesPlayed: profile.gamesPlayed + 1,
          coinsLifetime: profile.coinsLifetime + Math.round(myTotal / 20),
        });
      }
      if (mode === "daily") {
        const payload = {
          dateKey: getTodayKey(),
          totalPoints: myTotal,
          answers: dailyHistory,
        };
        saveDailyResult(payload);
        setDailyCompletedPoints(myTotal);
      }
      setStage("summary");
      return;
    }

    setRoundIdx((prev) => prev + 1);
    setGuessInput("");
    setStage("question");
    countdown.reset();
  };

  const handleShareDaily = () => {
    const myTotal = dailyCompletedPoints ?? scores[profile?.id ?? "me"] ?? 0;
    const text = `⚽ Squad Futbolera · Aproximado Diario (${getTodayKey()})\n🎯 Puntaje: ${myTotal} pts\n¿Me superás?`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  const podiumEntries: LeaderboardEntry[] = [
    {
      userId: profile?.id ?? "me",
      displayName: profile?.displayName ?? "Vos",
      favoriteTeamSlug: profile?.favoriteTeamSlug ?? "uruguay-nt",
      totalPoints: scores[profile?.id ?? "me"] ?? 0,
      gamesPlayed: 1,
      gamesWon: 0,
      coins: 0,
      streakDays: 1,
      favoriteGame: "approx" as const,
      perGamePoints: { auction: 0, penca: 0, impostor: 0, conquest: 0, approx: 0 },
    },
    ...BOTS.map((b) => ({
      userId: b.id,
      displayName: b.name,
      favoriteTeamSlug: b.teamSlug,
      totalPoints: scores[b.id] ?? 0,
      gamesPlayed: 1,
      gamesWon: 0,
      coins: 0,
      streakDays: 1,
      favoriteGame: "approx" as const,
      perGamePoints: { auction: 0, penca: 0, impostor: 0, conquest: 0, approx: 0 },
    })),
  ].sort((a, b) => b.totalPoints - a.totalPoints);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Header compacto con portada */}
      <div className="relative overflow-hidden rounded-3xl border border-stadium-line">
        <img
          src="/images/game-approx.jpg"
          alt="Aproximado Futbolero"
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
                Aproximado
              </h1>
              <p className="mt-0.5 text-xs font-medium text-slate-300">
                {mode === "daily" ? "Desafío Diario · 3 preguntas" : `Rápida · ${roundsCount} rondas`}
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

      {/* Switch Rápida / Diario */}
      {stage === "intro" ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-2xl border border-stadium-line bg-stadium-card p-1.5">
            <button
              type="button"
              onClick={() => setMode("quick")}
              className={cn(
                "flex min-h-[46px] items-center justify-center gap-2 rounded-xl text-xs font-extrabold uppercase tracking-wide transition",
                mode === "quick"
                  ? "bg-turf-500 text-pitch-void shadow"
                  : "text-slate-400 hover:text-white",
              )}
            >
              <Zap className="h-4 w-4" />
              <span>Partida Rápida</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("daily")}
              className={cn(
                "flex min-h-[46px] items-center justify-center gap-2 rounded-xl text-xs font-extrabold uppercase tracking-wide transition",
                mode === "daily"
                  ? "bg-broadcast-400 text-pitch-void shadow"
                  : "text-slate-400 hover:text-white",
              )}
            >
              <CalendarClock className="h-4 w-4" />
              <span>Desafío Diario</span>
            </button>
          </div>

          {mode === "daily" && dailyCompletedPoints !== null ? (
            <div className="rounded-2xl border border-broadcast-400/40 bg-stadium-card/85 p-5 text-center space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-broadcast-400">
                Desafío de hoy completado
              </p>
              <p className="font-display text-5xl font-extrabold text-white tabular-nums">
                {formatNumber(dailyCompletedPoints)} pts
              </p>
              <div className="flex justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleShareDaily}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-turf-500 px-5 text-xs font-extrabold uppercase text-pitch-void"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Compartir</span>
                </button>
                <button
                  type="button"
                  onClick={() => startGame("quick")}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-700 bg-pitch-void px-4 text-xs font-bold uppercase text-white"
                >
                  <Zap className="h-4 w-4 text-trophy-400" />
                  <span>Jugar Rápida</span>
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => startGame(mode)}
              className={cn(
                "flex min-h-[58px] w-full items-center justify-center gap-2 rounded-2xl text-base font-extrabold uppercase tracking-wider text-pitch-void shadow-lg transition active:scale-[0.99]",
                mode === "daily"
                  ? "bg-broadcast-400 hover:bg-sky-300"
                  : "bg-turf-500 hover:bg-turf-400",
              )}
            >
              <Play className="h-5 w-5 fill-current" />
              <span>{mode === "daily" ? "Jugar las 3 de hoy" : "Arrancar partida"}</span>
            </button>
          )}
        </div>
      ) : null}

      <AnimatePresence mode="wait">
        {/* PREGUNTA */}
        {stage === "question" && currentQuestion ? (
          <motion.div
            key={`q-${currentQuestion.id}-${roundIdx}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="space-y-4 rounded-2xl border border-stadium-line bg-stadium-card/90 p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full bg-slate-800 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-300 tabular-nums">
                Ronda {roundIdx + 1} / {questions.length}
              </span>

              {mode === "quick" ? (
                <span
                  className={cn(
                    "font-display text-2xl font-extrabold tabular-nums",
                    countdown.isCritical ? "text-crimson-400" : "text-turf-400",
                  )}
                >
                  {formatCountdown(countdown.remaining)}
                </span>
              ) : (
                <span className="text-xs font-bold uppercase text-broadcast-400">Sin reloj</span>
              )}
            </div>

            {mode === "quick" ? (
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-300",
                    countdown.isCritical ? "bg-crimson-500" : "bg-turf-500",
                  )}
                  style={{ width: `${countdown.progress * 100}%` }}
                />
              </div>
            ) : null}

            <h2 className="py-2 text-center font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl">
              {currentQuestion.question}
            </h2>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitGuess();
              }}
              className="space-y-3"
            >
              <div className="relative">
                <input
                  type="number"
                  inputMode="numeric"
                  autoFocus
                  value={guessInput}
                  onChange={(e) => setGuessInput(e.target.value)}
                  placeholder="Ingresá tu número"
                  className="min-h-[64px] w-full rounded-2xl border border-slate-700 bg-pitch-void px-4 text-center font-display text-4xl font-extrabold text-white tabular-nums placeholder:text-slate-600 focus:border-turf-500 focus:outline-none"
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold uppercase text-slate-400">
                  {currentQuestion.unit}
                </span>
              </div>

              <button
                type="submit"
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-turf-500 text-sm font-extrabold uppercase tracking-wider text-pitch-void transition hover:bg-turf-400 active:scale-[0.99]"
              >
                <span>Confirmar número</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        ) : null}

        {/* REVELACIÓN EN RECTA NUMÉRICA */}
        {stage === "reveal" && currentQuestion ? (
          <motion.div
            key={`rev-${roundIdx}`}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4"
          >
            <NumberLineReveal
              exactAnswer={currentQuestion.exact_answer}
              unit={currentQuestion.unit}
              contextNote={currentQuestion.context_note}
              entries={roundEntries}
            />
            <button
              type="button"
              onClick={handleNext}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-turf-500 text-sm font-extrabold uppercase tracking-wider text-pitch-void transition hover:bg-turf-400"
            >
              <span>
                {roundIdx + 1 >= questions.length ? "Ver podio final" : "Siguiente pregunta"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </motion.div>
        ) : null}

        {/* RESUMEN / PODIO */}
        {stage === "summary" ? (
          <motion.div
            key="summary"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4 rounded-2xl border border-trophy-500/40 bg-stadium-card/90 p-5"
          >
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-trophy-400">
                {mode === "daily" ? "Desafío Diario completado" : "Partida finalizada"}
              </p>
              <p className="mt-1 font-display text-4xl font-extrabold text-white tabular-nums">
                {formatNumber(scores[profile?.id ?? "me"] ?? 0)} pts
              </p>
            </div>

            <AnimatedPodium entries={podiumEntries} />

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              {mode === "daily" ? (
                <button
                  type="button"
                  onClick={handleShareDaily}
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-turf-500 text-xs font-extrabold uppercase text-pitch-void"
                >
                  <Share2 className="h-4 w-4" />
                  <span>WhatsApp</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => startGame("quick")}
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-turf-500 text-xs font-extrabold uppercase text-pitch-void"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Otra partida</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setStage("intro")}
                className="min-h-[48px] rounded-xl border border-slate-700 bg-slate-900 text-xs font-bold uppercase text-slate-200"
              >
                Volver
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Sheet Ajustes */}
      <BottomSheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Ajustes · Aproximado"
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
              Puntuación
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setScoring("distance_percent")}
                className={cn(
                  "min-h-[40px] rounded-xl border text-xs font-bold",
                  scoring === "distance_percent"
                    ? "border-turf-500 bg-turf-500/15 text-turf-400"
                    : "border-slate-800 bg-pitch-void text-slate-400",
                )}
              >
                Distancia %
              </button>
              <button
                type="button"
                onClick={() => setScoring("proximity_rank")}
                className={cn(
                  "min-h-[40px] rounded-xl border text-xs font-bold",
                  scoring === "proximity_rank"
                    ? "border-turf-500 bg-turf-500/15 text-turf-400"
                    : "border-slate-800 bg-pitch-void text-slate-400",
                )}
              >
                Ranking 1°/2°/3°
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Rondas (Rápida)
              </p>
              <div className="flex gap-1.5">
                {[3, 5, 8].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRoundsCount(r)}
                    className={cn(
                      "min-h-[38px] flex-1 rounded-xl border text-xs font-bold",
                      roundsCount === r
                        ? "border-turf-500 bg-turf-500/15 text-turf-400"
                        : "border-slate-800 bg-pitch-void text-slate-400",
                    )}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Reloj
              </p>
              <div className="flex gap-1.5">
                {[15, 20, 30].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setTimerSeconds(s)}
                    className={cn(
                      "min-h-[38px] flex-1 rounded-xl border text-xs font-bold",
                      timerSeconds === s
                        ? "border-turf-500 bg-turf-500/15 text-turf-400"
                        : "border-slate-800 bg-pitch-void text-slate-400",
                    )}
                  >
                    {s}s
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </BottomSheet>

      <GameRulesSheet
        slug="approx"
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
        showPlayButton={false}
      />
    </div>
  );
}
