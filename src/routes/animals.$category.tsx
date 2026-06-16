import { createFileRoute, notFound, useRouter } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { byCategory, CATEGORIES, type Category } from "@/lib/animals";
import { Monkey } from "@/components/Monkey";
import { addSticker, useSaveState } from "@/lib/storage";
import { pop, sparkle, speak } from "@/lib/sound";
import { useState } from "react";

export const Route = createFileRoute("/animals/$category")({
  head: ({ params }) => ({
    meta: [
      { title: `${cap(params.category)} Animals · Safari Adventure` },
      { name: "description", content: `Meet ${params.category} animals: tap to hear their sounds and collect stickers.` },
    ],
  }),
  loader: ({ params }) => {
    const cat = CATEGORIES.find((c) => c.id === params.category);
    if (!cat) throw notFound();
    return { cat };
  },
  notFoundComponent: () => {
    const router = useRouter();
    return (
      <AppShell title="Not found">
        <div className="flex flex-col items-center gap-4 pt-10">
          <Monkey message="That adventure isn't here!" />
          <button onClick={() => router.navigate({ to: "/" })} className="rounded-full bg-[var(--coral)] px-6 py-3 text-xl font-extrabold text-white shadow-lg">Home</button>
        </div>
      </AppShell>
    );
  },
  errorComponent: ({ reset }) => {
    const router = useRouter();
    return (
      <AppShell title="Oops">
        <div className="flex flex-col items-center gap-4 pt-10">
          <Monkey message="Something went wrong!" />
          <button onClick={() => { router.invalidate(); reset(); }} className="rounded-full bg-[var(--coral)] px-6 py-3 text-xl font-extrabold text-white shadow-lg">Try again</button>
        </div>
      </AppShell>
    );
  },
  component: CategoryPage,
});

function cap(s: string) { return s[0].toUpperCase() + s.slice(1); }

function CategoryPage() {
  const { cat } = Route.useLoaderData();
  const category = cat.id as Category;
  const animals = byCategory(category);
  const save = useSaveState();
  const [active, setActive] = useState<string | null>(null);

  function tap(id: string) {
    const a = animals.find((x) => x.id === id)!;
    setActive(id);
    pop();
    speak(`${a.name}! ${a.sound}`, { pitch: 1.5 });
    sparkle();
    addSticker(id);
    setTimeout(() => setActive((v) => (v === id ? null : v)), 1500);
  }

  return (
    <AppShell title={`${cat.emoji} ${cat.label}`}>
      <div className="mx-auto max-w-3xl">
        <div className="mb-4 flex flex-col items-center gap-3">
          <Monkey size={90} message={`Tap a ${cat.label.toLowerCase()} animal!`} />
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {animals.map((a) => {
            const got = save.stickers.includes(a.id);
            const isActive = active === a.id;
            return (
              <button
                key={a.id}
                onClick={() => tap(a.id)}
                className={`relative flex aspect-square flex-col items-center justify-center gap-2 rounded-3xl p-3 text-center shadow-xl ring-4 ring-white/70 active:scale-95 ${isActive ? "animate-pulse-big" : ""}`}
                style={{ background: a.color }}
              >
                <div style={{ fontSize: 80, lineHeight: 1 }}>{a.emoji}</div>
                <div className="text-lg font-extrabold">{a.name}</div>
                {got && <div className="absolute right-2 top-2 text-2xl">⭐</div>}
                {isActive && (
                  <div className="absolute -bottom-3 rounded-full bg-white px-3 py-1 text-sm font-extrabold shadow-md">
                    {a.sound}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
