"use client";

import { useState } from "react";
import {
  CONQUEST_MAPS,
  FORMATIONS,
  IMPOSTOR_CATEGORIES,
  PENCA_COMPETITIONS,
  SABOTAGE_CARDS,
  TRIVIA_SECTIONS,
  type ConquestMapId,
  type FormationId,
  type ImpostorCategoryId,
  type SabotageCardId,
  type TriviaSectionId,
} from "@/config/regions";
import { RegionSelector } from "@/components/ui/RegionSelector";
import type {
  AnyGameConfig,
  ApproxConfig,
  AuctionConfig,
  ConquestConfig,
  GameSlug,
  ImpostorConfig,
  PencaConfig,
} from "@/modules/games/types";
import { cn } from "@/lib/utils";
import { Plus, SlidersHorizontal, X } from "lucide-react";

interface LobbyConfigPanelProps {
  gameSlug: GameSlug;
  config: AnyGameConfig;
  onChange: (next: AnyGameConfig) => void;
  readOnly?: boolean;
}

export function LobbyConfigPanel({
  gameSlug,
  config,
  onChange,
  readOnly = false,
}: LobbyConfigPanelProps) {
  const [customWordInput, setCustomWordInput] = useState("");

  const update = <T extends AnyGameConfig>(patch: Partial<T>) => {
    if (readOnly) return;
    onChange({ ...config, ...patch } as AnyGameConfig);
  };

  return (
    <div className="space-y-5 rounded-2xl border border-stadium-line bg-stadium-card/75 p-4 sm:p-5 backdrop-blur-md">
      <div className="flex items-center justify-between gap-2 border-b border-stadium-line pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-turf-400" />
          <h3 className="font-display text-xl font-extrabold uppercase text-white">
            Configuración de la partida
          </h3>
        </div>
        {readOnly ? (
          <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-400">
            Solo host
          </span>
        ) : null}
      </div>

      {/* Regiones / Secciones comunes */}
      <div className="space-y-2">
        <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
          Regiones de la base de datos
        </label>
        <RegionSelector
          value={config.regions}
          onChange={(regions) => update({ regions })}
          disabled={readOnly}
        />
      </div>

      {/* Configuración específica por juego */}
      {gameSlug === "auction" && (() => {
        const cfg = config as AuctionConfig;
        return (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <OptionGroup label="Presupuesto inicial">
              {[50, 100, 150, 200].map((m) => (
                <PillButton
                  key={m}
                  active={cfg.budgetMillions === m}
                  disabled={readOnly}
                  onClick={() => update<AuctionConfig>({ budgetMillions: m })}
                >
                  €{m}M
                </PillButton>
              ))}
            </OptionGroup>

            <OptionGroup label="Formación titular">
              {FORMATIONS.map((f) => (
                <PillButton
                  key={f}
                  active={cfg.formation === f}
                  disabled={readOnly}
                  onClick={() => update<AuctionConfig>({ formation: f as FormationId })}
                >
                  {f}
                </PillButton>
              ))}
            </OptionGroup>

            <OptionGroup label="Reloj por subasta">
              {[15, 20, 30].map((s) => (
                <PillButton
                  key={s}
                  active={cfg.bidTimerSeconds === s}
                  disabled={readOnly}
                  onClick={() => update<AuctionConfig>({ bidTimerSeconds: s })}
                >
                  {s}s
                </PillButton>
              ))}
            </OptionGroup>

            <OptionGroup label="Desempate">
              <PillButton
                active={cfg.tieBreaker === "fastest"}
                disabled={readOnly}
                onClick={() => update<AuctionConfig>({ tieBreaker: "fastest" })}
              >
                Rapidez
              </PillButton>
              <PillButton
                active={cfg.tieBreaker === "express_auction"}
                disabled={readOnly}
                onClick={() => update<AuctionConfig>({ tieBreaker: "express_auction" })}
              >
                Subasta express
              </PillButton>
            </OptionGroup>

            <OptionGroup label="Formato Copa Relámpago">
              <PillButton
                active={cfg.cupFormat === "knockout"}
                disabled={readOnly}
                onClick={() => update<AuctionConfig>({ cupFormat: "knockout" })}
              >
                Eliminación directa
              </PillButton>
              <PillButton
                active={cfg.cupFormat === "groups_knockout"}
                disabled={readOnly}
                onClick={() => update<AuctionConfig>({ cupFormat: "groups_knockout" })}
              >
                Grupos + Playoff
              </PillButton>
            </OptionGroup>
          </div>
        );
      })()}

      {gameSlug === "penca" && (() => {
        const cfg = config as PencaConfig;
        const toggleComp = (slug: string) => {
          if (readOnly) return;
          const exists = cfg.competitions.includes(slug);
          if (exists && cfg.competitions.length === 1) return;
          update<PencaConfig>({
            competitions: exists
              ? cfg.competitions.filter((c) => c !== slug)
              : [...cfg.competitions, slug],
          });
        };
        const toggleCard = (cardId: SabotageCardId) => {
          if (readOnly) return;
          const exists = cfg.enabledCards.includes(cardId);
          update<PencaConfig>({
            enabledCards: exists
              ? cfg.enabledCards.filter((c) => c !== cardId)
              : [...cfg.enabledCards, cardId],
          });
        };

        return (
          <div className="space-y-4">
            <OptionGroup label="Torneos habilitados">
              {PENCA_COMPETITIONS.map((comp) => (
                <PillButton
                  key={comp.slug}
                  active={cfg.competitions.includes(comp.slug)}
                  disabled={readOnly}
                  onClick={() => toggleComp(comp.slug)}
                >
                  {comp.label}
                </PillButton>
              ))}
            </OptionGroup>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <OptionGroup label="Tienda de Sabotaje">
                <PillButton
                  active={cfg.enableSabotage}
                  disabled={readOnly}
                  onClick={() => update<PencaConfig>({ enableSabotage: true })}
                >
                  Activada
                </PillButton>
                <PillButton
                  active={!cfg.enableSabotage}
                  disabled={readOnly}
                  onClick={() => update<PencaConfig>({ enableSabotage: false })}
                >
                  Penca clásica
                </PillButton>
              </OptionGroup>

              <OptionGroup label="Límite Bloqueo VAR / fecha">
                {[1, 2, 3].map((n) => (
                  <PillButton
                    key={n}
                    active={cfg.varBlockLimitPerMatchday === n}
                    disabled={readOnly || !cfg.enableSabotage}
                    onClick={() => update<PencaConfig>({ varBlockLimitPerMatchday: n })}
                  >
                    Máx {n}
                  </PillButton>
                ))}
              </OptionGroup>
            </div>

            {cfg.enableSabotage ? (
              <OptionGroup label="Cartas habilitadas">
                {SABOTAGE_CARDS.map((card) => (
                  <PillButton
                    key={card.id}
                    active={cfg.enabledCards.includes(card.id)}
                    disabled={readOnly}
                    onClick={() => toggleCard(card.id)}
                  >
                    {card.label} ({card.cost}🪙)
                  </PillButton>
                ))}
              </OptionGroup>
            ) : null}
          </div>
        );
      })()}

      {gameSlug === "impostor" && (() => {
        const cfg = config as ImpostorConfig;
        const toggleCategory = (cat: ImpostorCategoryId) => {
          if (readOnly) return;
          const exists = cfg.categories.includes(cat);
          if (exists && cfg.categories.length === 1) return;
          update<ImpostorConfig>({
            categories: exists
              ? cfg.categories.filter((c) => c !== cat)
              : [...cfg.categories, cat],
          });
        };

        const addCustomWord = () => {
          const word = customWordInput.trim();
          if (!word || readOnly) return;
          if (!cfg.customWords.includes(word)) {
            update<ImpostorConfig>({
              customWords: [...cfg.customWords, word],
              categories: cfg.categories.includes("custom")
                ? cfg.categories
                : [...cfg.categories, "custom"],
            });
          }
          setCustomWordInput("");
        };

        return (
          <div className="space-y-4">
            <OptionGroup label="Modalidad de juego">
              <PillButton
                active={cfg.mode === "in_person_single"}
                disabled={readOnly}
                onClick={() => update<ImpostorConfig>({ mode: "in_person_single" })}
              >
                Presencial · 1 cel
              </PillButton>
              <PillButton
                active={cfg.mode === "in_person_multi"}
                disabled={readOnly}
                onClick={() => update<ImpostorConfig>({ mode: "in_person_multi" })}
              >
                Presencial · Cada cel
              </PillButton>
              <PillButton
                active={cfg.mode === "online_chat"}
                disabled={readOnly}
                onClick={() => update<ImpostorConfig>({ mode: "online_chat" })}
              >
                Online / Chat
              </PillButton>
            </OptionGroup>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <OptionGroup label="Cantidad de impostores">
                <PillButton
                  active={cfg.impostorCount === 1}
                  disabled={readOnly}
                  onClick={() => update<ImpostorConfig>({ impostorCount: 1 })}
                >
                  1 Impostor
                </PillButton>
                <PillButton
                  active={cfg.impostorCount === 2}
                  disabled={readOnly}
                  onClick={() => update<ImpostorConfig>({ impostorCount: 2 })}
                >
                  2 Impostores
                </PillButton>
              </OptionGroup>

              <OptionGroup label="Vueltas antes de votar">
                {([1, 2, 3] as const).map((n) => (
                  <PillButton
                    key={n}
                    active={(cfg.clueLaps ?? 1) === n}
                    disabled={readOnly}
                    onClick={() => update<ImpostorConfig>({ clueLaps: n })}
                  >
                    {n} {n === 1 ? "turno" : "turnos"}
                  </PillButton>
                ))}
              </OptionGroup>

              <OptionGroup label="Dificultad">
                {([
                  { id: "mix", label: "Mix" },
                  { id: "easy", label: "Fácil" },
                  { id: "medium", label: "Media" },
                  { id: "hard", label: "Difícil" },
                ] as const).map((d) => (
                  <PillButton
                    key={d.id}
                    active={(cfg.difficulty ?? "mix") === d.id}
                    disabled={readOnly}
                    onClick={() => update<ImpostorConfig>({ difficulty: d.id })}
                  >
                    {d.label}
                  </PillButton>
                ))}
              </OptionGroup>

              <OptionGroup label="Pista vaga para impostor">
                <PillButton
                  active={cfg.vagueHintEnabled}
                  disabled={readOnly}
                  onClick={() => update<ImpostorConfig>({ vagueHintEnabled: true })}
                >
                  Sí, sutil
                </PillButton>
                <PillButton
                  active={!cfg.vagueHintEnabled}
                  disabled={readOnly}
                  onClick={() => update<ImpostorConfig>({ vagueHintEnabled: false })}
                >
                  Solo tipo
                </PillButton>
              </OptionGroup>
            </div>

            <OptionGroup label="Categorías">
              {IMPOSTOR_CATEGORIES.map((cat) => (
                <PillButton
                  key={cat.id}
                  active={cfg.categories.includes(cat.id)}
                  disabled={readOnly}
                  onClick={() => toggleCategory(cat.id)}
                >
                  {cat.label}
                </PillButton>
              ))}
            </OptionGroup>

            {cfg.categories.includes("custom") ? (
              <div className="space-y-2 rounded-xl border border-slate-800 bg-pitch-void/70 p-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-trophy-400">
                  Palabras personalizadas (chistes del grupo)
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customWordInput}
                    disabled={readOnly}
                    onChange={(e) => setCustomWordInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustomWord();
                      }
                    }}
                    placeholder="Ej: El caño de Nacho en la 5"
                    className="min-h-[40px] flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 text-xs text-white placeholder:text-slate-500 focus:border-turf-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={readOnly}
                    onClick={addCustomWord}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-turf-500 px-3 text-xs font-bold text-pitch-void hover:bg-turf-400 disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Sumar</span>
                  </button>
                </div>
                {cfg.customWords.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {cfg.customWords.map((word) => (
                      <span
                        key={word}
                        className="inline-flex items-center gap-1 rounded-lg border border-trophy-500/30 bg-trophy-500/10 px-2 py-1 text-[11px] font-medium text-trophy-400"
                      >
                        {word}
                        {!readOnly ? (
                          <button
                            type="button"
                            onClick={() =>
                              update<ImpostorConfig>({
                                customWords: cfg.customWords.filter((w) => w !== word),
                              })
                            }
                            aria-label={`Quitar ${word}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        ) : null}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        );
      })()}

      {gameSlug === "conquest" && (() => {
        const cfg = config as ConquestConfig;
        const toggleSection = (sec: TriviaSectionId) => {
          if (readOnly) return;
          const exists = cfg.triviaSections.includes(sec);
          if (exists && cfg.triviaSections.length === 1) return;
          update<ConquestConfig>({
            triviaSections: exists
              ? cfg.triviaSections.filter((s) => s !== sec)
              : [...cfg.triviaSections, sec],
          });
        };

        return (
          <div className="space-y-4">
            <OptionGroup label="Mapa SVG de batalla">
              {CONQUEST_MAPS.map((m) => (
                <PillButton
                  key={m.id}
                  active={cfg.mapId === m.id}
                  disabled={readOnly}
                  onClick={() => update<ConquestConfig>({ mapId: m.id as ConquestMapId })}
                >
                  {m.label} ({m.territories})
                </PillButton>
              ))}
            </OptionGroup>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <OptionGroup label="Ritmo de partida">
                <PillButton
                  active={cfg.pace === "fast"}
                  disabled={readOnly}
                  onClick={() => update<ConquestConfig>({ pace: "fast" })}
                >
                  Rápido (en vivo)
                </PillButton>
                <PillButton
                  active={cfg.pace === "daily"}
                  disabled={readOnly}
                  onClick={() => update<ConquestConfig>({ pace: "daily" })}
                >
                  Diario (asíncrono)
                </PillButton>
              </OptionGroup>

              <OptionGroup label="Duelo de Trivia">
                <PillButton
                  active={cfg.questionsPerDuel === 3}
                  disabled={readOnly}
                  onClick={() => update<ConquestConfig>({ questionsPerDuel: 3 })}
                >
                  Al mejor de 3
                </PillButton>
                <PillButton
                  active={cfg.questionsPerDuel === 5}
                  disabled={readOnly}
                  onClick={() => update<ConquestConfig>({ questionsPerDuel: 5 })}
                >
                  Al mejor de 5
                </PillButton>
              </OptionGroup>
            </div>

            {cfg.pace === "daily" ? (
              <OptionGroup label="Ventana de respuesta para defender">
                {[6, 12, 24].map((h) => (
                  <PillButton
                    key={h}
                    active={cfg.dailyDefenseHours === h}
                    disabled={readOnly}
                    onClick={() => update<ConquestConfig>({ dailyDefenseHours: h })}
                  >
                    {h} horas
                  </PillButton>
                ))}
              </OptionGroup>
            ) : (
              <OptionGroup label="Tiempo por turno">
                {[30, 45, 60].map((s) => (
                  <PillButton
                    key={s}
                    active={cfg.turnSeconds === s}
                    disabled={readOnly}
                    onClick={() => update<ConquestConfig>({ turnSeconds: s })}
                  >
                    {s}s
                  </PillButton>
                ))}
              </OptionGroup>
            )}

            <OptionGroup label="Secciones de Trivia (múltiples)">
              {TRIVIA_SECTIONS.map((sec) => (
                <PillButton
                  key={sec.id}
                  active={cfg.triviaSections.includes(sec.id)}
                  disabled={readOnly}
                  onClick={() => toggleSection(sec.id)}
                >
                  {sec.label}
                </PillButton>
              ))}
            </OptionGroup>
          </div>
        );
      })()}

      {gameSlug === "approx" && (() => {
        const cfg = config as ApproxConfig;
        return (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <OptionGroup label="Modalidad">
              <PillButton
                active={cfg.mode === "quick"}
                disabled={readOnly}
                onClick={() => update<ApproxConfig>({ mode: "quick", pace: "fast" })}
              >
                Rápida en vivo
              </PillButton>
              <PillButton
                active={cfg.mode === "daily"}
                disabled={readOnly}
                onClick={() => update<ApproxConfig>({ mode: "daily", pace: "daily" })}
              >
                Desafío Diario
              </PillButton>
            </OptionGroup>

            <OptionGroup label="Cantidad de rondas">
              {(cfg.mode === "daily" ? [1, 3] : [4, 6, 8, 10]).map((r) => (
                <PillButton
                  key={r}
                  active={cfg.rounds === r}
                  disabled={readOnly}
                  onClick={() => update<ApproxConfig>({ rounds: r })}
                >
                  {r} {r === 1 ? "preg." : "rondas"}
                </PillButton>
              ))}
            </OptionGroup>

            <OptionGroup label="Sistema de puntuación">
              <PillButton
                active={cfg.scoringSystem === "distance_percent"}
                disabled={readOnly}
                onClick={() => update<ApproxConfig>({ scoringSystem: "distance_percent" })}
              >
                Distancia %
              </PillButton>
              <PillButton
                active={cfg.scoringSystem === "proximity_rank"}
                disabled={readOnly}
                onClick={() => update<ApproxConfig>({ scoringSystem: "proximity_rank" })}
              >
                Ranking 1°/2°/3°
              </PillButton>
            </OptionGroup>

            <OptionGroup label="Tiempo por pregunta">
              {[15, 20, 30].map((s) => (
                <PillButton
                  key={s}
                  active={cfg.timerSeconds === s}
                  disabled={readOnly || cfg.mode === "daily"}
                  onClick={() => update<ApproxConfig>({ timerSeconds: s })}
                >
                  {s}s
                </PillButton>
              ))}
            </OptionGroup>
          </div>
        );
      })()}
    </div>
  );
}

function OptionGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-400">
        {label}
      </p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function PillButton({
  active,
  disabled,
  onClick,
  children,
}: {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "min-h-[38px] rounded-xl border px-3 text-xs font-semibold transition active:scale-95",
        active
          ? "border-turf-500/60 bg-turf-500/15 text-turf-400"
          : "border-slate-800 bg-pitch-void/80 text-slate-400 hover:border-slate-700 hover:text-slate-200",
        disabled && "cursor-not-allowed opacity-65",
      )}
    >
      {children}
    </button>
  );
}
