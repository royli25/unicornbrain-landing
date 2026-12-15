"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Shown } from "./scenes/useScene";

export interface Part {
  title: string;
  text: string[];
  /** The sky behind the scene. */
  sky: ReactNode;
  scene: ReactNode;
}

/**
 * Stays on screen while the page scrolls through its parts: the list opens the part you are at, and the stage beside it
 * changes with it. Without the room for that (a phone, a short window) each part is simply its text, then its stage.
 */
export function Story({ id, title, aside, parts }: { id: string; title: ReactNode; aside?: ReactNode; parts: Part[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(0);
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const q = window.matchMedia("(min-width: 1024px) and (min-height: 660px)");
    let frame = 0;
    const read = () => {
      frame = 0;
      setPinned(q.matches);
      const el = track.current;
      if (!el || !q.matches) return;
      const gone = -el.getBoundingClientRect().top / (el.offsetHeight - window.innerHeight);
      setOpen(Math.max(0, Math.min(parts.length - 1, Math.floor(gone * parts.length))));
    };
    const soon = () => (frame ||= requestAnimationFrame(read));
    read();
    window.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", soon);
      window.removeEventListener("resize", soon);
    };
  }, [parts.length]);

  /** To the middle of a part's share of the scroll. */
  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((i + 0.5) / parts.length) * (el.offsetHeight - window.innerHeight) });
  };

  return (
    <section id={id} className="border-b border-line">
      <div ref={track} className="pin:h-[calc(100svh+1800px)]">
        <div className="px-5 py-20 sm:px-10 sm:py-28 lg:px-16 pin:sticky pin:top-0 pin:flex pin:h-svh pin:flex-col pin:justify-center pin:pb-10 pin:pt-24">
          <div className="flex items-end justify-between gap-8 pb-10 pin:pb-8">
            <h2 className="text-[32px] leading-[1.15] tracking-[-0.02em] sm:text-[40px]">{title}</h2>
            {aside && <div className="hidden shrink-0 lg:block">{aside}</div>}
          </div>
          <ol className="relative flex flex-col gap-14 pin:h-[min(560px,calc(100svh-250px))] pin:gap-0">
            {parts.map((p, i) => {
              const current = open === i;
              // Laid out one after another, every part is open.
              const on = !pinned || current;
              return (
                <li key={p.title}>
                  <div className="pb-6 pin:w-[232px] pin:pb-5 xl:pin:w-[280px]">
                    <h3 className={`text-[20px] leading-snug transition-colors duration-300 ease-out ${current ? "" : "pin:text-fg-3 pin:hover:text-fg-2"}`}>
                      {pinned ? (
                        <button type="button" aria-current={on ? "step" : undefined} onClick={() => go(i)} className="rounded-sm text-left">
                          {p.title}
                        </button>
                      ) : (
                        p.title
                      )}
                    </h3>
                    <div className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out grid-rows-[1fr] ${current ? "" : "pin:grid-rows-[0fr] pin:opacity-0"}`} inert={!on}>
                      <div className="min-h-0 max-w-[520px] overflow-hidden text-[16px] leading-[1.55] text-fg-2">
                        {p.text.map((t) => (
                          <p key={t} className="pt-2.5">
                            {t}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`relative isolate flex min-h-[500px] items-center justify-center overflow-hidden rounded-lg p-4 text-[14px] leading-[1.45] sm:p-8 pin:absolute pin:inset-y-0 pin:right-0 pin:left-[272px] pin:min-h-0 xl:pin:left-[328px] lg:text-[15px] pin:transition-opacity pin:duration-500 ${current ? "" : "pin:pointer-events-none pin:opacity-0"}`}
                  >
                    {p.sky}
                    <Shown value={on}>{p.scene}</Shown>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
