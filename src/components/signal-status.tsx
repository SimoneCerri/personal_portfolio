"use client";

import { useEffect, useState } from "react";

type Phase = "searching" | "found" | "losing";

// Timeline of one loop, in ms.
const DOT_STEP = 450; // one more dot every 450 ms
const SEARCH_CYCLES = 2; // ". .. ..." twice before the signal is found
const FOUND_FOR = 2200;
const LOSING_FOR = 1100; // interference on "signal found" before it drops
const RETURN_FOR = 450; // distortion settling on "signal lost"

/**
 * Hero status badge: "signal lost" with dots loading one by one, then "signal found",
 * then RGB-split interference and blur as the signal drops back to "signal lost", in a loop.
 * With reduced motion it stays on a static "signal lost...".
 */
export function SignalStatus() {
  const [phase, setPhase] = useState<Phase>("searching");
  const [dots, setDots] = useState(0);
  const [returning, setReturning] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let settle: ReturnType<typeof setTimeout>;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      timer = setTimeout(() => setDots(3), 0);
      return () => clearTimeout(timer);
    }

    let step = 0;
    const search = () => {
      setPhase("searching");
      setDots(step % 4);
      step++;
      if (step <= SEARCH_CYCLES * 4) {
        timer = setTimeout(search, DOT_STEP);
      } else {
        step = 0;
        setPhase("found");
        timer = setTimeout(() => {
          setPhase("losing");
          timer = setTimeout(() => {
            setReturning(true);
            settle = setTimeout(() => setReturning(false), RETURN_FOR);
            search();
          }, LOSING_FOR);
        }, FOUND_FOR);
      }
    };

    timer = setTimeout(search, 0);
    return () => {
      clearTimeout(timer);
      clearTimeout(settle);
    };
  }, []);

  // "found" stays on screen while it breaks up, then "searching" starts again.
  const found = phase !== "searching";
  const effect = phase === "losing" ? "signal-drop" : returning ? "signal-return" : "";

  return (
    <p className="text-xs tracking-[0.3em] uppercase">
      <span className="sr-only">Signal status</span>
      <span
        aria-hidden
        className={`inline-block min-w-[17ch] border px-2 py-1 transition-colors duration-200 ${
          found
            ? "border-bone bg-blood-dim/60 text-bone shadow-[var(--shadow-glow)]"
            : "border-signal bg-void/60 text-signal"
        } ${effect}`}
      >
        {found ? (
          "signal found"
        ) : (
          <>
            signal lost
            <span className="inline-block w-[3ch] text-left">{".".repeat(dots)}</span>
          </>
        )}
      </span>
    </p>
  );
}
