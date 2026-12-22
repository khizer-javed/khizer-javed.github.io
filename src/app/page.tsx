import { CopyEmail } from "@/components/CopyEmail";
import { Entrances } from "@/components/Entrances";
import { Hero } from "@/components/Hero";
import { JsonLd } from "@/components/JsonLd";
import { Pointer } from "@/components/Pointer";
import { ProjectCard } from "@/components/ProjectCard";
import { Skills } from "@/components/Skills";
import { SectionTitle } from "@/components/ui";
import { experience, moreWork, profile, skills } from "@/data/profile";
import { projects } from "@/data/projects";
import { skillGroups, work } from "@/data/used";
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

const fieldLink =
  "magnet inline-flex min-h-11 items-center font-medium underline decoration-on-brand/50 decoration-2 underline-offset-4 hover:decoration-on-brand focus-visible:outline-on-brand";

export default function Home() {
  return (
    <>
      <JsonLd data={person} />
      <Hero />
      <Entrances />
      <Pointer />

      <section id="projects" className="wrap pt-20 pb-24 lg:pt-28 lg:pb-36">
        <SectionTitle>Selected projects</SectionTitle>
        <p data-enter="up" className="mt-4 max-w-[60ch] text-lg leading-relaxed">
          Four of these have a small working version on this page. Play a market back, cut a till off from the internet, write
          a post, or finish a ticket.
        </p>
        <div className="mt-12 flex flex-col gap-20 lg:gap-28">
          {projects.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      </section>

      <section className="bg-tint py-20 lg:py-28">
        <div className="wrap">
          <SectionTitle>More work</SectionTitle>
          <ul className="mt-10 grid gap-6 md:grid-cols-2">
            {moreWork.map((w) => (
              <li key={w.title} data-enter="deal" className="work-card follow tilt">
                <h3 className="text-2xl text-wrap">{w.title}</h3>
                <p className="mt-1 text-muted">{w.context}</p>
                <p className="mt-3 max-w-[60ch] leading-relaxed">{w.text}</p>
                {w.stack && <p className="mt-3 text-muted">{w.stack.join(", ")}</p>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="experience" className="wrap py-24 lg:py-32">
        <SectionTitle>Experience</SectionTitle>
        <ol className="mt-12 flex flex-col gap-12">
          {experience.map((job) => (
            <li key={job.company} data-enter="job" className="job grid gap-x-12 gap-y-4 md:grid-cols-12">
              <p className="text-muted md:col-span-3 md:pt-1">
                {job.period}
                {job.location && <span className="block">{job.location}</span>}
              </p>
              <div className="flex gap-5 md:col-span-9">
                <div className="job-line shrink-0">
                  <img
                    loading="lazy"
                    src={asset(`img/logo-${job.logo}.webp`)}
                    alt=""
                    width={64}
                    height={64}
                    className="size-14 rounded-xl sm:size-16"
                  />
                </div>
                <div className="job-text">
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
        <SectionTitle>Skills</SectionTitle>
        <Skills groups={skillGroups} work={work.map((w) => w.name)} />
      </section>

      <section id="about" className="wrap grid gap-x-12 gap-y-10 pb-24 lg:grid-cols-12 lg:pb-32">
        <div className="lg:col-span-7">
          <SectionTitle>About</SectionTitle>
          <div data-enter="sharpen" className="mt-8 flex max-w-[62ch] flex-col gap-5 text-lg leading-relaxed">
            {profile.about.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </div>
        <div data-enter="right" className="flex flex-col gap-8 lg:col-span-5 lg:pt-20">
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

      <section id="contact" className="contact-panel bg-brand py-20 text-on-brand lg:py-28">
        <div className="wrap">
          <SectionTitle>Contact</SectionTitle>
          <p data-enter="up" className="mt-6 max-w-[44ch] text-2xl leading-snug sm:text-3xl">{profile.contact}</p>
          <div data-enter="pop" className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5 text-lg">
            <CopyEmail email={profile.email} />
            <a href={`mailto:${profile.email}`} className={fieldLink}>
              Write an email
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
