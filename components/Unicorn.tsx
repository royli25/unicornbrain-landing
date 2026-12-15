"use client";

import { useEffect, useRef, useState } from "react";

/** The mark in pixels, standing on the hills. It is built up from the ground when it is first scrolled to. */
export function Unicorn() {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"rest" | "wait" | "build">("rest");
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < window.innerHeight) return;
    setState("wait");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setState("build");
        io.disconnect();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // 43 by 60 cells, at five pixels a cell on a phone and eight, like the sky, where there is room.
  return (
    <div ref={ref} aria-hidden className="absolute bottom-[72px] left-1/2 h-[300px] w-[215px] -translate-x-1/2 lg:bottom-[96px] lg:left-auto lg:right-[9%] lg:h-[480px] lg:w-[344px] lg:translate-x-0">
      <div
        className={`size-full bg-[url(/scenes/unicorn.png)] bg-[length:100%_100%] bg-no-repeat [image-rendering:pixelated] ${state === "wait" ? "opacity-0" : ""} ${state === "build" ? "build-up" : ""}`}
      />
    </div>
  );
}
