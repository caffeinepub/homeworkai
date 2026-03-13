import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";

interface AppShellProps {
  children: ReactNode;
  showNav?: boolean;
}

export function AppShell({ children, showNav = true }: AppShellProps) {
  return (
    <div className="flex justify-center min-h-screen bg-background">
      <div className="w-full max-w-[420px] relative flex flex-col min-h-screen">
        <main className={`flex-1 ${showNav ? "pb-20" : ""}`}>{children}</main>
        {showNav && <BottomNav />}
      </div>
    </div>
  );
}
