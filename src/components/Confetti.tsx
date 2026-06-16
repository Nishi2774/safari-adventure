import { useMemo } from "react";

const COLORS = ["#f59e0b", "#10b981", "#ef4444", "#3b82f6", "#a855f7", "#ec4899"];

export function Confetti({ count = 80 }: { count?: number }) {
  const bits = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 1.5,
        dur: 2 + Math.random() * 2.5,
        color: COLORS[i % COLORS.length],
        size: 8 + Math.random() * 8,
        rot: Math.random() * 360,
      })),
    [count],
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {bits.map((b) => (
        <span
          key={b.id}
          style={{
            position: "absolute",
            left: `${b.left}%`,
            top: 0,
            width: b.size,
            height: b.size * 0.4,
            background: b.color,
            transform: `rotate(${b.rot}deg)`,
            animation: `confetti-fall ${b.dur}s linear ${b.delay}s forwards`,
            borderRadius: 2,
          }}
        />
      ))}
    </div>
  );
}
