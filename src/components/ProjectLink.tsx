"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, type ReactNode } from "react";

/**
 * A link whose title travels to the next page. React only pairs two titles that are both on screen, and it looks before
 * Next.js has scrolled the new page to its top. So the scroll happens here, as the old page is taken away.
 */
export function ProjectLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  const followed = useRef(false);

  useLayoutEffect(
    () => () => {
      if (followed.current) window.scrollTo({ top: 0, behavior: "instant" });
    },
    [],
  );

  return (
    <Link href={href} className={className} onNavigate={() => (followed.current = true)}>
      {children}
    </Link>
  );
}
