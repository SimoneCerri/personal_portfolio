"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "home" },
  { href: "/projects", label: "projects" },
  { href: "/about", label: "about" },
];

/** Sticky terminal-style navigation. */
export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="border-line bg-void/80 sticky top-0 z-40 border-b backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
        <Link
          href="/"
          className="font-display text-signal text-2xl leading-none [text-shadow:var(--text-shadow-glow)]"
          aria-label="Simone Cerri, home"
        >
          &lt;SC/&gt;
        </Link>

        <nav aria-label="Main" className="flex items-center gap-1 text-sm sm:gap-2">
          {NAV.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`px-2 py-1 transition-colors ${
                  active ? "text-signal" : "text-muted hover:text-bone"
                }`}
              >
                ./{item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
