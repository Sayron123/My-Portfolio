import type { TechName } from "./techIcons";

export interface Project {
  slug: string;
  title: string;
  category: string;
  description: string;
  details: string;
  image: string;
  techstack: TechName[];
  repoUrl: string;
  video?: string;
  status?: string;
}

export const projects: Project[] = [
  {
    slug: "ryuwanshoy",
    title: "Ryuwanshoy",
    category: "Client work",
    description: "A publishing platform where a Filipino artist can manage comic series and release new chapters.",
    details: "I built a three-step publishing flow with Supabase and Cloudflare R2. Readers can switch between a vertical scroll and a page-turn view, then pick up where they left off with local bookmarks.",
    image: "/images/ryuwanshoy.webp",
    techstack: ["Next.js", "Supabase", "Cloudflare", "Tailwind CSS"],
    repoUrl: "https://github.com/websitecrl/ryuwanshoy",
    video: "/videos/ryuwanshoy-promo-v2.mp4",
    status: "Launch on hold",
  },
  {
    slug: "stub",
    title: "StuB — Study Buddy",
    category: "AI · Education",
    description: "A study companion that turns Filipino students’ own notes into flashcards and quizzes.",
    details: "Students can upload a document, ask questions about it and return to saved sessions. I built the study library in Vue and used FastAPI and Gemini to keep answers tied to the chosen material.",
    image: "/images/stub.webp",
    techstack: ["FastAPI", "Vue.js", "MongoDB", "JWT"],
    repoUrl: "https://github.com/Sayron123/study-buddy",
  },
  {
    slug: "guardner",
    title: "GUARDNER",
    category: "IoT · Thesis",
    description: "An automated garden with a mobile app for monitoring soil pH and controlling watering remotely.",
    details: "For my Computer Engineering thesis, I connected sensors and a microcontroller to a Flutter app. The system handles watering, fertilizer dispensing and insecticide control, with live readings available on the phone.",
    image: "/images/guardner.webp",
    techstack: ["C++", "Arduino", "Flutter"],
    repoUrl: "https://github.com/Sayron123/guardner",
  },
  {
    slug: "ticketlens",
    title: "TicketLens",
    category: "Hackathon",
    description: "A custom IBM Bob mode for developers tackling vague tickets in unfamiliar codebases.",
    details: "I built TicketLens solo for the IBM Bob 2.0 Hackathon. It takes a client’s request, identifies the relevant code and helps the developer check the resulting changes.",
    image: "/images/ticketlens.webp",
    techstack: ["IBM Bob", "Mermaid"],
    repoUrl: "https://github.com/Sayron123/bob-first-day",
    video: "/videos/ticketlens.mp4",
  },
  {
    slug: "sukat",
    title: "Sukat",
    category: "AI · Retail",
    description: "A phone app that updates inventory from photos of handwritten lists and sales receipts.",
    details: "I’m building Sukat for Philippine hardware stores. It matches handwritten entries to each store’s products. Managers can ask which products sold best on a given day, week or month.",
    image: "/images/sukat.svg",
    techstack: ["FastAPI", "Python", "Gemini"],
    repoUrl: "https://github.com/Sayron123/sukat",
    status: "In progress",
  },
  {
    slug: "inbound-triage",
    title: "Inbound Triage",
    category: "Automation",
    description: "An inbox that groups incoming messages by topic and flags urgent requests.",
    details: "A FastAPI service classifies each message and stores it in Supabase. A Next.js dashboard shows the queue, while a webhook alerts the team when a message needs immediate attention.",
    image: "/images/inbound-triage.svg",
    techstack: ["FastAPI", "Next.js", "Supabase", "Docker"],
    repoUrl: "https://github.com/Sayron123/inbound-triage",
  },
];
