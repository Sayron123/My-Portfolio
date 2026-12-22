import { ArrowUpRight } from "lucide-react";
import SectionTitle from "./motion/SectionTitle";
import { RESUME_URL } from "@/app/data/links";

const experience = [
  {
    role: "Freelance Full-Stack Developer",
    org: "Ryuwanshoy",
    period: "May 2026 – Present",
    summary: "Built a publishing dashboard and two reading modes for a Filipino comic creator. I designed the interface in Tailwind CSS and shadcn/ui, and connected the chapter upload flow to Supabase and Cloudflare R2.",
  },
  {
    role: "QA & UI/UX Intern",
    org: "Rumble Royale",
    period: "Feb – May 2026",
    summary: "Tested web features across different user flows. I documented bugs and interface inconsistencies, then shared steps to reproduce them and suggested usability improvements to the development team.",
  },
];

export default function Experience() {
  return (
    <section id="experience">
      <div className="section-head">
        <SectionTitle>Experience</SectionTitle>
        <a className="text-link" href={RESUME_URL} target="_blank" rel="noopener noreferrer">
          Résumé <ArrowUpRight size={17} />
        </a>
      </div>
      <ol className="timeline">
        {experience.map(job => (
          <li key={job.role}>
            <p className="meta">{job.period}</p>
            <div>
              <h3>{job.role}</h3>
              <p className="company">{job.org}</p>
              <p>{job.summary}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
