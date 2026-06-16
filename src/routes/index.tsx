import { createFileRoute, Link } from "@tanstack/react-router";
import { Monkey } from "@/components/Monkey";
import { AppShell } from "@/components/AppShell";
import { CATEGORIES } from "@/lib/animals";
import { useSaveState } from "@/lib/storage";
import { speak } from "@/lib/sound";
import { useEffect } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Animal Safari Adventure" },
      { name: "description", content: "A playful animal adventure for kids ages 3-5. Tap, learn, and collect cute animal stickers." },
      { property: "og:title", content: "Animal Safari Adventure" },
      { property: "og:description", content: "A playful animal adventure for kids ages 3-5." },
    ],
  }),
  component: Home,
});

const TILES = [
  { to: "/safari", label: "Safari Loop", emoji: "🦁", color: "var(--sunshine)" },
  { to: "/bubbles", label: "Pop Bubbles", emoji: "🫧", color: "var(--sky)" },
  { to: "/camera", label: "Animal Hunt", emoji: "📷", color: "var(--coral)" },
  { to: "/book", label: "My Book", emoji: "📖", color: "var(--grape)" },
] as const;

function Home() {
  const s = useSaveState();
  useEffect(() => {
    const t = setTimeout(() => speak("Let's find animals!"), 600);
    return () => clearTimeout(t);
  }, []);
  return (
    <AppShell>
      <section className="mx-auto flex max-w-3xl flex-col items-center gap-6 pt-4">
        <Monkey size={140} mood="wave" message="Let's find animals!" />

        <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-4">
          {TILES.map((t) => (
            <Link
              key={t.to}
              to={t.to}
              className="flex aspect-square flex-col items-center justify-center gap-2 rounded-3xl p-4 text-center shadow-xl ring-4 ring-white/60 transition active:scale-95"
              style={{ background: t.color }}
            >
              <div style={{ fontSize: 64, lineHeight: 1 }}>{t.emoji}</div>
              <div className="text-lg font-extrabold text-foreground">{t.label}</div>
            </Link>
          ))}
        </div>

        <div className="mt-2 w-full rounded-3xl bg-white/80 p-4 shadow-lg">
          <h2 className="mb-3 text-center text-xl font-extrabold">Pick an Adventure</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {CATEGORIES.map((c) => (
              <Link
                key={c.id}
                to="/animals/$category"
                params={{ category: c.id }}
                className="flex flex-col items-center gap-1 rounded-2xl p-3 text-center shadow-md active:scale-95"
                style={{ background: c.color }}
              >
                <div className="text-4xl">{c.emoji}</div>
                <div className="font-extrabold">{c.label}</div>
              </Link>
            ))}
          </div>
        </div>

        <div className="flex w-full justify-around rounded-3xl bg-white/80 p-4 text-center shadow-lg">
          <Stat emoji="⭐" label="Stars" value={s.stars} />
          <Stat emoji="🏅" label="Badges" value={s.badges.length} />
          <Stat emoji="🐾" label="Stickers" value={s.stickers.length} />
        </div>
      </section>
    </AppShell>
  );
}

function Stat({ emoji, label, value }: { emoji: string; label: string; value: number }) {
  return (
    <div className="flex flex-col items-center">
      <div className="text-3xl">{emoji}</div>
      <div className="text-2xl font-extrabold">{value}</div>
      <div className="text-sm font-bold text-muted-foreground">{label}</div>
    </div>
  );
}
