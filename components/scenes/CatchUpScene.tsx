"use client";

import { PixelAgent } from "../PixelAgent";
import { BrainMark, Said, Streamed } from "./parts";
import { useScene } from "./useScene";

/*
 * A new session is one small bar. It opens out, what the team has decided lines up under it, and the first answer
 * already uses it.
 */

const FACTS: Array<[fact: string, who: string, name: string, when: string]> = [
  ["Billing runs on Postgres", "maya", "Maya", "Dec 4"],
  ["Refunds go out in 24 hours", "maya", "Maya", "Dec 8"],
  ["The free plan ends on Friday", "dan", "Dan", "Dec 9"],
];

const OPEN = 1;
const FIRST = 2;
const READY = 5;
const ASK = 6;
const ANSWER = 7;
const OUT = 9;
const DURATIONS = [900, 750, 420, 420, 420, 900, 900, 1500, 3000, 420];

const ROW = 48;
const BAR = 56;

export function CatchUpScene() {
  const { ref, step, cycle, playing } = useScene(DURATIONS, 8);
  const rows = Math.max(0, Math.min(step - FIRST + 1, FACTS.length));
  // Everything keeps to the middle of the stage as it grows.
  const height = BAR + rows * ROW + (step >= ASK ? 62 : 0) + (step >= ANSWER ? 72 : 0);
  const full = BAR + FACTS.length * ROW + 62 + 72;
  return (
    <div ref={ref} aria-hidden className={`w-full transition-opacity duration-400 ${step === OUT ? "opacity-0" : ""}`}>
      <div key={cycle} className="mx-auto w-full max-w-[480px] transition-transform duration-600 ease-in-out" style={{ height: full, transform: `translateY(${(full - height) / 2}px)` }}>
        <div
          className={`enter relative z-10 mx-auto flex items-center gap-3 overflow-hidden whitespace-nowrap rounded-xl border border-line-strong bg-canvas px-4 shadow-float transition-[width] duration-700 ease-in-out ${step >= OPEN ? "w-full" : "w-[210px]"}`}
          style={{ height: BAR }}
        >
          <PixelAgent id="priya" size={26} running={playing && step < READY} />
          <span className="font-medium">New session</span>
          <span className={`ml-auto text-fg-2 transition-opacity duration-300 ${step >= FIRST ? "" : "opacity-0"}`}>
            {step >= READY ? (
              <span key="ready" className={playing ? "swap inline-block" : ""}>
                Caught up
              </span>
            ) : (
              "Reading the brain"
            )}
          </span>
        </div>

        {FACTS.slice(0, rows).map(([fact, id, name, when]) => (
          <div key={fact} className="enter mx-2 mt-1.5 flex items-center gap-3 rounded-lg border border-line bg-canvas px-3 shadow-float" style={{ height: ROW - 6 }}>
            <BrainMark />
            <span className="min-w-0 flex-1 truncate">{fact}</span>
            <span className="flex items-center gap-2 text-fg-2">
              <PixelAgent id={id} size={16} />
              <span className="hidden sm:inline">{name}</span>
            </span>
            <span className="hidden w-12 text-right text-fg-3 sm:inline">{when}</span>
          </div>
        ))}

        {step >= ASK && (
          <div className="mx-2 mt-5 flex justify-end">
            <Said className="enter border border-line-strong shadow-float">Write the refund email</Said>
          </div>
        )}
        {step >= ANSWER && (
          <div className="enter mx-2 mt-2.5 flex items-center gap-3 rounded-xl border border-line-strong bg-canvas p-3.5 shadow-float">
            <PixelAgent id="priya" size={24} running={playing && step === ANSWER} />
            <p>
              <Streamed animate={playing} text="“Your refund will reach you within 24 hours.”" />
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
