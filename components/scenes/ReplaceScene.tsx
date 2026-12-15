"use client";

import { PixelAgent } from "../PixelAgent";
import { BrainMark, Streamed } from "./parts";
import { useScene } from "./useScene";

/* A deck of answers to the same question. A new one lands in front, the old one steps back, and the agent's reply follows. */

const DAYS = ["14 days", "30 days", "21 days"];
const REPLY = 1;
const DURATIONS = [1100, 2900];
const STILL = DURATIONS.length * 2 + 1;

/** Where a card sits, by how many newer ones there are. */
const DEPTH = [
  { transform: "translateY(120px) scale(1)", opacity: 1 },
  { transform: "translateY(57px) scale(0.93)", opacity: 1 },
  { transform: "translateY(0px) scale(0.86)", opacity: 1 },
  { transform: "translateY(-34px) scale(0.8)", opacity: 0 },
];
const TONE = [
  "border-line-strong bg-canvas text-fg",
  "border-purple-deep bg-[#2a1859] text-purple-light",
  "border-purple-deep bg-[#22134b] text-purple-mid",
  "border-purple-deep bg-[#22134b] text-purple-mid",
];

export function ReplaceScene() {
  const { ref, step, cycle, playing } = useScene(DURATIONS, STILL, { rewind: false });
  const told = step >= REPLY ? cycle : cycle - 1;
  const day = (k: number) => DAYS[((k % 3) + 3) % 3];
  return (
    <div ref={ref} aria-hidden className="mx-auto w-full max-w-[460px]">
      <div className="relative h-[248px]">
        {[3, 2, 1, 0].map((depth) => {
          const k = cycle - depth;
          return (
            <div key={k} className="absolute inset-x-0 top-0 origin-top transition-[transform,opacity] duration-700 ease-in-out" style={DEPTH[depth]}>
              <div
                className={`${depth === 0 && playing ? "enter" : ""} flex h-[124px] flex-col justify-between rounded-xl border px-5 py-4 shadow-float transition-colors duration-500 ${TONE[depth]}`}
              >
                <span className="flex items-center gap-2.5">
                  <BrainMark className={depth === 0 ? "" : "bg-purple-deep! text-purple-light!"} />
                  {depth === 0 ? "Now" : "Replaced"}
                  <span className={`ml-auto flex items-center gap-2 text-fg-2 transition-opacity duration-300 ${depth === 0 ? "" : "opacity-0"}`}>
                    <PixelAgent id="dan" size={18} /> Dan
                  </span>
                </span>
                <span className="relative w-fit font-display text-[26px] font-medium leading-none">
                  Trials last {day(k)}
                  <span className={`absolute left-0 top-1/2 h-[1.5px] w-full origin-left bg-current transition-transform duration-500 ease-out ${depth === 0 ? "scale-x-0" : ""}`} />
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-5 flex h-14 items-center gap-3 rounded-xl border border-line-strong bg-canvas px-4 shadow-float">
        <PixelAgent id="maya" size={24} running={playing && step === 0} />
        <span className="text-fg-2">How long is a trial?</span>
        <span key={told} className="ml-auto whitespace-nowrap">
          <Streamed animate={playing} text={day(told)} ms={90} />
        </span>
      </div>
    </div>
  );
}
