"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";
import { Logo } from "../Logo";
import { PixelAgent } from "../PixelAgent";

/** Text being typed by a person. The rest of the line is there but unseen, so nothing around it moves. */
export function Typed({ text, ms = 34, animate = true }: { text: string; ms?: number; animate?: boolean }) {
  const [i, setI] = useState(animate ? 0 : text.length);
  useEffect(() => {
    if (!animate) return setI(text.length);
    setI(0);
    const t = setInterval(() => setI((v) => (v >= text.length ? v : v + 1)), ms);
    return () => clearInterval(t);
  }, [text, ms, animate]);
  return (
    <span>
      {text.slice(0, i)}
      <Caret />
      <span className="opacity-0">{text.slice(i)}</span>
    </span>
  );
}

export function Caret() {
  return (
    <span className="relative inline-block h-[1em] w-0 align-[-0.12em]">
      <span className="caret absolute inset-y-0 left-px w-[1.5px] bg-purple-mid" />
    </span>
  );
}

/** Text an agent is writing: it arrives a word at a time. */
export function Streamed({ text, ms = 45, animate = true }: { text: string; ms?: number; animate?: boolean }) {
  if (!animate) return <>{text}</>;
  return text.split(" ").map((w, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="word" style={{ animationDelay: `${i * ms}ms` }}>
        {w}
      </span>
    </Fragment>
  ));
}

/** The mark on a small purple tile: this came from the brain. */
export function BrainMark({ className = "" }: { className?: string }) {
  return (
    <span className={`flex size-5 shrink-0 items-center justify-center rounded-[5px] bg-purple text-white ${className}`}>
      <Logo size={13} />
    </span>
  );
}

/** Who is speaking and what they are on. */
export function Who({ id, name, about, running = false, size = 24 }: { id: string; name: string; about?: string; running?: boolean; size?: number }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <PixelAgent id={id} size={size} running={running} />
      <span className="truncate font-medium text-fg">{name}</span>
      {about && <span className="truncate text-fg-3">{about}</span>}
    </span>
  );
}

/** What the person said. */
export function Said({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`w-fit max-w-full rounded-lg bg-active px-3 py-2 text-fg ${className}`}>{children}</div>;
}

export function Check({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={`size-4 shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="square" aria-hidden>
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
    </svg>
  );
}
