"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-in-view-once";

interface TypewriterTextProps {
  text: string;
  start: boolean;
  mode?: "char" | "word";
  /** Total typing duration; per-unit delay is derived from it. */
  durationMs?: number;
  /** Per-unit delay used when durationMs is not given. */
  speedMs?: number;
  className?: string;
  showCursor?: boolean;
  onDone?: () => void;
}

export function TypewriterText({
  text,
  start,
  mode = "char",
  durationMs,
  speedMs = 45,
  className = "",
  showCursor = true,
  onDone,
}: TypewriterTextProps) {
  const reducedMotion = usePrefersReducedMotion();
  const units = useMemo(
    () =>
      mode === "word"
        ? text.split(/(\s+)/).filter((unit) => unit.length > 0)
        : Array.from(text),
    [text, mode]
  );
  const [count, setCount] = useState(0);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    setCount(0);
  }, [text, mode]);

  const done = count >= units.length;

  useEffect(() => {
    if (done && start) onDoneRef.current?.();
  }, [done, start]);

  useEffect(() => {
    if (!start || done) return;
    if (reducedMotion) {
      setCount(units.length);
      return;
    }
    const delay = durationMs
      ? Math.max(16, Math.round(durationMs / Math.max(1, units.length)))
      : speedMs;
    const id = window.setTimeout(() => setCount((c) => c + 1), delay);
    return () => window.clearTimeout(id);
  }, [start, done, reducedMotion, units.length, durationMs, speedMs, count]);

  const typed = units.slice(0, count).join("");

  return (
    <span className={className}>
      {/* Full text stays available to screen readers; the animation is decorative. */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="relative block">
        {/* Ghost reserves the final height so typing never shifts the layout. */}
        <span className="invisible">{text}</span>
        <span className="absolute inset-0">
          {typed}
          {showCursor && !done && <span className="typewriter-cursor">|</span>}
        </span>
      </span>
    </span>
  );
}
