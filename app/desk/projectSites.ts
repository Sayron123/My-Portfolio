import { projects } from "../data/projects";

export const jubeline = {
  slug: "jubeline",
  title: "Jubeline",
  image: "/desk/projects/jubeline.jpg",
  description: "A compact YouTube music player with playlists, voice control and a phone remote.",
  url: "https://jubeline.vercel.app/",
} as const;

// Use the public install page. The versioned deployment redirects visitors to Vercel sign-in.
export const sukat = {
  ...projects.find(project => project.slug === "sukat")!,
  slug: "sukat",
  url: "https://sukat-ruby.vercel.app/install",
} as const;

export const ryu = {
  ...projects.find(project => project.slug === "ryuwanshoy")!,
  slug: "ryuwanshoy",
  url: "https://ryuwanshoy.testgmail050.workers.dev/",
} as const;

export const sites = [jubeline, sukat, ryu] as const;
