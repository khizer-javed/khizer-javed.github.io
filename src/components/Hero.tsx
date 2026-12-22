import type { CSSProperties } from "react";
import { profile } from "@/data/profile";
import { asset } from "@/lib/assets";
import { HeroDepth } from "./HeroDepth";
import { MotionToggle } from "./MotionToggle";
import { CvButton, heroButton, heroQuietButton } from "./ui";

/** How far a layer travels with the pointer. Near layers move against far ones. */
const depth = (px: number) => ({ "--depth": `${px}px` }) as CSSProperties;

/**
 * Together with the header it is exactly one screen tall. On wide screens the surname passes in front of the white shirt, below the face. The name and the portrait are sized in
 * the same unit (--u in globals.css), so they meet at the same place on every screen.
 */
export function Hero() {
  const [first, ...rest] = profile.name.split(" ");

  return (
    <HeroDepth className="hero on-cyan relative isolate flex flex-col overflow-clip bg-brand text-on-brand">
      <div className="calm-note">
        <p className="wrap flex flex-wrap items-center gap-x-4 py-1.5 max-sm:text-sm">
          <span>
            Animations are off<span className="max-sm:hidden">, because your device asks for that</span>.
          </span>
          <MotionToggle className="inline-flex min-h-11 items-center font-medium underline decoration-2 underline-offset-4" />
        </p>
      </div>
      <div className="hero-stage wrap relative flex flex-1 flex-col">
        <h1 className="hero-name relative z-20">
          <span className="hero-line hero-move" style={depth(-10)}>
            <span>{first}</span>
          </span>{" "}
          <span className="hero-line hero-move" style={depth(6)}>
            <span>{rest.join(" ")}</span>
          </span>
        </h1>
        <p className="hero-headline z-20 mt-5 max-w-[26ch] font-display leading-tight font-semibold wide:mt-0">
          {profile.headline}
        </p>
        <div className="hero-text relative z-20 mt-4 sm:text-lg">
          <p className="max-w-[52ch] leading-relaxed">{profile.intro}</p>
          <div className="hero-buttons mt-6 flex flex-wrap gap-3 text-base wide:mt-5 wide:gap-2.5">
            <a href="#projects" className={heroButton}>
              View projects
            </a>
            <CvButton className={heroQuietButton} />
            <a href="#contact" className={`${heroQuietButton} max-sm:hidden`}>
              Contact
            </a>
          </div>
        </div>
        <p className="hero-place relative z-20 mt-6 text-base wide:mt-4">
          {profile.location}. Currently {profile.currently}.
        </p>
        <div className="hero-portrait hero-move relative z-10 mt-4 -mb-6" style={depth(-4)}>
          <picture className="hero-photo">
            <source
              type="image/avif"
              sizes="(min-width: 64rem) and (min-aspect-ratio: 1/1) min(52vw, 92vh), (min-width: 50rem) and (min-aspect-ratio: 4/3) min(52vw, 92vh), max(12rem, min(92vw, 88vh - 30rem))"
              srcSet={[500, 700, 900, 1300].map((w) => `${asset(`img/portrait-${w}.avif`)} ${w}w`).join(", ")}
            />
            <img
              fetchPriority="high"
              src={asset("img/portrait-900.webp")}
              width={1300}
              height={1473}
              alt={`Portrait of ${profile.name}`}
              className="hero-drift h-auto w-full"
            />
          </picture>
        </div>
      </div>
    </HeroDepth>
  );
}
