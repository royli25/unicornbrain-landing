"use client";

import { PixelAgent } from "../PixelAgent";
import { BrainMark, Glyph, Streamed } from "./parts";
import { useScene } from "./useScene";

/* A file is dropped in, read, and comes out as what was decided and what is left to do. */

const FILES = [
  { name: "Monday call.txt", found: [["Trials last 21 days", "decision"], ["Big deals get a channel", "decision"], ["Ask Northwind for a quote", "task"]] },
  { name: "Whiteboard.jpg", found: [["Pricing page goes first", "decision"], ["Two plans, not three", "decision"], ["Draw the new header", "task"]] },
] as const;
const DROP = 1;
const READ = 2;
const FOUND = 3;
const OUT = 7;
const DURATIONS = [700, 650, 1500, 420, 420, 420, 3000, 420];

export function UploadScene() {
  const { ref, step, cycle, playing } = useScene(DURATIONS, 6);
  const file = FILES[cycle % FILES.length];
  return (
    <div ref={ref} aria-hidden className="h-[304px]">
      <div key={cycle} className={`flex h-full flex-col transition-opacity duration-400 ${step === OUT ? "opacity-0" : ""}`}>
        <div className={`relative flex h-[112px] items-center justify-center rounded-xl border border-dashed transition-colors duration-300 ${step === DROP || step === READ ? "border-purple-mid bg-purple/15" : "border-line-strong"}`}>
          <span className={`absolute text-fg-3 transition-opacity duration-200 ${step >= DROP ? "opacity-0" : ""}`}>Drop anything here</span>
          <div
            className={`flex items-center gap-3 rounded-lg border border-line-strong bg-canvas px-3.5 py-3 shadow-float transition-[transform,opacity] duration-600 ease-out ${step >= DROP ? "" : "-translate-y-10 translate-x-14 rotate-6 opacity-0"}`}
          >
            <PixelAgent id="filer" size={22} running={playing && step === READ} />
            <span>
              <span className="block font-medium leading-tight">{file.name}</span>
              <span className="text-[13px] text-fg-3">{step < FOUND ? "Reading" : "Read"}</span>
            </span>
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-2">
          {file.found.map(([text, kind], i) => (
            <div key={text} className={`h-[50px] rounded-lg border transition-colors duration-300 ${step >= FOUND + i ? "border-line bg-canvas" : "border-line/60"}`}>
              {step >= FOUND + i && (
                <div className="enter flex h-full items-center gap-3 px-3.5">
                  {kind === "decision" ? (
                    <BrainMark />
                  ) : (
                    <span className="flex w-5 justify-center text-purple-mid">
                      <Glyph name="task" size={15} />
                    </span>
                  )}
                  <span className="min-w-0 flex-1 truncate">
                    <Streamed text={text} animate={playing} ms={40} />
                  </span>
                  <span className="text-fg-3">{kind === "decision" ? "Decision" : "To do"}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
