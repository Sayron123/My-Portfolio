"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, MessageCircle, X } from "lucide-react";
import ThemeToggle from "../ThemeToggle";

const links = [
  ["projects", "Projects"],
  ["about", "About"],
  ["experience", "Experience"],
  ["certifications", "Credentials"],
  ["contact", "Contact"],
];

export default function Navigation({ onChatClick }: { onChatClick: () => void }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const menu = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const sections = links.map(([id]) => document.getElementById(id));
    function update() {
      const last = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const section = sections.filter(el => el && el.getBoundingClientRect().top <= window.innerHeight * 0.32).at(-1);
      setActive(last ? "contact" : section?.id ?? "");
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  return (
    <header className="site-header" ref={header}
      onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={e => {
        if (open && e.key === "Escape") {
          setOpen(false);
          menu.current?.focus();
        }
      }}>
      <div className="sheet header-row">
        <Link className="signature hand" href="/" aria-label="Sayron Pabilando, home" onClick={() => setOpen(false)}>
          Say
          <svg aria-hidden viewBox="0 0 88 56" className="absolute inset-0">
            <path d="M64 9C34 -2 1 19 4 36S40 56 65 46S94 15 68 9Q58 6 44 9" />
          </svg>
        </Link>
        <div className="nav-tools">
          <ThemeToggle />
          <button className="chat-launch" onClick={() => { setOpen(false); onChatClick(); }} aria-haspopup="dialog">
            <MessageCircle size={17} /> Ask AI
          </button>
          <button ref={menu} className="icon-btn menu-toggle" aria-expanded={open} aria-controls="sections"
            aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <nav id="sections" className="nav-links" aria-label="Sections" data-open={open}>
          {links.map(([id, label]) => (
            <a key={id} href={"#" + id} onClick={() => setOpen(false)}
              aria-current={active === id ? "location" : undefined}>
              {label}
              <svg viewBox="0 0 100 8" aria-hidden preserveAspectRatio="none">
                <path d="M2 5Q24 1 46 4T98 3" />
              </svg>
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
