import { ACCENT, LAYERS } from "./layers";

/**
 * Flat SVG version of the 3D stack. Shown while the 3D chunk loads, when the
 * browser has no WebGL, and when the visitor prefers reduced motion on a
 * low-power device. Same layout as the 3D scene, so there's no jump when it swaps.
 */
export default function StackFallback({ hovered = null }: { hovered?: number | null }) {
  const cx = 250;
  const w = 170; // half width of a slab's top face
  const h = 85; // half height of a slab's top face
  const t = 12; // slab thickness
  const gap = 78;

  return (
    <svg viewBox="0 0 500 520" className="h-full w-full" aria-hidden>
      {[...LAYERS].reverse().map((layer, ri) => {
        const i = LAYERS.length - 1 - ri;
        const cy = 140 + i * gap - (hovered === i ? 14 : 0);
        const top = `${cx},${cy - h} ${cx + w},${cy} ${cx},${cy + h} ${cx - w},${cy}`;
        const left = `${cx - w},${cy} ${cx},${cy + h} ${cx},${cy + h + t} ${cx - w},${cy + t}`;
        const right = `${cx + w},${cy} ${cx},${cy + h} ${cx},${cy + h + t} ${cx + w},${cy + t}`;
        return (
          <g key={layer.id}>
            <polygon points={left} className="fill-neutral-200 dark:fill-neutral-950" />
            <polygon points={right} className="fill-neutral-300 dark:fill-black" />
            <polygon
              points={top}
              className="fill-white stroke-neutral-200 dark:fill-neutral-800 dark:stroke-neutral-700"
              strokeWidth={1}
            />
            <line
              x1={cx - w * 0.45}
              y1={cy - h * 0.05}
              x2={cx + w * 0.45}
              y2={cy + h * 0.05}
              stroke={ACCENT}
              strokeWidth={hovered === i ? 5 : 3}
              strokeLinecap="round"
              opacity={hovered === i ? 1 : 0.7}
              transform={`rotate(26 ${cx} ${cy})`}
            />
          </g>
        );
      })}
    </svg>
  );
}
