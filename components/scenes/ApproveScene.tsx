"use client";

import { PixelAgent } from "../PixelAgent";
import { Check } from "./parts";
import { useScene } from "./useScene";

/* A pile of drafts. Someone reads the top one and says yes; it moves on, and the next is there. */

const DRAFTS = [
  { to: "Northwind", text: "Refunds now reach you within 24 hours. The change is already live on your account." },
  { to: "Free plan customers", text: "The free plan ends on Friday. Your work stays where it is, and here is how to keep it." },
  { to: "Harbor Clinic", text: "Your shared channel is open. Maya and Dan are in it, so ask them anything." },
];
const REACH = 1;
const PRESS = 2;
const SAID_YES = 3;
const LEAVE = 4;
const DURATIONS = [1500, 850, 260, 1300, 600];
const STILL = DURATIONS.length * 3;

export function ApproveScene() {
  const { ref, step, cycle } = useScene(DURATIONS, STILL, { rewind: false });
  return (
    <div ref={ref} aria-hidden className="relative h-[304px]">
      {[2, 1, 0].map((depth) => {
        const k = cycle + depth;
        const draft = DRAFTS[k % DRAFTS.length];
        // While the top one leaves, those under it are already on their way up.
        const place = step >= LEAVE ? depth - 1 : depth;
        const top = depth === 0;
        const approved = top && step >= SAID_YES;
        return (
          <div
            key={k}
            className="absolute inset-x-0 top-8 flex h-[244px] origin-top flex-col rounded-xl border border-line-strong bg-canvas p-4 transition-[transform,opacity] duration-500 ease-in-out"
            style={{ transform: place < 0 ? "translateY(-40px)" : `translateY(${place * -14}px) scale(${1 - place * 0.06})`, opacity: place < 0 ? 0 : place === 2 ? 0.6 : 1 }}
          >
            <div className="flex items-center gap-2.5">
              <PixelAgent id="noor" size={22} />
              <span className="text-fg-3">To</span>
              <span className="truncate font-medium">{draft.to}</span>
            </div>
            <p className="mt-3.5 text-fg-2">{draft.text}</p>
            <div className="mt-auto flex gap-2">
              <span
                className={`flex h-10 flex-1 items-center justify-center gap-2 rounded-lg font-medium transition-[background-color,color,transform] duration-200 ease-out ${
                  approved ? "bg-purple text-white" : "bg-fg text-canvas"
                } ${top && step === PRESS ? "scale-[0.97]" : ""}`}
              >
                {approved && <Check />}
                {approved ? "Approved" : "Approve"}
              </span>
              <span className="flex h-10 items-center rounded-lg bg-raised px-4">Edit</span>
            </div>
          </div>
        );
      })}
      <svg
        viewBox="0 0 20 22"
        className="absolute left-1/2 top-[236px] z-10 w-5 text-fg transition-transform duration-700 ease-in-out"
        style={{ transform: step >= REACH && step <= SAID_YES ? `translate(-30px, 0) scale(${step === PRESS ? 0.9 : 1})` : "translate(96px, 34px)" }}
      >
        <path d="M2 2 17.5 10.5 10.5 12.5 7 19.5Z" fill="currentColor" className="stroke-canvas" strokeWidth={2} strokeLinejoin="round" />
      </svg>
    </div>
  );
}
