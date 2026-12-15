"use client";

import dynamic from "next/dynamic";
import { useReducedMotion, type MotionValue } from "framer-motion";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import StackFallback from "./StackFallback";
import { ACCENT, LAYERS } from "./layers";

// three.js only loads in the browser, in its own chunk, after the page is up.
const StackScene = dynamic(() => import("./StackScene"), {
  ssr: false,
  loading: () => <StackFallback />,
});

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function Hero3D({ scrollProgress }: { scrollProgress: MotionValue<number> }) {
  const { resolvedTheme } = useTheme();
  const reducedMotion = !!useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });

  const [hovered, setHovered] = useState<number | null>(null);
  // null until the browser is idle and we've checked WebGL support.
  const [device, setDevice] = useState<{ webgl: boolean; lowPower: boolean } | null>(null);
  const [active, setActive] = useState(true); // hero on screen

  useEffect(() => {
    // Wait for the browser to be idle so the 3D never blocks the first paint.
    const check = () =>
      setDevice({
        webgl: hasWebGL(),
        lowPower: window.innerWidth < 640 || (navigator.hardwareConcurrency ?? 8) <= 4,
      });
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(check);
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(check, 200);
    return () => window.clearTimeout(id);
  }, []);

  // Pause the render loop when the hero scrolls away.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Track the pointer across the whole window so the stack follows it.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const theme = resolvedTheme === "dark" ? "dark" : "light";

  return (
    <div className="relative h-full w-full">
      <div ref={wrapRef} className="absolute inset-0">
        {device?.webgl ? (
          <StackScene
            theme={theme}
            hovered={hovered}
            onHover={setHovered}
            scrollProgress={scrollProgress}
            pointer={pointer}
            reducedMotion={reducedMotion}
            active={active}
            lowPower={device.lowPower}
          />
        ) : (
          <StackFallback hovered={hovered} />
        )}
      </div>

      {/* Legend: hover a row to lift that layer, or hover the layer itself. */}
      <ul className="absolute bottom-0 left-0 flex flex-col gap-1 sm:bottom-2" aria-label="What I build, layer by layer">
        {LAYERS.map((layer, i) => (
          <li key={layer.id}>
            <button
              type="button"
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(i)}
              onBlur={() => setHovered(null)}
              className="group flex items-baseline gap-2 rounded-md px-1.5 py-0.5 text-left text-xs transition-colors sm:text-sm"
            >
              <span
                className="inline-block h-1.5 w-1.5 shrink-0 translate-y-[-1px] rounded-full transition-transform"
                style={{
                  background: hovered === i ? ACCENT : "currentColor",
                  transform: hovered === i ? "scale(1.6)" : undefined,
                }}
              />
              <span
                className={`font-medium ${
                  hovered === i ? "text-neutral-900 dark:text-white" : "text-neutral-500 dark:text-neutral-400"
                }`}
              >
                {layer.label}
              </span>
              <span
                className={`hidden font-mono text-[11px] transition-opacity sm:inline ${
                  hovered === i ? "opacity-100 text-neutral-600 dark:text-neutral-300" : "opacity-50"
                }`}
              >
                {layer.detail}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
