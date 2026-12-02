// Server-only data access: imports the full catalog (with internal notes).
// Client Components must import from "@/lib/project-types" instead.
import "server-only";
import catalog from "@/content/projects.json";
import capturedMedia from "@/content/media.json"; // written by scripts/capture/capture.mjs
import type { Project, ProjectMedia, ProjectTier } from "@/lib/project-types";

export { TIER_LABEL } from "@/lib/project-types";
export type { Project, ProjectMedia, ProjectTier } from "@/lib/project-types";

/** Full catalog entry. `notes` and `quality` are internal and never sent to the browser. */
type CatalogEntry = {
  slug: string;
  repo: string;
  title: string;
  description: string;
  type: string;
  tier: ProjectTier;
  stack: string[];
  features: string[];
  date: string;
  group: boolean;
  preview: string;
  quality: number;
  notes: string;
  private?: boolean;
  media?: ProjectMedia;
};

const HIDDEN = new Set([
  "4MB-backend",
  "4MB-frontend",
  "vue-hello",
  "laravel-dc-comics",
  "SimoneCerri",
]);

const TIER_ORDER: Record<ProjectTier, number> = {
  "featured-candidate": 0,
  project: 1,
  exercise: 2,
};

const entries = (catalog as CatalogEntry[])
  .filter((entry) => !HIDDEN.has(entry.slug) && entry.type !== "empty")
  // Newest first; same date falls back to tier, then quality.
  .sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      TIER_ORDER[a.tier] - TIER_ORDER[b.tier] ||
      b.quality - a.quality,
  );

export const projects: Project[] = entries.map((entry) => ({
  slug: entry.slug,
  repo: entry.repo,
  title: entry.title,
  description: entry.description,
  type: entry.type,
  tier: entry.tier,
  stack: entry.stack,
  features: entry.features,
  year: entry.date.slice(0, 4),
  group: entry.group,
  private: entry.private ?? false,
  media: entry.media ?? (capturedMedia as Record<string, ProjectMedia>)[entry.slug],
}));

export const featuredProjects = projects.filter((p) => p.tier === "featured-candidate");

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/** Newer and older project in the list (newest first), for prev/next navigation. */
export function getNeighbours(slug: string): { newer?: Project; older?: Project } {
  const index = projects.findIndex((p) => p.slug === slug);
  return { newer: projects[index - 1], older: projects[index + 1] };
}

/** Most used technologies, for the stack filter. */
export function topStacks(limit = 12): string[] {
  const counts = new Map<string, number>();
  for (const project of projects) {
    for (const tech of project.stack) counts.set(tech, (counts.get(tech) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([tech]) => tech);
}
