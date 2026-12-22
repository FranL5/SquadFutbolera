import { Gavel, Map, Radar, ShieldAlert, Target } from "lucide-react";
import type { GameSlug } from "@/modules/games/types";

export function GameIcon({
  slug,
  className = "h-5 w-5",
}: {
  slug: GameSlug;
  className?: string;
}) {
  switch (slug) {
    case "impostor":
      return <ShieldAlert className={className} />;
    case "approx":
      return <Target className={className} />;
    case "conquest":
      return <Map className={className} />;
    case "auction":
      return <Gavel className={className} />;
    case "penca":
      return <Radar className={className} />;
  }
}
