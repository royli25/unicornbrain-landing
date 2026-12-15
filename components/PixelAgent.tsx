"use client";

import { useEffect, useMemo, useState } from "react";
import { BAND, identiconOf } from "@/lib/identicon";

/** An agent's face. While it works (`running`) the shape shifts; when it stops it comes back to its own. */
export function PixelAgent({ id, size = 28, running = false, className = "" }: { id: string; size?: number; running?: boolean; className?: string }) {
  const { frames, colors } = useMemo(() => identiconOf(id), [id]);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!running || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setN((i) => i + 1), 280);
    return () => {
      clearInterval(t);
      setN(0);
    };
  }, [running]);
  return (
    <svg width={size} height={size} viewBox="0 0 5 5" shapeRendering="crispEdges" className={`shrink-0 ${className}`} aria-hidden>
      {frames[n % frames.length].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={colors[BAND[y]]} />
      ))}
    </svg>
  );
}
