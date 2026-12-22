import type { ReactNode } from "react";
import { TopBroadcastBar } from "./TopBroadcastBar";
import { BottomNav, DesktopSidebar } from "./BottomNav";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <TopBroadcastBar />
      <div className="mx-auto flex w-full max-w-6xl flex-1 gap-6 px-4 pb-24 pt-5 lg:pb-12 lg:pt-7">
        <DesktopSidebar />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
      <BottomNav />
    </div>
  );
}
