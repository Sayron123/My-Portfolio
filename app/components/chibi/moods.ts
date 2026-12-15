export type Mood = "sleepy" | "productive" | "playing";

export const MOODS: { id: Mood; label: string }[] = [
  { id: "sleepy", label: "Sleepy" },
  { id: "productive", label: "Productive" },
  { id: "playing", label: "Playing" },
];
