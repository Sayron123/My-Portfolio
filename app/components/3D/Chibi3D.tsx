"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { useReducedMotion } from "../motion/useReducedMotion";
import { Gamepad2, Hand, Laptop, Moon, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { MOODS, MOOD_SECONDS, nextMood, type Mood } from "./moods";

// three.js loads only in the browser, in its own chunk, after the page is up.
const Scene = dynamic(() => import("./Scene"), { ssr: false, loading: () => <Loading /> });

const ICONS = { hello: Hand, sleepy: Moon, productive: Laptop, playing: Gamepad2 } as const;

const SCENE_TEXT: Record<Mood, string> = {
  hello: "standing and smiling",
  productive: "working on a laptop at his desk",
  playing: "playing a video game with a headset on",
  sleepy: "asleep in bed",
};

function Loading() {
  return (
    <div className="grid h-full place-items-center">
      <span className="animate-pulse text-neutral-600">drawing Say…</span>
    </div>
  );
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!c.getContext("webgl2");
  } catch {
    return false;
  }
}

export default function Chibi3D() {
  const reduce = useReducedMotion();
  const [mood, setMood] = useState<Mood>(MOODS[0].id);
  // null until the visitor presses pause or play; then their choice wins.
  const [wantsPlay, setWantsPlay] = useState<boolean | null>(null);
  const [device, setDevice] = useState<{ webgl: boolean; lowPower: boolean } | null>(null);
  const [onScreen, setOnScreen] = useState(true);
  const [dragging, setDragging] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const drag = useRef({ yaw: 0, held: false });
  const start = useRef({ x: 0, moved: false });

  const playing = wantsPlay ?? !reduce;
  const running = playing && onScreen && !dragging && !!device?.webgl;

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

  // Next scene every few seconds. Picking one by hand starts the count again.
  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setMood(nextMood(mood)), MOOD_SECONDS * 1000);
    return () => window.clearTimeout(id);
  }, [running, mood]);

  // Stop rendering when he is off screen.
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

  // Drag to turn him around, click for the next scene.
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current.held = true;
    start.current = { x: e.clientX, moved: false };
    setDragging(true);
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current.held) return;
    const dx = e.clientX - start.current.x;
    if (Math.abs(dx) > 5) start.current.moved = true;
    drag.current.yaw = dx * 0.011;
  };
  const onRelease = (clicked: boolean) => {
    if (!drag.current.held) return;
    drag.current.held = false;
    drag.current.yaw = 0;
    setDragging(false);
    if (clicked && !start.current.moved) setMood(nextMood);
  };

  return (
    <div className="flex h-full flex-col items-center">
      <div
        ref={wrapRef}
        role="img"
        aria-label={`3D chibi of Sayron, ${SCENE_TEXT[mood]}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={() => onRelease(true)}
        onPointerCancel={() => onRelease(false)}
        className={`relative min-h-0 w-full flex-1 touch-pan-y select-none overflow-hidden rounded-2xl bg-[#f1efe9] ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
      >
        {device?.webgl ? (
          <Scene
            mood={mood}
            pointer={pointer}
            drag={drag}
            still={reduce}
            active={onScreen}
            lowPower={device.lowPower}
          />
        ) : device ? (
          <div className="grid h-full place-items-center text-neutral-600">3D needs WebGL 2 to show.</div>
        ) : (
          <Loading />
        )}
      </div>

      <div className="mt-2 flex items-center sm:gap-1">
        <div role="radiogroup" aria-label="Scene" className="flex items-center sm:gap-1">
          {MOODS.map((m) => {
            const Icon = ICONS[m.id];
            const on = mood === m.id;
            return (
              <motion.button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setMood(m.id)}
                whileHover={reduce ? undefined : { y: -2, rotate: -2 }}
                whileTap={{ scale: 0.94 }}
                className={`relative flex items-center gap-1.5 px-2 py-1.5 text-sm transition-colors sm:px-3 sm:text-lg ${
                  on ? "text-foreground" : "text-neutral-500 hover:text-foreground dark:text-neutral-400"
                }`}
              >
                <Icon size={18} strokeWidth={on ? 2.2 : 1.8} className="hidden sm:block" />
                {m.label}
                {on && (
                  // The underline draws itself over the five seconds, so it doubles as the timer.
                  <svg
                    viewBox="0 0 100 10"
                    preserveAspectRatio="none"
                    className="absolute inset-x-2 -bottom-0.5 h-2.5 w-[calc(100%-1rem)] overflow-visible"
                    aria-hidden
                  >
                    <motion.path
                      key={running ? "running" : "paused"}
                      d="M2 6 C 25 2, 45 9, 70 5 S 95 4, 98 6"
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                      initial={{ pathLength: running ? 0 : 1 }}
                      animate={{ pathLength: 1 }}
                      transition={running ? { duration: MOOD_SECONDS, ease: "linear" } : { duration: 0 }}
                    />
                  </svg>
                )}
              </motion.button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setWantsPlay(!playing)}
          aria-label={playing ? "Pause the slideshow" : "Play the slideshow"}
          className="rounded-lg p-2 text-neutral-500 hover:text-foreground dark:text-neutral-400"
        >
          {playing ? <Pause size={16} /> : <Play size={16} />}
        </button>
      </div>
    </div>
  );
}
