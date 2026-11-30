const links = [
  { label: "github", href: "https://github.com/SimoneCerri" },
  { label: "linkedin", href: "https://www.linkedin.com/in/simone-cerri-5b6146b2/" },
];

export default function Home() {
  return (
    <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-10 px-4 py-24 sm:px-8">
      <p className="text-signal text-xs tracking-[0.3em] uppercase">
        <span className="border-signal bg-void/60 border px-2 py-1">signal lost</span>
      </p>

      <h1 className="font-display text-signal flicker text-[clamp(3rem,10vw,7rem)] leading-[0.9] [text-shadow:var(--text-shadow-glow)]">
        &lt;Simone_Cerri/&gt;
        <span aria-hidden className="caret">
          &nbsp;
        </span>
      </h1>

      <div className="text-muted max-w-xl space-y-2 text-base leading-relaxed">
        <p>&gt; full_stack_developer --backend --integrations</p>
        <p>&gt; transmission in progress. the archive opens before the end of the year.</p>
      </div>

      <nav aria-label="Profiles" className="flex flex-wrap gap-3">
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="border-line bg-ash/80 text-bone hover:border-signal hover:text-signal border px-4 py-2 text-sm transition-[color,border-color,box-shadow] hover:shadow-[var(--shadow-glow)]"
          >
            ./{link.label}
          </a>
        ))}
      </nav>
    </main>
  );
}
