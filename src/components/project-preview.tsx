import Image from "next/image";
import { PreviewVideo } from "@/components/preview-video";
import type { Project } from "@/lib/project-types";

const TYPE_GLYPH: Record<string, string> = {
  "web-app": "[app]",
  "full-stack": "[fs]",
  "landing-page": "[lp]",
  "layout-clone": "[ui]",
  game: "[gm]",
  api: "[api]",
  database: "[db]",
  exercise: "[ex]",
};

/** Stable pseudo-random numbers from the slug, so each placeholder looks unique but never changes. */
function seeded(slug: string, count: number): number[] {
  let hash = 2166136261;
  for (const char of slug) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  const values: number[] = [];
  for (let i = 0; i < count; i++) {
    hash = Math.imul(hash ^ (hash >>> 15), 2246822507);
    values.push(((hash >>> 0) % 1000) / 1000);
  }
  return values;
}

/**
 * Card preview: a muted looping video or a screenshot when available,
 * otherwise a generated "signal" placeholder in the site style.
 */
export function ProjectPreview({ project }: { project: Project }) {
  const { media } = project;

  if (media?.video) {
    return (
      <PreviewVideo src={media.video} poster={media.image} label={`${project.title} preview`} />
    );
  }

  if (media?.image) {
    return (
      <Image
        src={media.image}
        alt={`${project.title} screenshot`}
        fill
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className={
          // ER diagrams must be seen whole; screenshots fill the frame.
          project.type === "database" ? "bg-bone object-contain p-2" : "object-cover object-top"
        }
      />
    );
  }

  const bars = seeded(project.slug, 14);

  return (
    <div
      aria-hidden
      className="bg-ash relative flex h-full w-full flex-col justify-between overflow-hidden p-4"
    >
      <div className="text-muted flex items-center justify-between text-[11px]">
        <span>$ open {project.slug}</span>
        <span className="text-signal">● rec</span>
      </div>

      <div className="flex h-16 items-end gap-1">
        {bars.map((value, index) => (
          <span
            key={index}
            className="bg-signal/70 group-hover:bg-signal w-full transition-[height,background-color] duration-500"
            style={{ height: `${15 + value * 85}%` }}
          />
        ))}
      </div>

      <div className="flex items-end justify-between">
        <span className="font-display text-signal text-4xl leading-none [text-shadow:var(--text-shadow-glow)]">
          {TYPE_GLYPH[project.type] ?? "[??]"}
        </span>
        <span className="text-muted text-[11px]">{project.stack.slice(0, 2).join(" · ")}</span>
      </div>

      <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent_0_2px,rgb(0_0_0/0.35)_2px_3px)]" />
    </div>
  );
}
