import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "../usePrefersReducedMotion";

export interface OnlineCounterProps {
  /** The number to show. */
  value: number;
  /** Text after the number, e.g. "Members Online". */
  label?: string;
  /** Counts up to a new value instead of snapping to it. Default true. */
  animate?: boolean;
  /** Count-up duration in ms. Default 900. */
  durationMs?: number;
  className?: string;
}

/** Counts from the previous value to the next one with an ease-out curve. */
function useCountUp(value: number, enabled: boolean, durationMs: number): number {
  const [shown, setShown] = useState(value);
  const fromRef = useRef(value);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) {
      setShown(value);
      fromRef.current = value;
      return;
    }
    const from = fromRef.current;
    if (from === value) return;
    // The first real value snaps. Counting up from zero is a cliché, and it
    // also means a headless renderer — a screenshot service, a wallpaper job —
    // captures the true number instead of whatever frame it caught.
    if (from === 0) {
      setShown(value);
      fromRef.current = value;
      return;
    }
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setShown(Math.round(from + (value - from) * eased));
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(step);
      } else {
        fromRef.current = value;
        frameRef.current = null;
      }
    };
    frameRef.current = requestAnimationFrame(step);
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      // Keep the animation honest if it is interrupted: continue from where it stopped.
      fromRef.current = value;
    };
  }, [value, enabled, durationMs]);

  return enabled ? shown : value;
}

/** The big "N Members Online" readout under the map. */
export function OnlineCounter({
  value,
  label = "Online",
  animate = true,
  durationMs = 900,
  className,
}: OnlineCounterProps) {
  const reducedMotion = usePrefersReducedMotion();
  const shown = useCountUp(value, animate && !reducedMotion, durationMs);

  return (
    <p className={["ml-counter", className].filter(Boolean).join(" ")}>
      <span className="ml-counter__value" aria-hidden="true">
        {shown.toLocaleString("en-US")}
      </span>
      <span className="ml-counter__label" aria-hidden="true">
        {label}
      </span>
      <span className="ml-visually-hidden">{`${value.toLocaleString("en-US")} ${label}`}</span>
    </p>
  );
}
