"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LobbyCodeDisplayProps {
  code: string;
  roomName?: string;
  className?: string;
}

export function LobbyCodeDisplay({ code, roomName, className }: LobbyCodeDisplayProps) {
  const [copied, setCopied] = useState(false);

  const normalized = code.toUpperCase();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(normalized);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleShareWhatsApp = () => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const text = `¡Sumate a ${roomName ?? "nuestra sala"} en Squad Futbolera! Código: ${normalized} · ${origin}/rooms/${normalized}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      className={cn(
        "rounded-2xl border border-turf-500/30 bg-gradient-to-br from-slate-900/90 via-slate-900/75 to-turf-500/10 p-4",
        className,
      )}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-turf-400">
        Código de sala
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {normalized.split("").map((char, idx) => (
            <span
              key={`${char}-${idx}`}
              className="flex h-12 w-10 sm:h-14 sm:w-12 items-center justify-center rounded-xl border border-slate-700/80 bg-pitch-void font-display text-3xl sm:text-4xl font-extrabold text-white shadow-inner tabular-nums"
            >
              {char}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 text-xs font-semibold text-slate-100 transition hover:border-turf-500/50 hover:text-turf-400 active:scale-95"
          >
            {copied ? <Check className="h-4 w-4 text-turf-400" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? "Copiado" : "Copiar"}</span>
          </button>
          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-turf-500 px-3.5 text-xs font-bold text-pitch-void transition hover:bg-turf-400 active:scale-95"
          >
            <Share2 className="h-4 w-4" />
            <span>Invitar</span>
          </button>
        </div>
      </div>
    </div>
  );
}
