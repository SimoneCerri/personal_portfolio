"use client";

import { useEffect, useState } from "react";

type Props = {
  user: string;
  domain: string;
  /** "button" = filled red CTA, "link" = small muted text link. */
  variant?: "button" | "link";
  label?: string;
};

/**
 * Email link assembled in the browser, so the address never appears in the static HTML
 * that spam bots scrape. Includes a copy-to-clipboard button for people without a mail client.
 */
export function EmailLink({ user, domain, variant = "link", label }: Props) {
  const [address, setAddress] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setAddress(`${user}@${domain}`), 0);
    return () => clearTimeout(timer);
  }, [user, domain]);

  const copy = async () => {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked: the mailto link still works */
    }
  };

  const text = label ?? (variant === "button" ? "[ send an email ]" : "./email");
  const linkClass =
    variant === "button"
      ? "bg-signal text-void hover:bg-bone px-5 py-3 text-sm font-bold transition-colors"
      : "text-muted hover:text-signal text-sm transition-colors";

  return (
    <span className="inline-flex items-center gap-2">
      <a
        href={address ? `mailto:${address}` : undefined}
        className={`${linkClass} ${address ? "" : "pointer-events-none opacity-60"}`}
        aria-label={address ? `Send an email to ${address}` : "Email"}
      >
        {text}
      </a>
      {address && (
        <button
          type="button"
          onClick={copy}
          className="text-muted hover:text-signal border-line hover:border-signal border px-2 py-1 text-xs transition-colors"
          aria-label="Copy email address"
        >
          {copied ? "copied ✓" : "copy"}
        </button>
      )}
    </span>
  );
}
