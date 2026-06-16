import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Monkey } from "@/components/Monkey";
import { Confetti } from "@/components/Confetti";
import { identifyAnimal } from "@/lib/vision.functions";
import { addBadge, addStars, addSticker, useSaveState } from "@/lib/storage";
import { fanfare, speak } from "@/lib/sound";
import { useEffect, useRef, useState } from "react";

export const Route = createFileRoute("/camera")({
  head: () => ({
    meta: [
      { title: "Animal Hunt · Camera Adventure" },
      { name: "description", content: "Point the camera at real animals and let AI help you collect them." },
    ],
  }),
  component: Camera,
});

const TARGETS = ["dog", "cat", "bird"];

const EMOJI: Record<string, string> = {
  dog: "🐶", cat: "🐱", bird: "🐦", fish: "🐟", cow: "🐮", horse: "🐴",
  sheep: "🐑", pig: "🐷", chicken: "🐔", duck: "🦆", lion: "🦁", tiger: "🐯",
  elephant: "🐘", giraffe: "🦒", zebra: "🦓", monkey: "🐵", panda: "🐼",
  snake: "🐍", frog: "🐸", rabbit: "🐰", squirrel: "🐿️", bear: "🐻",
  whale: "🐳", dolphin: "🐬", octopus: "🐙", crab: "🦀", shark: "🦈", parrot: "🦜",
};

function Camera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ animal: string; emoji: string; message: string } | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const save = useSaveState();
  const foundThisHunt = save.stickers.filter((s) => TARGETS.includes(s));

  useEffect(() => {
    async function start() {
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        setStream(s);
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          await videoRef.current.play();
        }
      } catch (e: any) {
        setError(e?.message || "Camera not available");
      }
    }
    start();
    return () => {
      stream?.getTracks().forEach((t) => t.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function snap() {
    if (!videoRef.current) return;
    setBusy(true);
    setResult(null);
    try {
      const v = videoRef.current;
      const c = document.createElement("canvas");
      const w = Math.min(640, v.videoWidth || 640);
      const h = Math.round((w * (v.videoHeight || 480)) / (v.videoWidth || 640));
      c.width = w; c.height = h;
      c.getContext("2d")!.drawImage(v, 0, 0, w, h);
      const dataUrl = c.toDataURL("image/jpeg", 0.8);
      const res = await identifyAnimal({ data: { imageBase64: dataUrl } });
      if (res.found) {
        const name = res.animal.toLowerCase();
        const emoji = EMOJI[name] || res.emoji || "🐾";
        setResult({ animal: name, emoji, message: res.message });
        speak(`Great! You found a ${name}!`);
        fanfare();
        setCelebrate(true);
        addSticker(name);
        addStars(5);
        if ([...foundThisHunt, name].length >= 3) addBadge("hunt");
        setTimeout(() => setCelebrate(false), 2500);
      } else {
        setResult({ animal: "", emoji: "🤔", message: res.message || "Try again!" });
        speak("Hmm, try again!");
      }
    } catch (e: any) {
      setResult({ animal: "", emoji: "⚠️", message: "Oops, try again!" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell title="Animal Hunt">
      {celebrate && <Confetti count={80} />}
      <div className="mx-auto max-w-2xl">
        <div className="mb-3 rounded-3xl bg-white/80 p-4 text-center shadow-lg">
          <div className="text-lg font-extrabold">Find 3 animals around you!</div>
          <div className="mt-2 flex justify-center gap-3 text-3xl">
            {TARGETS.map((t) => (
              <span
                key={t}
                className={`rounded-full px-3 py-1 ${save.stickers.includes(t) ? "bg-[var(--jungle)] text-white" : "bg-muted opacity-50"}`}
              >
                {EMOJI[t]}
              </span>
            ))}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-black shadow-2xl ring-4 ring-white/70" style={{ aspectRatio: "3/4" }}>
          <video
            ref={videoRef}
            playsInline
            muted
            className="h-full w-full object-cover"
          />
          {error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/70 p-6 text-center text-white">
              <div className="text-5xl">📷</div>
              <p className="font-bold">Camera needs permission</p>
              <p className="text-sm opacity-80">{error}</p>
            </div>
          )}
          {result && (
            <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-white p-4 text-center shadow-xl">
              <div className="text-6xl">{result.emoji}</div>
              {result.animal && (
                <div className="text-2xl font-extrabold capitalize">
                  Great! You found a {result.animal}!
                </div>
              )}
              <div className="mt-1 text-base text-muted-foreground">{result.message}</div>
            </div>
          )}
        </div>

        <div className="mt-4 flex justify-center">
          <button
            onClick={snap}
            disabled={busy || !!error}
            className="flex items-center gap-3 rounded-full bg-[var(--coral)] px-10 py-5 text-2xl font-extrabold text-white shadow-xl active:scale-95 disabled:opacity-60"
          >
            {busy ? "Looking…" : "Snap! 📸"}
          </button>
        </div>

        <div className="mt-4 flex justify-center">
          <Monkey size={90} mood="happy" message={result?.animal ? "Yay! Add to your book!" : "Point at an animal!"} />
        </div>
      </div>
    </AppShell>
  );
}
