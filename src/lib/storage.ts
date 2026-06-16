// Simple client-side persistence for the Animal Book + stars + badges.
export type SaveState = {
  stickers: string[]; // animal ids
  badges: string[];   // badge ids
  stars: number;
};

const KEY = "safari-adventure-v1";
const empty: SaveState = { stickers: [], badges: [], stars: 0 };

export function loadState(): SaveState {
  if (typeof window === "undefined") return empty;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty;
    return { ...empty, ...JSON.parse(raw) };
  } catch {
    return empty;
  }
}

export function saveState(s: SaveState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(s));
  window.dispatchEvent(new CustomEvent("safari-save"));
}

export function addSticker(id: string) {
  const s = loadState();
  if (!s.stickers.includes(id)) s.stickers.push(id);
  s.stars += 3;
  saveState(s);
}
export function addBadge(id: string) {
  const s = loadState();
  if (!s.badges.includes(id)) s.badges.push(id);
  s.stars += 5;
  saveState(s);
}
export function addStars(n: number) {
  const s = loadState();
  s.stars += n;
  saveState(s);
}

import { useEffect, useState } from "react";
export function useSaveState(): SaveState {
  const [s, setS] = useState<SaveState>(empty);
  useEffect(() => {
    setS(loadState());
    const f = () => setS(loadState());
    window.addEventListener("safari-save", f);
    window.addEventListener("storage", f);
    return () => {
      window.removeEventListener("safari-save", f);
      window.removeEventListener("storage", f);
    };
  }, []);
  return s;
}
