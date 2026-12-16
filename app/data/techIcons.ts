import { SiNextdotjs, SiSupabase, SiCloudflare, SiTailwindcss, SiFastapi,
  SiVuedotjs, SiMongodb, SiJsonwebtokens, SiCplusplus, SiMermaid,
  SiArduino, SiFlutter, SiPython, SiDocker, SiGooglegemini } from "react-icons/si";
import { Bot } from "lucide-react"

export const techIcons = {
  "Next.js": SiNextdotjs,
  "Supabase": SiSupabase,
  "Cloudflare": SiCloudflare,
  "Tailwind CSS": SiTailwindcss,
  "FastAPI": SiFastapi,
  "Vue.js": SiVuedotjs,
  "MongoDB": SiMongodb,
  "JWT": SiJsonwebtokens,
  "C++": SiCplusplus,
  "IBM Bob": Bot,
  "Mermaid": SiMermaid,
  "Arduino": SiArduino,
  "Flutter": SiFlutter,
  "Python": SiPython,
  "Docker": SiDocker,
  "Gemini": SiGooglegemini,
} as const;

export type TechName = keyof typeof techIcons;
