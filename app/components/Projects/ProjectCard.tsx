import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "../../data/projects";

export default function ProjectCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  return (
    <article className="work">
      <div className="project-media">
        <Image src={project.image} alt="" fill unoptimized />
      </div>
      <div className="work-text">
        <p className="meta">{project.category}</p>
        <h3>
          <button onClick={onOpen} aria-haspopup="dialog">
            {project.title} <ArrowUpRight size={22} />
          </button>
        </h3>
        <p>{project.description}</p>
      </div>
    </article>
  );
}
