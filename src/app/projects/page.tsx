import type { Metadata } from "next";
import Link from "next/link";
import { ProjectExplorer } from "@/components/project-explorer";
import { projects, topStacks } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Projects · Simone Cerri",
  description:
    "Every project Simone Cerri has built: full stack apps, Laravel back offices, Vue front ends, landing pages and bootcamp exercises.",
};

export default function ProjectsPage() {
  return (
    <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-4 py-16 sm:px-8">
      <Link href="/" className="text-muted hover:text-signal w-fit text-sm transition-colors">
        ← cd ..
      </Link>

      <header className="flex flex-col gap-4">
        <p className="text-signal text-xs tracking-[0.3em] uppercase">
          <span className="border-signal border px-2 py-1">archive</span>
        </p>
        <h1 className="font-display text-signal text-[clamp(2.5rem,8vw,5rem)] leading-none [text-shadow:var(--text-shadow-glow)]">
          ./projects
        </h1>
        <p className="text-muted max-w-2xl leading-relaxed">
          Everything I have built, from client landing pages and Laravel back offices to the
          bootcamp exercises where it started. Filter by category or stack.
        </p>
      </header>

      <ProjectExplorer projects={projects} stacks={topStacks(12)} />
    </main>
  );
}
