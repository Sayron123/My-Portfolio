import { ArrowUpRight } from "lucide-react";
import SectionTitle from "./motion/SectionTitle";
import ProjectsShowcase from "./Projects/ProjectsShowcase";

export default function Projects() {
  return (
    <section id="projects">
      <div className="section-head">
        <SectionTitle>Selected projects</SectionTitle>
        <a href="https://github.com/Sayron123" className="text-link" target="_blank" rel="noopener noreferrer">
          GitHub <ArrowUpRight size={17} />
        </a>
      </div>
      <ProjectsShowcase />
    </section>
  );
}
