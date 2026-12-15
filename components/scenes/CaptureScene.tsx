"use client";

import { PixelAgent } from "../PixelAgent";
import { BrainMark, Said, Streamed } from "./parts";
import { useScene } from "./useScene";

/*
 * A normal conversation on the left. The moment something is settled a wire runs out of it, and it is written up on the
 * right, on top of what was decided before.
 */

const REPLY = 1;
const SETTLE = 2;
const MARK = 3;
const RECORD = 4;
const WHY = 5;
const WHO = 6;
const OUT = 8;
const DURATIONS = [700, 1900, 700, 500, 750, 800, 700, 3800, 380];

const EARLIER = ["The free plan ends on Friday", "Refunds go out in 24 hours"];

export function CaptureScene() {
  const { ref, step, cycle, playing } = useScene(DURATIONS, 7);
  const at = (s: number) => step >= s;
  return (
    <div ref={ref} aria-hidden>
      <div key={cycle} className="grid gap-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-11">
        <div className="relative z-10 flex h-[260px] flex-col rounded-lg border border-line bg-canvas p-4 md:h-[360px]">
          <div className={`flex flex-1 flex-col gap-3 transition-opacity duration-300 ${step === OUT ? "opacity-0" : ""}`}>
            <div className="flex justify-end">
              <Said className="enter">Postgres or SQLite for billing?</Said>
            </div>
            {at(REPLY) && (
              <div className="enter flex gap-3">
                <PixelAgent id="dan" size={24} running={playing && step === REPLY} />
                <p>
                  <Streamed animate={playing} ms={40} text="Postgres. SQLite locks up when two jobs write at the same time, and billing runs four." />
                </p>
              </div>
            )}
            {at(SETTLE) && (
              <div className="relative flex justify-end">
                <div className={`enter w-fit rounded-lg px-3 py-2 transition-colors duration-300 ${at(MARK) ? "bg-purple text-white" : "bg-active"}`}>Let’s go with Postgres.</div>
                {/* From the message, across the gap, to the record. */}
                <span className="absolute left-full top-1/2 hidden h-0.5 w-[60px] -translate-y-1/2 md:block">
                  <span className={`absolute inset-0 origin-left bg-purple transition-transform duration-500 ease-in-out ${at(MARK) ? "" : "scale-x-0"}`} />
                  <span
                    className={`absolute -right-[5px] top-1/2 z-10 size-2.5 -translate-y-1/2 rounded-[2px] border-2 border-purple-light bg-purple transition-opacity duration-200 ${at(RECORD) ? "" : "opacity-0"}`}
                  />
                </span>
              </div>
            )}
          </div>
          <div className="hidden h-10 shrink-0 items-center rounded-lg bg-raised px-3 text-fg-3 md:flex">Message</div>
        </div>

        <div className="flex h-[292px] flex-col md:h-[360px]">
          {at(RECORD) && (
            <div className={`${step === OUT ? "opacity-0" : ""} unfold shrink-0 transition-opacity duration-300`}>
              <div className="min-h-0 overflow-hidden">
                <div className="mb-2 flex h-[188px] flex-col rounded-lg bg-active p-4 md:h-[208px]">
                  <BrainMark />
                  <div className="mt-3.5 font-display text-[22px] font-medium leading-tight">Billing runs on Postgres</div>
                  <p className="mt-2 text-fg-2">{at(WHY) && <Streamed animate={playing} ms={35} text="SQLite locks when two jobs write at once. Billing runs four." />}</p>
                  {at(WHO) && (
                    <div className="enter mt-auto flex items-center gap-2.5">
                      <PixelAgent id="maya" size={20} />
                      Maya
                      <span className="ml-auto text-fg-3">Just now</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          <div className="flex flex-col gap-2">
            {EARLIER.map((e) => (
              <div key={e} className="flex h-12 items-center gap-2.5 rounded-lg bg-raised px-4 text-fg-2">
                <BrainMark className="bg-active!" />
                <span className="truncate">{e}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
