import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { ANIMALS } from "@/lib/animals";
import { pop, speak, sparkle } from "@/lib/sound";
import { addStars } from "@/lib/storage";
import { useEffect, useRef, useState } from "react";

export const Route = createFileRoute("/bubbles")({
  head: () => ({
    meta: [
      { title: "Pop the Bubbles · Animal Game" },
      { name: "description", content: "Tap floating bubbles to pop them and hear animal sounds." },
    ],
  }),
  component: Bubbles,
});

interface Bubble {
  id: number;
  animal: (typeof ANIMALS)[number];
  left: number; // %
  size: number;
  dur: number;
  delay: number;
}

interface Star {
  id: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
}

let nextId = 1;

function makeBubble(): Bubble {
  return {
    id: nextId++,
    animal: ANIMALS[Math.floor(Math.random() * ANIMALS.length)],
    left: 5 + Math.random() * 85,
    size: 90 + Math.random() * 70,
    dur: 6 + Math.random() * 5,
    delay: 0,
  };
}

function Bubbles() {
  const [bubbles, setBubbles] = useState<Bubble[]>(() =>
    Array.from({ length: 6 }, makeBubble),
  );
  const [score, setScore] = useState(0);
  const [stars, setStars] = useState<Star[]>([]);
  const areaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setInterval(() => {
      setBubbles((b) => [...b.slice(-15), makeBubble()]);
    }, 1500);
    return () => clearInterval(id);
  }, []);

  function popBubble(b: Bubble, e: React.MouseEvent | React.TouchEvent) {
    pop();
    speak(b.animal.sound, { pitch: 1.6 });
    setScore((s) => s + 1);
    addStars(1);

    const rect = areaRef.current?.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0]?.clientX ?? 0 : (e as React.MouseEvent).clientX;
    const clientY = "touches" in e ? e.touches[0]?.clientY ?? 0 : (e as React.MouseEvent).clientY;
    const x = clientX - (rect?.left ?? 0);
    const y = clientY - (rect?.top ?? 0);
    const newStars: Star[] = Array.from({ length: 6 }).map((_, i) => ({
      id: nextId++,
      x,
      y,
      tx: Math.cos((i / 6) * Math.PI * 2) * 80,
      ty: Math.sin((i / 6) * Math.PI * 2) * 80 - 30,
    }));
    setStars((s) => [...s, ...newStars]);
    setTimeout(() => setStars((s) => s.filter((st) => !newStars.includes(st))), 800);
    sparkle();
    setBubbles((bs) => bs.filter((x) => x.id !== b.id));
  }

  return (
    <AppShell title="Pop Bubbles">
      <div className="mx-auto max-w-3xl">
        <div className="mb-3 flex items-center justify-center gap-3">
          <div className="rounded-full bg-white/80 px-6 py-3 text-2xl font-extrabold shadow">
            Score: {score} 🫧
          </div>
        </div>
        <div
          ref={areaRef}
          className="relative h-[70vh] overflow-hidden rounded-3xl shadow-inner"
          style={{
            background:
              "linear-gradient(180deg, oklch(0.85 0.12 230), oklch(0.78 0.15 200))",
          }}
        >
          {bubbles.map((b) => (
            <button
              key={b.id}
              onPointerDown={(e) => popBubble(b, e as any)}
              className="absolute flex items-center justify-center rounded-full active:scale-90"
              style={{
                left: `${b.left}%`,
                bottom: 0,
                width: b.size,
                height: b.size,
                fontSize: b.size * 0.55,
                background:
                  "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9), rgba(255,255,255,0.25) 60%, rgba(255,255,255,0.05))",
                boxShadow: "inset 0 0 20px rgba(255,255,255,0.6), 0 4px 12px rgba(0,0,0,0.15)",
                animation: `float-up ${b.dur}s linear forwards`,
              }}
            >
              <span style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.2))" }}>
                {b.animal.emoji}
              </span>
            </button>
          ))}
          {stars.map((s) => (
            <span
              key={s.id}
              style={{
                position: "absolute",
                left: s.x,
                top: s.y,
                ["--tx" as any]: `${s.tx}px`,
                ["--ty" as any]: `${s.ty}px`,
                animation: "star-burst 0.8s ease-out forwards",
                fontSize: 28,
                pointerEvents: "none",
              }}
            >
              ⭐
            </span>
          ))}
        </div>
        <p className="mt-3 text-center text-lg font-bold text-foreground/80">
          Tap the bubbles! 👆
        </p>
      </div>
    </AppShell>
  );
}
