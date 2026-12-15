"use client";

import { PixelAgent } from "../PixelAgent";
import { BrainMark, Said, Streamed, Typed } from "./parts";
import { useScene } from "./useScene";

/* A new session opens, reads what changed, and the first answer already uses it. */

const FACTS: Array<[string, string]> = [
  ["Billing runs on Postgres", "Maya"],
  ["The free plan ends on Friday", "Dan"],
  ["Refunds go out in 24 hours", "Maya"],
];
const ASK = "Write the refund email";

const TYPE = 4;
const SEND = 5;
const ANSWER = 6;
const OUT = 8;
const DURATIONS = [700, 420, 420, 900, 1300, 500, 1600, 2800, 380];

export function CatchUpScene() {
  const { ref, step, cycle, playing } = useScene(DURATIONS, 7);
  return (
    <div ref={ref} aria-hidden className={`mx-auto max-w-[520px] transition-opacity duration-300 ${step === OUT ? "opacity-0" : ""}`}>
      <div key={cycle} className="flex h-[360px] flex-col rounded-lg border border-line bg-canvas p-4">
        <div className="flex flex-col gap-1.5">
          {FACTS.map(([fact, who], i) => (
            <div key={fact} className="h-9">
              {step >= i + 1 && (
                <div className="enter flex h-9 items-center gap-2.5 rounded-lg bg-raised px-2.5">
                  <BrainMark />
                  <span className="min-w-0 flex-1 truncate">{fact}</span>
                  <span className="text-fg-3">{who}</span>
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="mt-4 flex min-h-0 flex-1 flex-col gap-3">
          {step >= SEND && (
            <div className="flex justify-end">
              <Said className="enter">{ASK}</Said>
            </div>
          )}
          {step >= ANSWER && (
            <div className="enter flex gap-3">
              <PixelAgent id="priya" size={24} running={playing && step === ANSWER} />
              <p>
                <Streamed animate={playing} text="“Your refund will reach you within 24 hours.”" />
              </p>
            </div>
          )}
        </div>
        <div className="flex h-10 shrink-0 items-center overflow-hidden whitespace-nowrap rounded-lg bg-raised px-3">
          {step === TYPE ? <Typed text={ASK} /> : <span className="text-fg-3">Message</span>}
        </div>
      </div>
    </div>
  );
}
