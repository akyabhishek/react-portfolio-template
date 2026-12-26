import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/*#@";
/** Extra ticks the decoded word stays on screen before scrambling again. */
const HOLD_TICKS = 4;

export interface LoaderProps {
  variant?: "spinner" | "scramble";
  /** Base size in px. */
  size?: number;
  /** Seconds per animation cycle. */
  speed?: number;
  /** Announced to screen readers. */
  label?: string;
  /** Word decoded by the scramble variant. */
  text?: string;
  className?: string;
}

function Scramble({
  text,
  size,
  speed,
}: {
  text: string;
  size: number;
  speed: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    setDisplay(text);
    if (prefersReducedMotion || !text) return;
    let tick = 0;
    const id = window.setInterval(
      () => {
        const revealed = tick++ % (text.length + HOLD_TICKS);
        setDisplay(
          Array.from(text, (char, i) =>
            i < revealed || char === " "
              ? char
              : SCRAMBLE_GLYPHS[
                  Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)
                ],
          ).join(""),
        );
      },
      (speed / text.length) * 550,
    );
    return () => window.clearInterval(id);
  }, [text, speed, prefersReducedMotion]);

  return (
    <span
      aria-hidden="true"
      className="whitespace-pre font-mono font-medium tracking-[0.2em] tabular-nums"
      style={{ fontSize: size * 0.42 }}
    >
      {display}
    </span>
  );
}

export function Loader({
  variant = "spinner",
  size = 32,
  speed = 1,
  label = "Loading",
  text = "LOADING",
  className,
}: LoaderProps) {
  return (
    <span
      role="status"
      className={cn("inline-flex items-center justify-center", className)}
    >
      {variant === "scramble" ? (
        <Scramble text={text} size={size} speed={speed} />
      ) : (
        <span
          aria-hidden="true"
          className="animate-spin rounded-full border-4 border-muted-foreground border-t-transparent"
          style={{ width: size, height: size, animationDuration: `${speed}s` }}
        />
      )}
      <span className="sr-only">{label}</span>
    </span>
  );
}
