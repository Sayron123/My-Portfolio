"use client";

import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import { Gamepad2, Laptop, Moon } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { MOODS, type Mood } from "./moods";

// three.js loads only in the browser, in its own chunk, after the page is up.
const ChibiScene = dynamic(() => import("./ChibiScene"), { ssr: false, loading: () => <Loading /> });

const ICONS = { sleepy: Moon, productive: Laptop, playing: Gamepad2 } as const;

function Loading() {
  return (
    <div className="grid h-full place-items-center">
      <span className="animate-pulse text-neutral-400">drawing Say…</span>
    </div>
  );
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function Chibi() {
  const reduce = !!useReducedMotion();
  const { resolvedTheme } = useTheme();
  const [mood, setMood] = useState<Mood>("productive");
  const [device, setDevice] = useState<{ webgl: boolean; lowPower: boolean } | null>(null);
  const [onScreen, setOnScreen] = useState(true);
  const wrapRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });

  // Check WebGL once the browser is idle, so the 3D never blocks the first paint.
  useEffect(() => {
    const check = () =>
      setDevice({ webgl: hasWebGL(), lowPower: window.innerWidth < 640 || (navigator.hardwareConcurrency ?? 8) <= 4 });
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(check);
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(check, 200);
    return () => window.clearTimeout(id);
  }, []);

  // Stop rendering when the chibi is off screen.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // His head follows the pointer anywhere on the page.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const next = () => setMood((m) => MOODS[(MOODS.findIndex((x) => x.id === m) + 1) % MOODS.length].id);

  return (
    <div className="flex h-full flex-col items-center">
      <div ref={wrapRef} className="relative w-full flex-1" aria-label={`3D chibi of Sayron, ${mood}`} role="img">
        {device?.webgl ? (
          <ChibiScene
            theme={resolvedTheme === "dark" ? "dark" : "light"}
            mood={mood}
            onPick={next}
            pointer={pointer}
            reducedMotion={reduce}
            active={onScreen}
            lowPower={device.lowPower}
          />
        ) : device ? (
          <div className="grid h-full place-items-center text-neutral-400">3D needs WebGL to show.</div>
        ) : (
          <Loading />
        )}
      </div>

      <div role="radiogroup" aria-label="Mood" className="mt-2 flex items-center gap-1 sm:gap-2">
        {MOODS.map((m) => {
          const Icon = ICONS[m.id];
          const on = mood === m.id;
          return (
            <motion.button
              key={m.id}
              role="radio"
              aria-checked={on}
              onClick={() => setMood(m.id)}
              whileHover={reduce ? undefined : { y: -2, rotate: -2 }}
              whileTap={{ scale: 0.94 }}
              className={`relative flex items-center gap-1.5 px-3 py-1.5 text-base transition-colors sm:text-lg ${
                on ? "text-foreground" : "text-neutral-500 hover:text-foreground dark:text-neutral-400"
              }`}
            >
              <Icon size={18} strokeWidth={on ? 2.2 : 1.8} />
              {m.label}
              {on && (
                <motion.svg
                  layoutId="mood-underline"
                  viewBox="0 0 100 10"
                  preserveAspectRatio="none"
                  className="absolute inset-x-2 -bottom-0.5 h-2.5 w-[calc(100%-1rem)] overflow-visible"
                  aria-hidden
                >
                  <motion.path
                    d="M2 6 C 25 2, 45 9, 70 5 S 95 4, 98 6"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: reduce ? 0 : 0.5, ease: [0.65, 0, 0.35, 1] }}
                  />
                </motion.svg>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
