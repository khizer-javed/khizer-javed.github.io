import type { CSSProperties } from "react";
import { profile } from "@/data/profile";
import { asset } from "@/lib/assets";
import { HeroDepth } from "./HeroDepth";
import { CvButton, heroButton, heroQuietButton } from "./ui";

/** How far a layer travels with the pointer. Near layers move against far ones. */
const depth = (px: number) => ({ "--depth": `${px}px` }) as CSSProperties;

export function Hero() {
  const [first, ...rest] = profile.name.split(" ");

  return (
    <HeroDepth className="hero on-cyan relative isolate overflow-clip bg-brand text-on-brand lg:h-[min(calc(100svh-4.5rem),64rem)] lg:min-h-[42rem]">
      <div className="wrap relative flex h-full flex-col pt-6 lg:justify-center lg:pt-0 lg:pb-10">
        {/* The first name is painted behind the portrait and the surname in front of it. */}
        <h1 className="hero-name">
          <span className="hero-line hero-move relative z-0" style={depth(-10)}>
            <span>{first}</span>
          </span>{" "}
          <span className="hero-line hero-move relative z-20" style={depth(6)}>
            <span>{rest.join(" ")}</span>
          </span>
        </h1>
        <div className="relative z-20 mt-5 lg:mt-8 lg:max-w-[34rem]">
          <p className="max-w-[26ch] font-display text-2xl leading-tight font-semibold sm:text-3xl">{profile.headline}</p>
          <p className="mt-4 max-w-[52ch] leading-relaxed sm:text-lg">{profile.intro}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#projects" className={heroButton}>
              View projects
            </a>
            <CvButton className={heroQuietButton} />
            <a href="#contact" className={`${heroQuietButton} max-sm:hidden`}>
              Contact
            </a>
          </div>
          <p className="mt-6 max-sm:hidden">
            {profile.location}. Currently {profile.currently}.
          </p>
        </div>
        <div className="hero-move relative z-10 mx-auto -mb-6 mt-4 w-[min(100%,26rem)] lg:absolute lg:-right-[4%] lg:-bottom-6 lg:m-0 lg:w-[min(55%,calc((min(100svh-4.5rem,64rem)-1rem)*0.9))]" style={depth(-4)}>
          <picture>
            <source
              type="image/avif"
              sizes="(min-width: 1248px) 660px, (min-width: 1024px) 53vw, (min-width: 456px) 416px, 92vw"
              srcSet={[700, 900, 1300].map((w) => `${asset(`img/portrait-${w}.avif`)} ${w}w`).join(", ")}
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
