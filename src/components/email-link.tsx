"use client";

import { useEffect, useState } from "react";

type Props = {
  user: string;
  domain: string;
  /** "button" = filled red CTA, "link" = small muted text link. */
  variant?: "button" | "link";
  label?: string;
};

function CopyIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="size-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <rect x="9" y="9" width="11" height="11" rx="1.5" />
      <path d="M5 15V5.5A1.5 1.5 0 0 1 6.5 4H15" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="size-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    >
      <path d="M5 12.5l4.5 4.5L19 7" />
    </svg>
  );
}

/**
 * Email link assembled in the browser, so the address never appears in the static HTML
 * that spam bots scrape. A small copy icon sits on its bottom-right corner; clicking it copies
 * the address and shows "copied to the clipboard".
 */
export function EmailLink({ user, domain, variant = "link", label }: Props) {
  const [address, setAddress] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setAddress(`${user}@${domain}`), 0);
    return () => clearTimeout(timer);
  }, [user, domain]);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
    } catch {
      /* clipboard blocked: the mailto link still works */
    }
  };

  const isButton = variant === "button";
  const text = label ?? (isButton ? "[ send an email ]" : "./email");
  const linkClass = isButton
    ? "bg-signal text-void hover:bg-bone inline-block px-5 py-3 text-sm font-bold transition-colors"
    : "text-muted hover:text-signal inline-block py-1 pr-3 text-sm transition-colors";

  return (
    <span className="relative inline-block">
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
          title="Copy email address"
          aria-label="Copy email address"
          className={`border-line bg-void text-muted hover:border-signal hover:text-signal absolute grid place-items-center border transition-colors ${
            isButton ? "-right-2.5 -bottom-2.5 size-7" : "-right-2 -bottom-1.5 size-5"
          } ${copied ? "border-signal text-signal" : ""}`}
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
        </button>
      )}

      <span
        role="status"
        className={`border-signal bg-void text-bone pointer-events-none absolute top-full right-0 z-10 mt-4 border px-2 py-1 text-[11px] whitespace-nowrap shadow-[var(--shadow-glow)] transition-opacity duration-200 ${
          copied ? "opacity-100" : "opacity-0"
        }`}
      >
        {copied ? "copied to the clipboard" : ""}
      </span>
    </span>
  );
}
