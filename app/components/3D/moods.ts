export type Mood = "hello" | "productive" | "playing" | "sleepy";

/** The order is the order of the slideshow. The first one is the default. */
export const MOODS: { id: Mood; label: string }[] = [
  { id: "hello", label: "Hello" },
  { id: "productive", label: "Productive" },
  { id: "playing", label: "Playing" },
  { id: "sleepy", label: "Sleepy" },
];

/** How long each scene stays up. */
export const MOOD_SECONDS = 5;

export function nextMood(m: Mood): Mood {
  return MOODS[(MOODS.findIndex((x) => x.id === m) + 1) % MOODS.length].id;
}
