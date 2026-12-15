import SectionTitle from "./motion/SectionTitle";
import Reveal from "./motion/Reveal";
import ProjectsShowcase from "./Projects/ProjectsShowcase";

export default function Projects() {
  return (
    <section
      id="projects"
      className="border-t border-dashed border-neutral-300 bg-background px-4 py-16 dark:border-neutral-700 sm:px-8 lg:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionTitle>Projects</SectionTitle>
        </Reveal>
        <Reveal className="mt-8" delay={0.1} y={40}>
          <ProjectsShowcase />
        </Reveal>
      </div>
    </section>
  );
}