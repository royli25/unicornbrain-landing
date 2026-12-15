"use client";

import { PixelAgent } from "../PixelAgent";
import { Check, Typed } from "./parts";
import { useScene } from "./useScene";

/* One request goes to the chief of staff, who hands it to the team it belongs to. The team works, and reports back. */

const TEAMS = [
  { name: "Research", faces: ["ren", "ida", "sol"], rest: "Pricing notes are in" },
  { name: "Coding", faces: ["kit", "lev", "bo"], rest: "Header is fixed" },
  { name: "Outreach", faces: ["noor", "theo", "wren"], rest: "Six drafts ready" },
];
const ROUNDS = [
  { ask: "Compare five CRMs for clinics", team: 0, doing: "Reading reviews", done: "Five compared" },
  { ask: "Fix the totals on invoices", team: 1, doing: "Editing invoices.ts", done: "Ready for review" },
  { ask: "Write to the beta list", team: 2, doing: "Writing drafts", done: "Ready for your yes" },
];

const SEND = 1;
const HAND = 2;
const WORK = 3;
const DONE = 4;
const DURATIONS = [1900, 700, 800, 2300, 2000];
const STILL = DURATIONS.length * 3 - 1;

/* Laid out on a fixed grid, so the wires need no measuring. */
const CHIEF = 92;
const ROW = 64;
const GAP = 10;
const TRUNK = 24;
const INDENT = 48;
const middle = (i: number) => CHIEF + 18 + i * (ROW + GAP) + ROW / 2;
const HEIGHT = CHIEF + 18 + 3 * ROW + 2 * GAP;

export function TeamScene() {
  const { ref, n, step, cycle, playing } = useScene(DURATIONS, STILL, { rewind: false });
  const round = ROUNDS[cycle % ROUNDS.length];
  const handing = step === SEND || step === HAND;

  return (
    <div ref={ref} aria-hidden className="relative" style={{ height: HEIGHT }}>
      <svg className="pointer-events-none absolute inset-0 size-full" fill="none">
        {TEAMS.map((t, i) => {
          const d = `M${TRUNK} ${CHIEF}V${middle(i) - 10}Q${TRUNK} ${middle(i)} ${TRUNK + 10} ${middle(i)}H${INDENT}`;
          const back = step === DONE;
          return (
            <g key={t.name}>
              <path d={d} className="stroke-line-strong" strokeWidth={1.5} />
              {playing && round.team === i && (step === HAND || back) && (
                <path key={n} d={d} pathLength={1} className="signal stroke-purple-mid" strokeWidth={2.5} style={back ? { animationDirection: "reverse" } : undefined} />
              )}
            </g>
          );
        })}
      </svg>

      <div className="relative rounded-lg border border-line bg-canvas p-3" style={{ height: CHIEF }}>
        <div className="flex h-6 items-center gap-2.5">
          <PixelAgent id="chief" size={22} running={playing && handing} />
          <span className="font-medium">Chief of staff</span>
        </div>
        <div className={`mt-2 flex h-9 items-center overflow-hidden whitespace-nowrap rounded-md px-3 transition-colors duration-300 ${handing ? "bg-purple text-white" : "bg-raised"}`}>
          {step === 0 && playing ? <Typed key={cycle} text={round.ask} /> : <span className="truncate">{round.ask}</span>}
        </div>
      </div>

      {TEAMS.map(({ name, faces, rest }, i) => {
        const mine = round.team === i;
        const working = mine && step === WORK;
        // What the team last finished stays until it is given something new.
        const rounds = cycle - (((cycle - i) % 3) + 3) % 3;
        const last = mine && step < DONE ? cycle - 3 : rounds;
        const status = working ? round.doing : last >= 0 ? ROUNDS[i].done : rest;
        return (
          <div
            key={name}
            className={`absolute right-0 flex flex-col justify-center rounded-lg border bg-canvas px-3.5 transition-colors duration-300 ${working ? "border-purple-mid" : "border-line"}`}
            style={{ left: INDENT, height: ROW, top: middle(i) - ROW / 2 }}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-medium">{name}</span>
              <span className="flex gap-1.5">
                {faces.map((f) => (
                  <PixelAgent key={f} id={f} size={16} running={playing && working} />
                ))}
              </span>
            </div>
            <div className="mt-0.5 h-5 overflow-hidden text-fg-2">
              <div key={status} className={`flex items-center gap-1.5 ${n > STILL ? "swap" : ""}`}>
                {!working && <Check className="text-purple-mid" />}
                <span className="truncate">{status}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
