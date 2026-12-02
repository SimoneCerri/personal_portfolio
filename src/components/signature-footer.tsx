import { EmailLink } from "@/components/email-link";
import { profile } from "@/content/profile";

const links = [
  { label: "github", href: "https://github.com/SimoneCerri" },
  { label: "linkedin", href: "https://www.linkedin.com/in/simone-cerri-5b6146b2/" },
];

/** Developer signature closing every page: a glitching "ScorpioN" tag in the Signal Lost style. */
export function SignatureFooter() {
  return (
    <footer className="border-line bg-void/85 relative z-10 mt-16 border-t backdrop-blur-sm">
      <div aria-hidden className="signal-line" />

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div className="flex flex-col gap-2">
          <p className="text-muted text-[11px] tracking-[0.35em] uppercase">
            {"// transmission signed by"}
          </p>

          <p
            className="glitch font-display text-signal text-[clamp(3rem,9vw,5.5rem)] leading-none [text-shadow:var(--text-shadow-glow)]"
            data-text="ScorpioN"
          >
            ScorpioN
          </p>

          <p className="text-muted flex items-center gap-2 text-xs">
            <span className="bg-signal inline-block size-1.5 animate-pulse rounded-full" />
            Simone Cerri · full stack developer · built in the dark, 2026
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-col gap-2 text-sm sm:items-end">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted hover:text-signal transition-colors"
            >
              ./{link.label} ↗
            </a>
          ))}
          <EmailLink user={profile.email.user} domain={profile.email.domain} />
          <a href="#top" className="text-muted hover:text-signal transition-colors">
            ./back_to_top ↑
          </a>
        </nav>
      </div>
    </footer>
  );
}
