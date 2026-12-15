import { TechName } from "./techIcons";

export interface Project {
    slug: string;
    title: string;
    description: string;
    image: string;
    techstack: TechName[];
    liveUrl?: string;
    repoUrl?: string;
    featured?: boolean;
    video?: string;
    poster?: string;
    status?: string;
}

export const projects: Project[] = [
  {
    slug: "ryuwanshoy",
    title: "Ryuwanshoy",
    description: "A comic-reading platform with series management, chapter uploads, and an admin dashboard. Currently on hold pre-launch.",
    image: "/images/ryuwanshoy.webp",
    techstack: ["Next.js", "Supabase", "Cloudflare", "Tailwind CSS"],
    repoUrl: "https://github.com/websitecrl/ryuwanshoy",
    video: "/videos/ryuwanshoy-promo-v2.mp4",
    poster: "/images/ryuwanshoy.webp"
  },
  {
    slug: "stub",
    title: "StuB(Study-Buddy)",
    description: "An AI-powered study companion for Filipino students — generates flashcards, quizzes, and answers questions straight from your own uploaded notes.",
    image: "/images/stub.webp",
    techstack: ["FastAPI", "Vue.js", "MongoDB", "JWT"],
    repoUrl: "https://github.com/Sayron123/study-buddy",
  },
  {
    slug: "guardner",
    title: "GUARDNER",
    description: "Our Computer Engineering thesis: an automated smart garden that handles watering, fertilizing, insecticide, and pH monitoring, with a mobile app for real-time remote control.",
    image: "/images/guardner.webp",
    techstack: ["C++", "Arduino", "Flutter"],
    repoUrl: "https://github.com/Sayron123/guardner",
  },
  {
    slug: "ticketlens",
    title: "TicketLens",
    description: "IBM Bob custom mode that turns vague client tickets into verified code changes in unfamiliar codebases. Built solo for the IBM Bob 2.0 Hackathon.",
    image: "/images/ticketlens.webp",
    techstack: ["IBM Bob", "Mermaid"],
    repoUrl: "https://github.com/Sayron123/bob-first-day",
    video: "/videos/ticketlens.mp4",
    poster: "/images/ticketlens.webp"
  },
  {
    slug: "sukat",
    title: "Sukat",
    description: "A phone-first app for Philippine hardware and construction supply stores. Staff take a photo of a handwritten stock list or receipt, AI reads it into products and stock, and an AI chat answers sales questions.",
    image: "/images/sukat.svg",
    techstack: ["FastAPI", "Python", "Gemini"],
    repoUrl: "https://github.com/Sayron123/sukat",
    status: "In progress",
  },
  {
    slug: "inbound-triage",
    title: "inbound-triage",
    description: "An AI automation that sorts incoming messages by type and urgency, saves them to Supabase, shows them on a Next.js dashboard, and sends alerts for the urgent ones.",
    image: "/images/inbound-triage.svg",
    techstack: ["FastAPI", "Next.js", "Supabase", "Docker"],
    repoUrl: "https://github.com/Sayron123/inbound-triage",
  },
];