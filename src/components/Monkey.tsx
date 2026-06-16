interface Props {
  size?: number;
  mood?: "happy" | "wave" | "dance" | "think";
  message?: string;
}
export function Monkey({ size = 120, mood = "happy", message }: Props) {
  const anim =
    mood === "dance"
      ? "animate-dance"
      : mood === "wave"
        ? "animate-wiggle"
        : "animate-bounce-soft";
  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className={anim}
        style={{ fontSize: size, lineHeight: 1, filter: "drop-shadow(0 8px 12px rgba(0,0,0,0.15))" }}
        aria-hidden
      >
        🐵
      </div>
      {message && (
        <div className="relative max-w-xs rounded-3xl bg-white px-5 py-3 text-center text-lg font-bold text-foreground shadow-lg">
          {message}
          <div className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 bg-white" />
        </div>
      )}
    </div>
  );
}
