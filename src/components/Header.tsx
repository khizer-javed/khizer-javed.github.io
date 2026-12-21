import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience", wide: true },
  { id: "skills", label: "Skills", wide: true },
  { id: "about", label: "About", wide: true },
  { id: "contact", label: "Contact" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-20 bg-ground">
      <div className="wrap flex h-18 items-center justify-between gap-4">
        <Link href="/" className="font-display text-lg font-semibold tracking-tight whitespace-nowrap">
          Khizer Javed
        </Link>
        <nav aria-label="Main" className="-mr-2.5 flex items-center sm:gap-2">
          {links.map((l) => (
            <Link
              key={l.id}
              href={`/#${l.id}`}
              className={`${l.wide ? "hidden md:block" : ""} px-2.5 py-3 hover:text-accent`}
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
