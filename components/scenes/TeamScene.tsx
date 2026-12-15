"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { PixelAgent } from "../PixelAgent";
import { Check, elbow, Typed } from "./parts";
import { useScene } from "./useScene";

/* One request goes to the chief of staff, who hands it to the team it belongs to. The team works, and reports back. */

const TEAMS = [
  { name: "Research", faces: ["ren", "ida", "sol", "uma"], rest: "Pricing notes are in" },
  { name: "Coding", faces: ["kit", "lev", "bo", "ash"], rest: "Header is fixed" },
  { name: "Outreach", faces: ["noor", "theo", "wren", "pia"], rest: "Six drafts to approve" },
];
const ROUNDS = [
  { ask: "Compare five CRMs for small clinics", team: 0, doing: "Reading reviews", done: "Five compared, one picked" },
  { ask: "Fix the totals on the invoice page", team: 1, doing: "Editing invoices.ts", done: "Fixed, ready for review" },
  { ask: "Write to everyone on the beta list", team: 2, doing: "Writing drafts", done: "Drafts waiting for your yes" },
];

const SEND = 1;
const HAND = 2;
const WORK = 3;
const DONE = 4;
const DURATIONS = [1900, 800, 700, 2300, 2000];
const STILL = DURATIONS.length * 3 - 1;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function TeamScene() {
  const { ref, n, step, cycle, playing } = useScene(DURATIONS, STILL, { rewind: false });
  const round = ROUNDS[cycle % ROUNDS.length];

  const chief = useRef<HTMLDivElement>(null);
  const rows = useRef<Array<HTMLDivElement | null>>([]);
  const [wires, setWires] = useState<string[]>([]);
  const measure = useCallback(() => {
    const box = ref.current?.getBoundingClientRect();
    const c = chief.current?.getBoundingClientRect();
    if (!box || !c) return;
    setWires(
      rows.current.map((row) => {
        const r = row?.getBoundingClientRect();
        // Side by side on a wide screen only; stacked on a phone, where no wires are drawn.
        if (!r || r.left < c.right) return "";
        return elbow([Math.round(c.right - box.left), Math.round(c.top + c.height / 2 - box.top)], [Math.round(r.left - box.left), Math.round(r.top + r.height / 2 - box.top)]);
      }),
    );
  }, [ref]);
  useIsoLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (ref.current) ro.observe(ref.current);
    return () => ro.disconnect();
  }, [measure, ref]);

  return (
    <div ref={ref} aria-hidden className="relative grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center md:gap-20">
      <svg className="pointer-events-none absolute inset-0 size-full" fill="none">
        {wires.map((d, i) => {
          const back = step === DONE;
          return (
            d && (
              <g key={i}>
                <path d={d} className="stroke-active" strokeWidth={1.5} />
                {playing && round.team === i && (step === HAND || back) && (
                  <path key={n} d={d} pathLength={1} className="signal stroke-purple-mid" strokeWidth={2.5} style={back ? { animationDirection: "reverse" } : undefined} />
                )}
              </g>
            )
          );
        })}
      </svg>

      <div ref={chief} className="relative rounded-lg border border-line bg-canvas p-4">
        <div className="flex items-center gap-3">
          <PixelAgent id="chief" size={30} running={playing && (step === SEND || step === HAND)} />
          <span className="font-medium">Chief of staff</span>
        </div>
        <div className={`mt-4 flex min-h-10 items-center rounded-md px-3 py-2 transition-colors duration-300 ${step >= SEND && step <= HAND ? "bg-purple text-white" : "bg-raised"}`}>
          {step === 0 && playing ? <Typed key={cycle} text={round.ask} /> : round.ask}
        </div>
      </div>

      <div className="relative flex flex-col gap-3">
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
              ref={(el) => {
                rows.current[i] = el;
              }}
              className={`rounded-lg border bg-canvas p-4 transition-colors duration-300 ${working ? "border-purple-mid" : "border-line"}`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium">{name}</span>
                <span className="flex gap-1.5">
                  {faces.map((f) => (
                    <PixelAgent key={f} id={f} size={20} running={playing && working} />
                  ))}
                </span>
              </div>
              <div className="mt-1.5 h-5 overflow-hidden text-fg-2">
                <div key={status} className={`flex items-center gap-1.5 ${n > STILL ? "swap" : ""}`}>
                  {!working && <Check className="text-purple-mid" />}
                  <span className="truncate">{status}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
