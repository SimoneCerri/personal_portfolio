"use client";

import { useEffect, useRef, useState } from "react";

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
 * Email contact assembled in the browser, so the address never appears in the static HTML
 * that spam bots scrape.
 * - Clicking opens a small menu: Gmail, Outlook (web compose, new tab) or the default mail app.
 *   Web compose works even when no mail app / mailto handler is configured (e.g. Brave).
 * - A copy icon on the bottom-right corner copies the address and shows "copied to the clipboard".
 */
export function EmailLink({ user, domain, variant = "link", label }: Props) {
  const [address, setAddress] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setAddress(`${user}@${domain}`), 0);
    return () => clearTimeout(timer);
  }, [user, domain]);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  // Close the menu on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const copy = async () => {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
    } catch {
      /* clipboard blocked: the menu options still work */
    }
  };

  const to = address ? encodeURIComponent(address) : "";
  const options = address
    ? [
        {
          label: "gmail",
          href: `https://mail.google.com/mail/?view=cm&fs=1&to=${to}`,
          external: true,
        },
        {
          label: "outlook",
          href: `https://outlook.live.com/mail/0/deeplink/compose?to=${to}`,
          external: true,
        },
        { label: "default mail app", href: `mailto:${address}`, external: false },
      ]
    : [];

  const isButton = variant === "button";
  const text = label ?? (isButton ? "[ send an email ]" : "./email");
  const triggerClass = isButton
    ? "bg-signal text-void hover:bg-bone inline-block px-5 py-3 text-sm font-bold transition-colors"
    : "text-muted hover:text-signal inline-block py-1 pr-3 text-sm transition-colors";

  return (
    <span ref={rootRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        disabled={!address}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`${triggerClass} cursor-pointer disabled:cursor-default disabled:opacity-60`}
      >
        {text}
      </button>

      {open && (
        <span
          role="menu"
          className="border-signal bg-void absolute top-full left-0 z-20 mt-2 flex min-w-48 flex-col border py-1 text-left shadow-[var(--shadow-glow)]"
        >
          <span className="text-muted border-line border-b px-3 pt-1 pb-2 text-[11px]">
            {address}
          </span>
          {options.map((option) => (
            <a
              key={option.label}
              role="menuitem"
              href={option.href}
              target={option.external ? "_blank" : undefined}
              rel={option.external ? "noopener noreferrer" : undefined}
              onClick={() => setOpen(false)}
              className="text-bone hover:bg-blood-dim hover:text-signal px-3 py-2 text-sm font-normal transition-colors"
            >
              ./{option.label} {option.external ? "↗" : ""}
            </a>
          ))}
        </span>
      )}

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
