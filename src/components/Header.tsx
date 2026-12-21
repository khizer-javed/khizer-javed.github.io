"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience", wide: true },
  { id: "skills", label: "Skills", wide: true },
  { id: "about", label: "About", wide: true },
  { id: "contact", label: "Contact" },
];

export function Header() {
  const home = usePathname() === "/";
  const [section, setSection] = useState("");
  // The home page opens on the cyan hero, so that is the state in the built HTML.
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    if (!home) return;
    const sections = [...document.querySelectorAll<HTMLElement>("main section[id]")];
    const scrolled = () => {
      // Cyan only while nothing has slid under the header.
      setAtTop(window.scrollY < 8);
      // Links land a section 88px down (scroll-padding-top), so the last one above 100px is the current one.
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const current = atEnd ? sections.at(-1) : sections.findLast((el) => el.getBoundingClientRect().top <= 100);
      setSection(current?.id ?? "");
    };
    scrolled();
    window.addEventListener("scroll", scrolled, { passive: true });
    return () => window.removeEventListener("scroll", scrolled);
  }, [home]);

  return (
    <header
      className={`sticky top-0 z-30 transition-colors duration-300 ${home && atTop ? "on-cyan bg-brand text-on-brand" : "bg-ground"}`}
    >
      <div className="wrap flex h-18 items-center justify-between gap-2 sm:gap-4">
        <Link href="/" className="py-2.5 font-display text-lg font-semibold tracking-tight whitespace-nowrap">
          Khizer Javed
        </Link>
        <nav aria-label="Main" className="-mr-2.5 flex items-center sm:gap-2">
          {links.map((l) => (
            <Link
              key={l.id}
              href={`/#${l.id}`}
              aria-current={home && section === l.id ? "location" : undefined}
              className={`nav-link ${l.wide ? "hidden md:block" : ""} px-1.5 py-3 min-[23rem]:px-2.5`}
            >
              {l.label}
            </Link>
          ))}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
