"use client";

import { Logo } from "./Logo";

/** The page ends with the waitlist: go there and put the cursor in the field. */
function toWaitlist() {
  // After the jump: following a link to a section takes the cursor away from wherever it was.
  setTimeout(() => document.getElementById("waitlist-email")?.focus({ preventScroll: true }));
}

export function Nav() {
  return (
    <header className="sticky top-0 z-20 bg-canvas">
      <div className="mx-auto flex h-18 max-w-[1248px] items-center justify-between px-5 sm:px-6">
        <a href="#top" className="flex items-center gap-2.5 rounded-md">
          <Logo size={28} />
          <span className="font-display text-[17px] font-medium">Unicorn Brain</span>
        </a>
        <a
          href="#waitlist"
          onClick={toWaitlist}
          className="flex h-10 items-center rounded-lg bg-raised px-4 text-[15px] font-medium transition-[transform,background-color] duration-150 ease-out hover:bg-active active:scale-[0.97]"
        >
          Join waitlist
        </a>
      </div>
    </header>
  );
}
