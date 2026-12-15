"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export interface Part {
  title: string;
  text: string;
  scene: ReactNode;
}

/**
 * Text pinned on the left, one window after another on the right. The list follows the scroll: the part in the middle
 * of the screen is the open one. On a phone each part is simply its text, then its window.
 */
export function Story({ id, title, parts }: { id: string; title: ReactNode; parts: Part[] }) {
  const windows = useRef<Array<HTMLDivElement | null>>([]);
  const [open, setOpen] = useState(0);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setOpen(windows.current.indexOf(e.target as HTMLDivElement));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    windows.current.forEach((w) => w && io.observe(w));
    return () => io.disconnect();
  }, []);

  return (
    <section id={id} className="grid gap-10 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-4">
        <div className="lg:sticky lg:top-32">
          <h2 className="text-[32px] leading-[1.12] tracking-[-0.02em] sm:text-[40px] lg:text-[34px] xl:text-[40px]">{title}</h2>
          <ol className="mt-8 hidden lg:-mx-4 lg:block">
            {parts.map((p, i) => (
              <li key={p.title}>
                <button
                  type="button"
                  aria-current={open === i ? "step" : undefined}
                  onClick={() => windows.current[i]?.scrollIntoView({ block: "center" })}
                  className={`w-full rounded-lg px-4 py-3.5 text-left transition-colors duration-200 ease-out ${open === i ? "bg-pane" : "text-fg-2 hover:text-fg"}`}
                >
                  <span className="font-display text-[20px] font-medium leading-snug">{p.title}</span>
                  <span className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${open === i ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0"}`}>
                    <span className="min-h-0 overflow-hidden">
                      <span className="block pt-1.5 text-[16px] leading-normal text-fg-2">{p.text}</span>
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-12 lg:col-span-8 lg:gap-6">
        {parts.map((p, i) => (
          <div
            key={p.title}
            ref={(el) => {
              windows.current[i] = el;
            }}
          >
            <div className="mb-5 lg:hidden">
              <h3 className="text-[20px] leading-snug">{p.title}</h3>
              <p className="mt-1.5 text-[16px] leading-normal text-fg-2">{p.text}</p>
            </div>
            <div className="flex items-center justify-center rounded-xl border border-line bg-pane p-4 text-[14px] leading-[1.45] sm:p-8 lg:h-[520px] lg:p-10 lg:text-[15px]">
              <div className="w-full">{p.scene}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
