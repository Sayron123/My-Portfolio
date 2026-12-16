import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import { ThemeProvider } from "next-themes";
import "./globals.css";

// Excalifont: the hand-drawn site font.
const excalifont = localFont({
  src: "./fonts/Excalifont-Regular.woff2",
  variable: "--font-excalifont",
  display: "swap",
});

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sayron-portfolio.sayrondpabilando.workers.dev"),
  title: "Sayron Pabilando — Full-Stack Developer",
  description: "Portfolio of Sayron Pabilando — full-stack web apps, AI tools and connected devices built in Quezon City, Philippines.",
  openGraph: {
    title: "Sayron Pabilando — Full-Stack Developer",
    description: "Explore my comic publishing platform, AI study tools and automated garden.",
    url: "https://sayron-portfolio.sayrondpabilando.workers.dev",
    siteName: "Sayron Pabilando Portfolio",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sayron Pabilando — Full-Stack Developer",
    description: "Explore my comic publishing platform, AI study tools and automated garden.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${excalifont.variable} ${geist.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}