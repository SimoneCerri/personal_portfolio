import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectPreview } from "@/components/project-preview";
import { caseStudies, type CaseStudy } from "@/content/case-studies";
import { getNeighbours, getProject, projects, TIER_LABEL } from "@/lib/projects";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: `${project.title} · Simone Cerri`,
    description: project.description.slice(0, 160),
  };
}

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-display text-signal text-3xl sm:text-4xl">
      <span className="text-muted">&gt; </span>
      {children}
    </h2>
  );
}

function ArchitectureDiagram({ study }: { study: CaseStudy }) {
  const { columns, flows } = study.architecture;
  return (
    <figure className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        {columns.map((column, index) => (
          <div
            key={column.title}
            className="border-line bg-ash/80 relative flex flex-col gap-2 border p-3 backdrop-blur-sm"
          >
            <p className="text-signal text-[11px] tracking-[0.25em] uppercase">
              {"// "}
              {column.title}
            </p>
            {column.nodes.map((node) => (
              <div key={node.name} className="border-line bg-void/70 border px-3 py-2">
                <p className="text-bone text-sm font-bold">{node.name}</p>
                <p className="text-muted text-xs">{node.detail}</p>
              </div>
            ))}
            {index < columns.length - 1 && (
              <span
                aria-hidden
                className="text-signal absolute top-1/2 -right-3 z-10 hidden -translate-y-1/2 text-lg md:block"
              >
                ▸
              </span>
            )}
          </div>
        ))}
      </div>
      <figcaption className="text-muted space-y-1 text-sm">
        {flows.map((flow) => (
          <p key={flow} className="flex gap-2">
            <span className="text-signal">⇄</span>
            <span>{flow}</span>
          </p>
        ))}
      </figcaption>
    </figure>
  );
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const study = caseStudies[project.slug];
  const { newer, older } = getNeighbours(project.slug);

  return (
    <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col gap-14 px-4 py-12 sm:px-8">
      <Link
        href="/projects"
        className="text-muted hover:text-signal w-fit text-sm transition-colors"
      >
        ← cd ../projects
      </Link>

      <header className="flex flex-col gap-4">
        <p className="text-muted flex flex-wrap gap-x-3 gap-y-1 text-xs tracking-widest uppercase">
          <span className={project.tier === "featured-candidate" ? "text-signal" : undefined}>
            {TIER_LABEL[project.tier]}
          </span>
          <span>{project.year}</span>
          <span>{project.type.replace("-", " ")}</span>
          {project.group && <span>team project</span>}
          {project.private && <span className="text-blood">private repo</span>}
        </p>
        <h1 className="font-display text-signal text-[clamp(2.25rem,7vw,4.5rem)] leading-none [text-shadow:var(--text-shadow-glow)]">
          {project.title}
        </h1>
        {study && <p className="text-bone max-w-3xl text-lg leading-relaxed">{study.summary}</p>}
      </header>

      <div className="border-line bg-ash relative aspect-video overflow-hidden border shadow-[var(--shadow-glow)]">
        {project.media?.video ? (
          <video
            className="h-full w-full object-cover object-top"
            src={project.media.video}
            poster={project.media.image}
            controls
            muted
            loop
            playsInline
            autoPlay
            preload="metadata"
            aria-label={`${project.title} demo`}
          />
        ) : (
          <ProjectPreview project={project} />
        )}
      </div>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-[1fr_16rem]">
        <section className="flex flex-col gap-6">
          <Heading>overview</Heading>
          <p className="text-muted leading-relaxed">{project.description}</p>
          {project.features.length > 0 && (
            <ul className="text-muted space-y-2 text-sm leading-relaxed">
              {project.features.map((feature) => (
                <li key={feature} className="flex gap-2">
                  <span className="text-signal">▸</span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="flex flex-col gap-6">
          <div className="border-line bg-ash/80 border p-4 backdrop-blur-sm">
            <h2 className="text-signal mb-3 text-xs tracking-[0.25em] uppercase">{"// stack"}</h2>
            <ul className="flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <li key={tech} className="border-line text-bone border px-2 py-0.5 text-xs">
                  {tech}
                </li>
              ))}
            </ul>
          </div>
          <div className="border-line bg-ash/80 border p-4 backdrop-blur-sm">
            <h2 className="text-signal mb-3 text-xs tracking-[0.25em] uppercase">{"// source"}</h2>
            {project.private ? (
              <p className="text-muted text-sm">
                Private company repository: architecture and demo shown here, code walkthrough on
                request.
              </p>
            ) : (
              <a
                href={project.repo}
                target="_blank"
                rel="noopener noreferrer"
                className="text-bone hover:text-signal text-sm transition-colors"
              >
                ./github ↗
              </a>
            )}
          </div>
        </aside>
      </div>

      {study && (
        <>
          <section className="flex flex-col gap-6">
            <Heading>context</Heading>
            <div className="text-muted max-w-3xl space-y-4 leading-relaxed">
              {study.context.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <p className="text-bone text-sm">
              <span className="text-signal">role · </span>
              {study.role}
            </p>
          </section>

          <section className="flex flex-col gap-6">
            <Heading>architecture</Heading>
            <ArchitectureDiagram study={study} />
          </section>

          {study.sections.map((section) => (
            <section key={section.title} className="flex flex-col gap-6">
              <Heading>{section.title.replaceAll(" ", "_")}</Heading>
              <ul className="text-muted max-w-3xl space-y-3 leading-relaxed">
                {section.points.map((point) => (
                  <li key={point} className="flex gap-2">
                    <span className="text-signal">▸</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <p className="border-line text-muted border border-dashed p-4 text-sm">
            <span className="text-signal">status · </span>
            {study.status} The demo above runs locally on invented data; no company data is shown.
          </p>
        </>
      )}

      <nav
        aria-label="More projects"
        className="border-line grid grid-cols-1 gap-3 border-t pt-8 sm:grid-cols-2"
      >
        {newer ? (
          <Link
            href={`/projects/${newer.slug}`}
            className="border-line bg-ash/80 hover:border-signal group border p-4 transition-colors"
          >
            <p className="text-muted text-xs">← newer</p>
            <p className="text-bone group-hover:text-signal text-sm font-bold transition-colors">
              {newer.title}
            </p>
          </Link>
        ) : (
          <span />
        )}
        {older && (
          <Link
            href={`/projects/${older.slug}`}
            className="border-line bg-ash/80 hover:border-signal group border p-4 text-right transition-colors"
          >
            <p className="text-muted text-xs">older →</p>
            <p className="text-bone group-hover:text-signal text-sm font-bold transition-colors">
              {older.title}
            </p>
          </Link>
        )}
      </nav>
    </main>
  );
}
