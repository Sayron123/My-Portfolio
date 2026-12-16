export interface Certification {
  name: string;
  issuer?: string;
  date: string;
  url?: string;
}

export const certifications: Certification[] = [
  {
    name: "Prompt Engineering with the OpenAI API",
    issuer: "DataCamp",
    date: "Oct 2026",
    url: "https://www.datacamp.com/statement-of-accomplishment/course/f0056ac6474c02d9b0fdd846c3490de4c6767f99?raw=1",
  },
  { name: "Cloud Technical Series: AI in Action", issuer: "Google Cloud APAC", date: "2026" },
  { name: "Foundations of PHP Web Development", date: "Mar 2026" },
  { name: "Cybersecurity Fundamentals", date: "2025" },
  { name: "IoT & Data-Driven Governance", date: "2025" },
];
