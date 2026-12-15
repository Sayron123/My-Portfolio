"use client"

import ScribbleSidebar from "./components/bars/ScribbleSidebar";
import Hero from "./components/Hero"; 
import About from "./components/About";
import Projects from "./components/Projects";
import Certifications from "./components/Certifications";
import Contact from "./components/Contact";
import BackToTop from "./components/buttons/BackToTop";
import Chat from "./components/Chat";
import { useState } from "react";
import { MotionConfig } from "framer-motion";
import ScrollProgress from "./components/motion/ScrollProgress";
import Experience from "./components/Experience";

export default function Home() {
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
    <ScrollProgress />
    <ScribbleSidebar onChatClick={() => setIsChatOpen((v) => !v)} />
    <main className="pb-20 md:pb-0 md:pl-20">
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Chat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
        <Certifications />
        <Contact />
      </main>
      <BackToTop />
    </MotionConfig>
  );
}