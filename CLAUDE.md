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
- `src/lib/projects.ts` is `server-only` (it loads the JSON with internal `notes`/`quality`). Client Components import types and labels from `src/lib/project-types.ts` only, and receive the public `Project` shape as props. After a build, `grep -r '"quality"' .next/static` must find nothing.
- Card media: add `media: { image, video }` (paths under `/public/media/`) to a catalog entry; without it the card shows a generated placeholder.
- 9DOT ERP case study is private code: diagrams, write-up and blurred screenshots only, never source. No company phone.

## Design rules

- Direction "Signal Lost", red edition (chosen 2026-11-30): analog horror, broken CRT terminal, ties to the CV logo `<Simone_Cerri/>`.
- Palette: red, black and dark greys only, never green. Tokens in `src/app/globals.css` (void, ash, smoke, line, muted, bone, blood-dim, blood, signal). Body text never in red.
- Type: VT323 for display titles (`font-display`), JetBrains Mono for everything else (`font-mono`), via `next/font`.
- Effects: CRT scanlines + vignette (`crt-overlay`), `flicker`, `caret`, red glow on hover, glitch on titles in bone/grey. Restraint: one glitch moment per screen.
- Dark-only, slightly creepy, interactive. Motion must respect `prefers-reduced-motion`.
- Fully responsive: mobile, tablet, laptop, desktop. Cursor trail only on `(pointer: fine)`.
- Heavy effects (WebGL) are lazy-loaded and skipped on mobile. Target Lighthouse 90+ on mobile.
- Site copy in English.

## Commands

- `npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck` · `npm run format`

## Conventions

- Server Components by default; add `"use client"` only for interactive pieces.
- Components in `src/components/`, helpers in `src/lib/`, content in `src/content/`.
- No secrets in the repo: use `.env.local` (gitignored); document variables in `.env.example`.
