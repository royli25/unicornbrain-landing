"use client";

import type { ReactNode } from "react";
import { PixelAgent } from "../PixelAgent";
import { BrainMark, Check, Streamed } from "./parts";
import { useScene } from "./useScene";

/*
 * One request, answered from the brain: what the agent looks up ticks off a line at a time, then the answer, then what
 * it rests on.
 */

const ANSWER = 3;
const PROOF = 4;
const OUT = 6;
const DURATIONS = [1300, 1100, 1100, 1900, 1200, 3400, 420];

export function CompareScene({ agent, looks, answer, proof }: { agent: string; looks: [string, string, string]; answer: string; proof: ReactNode }) {
  const { ref, step, cycle, playing } = useScene(DURATIONS, 5);
  return (
    <div ref={ref} aria-hidden className={`w-full max-w-[440px] transition-opacity duration-400 ${step === OUT ? "opacity-0" : ""}`}>
      <div key={cycle} className="flex h-[292px] flex-col rounded-xl border border-line-strong bg-canvas p-4 shadow-float sm:p-5">
        <div className="flex flex-col gap-2.5">
          {looks.map((l, i) => (
            <div key={l} className={`flex h-6 items-center gap-3 transition-colors duration-300 ${step > i ? "text-fg-2" : "text-fg"} ${step >= i ? "enter" : "invisible"}`}>
              <span className="flex w-5 shrink-0 justify-center">{step > i ? <Check className="text-purple-mid" /> : <PixelAgent id={agent} size={18} running={playing} />}</span>
              <span className="truncate">{l}</span>
            </div>
          ))}
        </div>
        {step >= ANSWER && (
          <div className="enter mt-4 flex gap-3 border-t border-line pt-4">
            <PixelAgent id={agent} size={20} running={playing && step === ANSWER} />
            <p className="min-w-0 flex-1">
              <Streamed animate={playing} ms={55} text={answer} />
            </p>
          </div>
        )}
        {step >= PROOF && <div className="enter mt-auto flex h-12 items-center gap-2.5 rounded-lg bg-raised px-3">{proof}</div>}
      </div>
    </div>
  );
}

export function DecisionProof({ title, who, when }: { title: string; who: string; when: string }) {
  return (
    <>
      <BrainMark />
      <span className="min-w-0 flex-1 truncate">{title}</span>
      <span className="whitespace-nowrap text-fg-3">
        {who}
        <span className="hidden sm:inline">, {when}</span>
      </span>
    </>
  );
}
