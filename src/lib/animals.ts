export type Category = "safari" | "jungle" | "farm" | "ocean";

export interface Animal {
  id: string;
  name: string;
  emoji: string;
  sound: string; // text to speak
  category: Category;
  color: string; // tailwind bg class via inline style
}

export const ANIMALS: Animal[] = [
  // Safari
  { id: "lion", name: "Lion", emoji: "🦁", sound: "Roar!", category: "safari", color: "#f4b400" },
  { id: "elephant", name: "Elephant", emoji: "🐘", sound: "Trumpet!", category: "safari", color: "#9aa5b1" },
  { id: "giraffe", name: "Giraffe", emoji: "🦒", sound: "Hummm!", category: "safari", color: "#f6c453" },
  { id: "zebra", name: "Zebra", emoji: "🦓", sound: "Neigh!", category: "safari", color: "#e0e0e0" },
  { id: "rhino", name: "Rhino", emoji: "🦏", sound: "Snort!", category: "safari", color: "#a3a3a3" },
  { id: "hippo", name: "Hippo", emoji: "🦛", sound: "Grunt!", category: "safari", color: "#b48ead" },
  // Jungle
  { id: "monkey", name: "Monkey", emoji: "🐵", sound: "Ooh ooh ah ah!", category: "jungle", color: "#c08457" },
  { id: "tiger", name: "Tiger", emoji: "🐯", sound: "Growl!", category: "jungle", color: "#f4a261" },
  { id: "snake", name: "Snake", emoji: "🐍", sound: "Hiss!", category: "jungle", color: "#86bb6a" },
  { id: "parrot", name: "Parrot", emoji: "🦜", sound: "Squawk!", category: "jungle", color: "#e63946" },
  { id: "frog", name: "Frog", emoji: "🐸", sound: "Ribbit!", category: "jungle", color: "#7ec850" },
  { id: "panda", name: "Panda", emoji: "🐼", sound: "Munch!", category: "jungle", color: "#ffffff" },
  // Farm
  { id: "cow", name: "Cow", emoji: "🐮", sound: "Moo!", category: "farm", color: "#fef3c7" },
  { id: "pig", name: "Pig", emoji: "🐷", sound: "Oink!", category: "farm", color: "#f9a8d4" },
  { id: "sheep", name: "Sheep", emoji: "🐑", sound: "Baa!", category: "farm", color: "#f3f4f6" },
  { id: "chicken", name: "Chicken", emoji: "🐔", sound: "Cluck cluck!", category: "farm", color: "#fde68a" },
  { id: "horse", name: "Horse", emoji: "🐴", sound: "Neigh!", category: "farm", color: "#c08457" },
  { id: "duck", name: "Duck", emoji: "🦆", sound: "Quack!", category: "farm", color: "#fbbf24" },
  // Ocean
  { id: "whale", name: "Whale", emoji: "🐳", sound: "Whoosh!", category: "ocean", color: "#60a5fa" },
  { id: "fish", name: "Fish", emoji: "🐟", sound: "Bloop!", category: "ocean", color: "#38bdf8" },
  { id: "octopus", name: "Octopus", emoji: "🐙", sound: "Glub!", category: "ocean", color: "#f472b6" },
  { id: "crab", name: "Crab", emoji: "🦀", sound: "Click!", category: "ocean", color: "#ef4444" },
  { id: "dolphin", name: "Dolphin", emoji: "🐬", sound: "Eee eee!", category: "ocean", color: "#7dd3fc" },
  { id: "shark", name: "Shark", emoji: "🦈", sound: "Chomp!", category: "ocean", color: "#94a3b8" },
];

export const byId = (id: string) => ANIMALS.find((a) => a.id === id);
export const byCategory = (c: Category) => ANIMALS.filter((a) => a.category === c);

export const CATEGORIES: { id: Category; label: string; emoji: string; color: string }[] = [
  { id: "safari", label: "Safari", emoji: "🦁", color: "var(--sunshine)" },
  { id: "jungle", label: "Jungle", emoji: "🐵", color: "var(--jungle)" },
  { id: "farm", label: "Farm", emoji: "🐮", color: "var(--coral)" },
  { id: "ocean", label: "Ocean", emoji: "🐳", color: "var(--sky)" },
];
