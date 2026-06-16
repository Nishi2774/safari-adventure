import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Monkey } from "@/components/Monkey";
import { Confetti } from "@/components/Confetti";
import { ANIMALS, byCategory } from "@/lib/animals";
import { speak, sparkle, fanfare, pop } from "@/lib/sound";
import { addBadge, addSticker } from "@/lib/storage";
import { useEffect, useMemo, useState } from "react";

export const Route = createFileRoute("/safari")({
  head: () => ({
    meta: [
      { title: "Animal Sound Safari · 5 Minute Adventure" },
      { name: "description", content: "A 5-minute animal sound adventure for ages 3-5. Tap animals, hear sounds, earn a Safari Badge." },
    ],
  }),
  component: Safari,
});

type Step =
  | { kind: "welcome" }
  | { kind: "tap"; index: number }
  | { kind: "match" }
  | { kind: "reward" }
  | { kind: "summary" };

function Safari() {
  const safariAnimals = useMemo(() => byCategory("safari").slice(0, 4), []);
  const [step, setStep] = useState<Step>({ kind: "welcome" });
  const [found, setFound] = useState<string[]>([]);

  useEffect(() => {
    if (step.kind === "welcome") speak("Welcome explorer! Let's find animals!");
  }, [step.kind]);

  function next() {
    if (step.kind === "welcome") return setStep({ kind: "tap", index: 0 });
    if (step.kind === "tap") {
      if (step.index + 1 < safariAnimals.length) return setStep({ kind: "tap", index: step.index + 1 });
      return setStep({ kind: "match" });
    }
    if (step.kind === "match") return setStep({ kind: "reward" });
    if (step.kind === "reward") return setStep({ kind: "summary" });
  }

  return (
    <AppShell title="Safari">
      <div className="mx-auto max-w-2xl pt-2">
        {step.kind === "welcome" && (
          <div className="flex flex-col items-center gap-6 pt-6">
            <Monkey size={160} mood="wave" message="Let's find animals!" />
            <button
              onClick={() => { pop(); next(); }}
              className="rounded-full bg-[var(--coral)] px-10 py-5 text-2xl font-extrabold text-white shadow-xl active:scale-95"
            >
              Start ▶
            </button>
          </div>
        )}

        {step.kind === "tap" && (
          <TapAnimal
            animal={safariAnimals[step.index]}
            count={`${step.index + 1} / ${safariAnimals.length}`}
            onDone={() => {
              setFound((f) => Array.from(new Set([...f, safariAnimals[step.index].id])));
              addSticker(safariAnimals[step.index].id);
              next();
            }}
          />
        )}

        {step.kind === "match" && (
          <Match animals={safariAnimals} onDone={next} />
        )}

        {step.kind === "reward" && <Reward onDone={() => { addBadge("safari"); next(); }} />}

        {step.kind === "summary" && <Summary found={found.length || safariAnimals.length} />}
      </div>
    </AppShell>
  );
}

function TapAnimal({
  animal,
  count,
  onDone,
}: {
  animal: (typeof ANIMALS)[number];
  count: string;
  onDone: () => void;
}) {
  const [tapped, setTapped] = useState(false);
  function onTap() {
    setTapped(true);
    pop();
    speak(animal.sound, { pitch: 1.5 });
    sparkle();
    setTimeout(onDone, 1600);
  }
  return (
    <div className="flex flex-col items-center gap-6 pt-6">
      <div className="rounded-full bg-white/80 px-4 py-2 font-extrabold shadow">{count}</div>
      <Monkey size={90} message={`Tap the ${animal.name}!`} />
      <button
        onClick={onTap}
        disabled={tapped}
        className="flex h-64 w-64 items-center justify-center rounded-full shadow-2xl ring-8 ring-white/70 transition active:scale-95 animate-pulse-big"
        style={{ background: animal.color, fontSize: 160, lineHeight: 1 }}
      >
        {animal.emoji}
      </button>
      {tapped && (
        <div className="rounded-full bg-white px-6 py-3 text-2xl font-extrabold shadow-lg">
          {animal.sound} 🎉
        </div>
      )}
    </div>
  );
}

function Match({
  animals,
  onDone,
}: {
  animals: (typeof ANIMALS)[number][];
  onDone: () => void;
}) {
  const target = useMemo(() => animals[Math.floor(Math.random() * animals.length)], [animals]);
  const [done, setDone] = useState(false);
  const [wrong, setWrong] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => speak(`Find the ${target.name}!`), 200);
    return () => clearTimeout(t);
  }, [target]);

  function choose(id: string) {
    if (id === target.id) {
      setDone(true);
      sparkle();
      speak("Yes! Great job!");
      setTimeout(onDone, 1400);
    } else {
      setWrong(id);
      pop();
      setTimeout(() => setWrong(null), 600);
    }
  }

  return (
    <div className="flex flex-col items-center gap-6 pt-4">
      <Monkey size={80} message={`Find the ${target.name}!`} />
      <div className="text-7xl">{target.emoji ? "🔊" : ""}</div>
      <div className="grid grid-cols-2 gap-4">
        {animals.map((a) => (
          <button
            key={a.id}
            onClick={() => choose(a.id)}
            disabled={done}
            className={`flex h-36 w-36 items-center justify-center rounded-3xl shadow-xl ring-4 ring-white/70 transition active:scale-95 ${wrong === a.id ? "animate-wiggle" : ""}`}
            style={{ background: a.color, fontSize: 90, lineHeight: 1 }}
          >
            {a.emoji}
          </button>
        ))}
      </div>
    </div>
  );
}

function Reward({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    fanfare();
    speak("You earned the Safari Badge!");
    const t = setTimeout(onDone, 3500);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <>
      <Confetti count={120} />
      <div className="flex flex-col items-center gap-6 pt-10">
        <div className="animate-pulse-big text-9xl drop-shadow-xl">🏅</div>
        <div className="rounded-full bg-[var(--sunshine)] px-6 py-3 text-3xl font-extrabold shadow-lg">
          Safari Badge!
        </div>
        <Monkey size={140} mood="dance" message="You did it!" />
      </div>
    </>
  );
}

function Summary({ found }: { found: number }) {
  return (
    <div className="flex flex-col items-center gap-5 pt-6">
      <Monkey size={120} mood="wave" message={`Great job! You found ${found} animals today.`} />
      <div className="grid grid-cols-3 gap-4 text-center">
        <Card emoji="🏅" big="1" label="Badge" />
        <Card emoji="⭐" big={`${found * 3 + 5}`} label="Stars" />
        <Card emoji="🐾" big={`${found}`} label="Stickers" />
      </div>
      <p className="max-w-sm rounded-2xl bg-white/80 p-4 text-center text-lg font-bold shadow-md">
        Come back tomorrow for a new adventure! 🌅
      </p>
      <div className="flex gap-3">
        <Link
          to="/bubbles"
          className="rounded-full bg-[var(--sky)] px-6 py-4 text-xl font-extrabold shadow-lg active:scale-95"
        >
          Pop Bubbles 🫧
        </Link>
        <Link
          to="/"
          className="rounded-full bg-[var(--jungle)] px-6 py-4 text-xl font-extrabold text-white shadow-lg active:scale-95"
        >
          Home 🏠
        </Link>
      </div>
    </div>
  );
}

function Card({ emoji, big, label }: { emoji: string; big: string; label: string }) {
  return (
    <div className="rounded-3xl bg-white p-4 shadow-lg">
      <div className="text-4xl">{emoji}</div>
      <div className="text-3xl font-extrabold">{big}</div>
      <div className="text-sm font-bold text-muted-foreground">{label}</div>
    </div>
  );
}
