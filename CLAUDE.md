@AGENTS.md

# Simone Cerri – Developer Portfolio

Personal portfolio and project library. Goal: get hired as a Full Stack Developer (main), win direct freelance clients (secondary).
Project tracking: Notion → Tech → Project Manager → Projects "Developer Portfolio" + Tasks (use the `project-manager` skill). Mark tasks Done in Notion when finished.

## Stack

- Next.js (App Router, static generation) + React + TypeScript (strict)
- Tailwind CSS v4 (tokens in `src/app/globals.css`)
- Planned: Motion (UI/page transitions), GSAP ScrollTrigger + Lenis (scroll scenes), React Three Fiber / shader (hero + cursor trail, desktop only, lazy), MDX (case studies), Resend (contact form), Vercel (hosting)

## Content

- `src/content/projects.json`: catalog of all public GitHub repos (slug, repo, title, description, type, tier, stack, features, date, group, preview, quality, notes).
  - tier `featured-candidate` → Featured, `project` → Projects grid, `exercise` → Archive.
  - Hidden from the site: 4MB-backend, 4MB-frontend, vue-hello, laravel-dc-comics, SimoneCerri.
- 9DOT ERP case study is private code: diagrams, write-up and blurred screenshots only, never source. No company phone.

## Design rules

- Dark, slightly creepy, interactive. Motion must respect `prefers-reduced-motion`.
- Fully responsive: mobile, tablet, laptop, desktop. Cursor trail only on `(pointer: fine)`.
- Heavy effects (WebGL) are lazy-loaded and skipped on mobile. Target Lighthouse 90+ on mobile.
- Site copy in English.

## Commands

- `npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck` · `npm run format`

## Conventions

- Server Components by default; add `"use client"` only for interactive pieces.
- Components in `src/components/`, helpers in `src/lib/`, content in `src/content/`.
- No secrets in the repo: use `.env.local` (gitignored); document variables in `.env.example`.
