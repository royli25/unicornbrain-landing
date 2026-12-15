"use client";

import { Logo } from "./Logo";

/** The page ends with the waitlist: go there and put the cursor in the field. */
export function toWaitlist() {
  // After the jump: following a link to a section takes the cursor away from wherever it was.
  setTimeout(() => document.getElementById("waitlist-email")?.focus({ preventScroll: true }));
}

/** The way to the waitlist from anywhere else on the page. */
export function JoinLink({ small = false }: { small?: boolean }) {
  return (
    <a
      href="#waitlist"
      onClick={toWaitlist}
      className={`flex items-center justify-center rounded-lg bg-fg font-medium text-canvas transition-[transform,background-color] duration-150 ease-out hover:bg-white active:scale-[0.97] ${
        small ? "h-9 px-3.5 text-[15px]" : "h-11 px-5 text-[16px]"
      }`}
    >
      Join waitlist
    </a>
  );
}

const LINKS = [
  ["How it works", "#how"],
  ["Ontology", "#ontology"],
  ["Agents", "#agents"],
  ["Compare", "#compare"],
  ["Questions", "#questions"],
];

export function Nav() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas sm:px-6 xl:px-10">
      <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between border-line px-5 sm:border-x sm:pl-5 sm:pr-2.5">
        <a href="#top" className="flex items-center gap-2.5 rounded-md">
          <Logo size={26} />
          <span className="font-display text-[17px] font-medium">Unicorn Brain</span>
        </a>
        <div className="flex items-center gap-7">
          <nav aria-label="Sections" className="hidden gap-7 text-[15px] text-fg-2 md:flex">
            {LINKS.map(([name, href]) => (
              <a key={href} href={href} className="rounded-sm transition-colors duration-150 ease-out hover:text-fg">
                {name}
              </a>
            ))}
          </nav>
          <JoinLink small />
        </div>
      </div>
    </header>
  );
}
