"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, motion, motionValue, type AnimationPlaybackControls, type MotionValue } from "framer-motion";
import { Award, Briefcase, FolderKanban, Home, Mail, MessageCircle, User } from "lucide-react";
import { useReducedMotion } from "../motion/useReducedMotion";
import ThemeToggle from "../ThemeToggle";
import { buildScribble, type Box, type Scribble } from "./scribble";

const LINKS = [
  { id: "hero", label: "Home", icon: Home },
  { id: "about", label: "About", icon: User },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "certifications", label: "Certifications", icon: Award },
  { id: "contact", label: "Contact", icon: Mail },
];

type Stroke = { t: MotionValue<number>; h: MotionValue<number>; anims: AnimationPlaybackControls[] };

const EASE = [0.65, 0, 0.35, 1] as const;

export default function ScribbleSidebar({ onChatClick }: { onChatClick: () => void }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(-1);
  const [expanded, setExpanded] = useState(false);
  const [shapes, setShapes] = useState<Scribble[]>([]);

  const groupRef = useRef<HTMLDivElement>(null);
  const iconRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const shapesRef = useRef<Scribble[]>([]);
  const strokes = useRef<Stroke[]>(LINKS.map(() => ({ t: motionValue(0), h: motionValue(0), anims: [] })));
  const overrideUntil = useRef(0);
  const prevActive = useRef(-1);
  const sigRef = useRef("");

  // ── stroke drawing ────────────────────────────────────────────────
  const paint = useCallback((i: number) => {
    const path = pathRefs.current[i];
    const shape = shapesRef.current[i];
    if (!path || !shape) return;
    const s = strokes.current[i];
    const t = s.t.get();
    const h = s.h.get();
    const len = Math.max(0, h - t);
    path.style.strokeDasharray = `${len} ${shape.total + 50}`;
    path.style.strokeDashoffset = `${-t}`;
    path.style.opacity = len > 0.5 ? "1" : "0";
  }, []);

  useEffect(() => {
    const unsubs = strokes.current.flatMap((s, i) => [s.t.on("change", () => paint(i)), s.h.on("change", () => paint(i))]);
    return () => unsubs.forEach((u) => u());
  }, [paint]);

  const stop = (i: number) => {
    strokes.current[i].anims.forEach((a) => a.stop());
    strokes.current[i].anims = [];
  };

  const tween = (mv: MotionValue<number>, to: number, duration: number, delay = 0, onComplete?: () => void) =>
    animate(mv, to, { duration: reduce ? 0 : duration, delay: reduce ? 0 : delay, ease: EASE, onComplete });

  const reset = (i: number) => {
    stop(i);
    strokes.current[i].t.set(0);
    strokes.current[i].h.set(0);
  };

  /** Loop around the icon, then pull the loop out into a straight underline. */
  const settle = (i: number) => {
    const shape = shapesRef.current[i];
    if (!shape) return;
    const s = strokes.current[i];
    stop(i);
    const midLoop = s.h.get() > shape.loopEnd * 0.6 && s.t.get() < 1;
    if (!midLoop) {
      s.t.set(0);
      s.h.set(0);
    }
    s.anims = [
      tween(s.h, shape.total, midLoop ? 0.5 : 1.0),
      tween(s.t, shape.lineStart, midLoop ? 0.7 : 0.8, midLoop ? 0.1 : 0.4),
    ];
  };

  /** Wipe a stroke away from its tail to its head. */
  const wipe = (i: number, duration = 0.35) => {
    const s = strokes.current[i];
    stop(i);
    if (s.h.get() - s.t.get() < 0.5) return reset(i);
    s.anims = [tween(s.t, s.h.get(), duration, 0, () => reset(i))];
  };

  /** Circle the icon on hover. */
  const loop = (i: number) => {
    const shape = shapesRef.current[i];
    if (!shape) return;
    const s = strokes.current[i];
    stop(i);
    s.t.set(0);
    if (s.h.get() > shape.loopEnd) s.h.set(0);
    s.anims = [tween(s.h, shape.loopEnd, 0.6)];
  };

  // ── geometry ──────────────────────────────────────────────────────
  const measure = useCallback(() => {
    const g = groupRef.current;
    if (!g) return;
    const gr = g.getBoundingClientRect();
    const boxes: Box[] = iconRefs.current.map((el) => {
      const r = el!.getBoundingClientRect();
      return { x: r.left - gr.left, y: r.top - gr.top, w: r.width, h: r.height };
    });
    const sig = JSON.stringify(boxes.map((b) => [b.x, b.y, b.w, b.h].map(Math.round)));
    if (sig === sigRef.current) return;
    sigRef.current = sig;
    const compact = gr.width > gr.height; // the phone bar runs sideways
    const next = boxes.map((b, i) => buildScribble(b, i, compact));
    shapesRef.current = next;
    setShapes(next);
  }, []);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(() => measure());
    if (groupRef.current) ro.observe(groupRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  // After a layout change, snap the active underline to its new place.
  useEffect(() => {
    if (!shapes.length) return;
    strokes.current.forEach((_, i) => {
      if (i === prevActive.current) {
        stop(i);
        strokes.current[i].t.set(shapes[i].lineStart);
        strokes.current[i].h.set(shapes[i].total);
      } else if (i !== hovered) {
        reset(i);
      }
      paint(i);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shapes]);

  // ── active section ────────────────────────────────────────────────
  useEffect(() => {
    if (!shapes.length) return;
    const prev = prevActive.current;
    if (prev === active) return;
    prevActive.current = active;
    if (prev >= 0) wipe(prev);
    // first draw waits for the sidebar to slide in
    const id = window.setTimeout(() => settle(active), prev < 0 && !reduce ? 700 : 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, shapes.length]);

  // ── hover ─────────────────────────────────────────────────────────
  const hoverPrev = useRef(-1);
  useEffect(() => {
    const prev = hoverPrev.current;
    hoverPrev.current = hovered;
    if (prev >= 0 && prev !== active) wipe(prev, 0.3);
    if (hovered >= 0 && hovered !== active) loop(hovered);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hovered]);

  // ── scroll spy ────────────────────────────────────────────────────
  useEffect(() => {
    const sections = LINKS.map((l) => document.getElementById(l.id));
    const io = new IntersectionObserver(
      (entries) => {
        if (Date.now() < overrideUntil.current) return;
        const vis = entries.find((e) => e.isIntersecting);
        if (vis) setActive(LINKS.findIndex((l) => l.id === vis.target.id));
      },
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((s) => s && io.observe(s));
    const onScroll = () => {
      if (Date.now() < overrideUntil.current) return;
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 10) setActive(LINKS.length - 1);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const choose = (i: number) => {
    overrideUntil.current = Date.now() + 1000;
    setActive(i);
  };

  const isDesktop = () => typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches;

  return (
    <motion.nav
      aria-label="Sections"
      initial={{ opacity: 0, x: reduce ? 0 : -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      onPointerEnter={(e) => e.pointerType === "mouse" && isDesktop() && setExpanded(true)}
      onPointerLeave={() => setExpanded(false)}
      onFocus={() => isDesktop() && setExpanded(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setExpanded(false)}
      className="fixed bottom-3 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full border border-dashed border-neutral-300 bg-background/90 px-2 py-1 backdrop-blur dark:border-neutral-700 md:inset-y-0 md:left-0 md:translate-x-0 md:flex-col md:items-start md:justify-between md:gap-0 md:rounded-none md:border-0 md:bg-transparent md:px-0 md:py-6 md:backdrop-blur-none"
    >
      {/* When the names show, fade the page behind them so they stay readable. */}
      <motion.div
        aria-hidden
        initial={false}
        animate={{ opacity: expanded ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="pointer-events-none absolute inset-y-0 left-0 -z-10 hidden w-72 bg-[linear-gradient(to_right,var(--background)_70%,transparent)] md:block"
      />

      {/* Brand mark */}
      <a
        href="#hero"
        onClick={() => choose(0)}
        aria-label="Sayron Pabilando, back to top"
        className="hidden pl-[18px] md:block"
      >
        <motion.span
          whileHover={{ rotate: -8, scale: 1.06 }}
          whileTap={{ scale: 0.92 }}
          className="relative grid h-11 w-11 place-items-center text-lg text-foreground"
        >
          <svg viewBox="0 0 44 44" className="absolute inset-0 h-full w-full" aria-hidden>
            <path
              d="M22 3.5c10.6-.4 18.8 8 18.4 18.3-.4 10.4-8.6 18.6-18.7 18.4C11.4 40 3.4 31.7 3.6 21.4 3.9 11.6 12.4 3.4 23.6 4.4"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          Say
        </motion.span>
      </a>

      {/* Section links with the scribble overlay */}
      <div ref={groupRef} className="relative flex items-center gap-1 md:flex-col md:items-stretch md:gap-0">
        <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          {shapes.map((s, i) => (
            <path
              key={i}
              ref={(el) => {
                pathRefs.current[i] = el;
              }}
              d={s.d}
              pathLength={s.total}
              fill="none"
              stroke="var(--accent)"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ opacity: 0 }}
            />
          ))}
        </svg>

        {LINKS.map((l, i) => {
          const Icon = l.icon;
          const on = active === i;
          return (
            <a
              key={l.id}
              href={`#${l.id}`}
              aria-label={l.label}
              aria-current={on ? "true" : undefined}
              onClick={() => choose(i)}
              onPointerEnter={() => setHovered(i)}
              onPointerLeave={() => setHovered(-1)}
              onFocus={() => setHovered(i)}
              onBlur={() => setHovered(-1)}
              className="group relative flex items-center rounded-md py-1.5 outline-none md:py-2.5 md:pl-[18px] md:pr-4 focus-visible:ring-2 focus-visible:ring-accent/40"
            >
              {/* ruler marks, shown with the names */}
              <motion.span
                aria-hidden
                initial={false}
                animate={{ opacity: expanded ? 1 : 0, width: on ? 26 : 12 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className={`absolute left-0 top-1/2 hidden h-px md:block ${on ? "bg-accent" : "bg-neutral-400 dark:bg-neutral-600"}`}
              />
              {i > 0 && (
                <motion.span
                  aria-hidden
                  initial={false}
                  animate={{ opacity: expanded ? 0.6 : 0 }}
                  className="absolute left-0 top-0 hidden h-px w-1.5 bg-neutral-400 dark:bg-neutral-600 md:block"
                />
              )}

              <motion.span
                ref={(el) => {
                  iconRefs.current[i] = el;
                }}
                whileHover={reduce ? undefined : { rotate: -6, scale: 1.08 }}
                whileTap={reduce ? undefined : { scaleX: 1.08, scaleY: 0.88 }}
                className={`grid h-10 w-10 shrink-0 place-items-center transition-colors ${
                  on ? "text-foreground" : "text-neutral-500 group-hover:text-foreground dark:text-neutral-400"
                }`}
              >
                <Icon size={22} strokeWidth={on ? 2.2 : 1.8} />
              </motion.span>

              <motion.span
                initial={false}
                animate={{ opacity: expanded ? 1 : 0, x: expanded ? (on ? 10 : 4) : -6 }}
                transition={{ duration: 0.3, delay: expanded ? 0.03 * i : 0, ease: [0.22, 1, 0.36, 1] }}
                className={`absolute left-[70px] hidden whitespace-nowrap text-lg md:block ${expanded ? "" : "pointer-events-none"} ${
                  on ? "text-accent" : "text-neutral-600 dark:text-neutral-300"
                }`}
              >
                {l.label}
              </motion.span>
            </a>
          );
        })}
      </div>

      {/* Tools */}
      <div className="flex items-center gap-0.5 border-l border-dashed border-neutral-300 pl-1 dark:border-neutral-700 md:flex-col md:border-0 md:pl-[18px]">
        <ThemeToggle />
        <motion.button
          whileHover={reduce ? undefined : { rotate: 8, scale: 1.08 }}
          whileTap={{ scale: 0.9 }}
          onClick={onChatClick}
          aria-label="Open chat"
          className="grid h-10 w-10 place-items-center text-neutral-500 hover:text-foreground dark:text-neutral-400"
        >
          <MessageCircle size={20} />
        </motion.button>
      </div>
    </motion.nav>
  );
}
