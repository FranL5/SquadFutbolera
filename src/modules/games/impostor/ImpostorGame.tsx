"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Check,
  HelpCircle,
  MessageSquare,
  Play,
  Plus,
  RotateCcw,
  Send,
  Settings,
  ShieldAlert,
  Smartphone,
  Trash2,
  Trophy,
  Vote,
} from "lucide-react";
import { IMPOSTOR_CATEGORIES, type ImpostorCategoryId } from "@/config/regions";
import { useGuestAuth } from "@/hooks/useGuestAuth";
import { saveLocalProfile } from "@/lib/demo/local-store";
import { HoldToRevealCard } from "@/components/ui/HoldToRevealCard";
import { BroadcastTimer } from "@/components/ui/BroadcastTimer";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { GameRulesSheet } from "@/components/hub/GameRulesSheet";
import type { ImpostorConfig, RoomRecord } from "@/modules/games/types";
import { cn } from "@/lib/utils";
import {
  createImpostorRound,
  getBotClue,
  getImpostorCategoryLabel,
  simulateBotVotes,
  type ImpostorDifficultyFilter,
  type ImpostorPlayer,
  type ImpostorRoundSetup,
} from "./impostor-engine";

type PlayMode = "in_person" | "chat";
type Phase = "setup" | "pass_reveal" | "debate" | "chat_clues" | "vote" | "result";

interface ChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  teamSlug?: string;
  text: string;
  lap: number;
}

const DEFAULT_FRIENDS: Array<{ name: string; teamSlug: string }> = [
  { name: "Nacho", teamSlug: "nacional" },
  { name: "Fede", teamSlug: "penarol" },
  { name: "Cami", teamSlug: "barcelona" },
];

