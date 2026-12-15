"use client";

import { PixelAgent } from "../PixelAgent";
import { useScene } from "./useScene";

/* Everyone's sessions, a line each. One of them moves on to its next step at every tick. */

const SESSIONS = [
  { who: "Maya", id: "maya", does: ["Reading invoices.ts", "Editing refunds.ts", "Running the tests", "Writing the summary"] },
  { who: "Dan", id: "dan", does: ["Editing the pricing page", "Checking it on mobile", "Fixing the header", "Opening a preview"] },
  { who: "Priya", id: "priya", does: ["Reading 12 open replies", "Drafting an answer", "Checking the refund rule", "Sending for review"] },
  { who: "Noor", id: "noor", does: ["Searching for churn data", "Building the chart", "Comparing two months", "Naming the report"] },
];
/** Which line moves at each tick: never the one next to the last. */
const ORDER = [0, 2, 3, 1];
const DURATIONS = [1300, 900, 1500, 1100];

export function LiveScene() {
  const { ref, n, playing } = useScene(DURATIONS, 0, { rewind: false });
  return (
    <div ref={ref} aria-hidden className="flex h-[288px] flex-col gap-2 lg:h-[272px]">
      {SESSIONS.map(({ who, id, does }, i) => {
        const turns = Math.floor((n + DURATIONS.length - ORDER.indexOf(i) - 1) / DURATIONS.length);
        return (
          <div key={id} className="flex min-h-0 flex-1 items-center gap-3.5 rounded-lg border border-line bg-canvas px-4">
            <PixelAgent id={id} size={30} running={playing} />
            <div className="min-w-0 flex-1 leading-snug">
              <div className="font-medium">{who}</div>
              <div className="overflow-hidden text-fg-2">
                <div key={turns} className={`truncate ${turns > 0 ? "swap" : ""}`}>
                  {does[turns % does.length]}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
