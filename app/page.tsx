import type { Metadata } from "next";
import Workspace from "./desk/Workspace";

const title = "Sayron Pabilando — Full-Stack Developer";
const description = "Explore Sayron’s interactive desk, browse his GitHub projects, and view his résumé and certificates.";
const image = {
  url: "/desk/homepage.jpg", width: 1200, height: 630,
  alt: "Sayron’s 3D desk with his résumé on the monitor and his acoustic guitar on the left",
};

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  title,
  description,
  openGraph: { title, description, type: "website", url: "/", images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export default function Home() {
  return <Workspace />;
}
