"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";

/** False for a scene that is laid out but not the one being shown, as in a stack of which one is on top. */
export const Shown = createContext(true);

/**
 * Plays a scene as a loop of steps, each lasting as long as `durations` says. `n` only ever goes up, so a scene can
 * carry on from one round to the next instead of starting over.
 *
 * `still` is the step that makes sense on its own. It is what the server renders, and all that people who asked for
 * less motion see. With `rewind` the scene goes back to its first step before it is scrolled to or shown. Nothing runs
 * while the scene is off screen or the tab is hidden.
 */
export function useScene(durations: readonly number[], still: number, { rewind = true }: { rewind?: boolean } = {}) {
  const ref = useRef<HTMLDivElement>(null);
  const shown = useContext(Shown);
  const [n, setN] = useState(still);
  const [playing, setPlaying] = useState(false);
  const len = durations.length;

  useEffect(() => {
    const el = ref.current;
    if (!el || !shown) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let seen = false;
    const update = () => {
      setPlaying(seen && !document.hidden && !reduce.matches);
      if (reduce.matches) setN(still);
    };
    if (rewind && !reduce.matches) setN(0);
    const io = new IntersectionObserver(
      ([e]) => {
        seen = e.isIntersecting;
        update();
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    reduce.addEventListener("change", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
      reduce.removeEventListener("change", update);
      setPlaying(false);
    };
  }, [still, rewind, shown]);

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setN((v) => v + 1), durations[n % len]);
    return () => clearTimeout(t);
  }, [playing, n, durations, len]);

  return { ref, n, step: n % len, cycle: Math.floor(n / len), playing };
}
