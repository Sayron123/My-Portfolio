import { ArrowDown, ArrowUpRight, Mail, MapPin } from "lucide-react";
import { SiGithub } from "@icons-pack/react-simple-icons";
import { LinkedInIcon } from "./LinkedIn/LinkedInIcon";
import Chibi3D from "./3D/Chibi3D";
import { RESUME_URL } from "@/app/data/links";

export default function Hero() {
  return (
    <section id="hero" className="intro">
      <div className="intro-copy">
        <div className="availability">
          <span><i aria-hidden /> Open to work</span>
          <span><MapPin size={15} /> Quezon City, PH</span>
        </div>
        <h1 className="hand">
          <span className="relative inline-block">
            Sayron D.
            <svg aria-hidden viewBox="0 0 64 64" className="rays">
              <path d="M9 33 18 4M27 39 48 17M36 54 60 49" />
            </svg>
          </span>{" "}
          <span className="relative inline-block">
            Pabilando
            <svg aria-hidden viewBox="0 0 400 24" className="flourish" preserveAspectRatio="none">
              <path d="M4 15C100 1 233 2 388 12Q315 10 175 21" />
            </svg>
          </span>
        </h1>
        <p className="intro-summary">
          I’m a <strong>full-stack developer</strong> building web apps and connected devices.
          My work ranges from a comic publishing platform to a garden you can water from your phone.
        </p>
        <div className="intro-actions">
          <a className="btn primary" href="#projects">View projects <ArrowDown size={17} /></a>
          <a className="btn secondary" href={RESUME_URL} target="_blank" rel="noopener noreferrer">
            Résumé <ArrowUpRight size={17} />
          </a>
          <div className="socials">
            <a className="icon-btn" href="https://github.com/Sayron123" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <SiGithub size={20} color="currentColor" />
            </a>
            <a className="icon-btn" href="https://www.linkedin.com/in/sayron-pabilando-b747793a6" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <LinkedInIcon size={19} />
            </a>
            <a className="icon-btn" href="mailto:sayrondpabilando@gmail.com" aria-label="Email Sayron"><Mail size={21} /></a>
          </div>
        </div>
      </div>
      <div className="portrait">
        <Chibi3D />
      </div>
    </section>
  );
}
