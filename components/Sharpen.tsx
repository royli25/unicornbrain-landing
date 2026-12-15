"use client";

import { Fragment, useEffect, useRef, useState } from "react";

/**
 * A heading that comes into focus a word at a time. `now` plays it as the page opens, without waiting for scripts;
 * otherwise it plays once, when it is scrolled to. Each item of `lines` is a line of its own.
 */
export function Sharpen({ lines, now = false }: { lines: string[]; now?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState<"rest" | "wait" | "play">(now ? "play" : "rest");

  useEffect(() => {
    const el = ref.current;
    if (now || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    setState("wait");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setState("play");
        io.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [now]);

  let i = 0;
  return (
    <span ref={ref}>
      {lines.map((line, l) => (
        <Fragment key={l}>
          {l > 0 && " "}
          <span className="block">
            {line.split(" ").map((w, k) => (
              <Fragment key={k}>
                {k > 0 && " "}
                <span
                  className={`inline-block ${state === "play" ? "sharpen" : ""} ${state === "wait" ? "opacity-0" : ""}`}
                  style={{ animationDelay: `${i++ * 80}ms` }}
                >
                  {w}
                </span>
              </Fragment>
            ))}
          </span>
        </Fragment>
      ))}
    </span>
  );
}
