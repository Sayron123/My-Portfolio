"use client";

import { motion } from "framer-motion";

/** Section heading with a hand-drawn underline that draws itself when it scrolls into view. */
export default function SectionTitle({ children, className = "" }: { children: string; className?: string }) {
  return (
    <h2 className={`relative inline-block text-3xl sm:text-4xl ${className}`}>
      {children}
      <svg aria-hidden viewBox="0 0 200 12" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3 w-full overflow-visible">
        <motion.path
          d="M3 7 C 40 3, 80 10, 120 6 S 180 4, 197 7"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, margin: "0px 0px -80px 0px" }}
          transition={{ duration: 0.8, delay: 0.25, ease: [0.65, 0, 0.35, 1] }}
        />
      </svg>
    </h2>
  );
}
