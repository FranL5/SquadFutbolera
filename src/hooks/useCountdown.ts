"use client";

import { useEffect, useState } from "react";

export function useCountdown(initialSeconds: number, active = true) {
  const [remaining, setRemaining] = useState(initialSeconds);

  useEffect(() => {
    setRemaining(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (!active || remaining <= 0) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [active, remaining]);

  const progress = initialSeconds > 0 ? Math.max(0, Math.min(1, remaining / initialSeconds)) : 0;

  return {
    remaining,
    progress,
    isCritical: remaining > 0 && remaining <= 5,
    reset: () => setRemaining(initialSeconds),
  };
}
