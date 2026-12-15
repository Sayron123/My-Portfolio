import SectionTitle from "./motion/SectionTitle";
import Reveal from "./motion/Reveal";

const milestones = [
  { year: "2022", label: "Started BS Computer Engineering" },
  { year: "Feb – May 2026", label: "QA & UI/UX Intern at Rumble Royale" },
  { year: "May 2026", label: "Started freelancing as a Full-Stack Developer" },
  { year: "2026", label: "Graduated, STI College Novaliches" },
];

const skillGroups = [
  {
    category: "Languages & Frameworks",
    skills: ["Python", "TypeScript", "JavaScript", "Java", "Vue 3", "FastAPI", "Next.js 15", "React"],
  },
  {
    category: "Frontend",
    skills: ["HTML5", "CSS3", "Tailwind CSS", "shadcn/ui", "Pinia", "Vue Router", "Framer Motion"],
  },
  {
    category: "Backend & Databases",
    skills: ["REST APIs", "JWT Auth", "Supabase", "MongoDB Atlas", "Firebase"],
  },
  {
    category: "Cloud & Storage",
    skills: ["Cloudflare R2", "Cloudflare Workers", "Cloudflare Registrar"],
  },
];

export default function About() {
  return (
    <section
        id="about"
        className="border-t border-dashed border-neutral-300 bg-background px-4 py-16 dark:border-neutral-700 sm:px-8 lg:py-24"
    >
        <div className="mx-auto max-w-6xl">
    <Reveal>
      <SectionTitle className="mb-12">About</SectionTitle>
      <h3 className="text-xl font-bold sm:text-2xl">Timeline</h3>
    </Reveal>
        <div className="mt-8 flex flex-col">
        {milestones.map((m, i) => (
            <Reveal key={i} delay={i * 0.08} className="flex gap-4">
            <div className="flex flex-col items-center">
                <div className="h-3 w-3 rounded-full bg-black dark:bg-white" />
                {i < milestones.length - 1 && (
                <div className="mt-1 w-px flex-1 bg-neutral-300 dark:bg-neutral-700" />
                )}
            </div>
            <div className={`-mt-1 ${i < milestones.length - 1 ? "pb-8" : ""}`}>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">{m.year}</p>
                <p className="font-medium text-neutral-900 dark:text-neutral-100">{m.label}</p>
            </div>
            </Reveal>
        ))}
        </div>

     <Reveal>
       <h3 className="mt-16 text-xl font-bold sm:text-2xl">Skills</h3>
     </Reveal>

      <div className="mt-8 flex flex-col gap-6">
        {skillGroups.map((group, gi) => (
          <Reveal key={group.category} delay={gi * 0.06}>
            <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
              {group.category}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {group.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-neutral-300 px-3 py-1 text-sm text-neutral-800 transition-colors hover:border-[#2F6BFF] hover:text-[#2F6BFF] dark:border-neutral-700 dark:text-neutral-200 dark:hover:border-[#6B95FF] dark:hover:text-[#6B95FF]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </Reveal>
        ))}
        </div>
      </div>
    </section>
  );
}