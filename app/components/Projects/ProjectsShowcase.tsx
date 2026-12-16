"use client";

import Image from "next/image";
import ProjectCard from "./ProjectCard";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Play, X } from "lucide-react";
import { projects, type Project } from "../../data/projects";
import { techIcons } from "../../data/techIcons";

function ProjectMedia({ project }: { project: Project }) {
  const [state, setState] = useState<"poster" | "playing" | "unavailable">("poster");
  return (
    <div className="project-media">
      {state === "playing" ? (
        <video src={project.video} controls autoPlay playsInline poster={project.image}
          aria-label={project.title + " demo"} onError={() => setState("unavailable")} />
      ) : (
        <>
          <Image src={project.image} fill unoptimized alt={project.title + " preview"} />
          {project.video && (state === "poster" ? (
            <button className="play-demo" onClick={() => setState("playing")}><Play size={16} /> Play demo</button>
          ) : <span className="play-demo" role="status">Demo unavailable</span>)}
        </>
      )}
    </div>
  );
}

export default function ProjectsShowcase() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const active = index === null ? null : projects[index];

  function show(next: number) {
    setIndex((next + projects.length) % projects.length);
    if (!dialog.current?.open) dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  }

  return (
    <>
      <div className="work-grid">
        {projects.map((project, i) => (
          <ProjectCard key={project.slug} project={project} onOpen={() => show(i)} />
        ))}
      </div>

      <dialog className="project-dialog" ref={dialog} aria-labelledby="project-title"
        onClose={() => setIndex(null)} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        <div>
          <div className="dialog-tools">
            <button className="icon-btn" aria-label="Previous project" onClick={() => show((index ?? 0) - 1)}><ArrowLeft size={20}/></button>
            <span className="meta">{(index ?? 0) + 1} / {projects.length}</span>
            <button className="icon-btn" aria-label="Next project" onClick={() => show((index ?? 0) + 1)}><ArrowRight size={20}/></button>
            <button className="icon-btn ml-auto" aria-label="Close project" onClick={() => dialog.current?.close()}><X size={21}/></button>
          </div>
          {active && (
            <>
              <ProjectMedia key={active.slug} project={active} />
              <div className="project-story" aria-live="polite">
                <p className="meta">{active.category}{active.status && " · " + active.status}</p>
                <h3 className="hand" id="project-title">{active.title}</h3>
                <p>{active.description} {active.details}</p>
                <ul className="stack">
                  {active.techstack.map(tech => {
                    const Icon = techIcons[tech];
                    return <li key={tech}><Icon size={15} aria-hidden />{tech}</li>;
                  })}
                </ul>
                <a className="btn primary" href={active.repoUrl} target="_blank" rel="noopener noreferrer">
                  View on GitHub <ArrowUpRight size={17} />
                </a>
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
