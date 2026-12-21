import { JsonLd } from "@/components/JsonLd";
import { ProjectCard } from "@/components/ProjectCard";
import { CvButton, primaryButton, quietButton, Tags } from "@/components/ui";
import { experience, moreWork, profile, skills } from "@/data/profile";
import { projects } from "@/data/projects";
import { asset, hasHeadshot } from "@/lib/assets";
import { pageMeta, siteTitle, url } from "@/lib/seo";

export const metadata = pageMeta({ title: siteTitle, description: `${profile.summary.split(". ")[0]}.`, path: "/" });

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.headline,
  description: profile.summary,
  url: url("/"),
  email: `mailto:${profile.email}`,
  ...(hasHeadshot && { image: url("/headshot.jpg") }),
  address: { "@type": "PostalAddress", addressLocality: "Islamabad", addressCountry: "PK" },
  alumniOf: { "@type": "CollegeOrUniversity", name: profile.education.school },
  knowsAbout: skills.flatMap((s) => s.items),
  sameAs: [profile.linkedin, profile.github, profile.rawtape],
};

const portrait = "aspect-square w-24 shrink-0 rounded-2xl lg:w-full";
const fieldLink =
  "font-medium underline decoration-white/50 decoration-2 underline-offset-4 hover:decoration-white focus-visible:outline-white";

export default function Home() {
  return (
    <>
      <JsonLd data={person} />
      <section className="wrap grid gap-x-12 gap-y-8 pt-8 pb-16 sm:pt-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <h1 className="text-[clamp(2.75rem,1.4rem+6.2vw,6.25rem)] leading-[0.95] tracking-[-0.035em]">
            {profile.name}
          </h1>
          <p className="mt-5 max-w-[34ch] font-display text-2xl leading-tight font-medium text-accent sm:text-3xl">
            {profile.headline}
          </p>
          <p className="mt-5 text-lg leading-relaxed">{profile.intro}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#projects" className={primaryButton}>
              View projects
            </a>
            <CvButton className={quietButton} />
            <a href="#contact" className={quietButton}>
              Contact
            </a>
          </div>
        </div>
        <div className="flex items-center gap-5 lg:col-span-4 lg:flex-col lg:items-start lg:justify-between lg:pt-2">
          {hasHeadshot ? (
            <img
              src={asset("headshot.jpg")}
              alt={`Portrait of ${profile.name}`}
              width={320}
              height={320}
              className={`${portrait} object-cover object-top`}
            />
          ) : (
            <div
              aria-hidden="true"
              className={`${portrait} grid place-items-center bg-field font-display text-4xl font-semibold tracking-tight text-white lg:text-[8.5rem]`}
            >
              {profile.initials}
            </div>
          )}
          <div className="leading-relaxed">
            <p className="font-display text-xl leading-snug font-semibold">{profile.availability}</p>
            <p className="mt-1">{profile.location}</p>
            <p className="text-muted">Currently: {profile.currently}</p>
          </div>
        </div>
      </section>

      <section id="projects" className="wrap pb-24 lg:pb-36">
        <h2 className="section-title">Selected projects</h2>
        <div className="mt-8 flex flex-col gap-20 lg:gap-28">
          {projects.map((p, i) => (
            <ProjectCard key={p.slug} project={p} index={i} />
          ))}
        </div>
      </section>

      <section className="bg-tint py-20 lg:py-28">
        <div className="wrap">
          <h2 className="section-title">More work</h2>
          <ul className="mt-10 grid gap-x-12 gap-y-12 md:grid-cols-2">
            {moreWork.map((w) => (
              <li key={w.title}>
                <h3 className="text-2xl">{w.title}</h3>
                <p className="mt-1 text-muted">{w.context}</p>
                <p className="mt-3 max-w-[60ch] leading-relaxed">{w.text}</p>
                {w.stack && <p className="mt-3 text-muted">{w.stack.join(", ")}</p>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="experience" className="wrap py-24 lg:py-32">
        <h2 className="section-title">Experience</h2>
        <ol className="mt-12 flex flex-col gap-12">
          {experience.map((job) => (
            <li key={job.company} className="grid gap-x-12 gap-y-4 md:grid-cols-12">
              <p className="text-muted md:col-span-3 md:pt-1">
                {job.period}
                {job.location && <span className="block">{job.location}</span>}
              </p>
              <div className="flex gap-5 md:col-span-9">
                <img
                  loading="lazy"
                  src={asset(`img/logo-${job.logo}.webp`)}
                  alt=""
                  width={64}
                  height={64}
                  className="size-14 shrink-0 rounded-xl sm:size-16"
                />
                <div>
                  <h3 className="text-2xl leading-tight">{job.role}</h3>
                  <p className="mt-1 font-medium">{job.company}</p>
                  <p className="mt-3 max-w-[62ch] leading-relaxed">{job.summary}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="skills" className="wrap pb-24 lg:pb-32">
        <h2 className="section-title">Skills</h2>
        <div className="mt-10 grid gap-x-12 gap-y-9 md:grid-cols-2">
          {skills.map((s) => (
            <div key={s.group}>
              <h3 className="mb-3 text-xl">{s.group}</h3>
              <Tags items={s.items} label={s.group} />
            </div>
          ))}
        </div>
      </section>

      <section id="about" className="wrap grid gap-x-12 gap-y-10 pb-24 lg:grid-cols-12 lg:pb-32">
        <div className="lg:col-span-7">
          <h2 className="section-title">About</h2>
          <div className="mt-8 flex max-w-[62ch] flex-col gap-5 text-lg leading-relaxed">
            {profile.about.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-8 lg:col-span-5 lg:pt-20">
          <div>
            <h3 className="text-xl">Education</h3>
            <p className="mt-2 font-medium">{profile.education.degree}</p>
            <p>{profile.education.school}</p>
            <p className="text-muted">{profile.education.period}</p>
          </div>
          <div>
            <h3 className="text-xl">Languages</h3>
            <p className="mt-2">{profile.languages}</p>
          </div>
        </div>
      </section>

      <section id="contact" className="bg-field py-20 text-white lg:py-28">
        <div className="wrap">
          <h2 className="section-title">Contact</h2>
          <p className="mt-6 max-w-[44ch] text-2xl leading-snug sm:text-3xl">{profile.lookingFor}</p>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5 text-lg">
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex min-h-13 items-center rounded-full bg-white px-6 font-medium text-field transition-colors hover:bg-white/88 focus-visible:outline-white"
            >
              {profile.email}
            </a>
            <a href={profile.linkedin} className={fieldLink}>
              LinkedIn
            </a>
            <a href={profile.github} className={fieldLink}>
              GitHub
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
