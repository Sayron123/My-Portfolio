import { ArrowUpRight, Award } from "lucide-react";
import SectionTitle from "./motion/SectionTitle";
import { hackathons } from "../data/hackathon";
import { certifications } from "../data/certification";

export default function Certifications() {
  return (
    <section id="certifications" className="credentials">
      <SectionTitle>Credentials</SectionTitle>
      <div className="split">
        <div>
          <h3 className="hand subhead">Hackathons</h3>
          {hackathons.map(h => (
            <article key={h.name}>
              <Award size={30} className="text-accent" />
              <p className="meta">{h.organizer} · {h.date}</p>
              <h4>{h.name}</h4>
              <p>{h.project} · {h.result}</p>
              <div className="flex flex-wrap gap-5 mt-3">
                {h.link && <a href={h.link} className="text-link" target="_blank" rel="noopener noreferrer">Project <ArrowUpRight size={16} /></a>}
                {h.certificate && <a href={h.certificate} className="text-link" target="_blank" rel="noopener noreferrer">Certificate <ArrowUpRight size={16} /></a>}
              </div>
            </article>
          ))}
        </div>
        <div>
          <h3 className="hand subhead">Certifications</h3>
          <ul>
            {certifications.map(c => (
              <li key={c.name}>
                <div>
                  {c.url ? (
                    <a href={c.url} target="_blank" rel="noopener noreferrer">
                      {c.name} <ArrowUpRight size={17} className="inline" />
                    </a>
                  ) : c.name}
                  {c.issuer && <p>{c.issuer}</p>}
                </div>
                <span className="meta">{c.date}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
