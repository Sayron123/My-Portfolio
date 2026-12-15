// The four layers of the hero "stack". Top to bottom, the same order as the 3D model.
// Each one is a part of the work I do, from the screen down to the hardware.
export const LAYERS = [
  { id: "interface", label: "Interface", detail: "Next.js · React · Tailwind" },
  { id: "api", label: "API", detail: "FastAPI · REST · JWT" },
  { id: "data", label: "Data", detail: "Supabase · MongoDB · R2" },
  { id: "hardware", label: "Hardware", detail: "C++ · Arduino · IoT" },
] as const;

export type LayerIndex = 0 | 1 | 2 | 3;

export const ACCENT = "#2F6BFF";
