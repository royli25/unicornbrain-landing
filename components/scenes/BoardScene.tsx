"use client";

import { PixelAgent } from "../PixelAgent";
import { BrainMark, Check } from "./parts";
import { useScene } from "./useScene";

/*
 * A board that never stops. Each round the oldest finished card leaves, one is finished, one is picked up, and a new
 * one arrives from a decision.
 */

const TASKS: Array<{ title: string; from: string; agent: string }> = [
  { title: "Stop new free signups", from: "Free plan", agent: "maya" },
  { title: "Move billing to Postgres", from: "Billing", agent: "dan" },
  { title: "Update the refund page", from: "Refunds", agent: "priya" },
  { title: "Add channels to enterprise", from: "Channels", agent: "kit" },
  { title: "Email free plan customers", from: "Free plan", agent: "noor" },
  { title: "Test two writes at once", from: "Billing", agent: "dan" },
  { title: "Alert on late refunds", from: "Refunds", agent: "maya" },
  { title: "Set trials to 21 days", from: "Trials", agent: "priya" },
  { title: "Draw the new header", from: "Pricing", agent: "kit" },
  { title: "Write up the retry queue", from: "Billing", agent: "dan" },
];
const COLUMNS = ["Todo", "Doing", "Done"];

const FINISH = 1;
const PICK_UP = 2;
const ARRIVE = 3;
const DURATIONS = [300, 900, 900, 1900];
const STILL = DURATIONS.length * 10 - 1;
const ROW = 104;

/** Column and row of a card that arrived `age` rounds ago, or null when it is not on the board. */
function place(age: number, step: number): { col: number; row: number } | null {
  const arrived = step >= ARRIVE ? 1 : 0;
  const taken = step >= PICK_UP ? 1 : 0;
  const finished = step >= FINISH ? 1 : 0;
  if (age === 0) return arrived ? { col: 0, row: 0 } : null;
  if (age <= 2) return { col: 0, row: age - 1 + arrived };
  if (age === 3) return taken ? { col: 1, row: 0 } : { col: 0, row: 2 };
  if (age <= 5) return { col: 1, row: age - 4 + taken };
  if (age === 6) return finished ? { col: 2, row: 0 } : { col: 1, row: 2 };
  if (age <= 8) return { col: 2, row: age - 7 + finished };
  return null;
}

export function BoardScene() {
  const { ref, step, cycle, playing } = useScene(DURATIONS, STILL, { rewind: false });
  return (
    <div ref={ref} aria-hidden className="h-[272px] overflow-hidden lg:h-[370px]">
      {/* On a phone the board is wider than the card and runs off its edge, as it would in a small window. */}
      <div className="w-[600px] md:w-full">
        <div className="grid grid-cols-3 gap-3">
          {COLUMNS.map((c) => (
            <div key={c} className="h-[370px] rounded-lg border border-line bg-canvas px-3.5 pt-3 font-medium">
              {c}
            </div>
          ))}
        </div>
        <div className="relative -mt-[324px] h-[324px]">
          {[9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map((age) => {
            const k = cycle - age;
            const at = place(age, step);
            const leaving = age === 9;
            if (!at && !leaving) return null;
            const { col, row } = at ?? { col: 2, row: 2 };
            const task = TASKS[((k % TASKS.length) + TASKS.length) % TASKS.length];
            return (
              <div
                key={k}
                className="absolute left-0 top-0 w-[calc((100%-24px)/3)] px-2 transition-[transform,opacity] duration-700 ease-in-out"
                style={{ zIndex: (age === 6 && step === FINISH) || (age === 3 && step === PICK_UP) ? 1 : 0, transform: `translate(calc(${col} * (100% + 12px)), ${row * ROW}px)`, opacity: leaving ? 0 : 1 }}
              >
                <div className={`flex h-[96px] flex-col rounded-md bg-raised p-3 ${age === 0 && playing ? "enter" : ""}`}>
                  <span className={`line-clamp-2 leading-snug transition-colors duration-500 ${col === 2 ? "text-fg-2" : ""}`}>{task.title}</span>
                  <span className="mt-auto flex h-5 items-center gap-2 text-[13px] text-fg-3">
                    {col === 0 && (
                      <>
                        <BrainMark className="size-4!" />
                        <span className="truncate">{task.from}</span>
                      </>
                    )}
                    {col === 1 && (
                      <span className="enter flex">
                        <PixelAgent id={task.agent} size={20} running={playing} />
                      </span>
                    )}
                    {col === 2 && <Check className={`text-purple-mid ${playing ? "enter" : ""}`} />}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
