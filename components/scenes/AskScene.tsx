"use client";

import { PixelAgent } from "../PixelAgent";
import { PixelField } from "../PixelField";
import { BrainMark, Said, Streamed, Typed } from "./parts";
import { useScene } from "./useScene";

/* A question, an answer, and the decision it came from. */

const QUESTIONS = [
  {
    q: "Why did we leave SQLite?",
    a: "Billing runs four jobs at once, and SQLite locks when two of them write. Maya moved it to Postgres.",
    from: "Billing runs on Postgres",
    who: "Maya",
    when: "Dec 4",
  },
  {
    q: "Can I still offer a free plan?",
    a: "Only until Friday. After that new accounts start on a trial, and current ones keep access until their period ends.",
    from: "The free plan ends on Friday",
    who: "Dan",
    when: "Dec 9",
  },
];

const SEND = 1;
const ANSWER = 2;
const SOURCE = 3;
const OUT = 4;
const DURATIONS = [1700, 600, 1500, 4200, 380];

export function AskScene() {
  const { ref, step, cycle, playing } = useScene(DURATIONS, 3);
  const { q, a, from, who, when } = QUESTIONS[cycle % QUESTIONS.length];
  return (
    <div ref={ref} aria-hidden className="relative isolate flex h-[400px] items-center justify-center overflow-hidden rounded-xl bg-purple px-4 md:h-[320px]">
      <PixelField seed="ask-2" cols={16} rows={8} shift={cycle + (step >= SOURCE ? 1 : 0)} />
      <div className="relative flex h-[340px] w-full max-w-[460px] flex-col rounded-xl bg-canvas p-4 md:h-[272px]">
        <div key={cycle} className={`flex min-h-0 flex-1 flex-col gap-3 transition-opacity duration-300 ${step === OUT ? "opacity-0" : ""}`}>
          {step >= SEND && (
            <div className="flex justify-end">
              <Said className="enter">{q}</Said>
            </div>
          )}
          {step >= ANSWER && (
            <div className="enter flex gap-3">
              <PixelAgent id="brain" size={24} running={playing && step === ANSWER} />
              <div className="min-w-0 flex-1">
                <p>
                  <Streamed animate={playing} text={a} ms={55} />
                </p>
                {step >= SOURCE && (
                  <div className="enter mt-3 flex flex-wrap items-center gap-x-2.5 rounded-lg sm:flex-nowrap bg-raised px-2.5 py-2">
                    <BrainMark />
                    <span className="min-w-0 flex-1 truncate">{from}</span>
                    <span className="w-full whitespace-nowrap pl-[30px] text-fg-3 sm:w-auto sm:pl-0">
                      {who}, {when}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        <div className="mt-3 flex h-10 shrink-0 items-center overflow-hidden whitespace-nowrap rounded-lg bg-raised px-3">
          {step < SEND ? <Typed key={cycle} text={q} /> : <span className="text-fg-3">Ask anything</span>}
        </div>
      </div>
    </div>
  );
}
