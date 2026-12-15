"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Mail } from "lucide-react";
import { SiGithub } from "@icons-pack/react-simple-icons";
import { LinkedInIcon } from "./LinkedIn/LinkedInIcon";
import Chibi from "./chibi/Chibi";

const EMAIL = "sayrondpabilando@gmail.com";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: 0.08 * i, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  // 0 when the hero is at the top of the screen, 1 when it has scrolled away.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section
      id="hero"
      ref={ref}
      className="relative overflow-hidden bg-background px-4 pb-16 pt-8 sm:px-8 lg:flex lg:min-h-screen lg:items-center lg:pb-16"
    >
      {/* Dotted sketchbook paper */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(rgba(0,0,0,0.07)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_70%_45%,black,transparent_70%)] dark:[background-image:radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)]"
      />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-6 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
        <motion.div style={{ y: textY, opacity: textOpacity }} className="order-2 lg:order-1">
          <motion.div
            initial="hidden"
            animate="show"
            custom={0}
            variants={fadeUp}
            className="flex items-center gap-4"
          >
            <div className="text-base leading-tight">
              <p className="text-lg text-neutral-900 dark:text-white">Full-Stack Developer</p>
              <p className="mt-1 flex items-center gap-2 text-neutral-500 dark:text-neutral-400">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:animate-none" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                Quezon City, PH · Open to work
              </p>
            </div>
          </motion.div>

          <motion.h1
            initial="hidden"
            animate="show"
            custom={1}
            variants={fadeUp}
            className="mt-6 text-5xl tracking-tight text-neutral-950 sm:text-6xl lg:text-7xl dark:text-white"
          >
            Sayron D.{" "}
            <span className="relative inline-block">
              Pabilando
              <motion.svg
                aria-hidden
                viewBox="0 0 300 20"
                preserveAspectRatio="none"
                className="absolute -bottom-2 left-0 h-4 w-full overflow-visible"
              >
                <motion.path
                  d="M4 12 C 60 4, 120 16, 180 9 S 270 6, 296 11"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="4"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9, delay: 0.6, ease: [0.65, 0, 0.35, 1] }}
                />
              </motion.svg>
            </span>
          </motion.h1>

          <motion.p
            initial="hidden"
            animate="show"
            custom={2}
            variants={fadeUp}
            className="mt-5 max-w-xl text-lg leading-relaxed text-neutral-700 dark:text-neutral-300"
          >
            I build real solutions for real people, from the screen down to the hardware: a comic platform for an
            actual creator, an AI study tool for Filipino students, and an automated garden system for a real
            agricultural need.
          </motion.p>

          <motion.div
            initial="hidden"
            animate="show"
            custom={3}
            variants={fadeUp}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 rounded-xl border-2 border-foreground bg-foreground px-5 py-2.5 text-lg text-background shadow-[3px_3px_0_0_var(--accent)] transition-transform hover:-translate-y-0.5 hover:-rotate-1"
            >
              View projects
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href="/resume/Pabilando_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border-2 border-dashed border-neutral-400 px-5 py-2.5 text-lg text-foreground transition-transform hover:-translate-y-0.5 hover:rotate-1 dark:border-neutral-500"
            >
              View resume
            </a>

            <div className="ml-1 flex gap-1 text-neutral-600 dark:text-neutral-400">
              <a
                href="https://github.com/Sayron123"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="rounded-lg p-2 hover:text-black dark:hover:text-white"
              >
                <SiGithub size={20} color="currentColor" />
              </a>
              <a
                href="https://www.linkedin.com/in/sayron-pabilando-b747793a6"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="rounded-lg p-2 hover:text-black dark:hover:text-white"
              >
                <LinkedInIcon size={20} />
              </a>
              <a
                href={`mailto:${EMAIL}`}
                aria-label={`Email ${EMAIL}`}
                className="rounded-lg p-2 hover:text-black dark:hover:text-white"
              >
                <Mail size={20} />
              </a>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="order-1 h-[360px] sm:h-[440px] lg:order-2 lg:h-[600px]"
        >
          <Chibi />
        </motion.div>
      </div>
    </section>
  );
}
