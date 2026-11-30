// Types and labels only. Safe to import from Client Components:
// this module must never import the catalog JSON (it contains internal notes).

export type ProjectTier = "featured-candidate" | "project" | "exercise";

export type ProjectMedia = {
  /** Path under /public, e.g. "/media/vue-pokedex.webp" */
  image?: string;
  /** Short muted loop, e.g. "/media/vue-pokedex.mp4" */
  video?: string;
};

/** Public shape: safe to render and to pass to Client Components. */
export type Project = {
  slug: string;
  repo: string;
  title: string;
  description: string;
  type: string;
  tier: ProjectTier;
  stack: string[];
  features: string[];
  year: string;
  group: boolean;
  /** Private/company repo: no public source link. */
  private: boolean;
  media?: ProjectMedia;
};

export const TIER_LABEL: Record<ProjectTier, string> = {
  "featured-candidate": "Featured",
  project: "Project",
  exercise: "Archive",
};
