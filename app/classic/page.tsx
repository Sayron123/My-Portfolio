"use client";

import { useState } from "react";
import { MotionConfig } from "framer-motion";
import Navigation from "../components/bars/Navigation";
import ScrollProgress from "../components/motion/ScrollProgress";
import Hero from "../components/Hero";
import Projects from "../components/Projects";
import About from "../components/About";
import Experience from "../components/Experience";
import Certifications from "../components/Certifications";
import Contact from "../components/Contact";
import Chat from "../components/Chat";

export default function ClassicPortfolio() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#projects">Skip to projects</a>
      <ScrollProgress />
      <Navigation onChatClick={() => setIsChatOpen(true)} />
      <main className="sheet">
        <Hero />
        <Projects />
        <About />
        <Experience />
        <Certifications />
        <Contact />
      </main>
      <Chat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </MotionConfig>
  );
}
