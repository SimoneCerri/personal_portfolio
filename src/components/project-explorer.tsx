"use client";

import { useMemo, useRef, useState } from "react";
import { ProjectCard } from "@/components/project-card";
import type { Project, ProjectTier } from "@/lib/project-types";

type TierFilter = "all" | ProjectTier;

const PAGE_SIZE = 9;

const TIERS: { value: TierFilter; label: string }[] = [
  { value: "all", label: "all" },
  { value: "featured-candidate", label: "featured" },
  { value: "project", label: "projects" },
  { value: "exercise", label: "archive" },
];

/** Page numbers with gaps: 1 … 4 5 6 … 8 */
function pageList(current: number, total: number): (number | "gap")[] {
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const result: (number | "gap")[] = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) result.push("gap");
    result.push(page);
  });
  return result;
}

export function ProjectExplorer({ projects, stacks }: { projects: Project[]; stacks: string[] }) {
  const [tier, setTier] = useState<TierFilter>("all");
  const [stack, setStack] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const resultsRef = useRef<HTMLParagraphElement>(null);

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

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const firstIndex = (currentPage - 1) * PAGE_SIZE;
  const pageItems = visible.slice(firstIndex, firstIndex + PAGE_SIZE);

  // Any filter change starts again from page 1.
  const filter =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value);
      setPage(1);
    };

  const goTo = (target: number) => {
    setPage(target);
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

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
                onClick={() => filter(setTier)(option.value)}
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
                onClick={() => filter(setStack)(active ? null : tech)}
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
            onChange={(event) => filter(setQuery)(event.target.value)}
            placeholder="grep projects..."
            className="text-bone placeholder:text-muted w-full bg-transparent outline-none"
          />
        </label>
      </div>

      <p ref={resultsRef} className="text-muted scroll-mt-6 text-xs" aria-live="polite">
        &gt; {visible.length} {visible.length === 1 ? "signal" : "signals"} found
        {visible.length > PAGE_SIZE &&
          ` · showing ${firstIndex + 1}–${firstIndex + pageItems.length} · page ${currentPage}/${totalPages}`}
      </p>

      {visible.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pageItems.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      ) : (
        <p className="text-muted border-line border border-dashed p-8 text-center text-sm">
          no signal. try another filter.
        </p>
      )}

      {totalPages > 1 && (
        <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => goTo(currentPage - 1)}
            disabled={currentPage === 1}
            className="border-line text-muted hover:border-signal hover:text-signal border px-3 py-1.5 text-sm transition-colors disabled:pointer-events-none disabled:opacity-30"
          >
            &lt; prev
          </button>

          {pageList(currentPage, totalPages).map((item, index) =>
            item === "gap" ? (
              <span key={`gap-${index}`} className="text-muted px-1 text-sm">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => goTo(item)}
                aria-current={item === currentPage ? "page" : undefined}
                className={`min-w-10 border px-2 py-1.5 text-sm tabular-nums transition-colors ${
                  item === currentPage
                    ? "border-signal bg-signal text-void"
                    : "border-line text-muted hover:border-signal hover:text-signal"
                }`}
              >
                {String(item).padStart(2, "0")}
              </button>
            ),
          )}

          <button
            type="button"
            onClick={() => goTo(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="border-line text-muted hover:border-signal hover:text-signal border px-3 py-1.5 text-sm transition-colors disabled:pointer-events-none disabled:opacity-30"
          >
            next &gt;
          </button>
        </nav>
      )}
    </div>
  );
}
