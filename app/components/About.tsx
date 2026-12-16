import { GraduationCap } from "lucide-react";
import SectionTitle from "./motion/SectionTitle";

const skills = [
  ["Languages", "TypeScript, JavaScript, Python, Java, C++"],
  ["Frontend", "Next.js, React, Vue 3, Tailwind CSS, shadcn/ui, Framer Motion, Pinia, Vue Router, HTML, CSS"],
  ["Backend", "FastAPI, REST APIs, JWT, Supabase, MongoDB Atlas, Firebase"],
  ["Cloud & tools", "Cloudflare Workers, R2, Registrar, Docker, Git, Figma"],
];

export default function About() {
  return (
    <section id="about" className="split">
      <div>
        <SectionTitle>About me</SectionTitle>
        <p className="copy">
          I’m Sayron, a Computer Engineering graduate based in Quezon City.
          I got my start connecting sensors to a mobile app for my thesis.
          Now I build web apps for clients and bring what I learned in QA to the way I design and test them.
        </p>
        <div className="education">
          <GraduationCap size={25} aria-hidden />
          <div>
            <h3>BS in Computer Engineering</h3>
            <p>STI College Novaliches · 2022–2026</p>
          </div>
        </div>
      </div>
      <div>
        <h3 className="hand subhead">My toolkit</h3>
        <dl className="toolkit">
          {skills.map(([category, list]) => (
            <div key={category}>
              <dt>{category}</dt>
              <dd>{list}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
