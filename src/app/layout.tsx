import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import Link from "next/link";
import { Header } from "@/components/Header";
import { MotionToggle } from "@/components/MotionToggle";
import { ScrollTop } from "@/components/ScrollTop";
import { textLink } from "@/components/ui";
import { profile } from "@/data/profile";
import { siteTitle } from "@/lib/seo";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });

export const metadata: Metadata = {
  title: { default: siteTitle, template: `%s | ${profile.name}` },
  description: profile.summary,
};

// Runs before paint: white unless the visitor chose dark here, and as much motion as the device or the visitor asked for.
const themeScript = `var t,m,d=document.documentElement.dataset;try{t=localStorage.getItem("mode");m=localStorage.getItem("motion")}catch(e){}d.theme=t||"light";d.motion=m||(matchMedia("(prefers-reduced-motion: reduce)").matches?"calm":"full")`;

const footerLinks = [
  ["Email", `mailto:${profile.email}`],
  ["LinkedIn", profile.linkedin],
  ["GitHub", profile.github],
  ["Rawtape", profile.rawtape],
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${geist.variable} ${bricolage.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-40 rounded-full bg-brand px-5 py-3 text-on-brand focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-5 focus:py-3"
        >
          Skip to content
        </a>
        <Header />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <ScrollTop />
        <footer className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-10">
          <Link href="/" className="inline-flex min-h-11 items-center font-medium">
            {profile.name}
          </Link>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {footerLinks.map(([label, href]) => (
              <li key={label}>
                <a href={href} className={textLink}>
                  {label}
                </a>
              </li>
            ))}
            <li>
              <MotionToggle className={textLink} />
            </li>
          </ul>
        </footer>
      </body>
    </html>
  );
}
