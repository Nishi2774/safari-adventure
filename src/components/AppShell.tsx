import { Link } from "@tanstack/react-router";
import { useSaveState } from "@/lib/storage";
import type { ReactNode } from "react";

export function AppShell({ children, title }: { children: ReactNode; title?: string }) {
  const s = useSaveState();
  return (
    <div className="min-h-screen w-full">
      <header className="sticky top-0 z-40 flex items-center justify-between gap-2 px-4 py-3 backdrop-blur-md">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-lg font-extrabold text-foreground shadow-md active:scale-95"
        >
          <span className="text-2xl">🏠</span>
          <span className="hidden sm:inline">Home</span>
        </Link>
        {title && (
          <h1 className="rounded-full bg-white/80 px-4 py-2 text-lg font-extrabold shadow-md">
            {title}
          </h1>
        )}
        <Link
          to="/book"
          className="flex items-center gap-2 rounded-full bg-[var(--sunshine)] px-4 py-2 text-lg font-extrabold text-foreground shadow-md active:scale-95"
        >
          <span className="text-2xl">⭐</span>
          <span>{s.stars}</span>
        </Link>
      </header>
      <main className="px-4 pb-10">{children}</main>
    </div>
  );
}
