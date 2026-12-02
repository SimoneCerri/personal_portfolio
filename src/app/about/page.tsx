import type { Metadata } from "next";
import Link from "next/link";
import { EmailLink } from "@/components/email-link";
import { education, experience, interests, languages, profile, skills } from "@/content/profile";
import { cvUrl } from "@/lib/cv";

export const metadata: Metadata = {
  title: "About · Simone Cerri",
  description:
    "Simone Cerri, full stack developer in Pisa: ERP back ends, Odoo integrations, Laravel, Vue and React. Experience, stack and availability.",
};

export default function AboutPage() {
  const cv = cvUrl();

  return (
    <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col gap-20 px-4 py-16 sm:px-8">
      <header className="flex flex-col gap-6">
        <p className="text-signal text-xs tracking-[0.3em] uppercase">
          <span className="border-signal bg-void/60 border px-3 py-1">who_am_I</span>
        </p>
        <h1 className="font-display text-signal text-[clamp(2.5rem,8vw,5rem)] leading-none [text-shadow:var(--text-shadow-glow)]">
          ./about_me
        </h1>
        <div className="text-muted max-w-3xl space-y-4 leading-relaxed">
          {profile.intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <p className="text-muted flex items-center gap-2 text-xs">
          <span className="bg-signal inline-block size-1.5 animate-pulse rounded-full" />
          {profile.location}
        </p>
      </header>

      {/* Experience timeline */}
      <section aria-labelledby="experience" className="flex flex-col gap-8">
        <h2 id="experience" className="font-display text-signal text-4xl sm:text-5xl">
          <span className="text-muted">&gt; </span>experience
        </h2>
        <ol className="border-line relative flex flex-col gap-10 border-l pl-6">
          {experience.map((item) => (
            <li key={`${item.company}-${item.period}`} className="relative">
              <span
                aria-hidden
                className="bg-signal absolute top-2 -left-[29px] size-2.5 shadow-[var(--shadow-glow)]"
              />
              <p className="text-muted text-xs tracking-widest uppercase">
                {item.period} · {item.place}
              </p>
              <h3 className="text-bone mt-1 text-lg font-bold">
                {item.role} <span className="text-signal">@ {item.company}</span>
              </h3>
              <ul className="text-muted mt-3 space-y-2 text-sm leading-relaxed">
                {item.points.map((point) => (
                  <li key={point} className="flex gap-2">
                    <span className="text-signal">▸</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      {/* Stack */}
      <section aria-labelledby="stack" className="flex flex-col gap-8">
        <h2 id="stack" className="font-display text-signal text-4xl sm:text-5xl">
          <span className="text-muted">&gt; </span>stack
        </h2>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {skills.map((group) => (
            <div key={group.group} className="border-line bg-ash/80 border p-4 backdrop-blur-sm">
              <dt className="text-signal mb-3 text-xs tracking-[0.25em] uppercase">
                {"// "}
                {group.group}
              </dt>
              <dd className="text-bone text-sm leading-relaxed">{group.items.join(" · ")}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Education, languages, interests */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border-line bg-ash/80 border p-4 backdrop-blur-sm">
          <h2 className="text-signal mb-3 text-xs tracking-[0.25em] uppercase">{"// education"}</h2>
          <ul className="space-y-2 text-sm">
            {education.map((item) => (
              <li key={item.title}>
                <p className="text-bone">{item.title}</p>
                <p className="text-muted text-xs">{item.place}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="border-line bg-ash/80 border p-4 backdrop-blur-sm">
          <h2 className="text-signal mb-3 text-xs tracking-[0.25em] uppercase">{"// languages"}</h2>
          <ul className="space-y-1 text-sm">
            {languages.map((language) => (
              <li key={language.name} className="flex justify-between gap-2">
                <span className="text-bone">{language.name}</span>
                <span className="text-muted">{language.level}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="border-line bg-ash/80 border p-4 backdrop-blur-sm">
          <h2 className="text-signal mb-3 text-xs tracking-[0.25em] uppercase">{"// offline"}</h2>
          <p className="text-bone text-sm">{interests.join(" · ")}</p>
        </div>
      </section>

      {/* Freelance + contact */}
      <section
        aria-labelledby="work"
        className="border-signal/60 bg-void/80 flex flex-col gap-6 border p-6 shadow-[var(--shadow-glow)] backdrop-blur-sm sm:p-10"
      >
        <h2 id="work" className="font-display text-signal text-4xl sm:text-5xl">
          <span className="text-muted">&gt; </span>work_with_me
        </h2>
        <p className="text-bone max-w-2xl leading-relaxed">{profile.availability}</p>
        <div className="flex flex-wrap items-center gap-3">
          <EmailLink user={profile.email.user} domain={profile.email.domain} variant="button" />
          <a
            href={profile.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="border-line text-bone hover:border-signal hover:text-signal border px-5 py-3 text-sm transition-colors"
          >
            ./linkedin ↗
          </a>
          {cv && (
            <a
              href={cv}
              download
              className="border-line text-bone hover:border-signal hover:text-signal border px-5 py-3 text-sm transition-colors"
            >
              ./download_cv ↓
            </a>
          )}
          <Link
            href="/projects"
            className="border-line text-bone hover:border-signal hover:text-signal border px-5 py-3 text-sm transition-colors"
          >
            ./projects
          </Link>
        </div>
      </section>
    </main>
  );
}
