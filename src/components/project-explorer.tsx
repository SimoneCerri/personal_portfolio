"use client";

import { useMemo, useState } from "react";
import { ProjectCard } from "@/components/project-card";
import type { Project, ProjectTier } from "@/lib/project-types";

type TierFilter = "all" | ProjectTier;

const TIERS: { value: TierFilter; label: string }[] = [
  { value: "all", label: "all" },
  { value: "featured-candidate", label: "featured" },
  { value: "project", label: "projects" },
  { value: "exercise", label: "archive" },
];

export function ProjectExplorer({ projects, stacks }: { projects: Project[]; stacks: string[] }) {
  const [tier, setTier] = useState<TierFilter>("all");
  const [stack, setStack] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const result: Record<TierFilter, number> = {
      all: projects.length,
      "featured-candidate": 0,
      project: 0,
      exercise: 0,
    };
    for (const project of projects) result[project.tier]++;
    return result;
  }, [projects]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return projects.filter(
      (project) =>
        (tier === "all" || project.tier === tier) &&
        (!stack || project.stack.includes(stack)) &&
        (!needle ||
          project.title.toLowerCase().includes(needle) ||
          project.description.toLowerCase().includes(needle) ||
          project.stack.some((tech) => tech.toLowerCase().includes(needle))),
    );
  }, [projects, tier, stack, query]);

  return (
    <div className="flex flex-col gap-8">
      <div className="border-line bg-void/80 flex flex-col gap-4 border p-4 backdrop-blur-sm">
        <div role="tablist" aria-label="Category" className="flex flex-wrap gap-2">
          {TIERS.map((option) => {
            const active = tier === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTier(option.value)}
                className={`border px-3 py-1.5 text-sm transition-colors ${
                  active
                    ? "border-signal bg-signal text-void"
                    : "border-line text-muted hover:border-signal hover:text-signal"
                }`}
              >
                {option.label} <span className="opacity-70">[{counts[option.value]}]</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-muted mr-1 text-xs">stack:</span>
          {stacks.map((tech) => {
            const active = stack === tech;
            return (
              <button
                key={tech}
                type="button"
                aria-pressed={active}
                onClick={() => setStack(active ? null : tech)}
                className={`border px-2 py-0.5 text-xs transition-colors ${
                  active ? "border-signal text-signal" : "border-line text-muted hover:text-bone"
                }`}
              >
                {tech}
              </button>
            );
          })}
        </div>

        <label className="flex items-center gap-2 text-sm">
          <span className="text-signal">&gt;</span>
          <span className="sr-only">Search projects</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="grep projects..."
            className="text-bone placeholder:text-muted w-full bg-transparent outline-none"
          />
        </label>
      </div>

      <p className="text-muted text-xs" aria-live="polite">
        &gt; {visible.length} {visible.length === 1 ? "signal" : "signals"} found
      </p>

      {visible.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      ) : (
        <p className="text-muted border-line border border-dashed p-8 text-center text-sm">
          no signal. try another filter.
        </p>
      )}
    </div>
  );
}
