import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { ANIMALS, CATEGORIES, byCategory } from "@/lib/animals";
import { useSaveState } from "@/lib/storage";
import { Monkey } from "@/components/Monkey";

const EMOJI_FALLBACK: Record<string, string> = {
  dog: "🐶", cat: "🐱", bird: "🐦", rabbit: "🐰", squirrel: "🐿️", bear: "🐻",
};

export const Route = createFileRoute("/book")({
  head: () => ({
    meta: [
      { title: "My Animal Book" },
      { name: "description", content: "Your collection of animal stickers and badges." },
    ],
  }),
  component: Book,
});

function Book() {
  const s = useSaveState();
  return (
    <AppShell title="My Book 📖">
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="flex items-center justify-around rounded-3xl bg-white/80 p-4 text-center shadow-lg">
          <Stat emoji="⭐" big={s.stars} label="Stars" />
          <Stat emoji="🏅" big={s.badges.length} label="Badges" />
          <Stat emoji="🐾" big={s.stickers.length} label="Stickers" />
        </div>

        {s.badges.length > 0 && (
          <Section title="My Badges 🏅">
            <div className="flex flex-wrap gap-3">
              {s.badges.map((b) => (
                <div
                  key={b}
                  className="flex flex-col items-center gap-1 rounded-2xl bg-[var(--sunshine)] p-4 shadow-md"
                >
                  <div className="text-5xl">🏅</div>
                  <div className="font-extrabold capitalize">{b} Badge</div>
                </div>
              ))}
            </div>
          </Section>
        )}

        {CATEGORIES.map((c) => {
          const cats = byCategory(c.id);
          const have = cats.filter((a) => s.stickers.includes(a.id));
          if (have.length === 0) return null;
          return (
            <Section key={c.id} title={`${c.emoji} ${c.label}`}>
              <Grid ids={have.map((a) => a.id)} />
            </Section>
          );
        })}

        {/* Hunt animals (dog/cat/bird) not in catalog */}
        {(() => {
          const inCatalog = new Set(ANIMALS.map((a) => a.id));
          const extras = s.stickers.filter((id) => !inCatalog.has(id));
          if (!extras.length) return null;
          return (
            <Section title="📷 From Camera Hunt">
              <div className="flex flex-wrap gap-3">
                {extras.map((id) => (
                  <Sticker key={id} id={id} emoji={EMOJI_FALLBACK[id] || "🐾"} name={id} />
                ))}
              </div>
            </Section>
          );
        })()}

        {s.stickers.length === 0 && (
          <div className="flex flex-col items-center gap-4 rounded-3xl bg-white/80 p-8 text-center shadow-lg">
            <Monkey size={120} message="Let's go find some animals!" />
            <Link to="/safari" className="rounded-full bg-[var(--coral)] px-8 py-4 text-xl font-extrabold text-white shadow-lg active:scale-95">
              Start Safari 🦁
            </Link>
          </div>
        )}
      </div>
    </AppShell>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl bg-white/80 p-4 shadow-lg">
      <h2 className="mb-3 text-xl font-extrabold">{title}</h2>
      {children}
    </div>
  );
}

function Grid({ ids }: { ids: string[] }) {
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
      {ids.map((id) => {
        const a = ANIMALS.find((x) => x.id === id);
        if (!a) return null;
        return <Sticker key={id} id={id} emoji={a.emoji} name={a.name} bg={a.color} />;
      })}
    </div>
  );
}

function Sticker({ id, emoji, name, bg }: { id: string; emoji: string; name: string; bg?: string }) {
  return (
    <div
      className="flex aspect-square flex-col items-center justify-center gap-1 rounded-2xl p-2 text-center shadow-md ring-2 ring-white"
      style={{ background: bg || "var(--sunshine)" }}
    >
      <div style={{ fontSize: 48, lineHeight: 1 }}>{emoji}</div>
      <div className="text-sm font-extrabold capitalize">{name}</div>
    </div>
  );
}

function Stat({ emoji, big, label }: { emoji: string; big: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="text-3xl">{emoji}</div>
      <div className="text-2xl font-extrabold">{big}</div>
      <div className="text-sm font-bold text-muted-foreground">{label}</div>
    </div>
  );
}
