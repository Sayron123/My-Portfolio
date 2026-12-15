"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Mail } from "lucide-react";
import { SiGithub } from "@icons-pack/react-simple-icons";
import ProfileVideo from "./Projects/ProfileVideo";
import { LinkedInIcon } from "./LinkedIn/LinkedInIcon";
import Hero3D from "./hero3d/Hero3D";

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
      className="relative overflow-hidden bg-neutral-50 px-4 pb-24 pt-10 dark:bg-neutral-900 sm:px-8 lg:flex lg:min-h-[92vh] lg:items-center lg:pb-16"
    >
      {/* Soft dot grid + accent glow behind the 3D stack */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(rgba(0,0,0,0.07)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_70%_45%,black,transparent_70%)] dark:[background-image:radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute right-[-10%] top-[10%] h-[520px] w-[520px] rounded-full bg-[#2F6BFF]/10 blur-3xl dark:bg-[#2F6BFF]/15"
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
            <ProfileVideo className="h-16 w-16 rounded-2xl object-cover ring-1 ring-black/5 sm:h-20 sm:w-20 dark:ring-white/10" />
            <div className="text-sm leading-tight">
              <p className="font-medium text-neutral-900 dark:text-white">Full-Stack Developer</p>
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
            className="mt-8 text-4xl font-semibold tracking-tight text-neutral-950 sm:text-5xl lg:text-6xl dark:text-white"
          >
            Sayron D. Pabilando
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
              className="group inline-flex items-center gap-2 rounded-xl bg-black px-5 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 dark:bg-white dark:text-black"
            >
              View projects
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href="/resume/Pabilando_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-neutral-200 bg-white px-5 py-3 text-sm font-medium text-black transition-colors hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:hover:border-neutral-500"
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
          className="order-1 h-[300px] sm:h-[400px] lg:order-2 lg:h-[560px]"
        >
          <Hero3D scrollProgress={scrollYProgress} />
        </motion.div>
      </div>
    </section>
  );
}
