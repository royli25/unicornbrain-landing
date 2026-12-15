"use client";

import { PixelAgent } from "../PixelAgent";
import { BrainMark, Streamed } from "./parts";
import { useScene } from "./useScene";

/* A deck of answers to the same question. A new one lands in front, the old one steps back, and the agent's reply follows. */

const DAYS = ["14 days", "30 days", "21 days"];
const REPLY = 1;
const DURATIONS = [1000, 3000];
const STILL = DURATIONS.length * 2 + 1;

/** Where a card sits, by how many newer ones there are. */
const DEPTH = [
  { transform: "translateY(116px) scale(1)", opacity: 1 },
  { transform: "translateY(54px) scale(0.93)", opacity: 1 },
  { transform: "translateY(0px) scale(0.86)", opacity: 1 },
  { transform: "translateY(-28px) scale(0.8)", opacity: 0 },
];
const TONE = ["bg-purple text-white", "bg-active text-fg-2", "bg-hover text-fg-3", "bg-hover text-fg-3"];

export function ReplaceScene() {
  const { ref, step, cycle, playing } = useScene(DURATIONS, STILL, { rewind: false });
  const told = step >= REPLY ? cycle : cycle - 1;
  return (
    <div ref={ref} aria-hidden className="mx-auto max-w-[520px]">
      <div className="flex h-[324px] flex-col overflow-hidden">
        <div className="relative h-[232px]">
          {[3, 2, 1, 0].map((depth) => {
            const k = cycle - depth;
            return (
              <div
                key={k}
                className="absolute inset-x-0 top-0 origin-top transition-[transform,opacity] duration-700 ease-in-out"
                style={DEPTH[depth]}
              >
                <div className={`${depth === 0 && playing ? "enter" : ""} flex h-[108px] flex-col justify-between rounded-lg px-4 py-3.5 transition-colors duration-500 ${TONE[depth]}`}>
                  <span className="flex items-center gap-2.5">
                    <BrainMark className={depth === 0 ? "bg-white! text-purple!" : "bg-fg-3! text-canvas!"} />
                    {depth === 0 ? "Now" : "Replaced"}
                  </span>
                  <span className="relative w-fit font-display text-[22px] font-medium leading-none">
                    Trials last {DAYS[((k % 3) + 3) % 3]}
                    <span
                      className={`absolute left-0 top-1/2 h-[1.5px] w-full origin-left bg-current transition-transform duration-500 ease-out ${depth === 0 ? "scale-x-0" : ""}`}
                    />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-auto flex items-center gap-3 rounded-lg border border-line bg-canvas p-4">
          <PixelAgent id="maya" size={24} running={playing && step === 0} />
          <span className="text-fg-2">How long is a trial?</span>
          <span key={told} className="ml-auto whitespace-nowrap">
            <Streamed animate={playing} text={DAYS[((told % 3) + 3) % 3]} ms={90} />
          </span>
        </div>
      </div>
    </div>
  );
}