export function ImpostorGame({ room }: { room?: RoomRecord }) {
  const { profile } = useGuestAuth();
  const roomCfg = room?.activeGameSlug === "impostor" ? (room.config as ImpostorConfig) : undefined;

  const [mode, setMode] = useState<PlayMode>(
    roomCfg?.mode === "online_chat" ? "chat" : "in_person",
  );
  const [phase, setPhase] = useState<Phase>("setup");
  const [rulesOpen, setRulesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Configuración editable en sheet
  const [impostorCount, setImpostorCount] = useState<1 | 2>(roomCfg?.impostorCount ?? 1);
  const [clueLaps, setClueLaps] = useState<1 | 2 | 3>(roomCfg?.clueLaps ?? 1);
  const [difficulty, setDifficulty] = useState<ImpostorDifficultyFilter>(roomCfg?.difficulty ?? "mix");
  const [vagueHint, setVagueHint] = useState<boolean>(roomCfg?.vagueHintEnabled ?? true);
  const [debateSeconds, setDebateSeconds] = useState<number>(roomCfg?.debateSeconds ?? 180);
  const [categories, setCategories] = useState<ImpostorCategoryId[]>(
    roomCfg?.categories?.length
      ? roomCfg.categories
      : ["uruguayan_players", "world_stars", "clubs", "national_teams"],
  );
  const [customWords, setCustomWords] = useState<string[]>(roomCfg?.customWords ?? []);
  const [customInput, setCustomInput] = useState("");

  // Jugadores
  const [players, setPlayers] = useState<ImpostorPlayer[]>([]);
  const [newPlayerName, setNewPlayerName] = useState("");
  const initializedRef = useRef(false);

  // Estado de ronda
  const [round, setRound] = useState<ImpostorRoundSetup | null>(null);
  const [revealIndex, setRevealIndex] = useState(0);
  const [hasPeekedCurrent, setHasPeekedCurrent] = useState(false);

  // Estado de chat por turnos
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [clueInput, setClueInput] = useState("");
  const [typingName, setTypingName] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Votación y resultado
  const [selectedSuspectId, setSelectedSuspectId] = useState<string | null>(null);
  const [voteMap, setVoteMap] = useState<Record<string, string>>({});
  const [awardedPoints, setAwardedPoints] = useState(0);

  useEffect(() => {
    if (initializedRef.current) return;
    if (room && room.players.length >= 3) {
      setPlayers(
        room.players.map((p) => ({
          id: p.userId,
          name: p.nickname,
          teamSlug: p.favoriteTeamSlug,
          isHuman: profile ? p.userId === profile.id : p.role === "host",
        })),
      );
      initializedRef.current = true;
      return;
    }
    if (!profile) return;
    setPlayers([
      { id: profile.id, name: profile.displayName, teamSlug: profile.favoriteTeamSlug, isHuman: true },
      ...DEFAULT_FRIENDS.map((f, i) => ({
        id: `bot-${i}`,
        name: f.name,
        teamSlug: f.teamSlug,
        isHuman: false,
      })),
    ]);
    initializedRef.current = true;
  }, [profile, room]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingName]);

  const humanPlayer = players.find((p) => p.isHuman) ?? players[0];
  const totalChatTurns = players.length * clueLaps;

  // Bot turn automation en Modo Chat
  useEffect(() => {
    if (phase !== "chat_clues" || !round) return;
    if (turnIndex >= totalChatTurns) {
      setPhase("vote");
      return;
    }

    const current = players[turnIndex % players.length];
    if (!current || current.isHuman) return;

    setTypingName(current.name);
    const timer = window.setTimeout(() => {
      const used = new Set(messages.map((m) => m.text.toLowerCase()));
      const isImp = round.impostorIds.includes(current.id);
      const clue = getBotClue(round.word, isImp, used);
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${turnIndex}-${current.id}`,
          playerId: current.id,
          playerName: current.name,
          teamSlug: current.teamSlug,
          text: clue,
          lap: Math.floor(turnIndex / players.length) + 1,
        },
      ]);
      setTypingName(null);
      setTurnIndex((prev) => prev + 1);
    }, 950);

    return () => window.clearTimeout(timer);
  }, [phase, turnIndex, players, round, messages, totalChatTurns]);

  const startRound = () => {
    if (players.length < 3) return;
    const setup = createImpostorRound(players, {
      categories,
      customWords,
      impostorCount,
      difficulty,
      excludeWord: round?.word.word,
    });
    setRound(setup);
    setRevealIndex(0);
    setHasPeekedCurrent(false);
    setMessages([]);
    setTurnIndex(0);
    setClueInput("");
    setSelectedSuspectId(null);
    setVoteMap({});
    setAwardedPoints(0);
    setPhase(mode === "in_person" ? "pass_reveal" : "chat_clues");
  };

  const handleAddPlayer = () => {
    const clean = newPlayerName.trim();
    if (!clean || players.length >= 12) return;
    setPlayers((prev) => [
      ...prev,
      {
        id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name: clean,
        teamSlug: ["nacional", "penarol", "real-madrid", "barcelona", "uruguay-nt"][
          prev.length % 5
        ],
        isHuman: false,
      },
    ]);
    setNewPlayerName("");
  };

  const handleRemovePlayer = (id: string) => {
    if (players.length <= 3) return;
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSendHumanClue = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = clueInput.trim();
    if (!clean || !humanPlayer) return;
    const current = players[turnIndex % players.length];
    if (!current || !current.isHuman) return;

    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${turnIndex}-${current.id}`,
        playerId: current.id,
        playerName: current.name,
        teamSlug: current.teamSlug,
        text: clean.split(/\s+/).slice(0, 3).join(" "),
        lap: Math.floor(turnIndex / players.length) + 1,
      },
    ]);
    setClueInput("");
    setTurnIndex((prev) => prev + 1);
  };

  const handleConfirmVote = () => {
    if (!selectedSuspectId || !round) return;
    const votes =
      mode === "chat"
        ? simulateBotVotes(players, round.impostorIds, selectedSuspectId)
        : { [humanPlayer?.id ?? "group"]: selectedSuspectId };

    setVoteMap(votes);

    // Determinar el más votado
    const counts: Record<string, number> = {};
    Object.values(votes).forEach((targetId) => {
      counts[targetId] = (counts[targetId] ?? 0) + 1;
    });
    const topTargetId =
      Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? selectedSuspectId;
    const caught = round.impostorIds.includes(topTargetId);

    const pts = caught ? 120 : humanPlayer && round.impostorIds.includes(humanPlayer.id) ? 150 : 25;
    setAwardedPoints(pts);

    if (profile) {
      saveLocalProfile({
        ...profile,
        totalPoints: profile.totalPoints + pts,
        gamesPlayed: profile.gamesPlayed + 1,
        gamesWon: profile.gamesWon + (caught || (humanPlayer && round.impostorIds.includes(humanPlayer.id)) ? 1 : 0),
        coinsLifetime: profile.coinsLifetime + (caught ? 20 : 10),
      });
    }

    setPhase("result");
  };

  const voteResults = useMemo(() => {
    if (!round) return null;
    const counts: Record<string, number> = {};
    Object.values(voteMap).forEach((id) => {
      counts[id] = (counts[id] ?? 0) + 1;
    });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const accusedId = sorted[0]?.[0] ?? selectedSuspectId;
    const caught = accusedId ? round.impostorIds.includes(accusedId) : false;
    const accused = players.find((p) => p.id === accusedId);
    const impostors = players.filter((p) => round.impostorIds.includes(p.id));
    return { counts, accused, caught, impostors };
  }, [round, voteMap, players, selectedSuspectId]);

  const toggleCategory = (cat: ImpostorCategoryId) => {
    setCategories((prev) => {
      if (prev.includes(cat)) {
        if (prev.length === 1) return prev;
        return prev.filter((c) => c !== cat);
      }
      return [...prev, cat];
    });
  };

  const addCustomWord = () => {
    const clean = customInput.trim();
    if (!clean) return;
    if (!customWords.includes(clean)) {
      setCustomWords((prev) => [...prev, clean]);
      if (!categories.includes("custom")) setCategories((prev) => [...prev, "custom"]);
    }
    setCustomInput("");
  };

  const currentRevealPlayer = players[revealIndex];
  const currentRevealIsImpostor =
    round && currentRevealPlayer ? round.impostorIds.includes(currentRevealPlayer.id) : false;
  const currentChatPlayer = players[turnIndex % Math.max(1, players.length)];
  const humanIsImpostor =
    round && humanPlayer ? round.impostorIds.includes(humanPlayer.id) : false;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Header compacto con portada */}
      <div className="relative overflow-hidden rounded-3xl border border-stadium-line">
        <img
          src="/images/game-impostor.jpg"
          alt="El Impostor Futbolero"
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
                El Impostor
              </h1>
              <p className="mt-0.5 text-xs font-medium text-slate-300">
                {mode === "in_person" ? "Presencial · 1 cel" : "Chat por turnos"} ·{" "}
                {impostorCount} impostor{impostorCount > 1 ? "es" : ""}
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

      <AnimatePresence mode="wait">
        {/* FASE: SETUP */}
        {phase === "setup" ? (
          <motion.div
            key="setup"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-4"
          >
            {/* Switch Presencial / Chat */}
            <div className="grid grid-cols-2 gap-2 rounded-2xl border border-stadium-line bg-stadium-card p-1.5">
              <button
                type="button"
                onClick={() => setMode("in_person")}
                className={cn(
                  "flex min-h-[46px] items-center justify-center gap-2 rounded-xl text-xs font-extrabold uppercase tracking-wide transition",
                  mode === "in_person"
                    ? "bg-crimson-500 text-white shadow"
                    : "text-slate-400 hover:text-white",
                )}
              >
                <Smartphone className="h-4 w-4" />
                <span>Presencial (1 cel)</span>
              </button>
              <button
                type="button"
                onClick={() => setMode("chat")}
                className={cn(
                  "flex min-h-[46px] items-center justify-center gap-2 rounded-xl text-xs font-extrabold uppercase tracking-wide transition",
                  mode === "chat"
                    ? "bg-broadcast-400 text-pitch-void shadow"
                    : "text-slate-400 hover:text-white",
                )}
              >
                <MessageSquare className="h-4 w-4" />
                <span>Online / Chat</span>
              </button>
            </div>

            {/* Lista rápida de jugadores */}
            <div className="space-y-3 rounded-2xl border border-stadium-line bg-stadium-card/80 p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  Jugadores ({players.length})
                </p>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  className="text-xs font-bold text-trophy-400 hover:underline"
                >
                  Categorías ({categories.length})
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {players.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-2 rounded-full border border-stadium-line bg-pitch-void/85 py-1 pl-1 pr-2.5"
                  >
                    <PlayerAvatar name={p.name} teamSlug={p.teamSlug} size="sm" online />
                    <span className="text-xs font-bold text-white">{p.name}</span>
                    {players.length > 3 && !p.isHuman ? (
                      <button
                        type="button"
                        onClick={() => handleRemovePlayer(p.id)}
                        className="text-slate-500 hover:text-crimson-400"
                        aria-label={`Quitar a ${p.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newPlayerName}
                  onChange={(e) => setNewPlayerName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddPlayer();
                    }
                  }}
                  placeholder="Sumar jugador..."
                  maxLength={18}
                  className="min-h-[42px] flex-1 rounded-xl border border-slate-700 bg-pitch-void px-3 text-sm text-white placeholder:text-slate-500 focus:border-turf-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddPlayer}
                  className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3.5 text-xs font-bold text-white hover:border-turf-500"
                >
                  <Plus className="h-4 w-4" />
                  <span>Sumar</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={startRound}
              className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-turf-500 text-base font-extrabold uppercase tracking-wider text-pitch-void shadow-[0_0_28px_-6px_rgba(34,197,94,0.8)] transition hover:bg-turf-400 active:scale-[0.99]"
            >
              <Play className="h-5 w-5 fill-current" />
              <span>Repartir roles y jugar</span>
            </button>
          </motion.div>
        ) : null}

        {/* FASE: REPARTO PRESENCIAL (1 CEL) */}
        {phase === "pass_reveal" && round && currentRevealPlayer ? (
          <motion.div
            key={`reveal-${revealIndex}`}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            className="space-y-4 text-center"
          >
            <div className="rounded-2xl border border-stadium-line bg-stadium-card/85 p-5 space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                Jugador {revealIndex + 1} de {players.length}
              </p>
              <div className="flex flex-col items-center gap-2">
                <PlayerAvatar
                  name={currentRevealPlayer.name}
                  teamSlug={currentRevealPlayer.teamSlug}
                  size="lg"
                  online
                />
                <h2 className="font-display text-3xl font-extrabold uppercase text-white">
                  Pasale el cel a {currentRevealPlayer.name}
                </h2>
              </div>

              <div
                onPointerDown={() => setHasPeekedCurrent(true)}
                className="pt-1"
              >
                <HoldToRevealCard
                  secretTitle={currentRevealIsImpostor ? "SOS EL IMPOSTOR" : round.word.word}
                  secretSubtitle={
                    currentRevealIsImpostor
                      ? vagueHint
                        ? `Tipo: ${getImpostorCategoryLabel(round.word.category)} · Pista: ${round.word.vague_hint}`
                        : `Tipo: ${getImpostorCategoryLabel(round.word.category)}`
                      : `Tipo: ${getImpostorCategoryLabel(round.word.category)}`
                  }
                  accent={currentRevealIsImpostor ? "crimson" : "turf"}
                  label="Mantené presionado para ver tu rol"
                />
              </div>

              <button
                type="button"
                disabled={!hasPeekedCurrent}
                onClick={() => {
                  if (revealIndex + 1 >= players.length) {
                    setPhase("debate");
                  } else {
                    setRevealIndex((prev) => prev + 1);
                    setHasPeekedCurrent(false);
                  }
                }}
                className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-turf-500 text-sm font-extrabold uppercase tracking-wide text-pitch-void transition hover:bg-turf-400 disabled:opacity-35"
              >
                <Check className="h-4 w-4" />
                <span>
                  {revealIndex + 1 >= players.length
                    ? "Arrancar debate"
                    : `Listo, pasar a ${players[revealIndex + 1].name}`}
                </span>
              </button>
            </div>
          </motion.div>
        ) : null}

        {/* FASE: DEBATE PRESENCIAL */}
        {phase === "debate" && round ? (
          <motion.div
            key="debate"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4 rounded-2xl border border-stadium-line bg-stadium-card/85 p-5 text-center"
          >
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-trophy-400">
              Arranca dando pista
            </p>
            <h2 className="font-display text-4xl font-extrabold uppercase text-white">
              {players.find((p) => p.id === round.starterId)?.name ?? players[0]?.name}
            </h2>

            <BroadcastTimer seconds={debateSeconds} label="Tiempo de debate" />

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPhase("setup")}
                className="min-h-[48px] rounded-xl border border-slate-700 bg-slate-900 text-xs font-bold uppercase text-slate-300 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => setPhase("vote")}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-crimson-500 text-xs font-extrabold uppercase tracking-wide text-white shadow hover:bg-crimson-400"
              >
                <Vote className="h-4 w-4" />
                <span>Ir a votar</span>
              </button>
            </div>
          </motion.div>
        ) : null}

        {/* FASE: ONLINE / CHAT POR TURNOS */}
        {phase === "chat_clues" && round ? (
          <motion.div
            key="chat"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            {/* Tarjeta secreta compacta */}
            <HoldToRevealCard
              secretTitle={humanIsImpostor ? "SOS EL IMPOSTOR" : round.word.word}
              secretSubtitle={
                humanIsImpostor
                  ? vagueHint
                    ? `Tipo: ${getImpostorCategoryLabel(round.word.category)} · Pista: ${round.word.vague_hint}`
                    : `Tipo: ${getImpostorCategoryLabel(round.word.category)}`
                  : `Tipo: ${getImpostorCategoryLabel(round.word.category)} · Tirate una pista corta`
              }
              accent={humanIsImpostor ? "crimson" : "turf"}
              label="Mantené para recordar tu rol"
            />

            {/* Chat de pistas */}
            <div className="flex max-h-[320px] flex-col gap-2.5 overflow-y-auto rounded-2xl border border-stadium-line bg-pitch-void/85 p-3.5">
              {messages.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">
                  {clueLaps === 1
                    ? "1 vuelta de pistas antes de votar"
                    : `${clueLaps} vueltas de pistas antes de votar`}
                </p>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex items-start gap-2.5",
                      msg.playerId === humanPlayer?.id && "flex-row-reverse",
                    )}
                  >
                    <PlayerAvatar name={msg.playerName} teamSlug={msg.teamSlug} size="sm" online />
                    <div
                      className={cn(
                        "rounded-2xl px-3.5 py-2 max-w-[78%]",
                        msg.playerId === humanPlayer?.id
                          ? "bg-turf-500/20 border border-turf-500/35 text-white"
                          : "bg-slate-900 border border-stadium-line text-slate-100",
                      )}
                    >
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {msg.playerName} · Vuelta {msg.lap}
                      </p>
                      <p className="text-sm font-bold">{msg.text}</p>
                    </div>
                  </div>
                ))
              )}

              {typingName ? (
                <p className="text-xs italic text-slate-400 px-2">
                  {typingName} está escribiendo pista...
                </p>
              ) : null}
              <div ref={chatEndRef} />
            </div>

            {/* Input si es turno del humano */}
            <form onSubmit={handleSendHumanClue} className="flex gap-2">
              <input
                type="text"
                disabled={!currentChatPlayer?.isHuman}
                value={clueInput}
                onChange={(e) => setClueInput(e.target.value)}
                placeholder={
                  currentChatPlayer?.isHuman
                    ? "Tu pista (1–3 palabras)..."
                    : `Turno de ${currentChatPlayer?.name ?? "..."}`
                }
                maxLength={28}
                className="min-h-[48px] flex-1 rounded-xl border border-slate-700 bg-stadium-card px-3.5 text-sm font-semibold text-white placeholder:text-slate-500 focus:border-turf-500 focus:outline-none disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!currentChatPlayer?.isHuman || !clueInput.trim()}
                className="flex min-h-[48px] w-14 items-center justify-center rounded-xl bg-turf-500 text-pitch-void transition hover:bg-turf-400 disabled:opacity-40"
                aria-label="Enviar pista"
              >
                <Send className="h-5 w-5" />
              </button>
            </form>
          </motion.div>
        ) : null}

        {/* FASE: VOTACIÓN */}
        {phase === "vote" && round ? (
          <motion.div
            key="vote"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4 rounded-2xl border border-crimson-500/35 bg-stadium-card/85 p-5"
          >
            <div className="text-center">
              <ShieldAlert className="mx-auto mb-1 h-7 w-7 text-crimson-400" />
              <h2 className="font-display text-3xl font-extrabold uppercase text-white">
                ¿Quién es el Impostor?
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {players.map((p) => {
                const selected = selectedSuspectId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedSuspectId(p.id)}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-2xl border p-3.5 transition active:scale-95",
                      selected
                        ? "border-crimson-500 bg-crimson-500/20 shadow-[0_0_20px_-6px_rgba(239,68,68,0.6)]"
                        : "border-stadium-line bg-pitch-void/80 hover:border-slate-600",
                    )}
                  >
                    <PlayerAvatar name={p.name} teamSlug={p.teamSlug} size="md" online />
                    <span className="truncate text-xs font-bold text-white">{p.name}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={!selectedSuspectId}
              onClick={handleConfirmVote}
              className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-crimson-500 text-sm font-extrabold uppercase tracking-wide text-white transition hover:bg-crimson-400 disabled:opacity-40"
            >
              <Vote className="h-4 w-4" />
              <span>Revelar resultado</span>
            </button>
          </motion.div>
        ) : null}

        {/* FASE: RESULTADO */}
        {phase === "result" && round && voteResults ? (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4 rounded-2xl border border-trophy-500/40 bg-stadium-card/90 p-5 text-center"
          >
            <div
              className={cn(
                "mx-auto flex h-16 w-16 items-center justify-center rounded-2xl",
                voteResults.caught
                  ? "bg-turf-500/20 text-turf-400"
                  : "bg-crimson-500/20 text-crimson-400",
              )}
            >
              <Trophy className="h-8 w-8" />
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                {voteResults.caught ? "¡Lo atraparon!" : "¡Zafó el Impostor!"}
              </p>
              <h2 className="mt-1 font-display text-4xl font-extrabold uppercase text-white">
                {voteResults.impostors.map((i) => i.name).join(" & ")}
              </h2>
            </div>

            <div className="rounded-xl border border-stadium-line bg-pitch-void/85 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                Palabra secreta
              </p>
              <p className="font-display text-3xl font-extrabold uppercase text-turf-400">
                {round.word.word}
              </p>
            </div>

            {mode === "chat" ? (
              <div className="flex flex-wrap justify-center gap-2 text-xs">
                {players.map((p) => (
                  <span
                    key={p.id}
                    className="rounded-full border border-stadium-line bg-pitch-void px-3 py-1 font-semibold text-slate-300"
                  >
                    {p.name}: <strong className="text-white">{voteResults.counts[p.id] ?? 0}</strong> votos
                  </span>
                ))}
              </div>
            ) : null}

            <p className="text-xs font-bold text-trophy-400">+{awardedPoints} pts sumados a tu perfil</p>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setPhase("setup")}
                className="min-h-[48px] rounded-xl border border-slate-700 bg-slate-900 text-xs font-bold uppercase text-slate-200"
              >
                Cambiar jugadores
              </button>
              <button
                type="button"
                onClick={startRound}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-turf-500 text-xs font-extrabold uppercase text-pitch-void hover:bg-turf-400"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Otra ronda</span>
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Sheet de Ajustes (separado del juego) */}
      <BottomSheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Ajustes · Impostor"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Impostores
            </p>
            <div className="grid grid-cols-2 gap-2">
              {([1, 2] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setImpostorCount(n)}
                  className={cn(
                    "min-h-[42px] rounded-xl border text-xs font-bold",
                    impostorCount === n
                      ? "border-turf-500 bg-turf-500/15 text-turf-400"
                      : "border-slate-800 bg-pitch-void text-slate-400",
                  )}
                >
                  {n} Impostor{n > 1 ? "es" : ""}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Vueltas antes de votar (Chat)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {([1, 2, 3] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setClueLaps(n)}
                  className={cn(
                    "min-h-[40px] rounded-xl border text-xs font-bold",
                    clueLaps === n
                      ? "border-turf-500 bg-turf-500/15 text-turf-400"
                      : "border-slate-800 bg-pitch-void text-slate-400",
                  )}
                >
                  {n} {n === 1 ? "turno" : "turnos"}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Dificultad de jugadores
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {([
                { id: "mix", label: "Mix" },
                { id: "easy", label: "Fácil" },
                { id: "medium", label: "Media" },
                { id: "hard", label: "Difícil" },
              ] as const).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDifficulty(d.id)}
                  className={cn(
                    "min-h-[40px] rounded-xl border text-xs font-bold",
                    difficulty === d.id
                      ? "border-trophy-500 bg-trophy-500/15 text-trophy-400"
                      : "border-slate-800 bg-pitch-void text-slate-400",
                  )}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Pista vaga para impostor
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setVagueHint(true)}
                className={cn(
                  "min-h-[42px] rounded-xl border text-xs font-bold",
                  vagueHint
                    ? "border-turf-500 bg-turf-500/15 text-turf-400"
                    : "border-slate-800 bg-pitch-void text-slate-400",
                )}
              >
                Con pista
              </button>
              <button
                type="button"
                onClick={() => setVagueHint(false)}
                className={cn(
                  "min-h-[42px] rounded-xl border text-xs font-bold",
                  !vagueHint
                    ? "border-crimson-500 bg-crimson-500/15 text-crimson-400"
                    : "border-slate-800 bg-pitch-void text-slate-400",
                )}
              >
                Sin pista
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Tiempo de debate
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[90, 180, 300].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setDebateSeconds(s)}
                  className={cn(
                    "min-h-[40px] rounded-xl border text-xs font-bold",
                    debateSeconds === s
                      ? "border-turf-500 bg-turf-500/15 text-turf-400"
                      : "border-slate-800 bg-pitch-void text-slate-400",
                  )}
                >
                  {s / 60} min
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Categorías
            </p>
            <div className="flex flex-wrap gap-2">
              {IMPOSTOR_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className={cn(
                    "min-h-[38px] rounded-xl border px-3 text-xs font-semibold",
                    categories.includes(cat.id)
                      ? "border-turf-500 bg-turf-500/15 text-turf-400"
                      : "border-slate-800 bg-pitch-void text-slate-400",
                  )}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-trophy-400">
              Palabras personalizadas
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Ej: El penal errado de Nacho"
                className="min-h-[40px] flex-1 rounded-xl border border-slate-700 bg-pitch-void px-3 text-xs text-white"
              />
              <button
                type="button"
                onClick={addCustomWord}
                className="rounded-xl bg-trophy-500 px-3 text-xs font-bold text-pitch-void"
              >
                Sumar
              </button>
            </div>
            {customWords.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {customWords.map((w) => (
                  <span
                    key={w}
                    className="inline-flex items-center gap-1 rounded-lg bg-trophy-500/15 px-2 py-1 text-[11px] text-trophy-400"
                  >
                    {w}
                    <button
                      type="button"
                      onClick={() => setCustomWords((prev) => prev.filter((item) => item !== w))}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </BottomSheet>

      <GameRulesSheet
        slug="impostor"
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
        showPlayButton={false}
      />
    </div>
  );
}
