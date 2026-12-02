import Link from "next/link";
import { ProjectPreview } from "@/components/project-preview";
import { TIER_LABEL, type Project } from "@/lib/project-types";

const MAX_CHIPS = 5;

export function ProjectCard({ project }: { project: Project }) {
  const extra = project.stack.length - MAX_CHIPS;

  return (
    <article className="group border-line bg-ash/90 hover:border-signal flex flex-col border backdrop-blur-sm transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-glow)]">
      <Link
        href={`/projects/${project.slug}`}
        aria-label={`${project.title}: details`}
        className="border-line relative block aspect-video overflow-hidden border-b"
      >
        <ProjectPreview project={project} />
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="text-muted flex items-center justify-between text-[11px] tracking-widest uppercase">
          <span className={project.tier === "featured-candidate" ? "text-signal" : undefined}>
            {TIER_LABEL[project.tier]}
          </span>
          <span>
            {project.year}
            {project.group ? " · team" : ""}
          </span>
        </div>

        <h3 className="text-bone group-hover:text-signal text-lg leading-snug font-bold transition-colors">
          <Link href={`/projects/${project.slug}`} className="hover:underline">
            {project.title}
          </Link>
        </h3>

        <p className="text-muted line-clamp-3 text-sm leading-relaxed">{project.description}</p>

        <ul aria-label="Stack" className="mt-auto flex flex-wrap gap-1.5 pt-2">
          {project.stack.slice(0, MAX_CHIPS).map((tech) => (
            <li
              key={tech}
              className="border-line text-muted group-hover:border-blood group-hover:text-bone border px-2 py-0.5 text-[11px] transition-colors"
            >
              {tech}
            </li>
          ))}
          {extra > 0 && <li className="text-muted px-1 py-0.5 text-[11px]">+{extra}</li>}
        </ul>

        {project.private ? (
          <p className="text-muted text-xs">
            <span className="text-blood">■</span> private repo · company project
          </p>
        ) : (
          <a
            href={project.repo}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted hover:text-signal text-xs transition-colors"
          >
            ./source_code ↗<span className="sr-only"> for {project.title} on GitHub</span>
          </a>
        )}
      </div>
    </article>
  );
}
