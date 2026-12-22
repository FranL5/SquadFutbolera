"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarClock, Home, Trophy, User, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Hub", icon: Home },
  { href: "/rooms", label: "Salas", icon: Users },
  { href: "/daily", label: "Diario", icon: CalendarClock },
  { href: "/leaderboard", label: "Ranking", icon: Trophy },
  { href: "/profile", label: "Perfil", icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-stadium-line bg-pitch-void/92 backdrop-blur-xl lg:hidden pb-safe"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 px-2 pt-2">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-semibold transition",
                isActive
                  ? "text-turf-400"
                  : "text-slate-400 hover:text-slate-200",
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-11 items-center justify-center rounded-full transition",
                  isActive ? "bg-turf-500/15" : "bg-transparent",
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function DesktopSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex lg:w-56 lg:shrink-0 lg:flex-col lg:gap-2">
      <div className="sticky top-24 space-y-1.5 rounded-2xl border border-stadium-line bg-stadium-card/70 p-2.5 backdrop-blur-md">
        <p className="px-3 pb-1 pt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
          Menú principal
        </p>
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-semibold transition",
                isActive
                  ? "bg-turf-500/15 text-turf-400 border border-turf-500/30"
                  : "text-slate-400 border border-transparent hover:bg-slate-800/60 hover:text-slate-100",
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
