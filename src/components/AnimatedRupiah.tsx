"use client";

import { useEffect, useRef, useState } from "react";
import { formatRupiah } from "@/lib/format";

interface AnimatedRupiahProps {
  value: number;
  className?: string;
  durationMs?: number;
}

export function AnimatedRupiah({
  value,
  className = "",
  durationMs = 480,
}: AnimatedRupiahProps) {
  const [displayValue, setDisplayValue] = useState<number>(value);
  const previousRef = useRef<number>(value);

  useEffect(() => {
    const startValue = previousRef.current;
    const endValue = value;

    if (startValue === endValue) {
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    function tick(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startValue + (endValue - startValue) * eased);
      setDisplayValue(current);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        previousRef.current = endValue;
      }
    }

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      previousRef.current = endValue;
    };
  }, [value, durationMs]);

  return <span className={className}>{formatRupiah(displayValue)}</span>;
}
