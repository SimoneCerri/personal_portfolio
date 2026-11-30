import Link from "next/link";
import { featuredProjects, projects } from "@/lib/projects";

const links = [
  { label: "github", href: "https://github.com/SimoneCerri" },
  { label: "linkedin", href: "https://www.linkedin.com/in/simone-cerri-5b6146b2/" },
];

export default function Home() {
  return (
    <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-10 px-4 py-24 sm:px-8">
      <p className="text-signal text-xs tracking-[0.3em] uppercase">
        <span className="border-signal bg-void/60 border px-2 py-1">signal lost</span>
      </p>

      <h1 className="font-display text-signal flicker text-[clamp(3rem,10vw,7rem)] leading-[0.9] [text-shadow:var(--text-shadow-glow)]">
        &lt;Simone_Cerri/&gt;
        <span aria-hidden className="caret">
          &nbsp;
        </span>
      </h1>

      <div className="text-muted max-w-xl space-y-2 text-base leading-relaxed">
        <p>&gt; full_stack_developer --backend --integrations</p>
        <p>
          &gt; {projects.length} projects recovered, {featuredProjects.length} of them featured.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/projects"
          className="group bg-signal text-void hover:bg-bone inline-flex items-center gap-2 px-5 py-3 text-sm font-bold tracking-wide shadow-[var(--shadow-glow)] transition-colors"
        >
          [ enter the archive ]
          <span aria-hidden className="transition-transform group-hover:translate-x-1">
            →
          </span>
        </Link>

        <nav aria-label="Profiles" className="flex flex-wrap gap-3">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="border-line bg-ash/80 text-bone hover:border-signal hover:text-signal border px-4 py-3 text-sm transition-[color,border-color,box-shadow] hover:shadow-[var(--shadow-glow)]"
            >
              ./{link.label}
            </a>
          ))}
        </nav>
      </div>
    </main>
  );
}
