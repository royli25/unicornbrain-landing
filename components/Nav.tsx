"use client";

import { Logo } from "./Logo";

/** The page ends with the waitlist: go there and put the cursor in the field. */
function toWaitlist() {
  // After the jump: following a link to a section takes the cursor away from wherever it was.
  setTimeout(() => document.getElementById("waitlist-email")?.focus({ preventScroll: true }));
}

const LINKS = [
  ["How it works", "#how"],
  ["Ontology", "#ontology"],
  ["Agents", "#agents"],
  ["Questions", "#questions"],
];

export function Nav() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-10 md:grid md:grid-cols-[1fr_auto_1fr]">
        <a href="#top" className="flex items-center gap-2.5 justify-self-start rounded-md">
          <Logo size={28} />
          <span className="font-display text-[17px] font-medium">Unicorn Brain</span>
        </a>
        <nav aria-label="Sections" className="hidden gap-7 text-[15px] text-fg-2 md:flex">
          {LINKS.map(([name, href]) => (
            <a key={href} href={href} className="rounded-sm transition-colors duration-150 ease-out hover:text-fg">
              {name}
            </a>
          ))}
        </nav>
        <a
          href="#waitlist"
          onClick={toWaitlist}
          className="flex h-9 items-center justify-self-end rounded-lg bg-fg px-3.5 text-[15px] font-medium text-canvas transition-[transform,background-color] duration-150 ease-out hover:bg-white active:scale-[0.97]"
        >
          Join waitlist
        </a>
      </div>
    </header>
  );
}
