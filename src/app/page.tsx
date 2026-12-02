import Link from "next/link";
import { ProjectCard } from "@/components/project-card";
import { EmailLink } from "@/components/email-link";
import { SignalStatus } from "@/components/signal-status";
import { experience, profile, skills } from "@/content/profile";
import { cvUrl } from "@/lib/cv";
import { featuredProjects, projects } from "@/lib/projects";

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="font-display text-signal text-4xl leading-none sm:text-5xl">
      <span className="text-muted">&gt; </span>
      {children}
    </h2>
  );
}

export default function Home() {
  const featured = featuredProjects.slice(0, 6);
  const latest = experience[0];
  const cv = cvUrl();

  return (
    <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-28 px-4 pb-8 sm:px-8">
      {/* Hero */}
      <section className="flex min-h-[calc(100svh-4rem)] flex-col justify-center gap-8 py-16">
        <SignalStatus />

        <h1 className="font-display text-signal flicker text-[clamp(3rem,10vw,7rem)] leading-[0.9] [text-shadow:var(--text-shadow-glow)]">
          &lt;Simone_Cerri/&gt;
          <span aria-hidden className="caret">
            &nbsp;
          </span>
        </h1>

        <div className="max-w-2xl space-y-3">
          <p className="text-bone text-lg sm:text-xl">{profile.role}</p>
          <p className="text-muted leading-relaxed">{profile.headline}</p>
          <p className="text-muted flex items-center gap-2 text-xs">
            <span className="bg-signal inline-block size-1.5 animate-pulse rounded-full" />
            available for work · {profile.location}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/projects"
            className="group bg-signal text-void hover:bg-bone inline-flex items-center gap-2 px-5 py-3 text-sm font-bold tracking-wide shadow-[var(--shadow-glow)] transition-colors"
          >
            [ enter the archive · {projects.length} ]
            <span aria-hidden className="transition-transform group-hover:translate-x-1">
              →
            </span>
          </Link>
          <Link
            href="/about"
            className="border-line bg-ash/80 text-bone hover:border-signal hover:text-signal border px-4 py-3 text-sm transition-colors"
          >
            ./about_me
          </Link>
          <a
            href={profile.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted hover:text-signal px-2 py-3 text-sm transition-colors"
          >
            ./github ↗
          </a>
          <a
            href={profile.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted hover:text-signal px-2 py-3 text-sm transition-colors"
          >
            ./linkedin ↗
          </a>
          <EmailLink user={profile.email.user} domain={profile.email.domain} />
          {cv && (
            <a
              href={cv}
              download
              className="text-muted hover:text-signal px-2 py-3 text-sm transition-colors"
            >
              ./cv.pdf ↓
            </a>
          )}
        </div>
      </section>

      {/* Featured */}
      <section aria-labelledby="featured" className="flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionTitle id="featured">featured_signals</SectionTitle>
          <Link href="/projects" className="text-muted hover:text-signal text-sm transition-colors">
            view all {projects.length} projects →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </section>

      {/* Stack */}
      <section aria-labelledby="stack" className="flex flex-col gap-8">
        <SectionTitle id="stack">stack</SectionTitle>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {skills.map((group) => (
            <div key={group.group} className="border-line bg-ash/80 border p-4 backdrop-blur-sm">
              <h3 className="text-signal mb-3 text-xs tracking-[0.25em] uppercase">
                {"// "}
                {group.group}
              </h3>
              <ul className="flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <li key={item} className="border-line text-bone border px-2 py-0.5 text-xs">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Now */}
      <section aria-labelledby="now" className="flex flex-col gap-8">
        <SectionTitle id="now">currently</SectionTitle>
        <div className="border-line bg-ash/80 flex flex-col gap-4 border p-6 backdrop-blur-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-bone text-lg font-bold">
              {latest.role} <span className="text-signal">@ {latest.company}</span>
            </p>
            <p className="text-muted text-xs">
              {latest.period} · {latest.place}
            </p>
          </div>
          <ul className="text-muted space-y-2 text-sm leading-relaxed">
            {latest.points.slice(0, 3).map((point) => (
              <li key={point} className="flex gap-2">
                <span className="text-signal">▸</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <Link
            href="/about"
            className="text-muted hover:text-signal w-fit text-sm transition-colors"
          >
            full experience →
          </Link>
        </div>
      </section>

      {/* Contact */}
      <section
        aria-labelledby="contact"
        className="border-signal/60 bg-void/80 flex flex-col gap-6 border p-6 shadow-[var(--shadow-glow)] backdrop-blur-sm sm:p-10"
      >
        <SectionTitle id="contact">open_channel</SectionTitle>
        <p className="text-bone max-w-2xl leading-relaxed">{profile.availability}</p>
        <div className="flex flex-wrap items-center gap-4">
          <a
            href={profile.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="border-line text-bone hover:border-signal hover:text-signal border px-5 py-3 text-sm transition-colors"
          >
            ./linkedin ↗
          </a>
          <EmailLink user={profile.email.user} domain={profile.email.domain} variant="button" />
          {cv && (
            <a
              href={cv}
              download
              className="border-line text-bone hover:border-signal hover:text-signal border px-5 py-3 text-sm transition-colors"
            >
              ./download_cv ↓
            </a>
          )}
        </div>
      </section>
    </main>
  );
}
