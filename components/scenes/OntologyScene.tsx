"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Logo } from "../Logo";
import { PixelAgent } from "../PixelAgent";
import { BrainMark, elbow, Glyph, Said, Streamed, Typed, type GlyphName } from "./parts";
import { useScene } from "./useScene";

/*
 * What the brain holds, drawn as a map: kinds of things, and named links between them. A question comes in, the agent
 * walks the links that answer it, and the answer names the decision it ended on. Below the map, the kinds themselves;
 * pointing at one picks it out on the map.
 */

type Kind = "person" | "customer" | "decision" | "project" | "task";

interface Item {
  kind: Kind;
  label: string;
  /** Column and row on the map. */
  at: [number, number];
  replaced?: boolean;
}

const ITEMS = {
  northwind: { kind: "customer", label: "Northwind", at: [0, 0] },
  maya: { kind: "person", label: "Maya", at: [0, 1] },
  dan: { kind: "person", label: "Dan", at: [0, 2] },
  priya: { kind: "person", label: "Priya", at: [0, 3] },
  refunds: { kind: "decision", label: "Refunds in 24 hours", at: [1, 0] },
  postgres: { kind: "decision", label: "Billing on Postgres", at: [1, 1] },
  free: { kind: "decision", label: "Free plan ends Friday", at: [1, 2] },
  old: { kind: "decision", label: "Refunds in 5 days", at: [2, 0], replaced: true },
  billing: { kind: "project", label: "Billing", at: [2, 1] },
  signups: { kind: "task", label: "Stop free signups", at: [2, 2] },
  email: { kind: "task", label: "Email free customers", at: [2, 3] },
} satisfies Record<string, Item>;
type Id = keyof typeof ITEMS;
const IDS = Object.keys(ITEMS) as Id[];
const item = (id: Id): Item => ITEMS[id];

const LINKS: Array<{ a: Id; b: Id; says: string }> = [
  { a: "northwind", b: "refunds", says: "asked for" },
  { a: "refunds", b: "old", says: "replaced" },
  { a: "maya", b: "refunds", says: "decided" },
  { a: "maya", b: "postgres", says: "decided" },
  { a: "postgres", b: "billing", says: "part of" },
  { a: "dan", b: "free", says: "decided" },
  { a: "free", b: "signups", says: "led to" },
  { a: "free", b: "email", says: "led to" },
  { a: "priya", b: "email", says: "is doing" },
];

const QUESTIONS: Array<{ q: string; path: [Id, Id, Id]; a: string; from: string; who: string; when: string }> = [
  {
    q: "What can I promise Northwind on refunds?",
    path: ["northwind", "refunds", "maya"],
    a: "24 hours. They asked for faster refunds, and Maya made it the rule. The old five days no longer applies.",
    from: "Refunds in 24 hours",
    who: "Maya",
    when: "Dec 8",
  },
  {
    q: "Who picked the billing database, and why?",
    path: ["billing", "postgres", "maya"],
    a: "Maya did. SQLite locks when two jobs write at once, and billing runs four.",
    from: "Billing on Postgres",
    who: "Maya",
    when: "Dec 4",
  },
  {
    q: "What’s left before the free plan ends?",
    path: ["free", "email", "priya"],
    a: "One thing. Priya is still writing to free customers. New signups already stop on Friday.",
    from: "Free plan ends Friday",
    who: "Dan",
    when: "Dec 9",
  },
];

const KINDS: Array<{ kind: Kind; name: string; text: string }> = [
  { kind: "decision", name: "Decisions", text: "What was settled, why, and what it replaced." },
  { kind: "person", name: "People", text: "Who’s on the team and what each person owns." },
  { kind: "customer", name: "Customers", text: "Who they are and what they’ve asked for." },
  { kind: "project", name: "Projects", text: "What’s being built, and where it stands." },
  { kind: "task", name: "Tasks", text: "What’s next, and what it’s waiting on." },
];

const GLYPH: Record<Exclude<Kind, "person" | "decision">, GlyphName> = { customer: "customer", project: "project", task: "task" };

const SEND = 1;
const WALK = 2; // then 3 and 4: one thing on the path at each step
const ANSWER = 5;
const SOURCE = 6;
const OUT = 7;
const DURATIONS = [2000, 500, 700, 700, 800, 1700, 4600, 450];

const COLS = [0.14, 0.5, 0.86];
const ROW = 108;
const TOP = 54;
const HEIGHT = TOP * 2 + ROW * 3;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function KindMark({ id, kind, label, size = 18 }: { id?: string; kind: Kind; label?: string; size?: number }) {
  if (kind === "person") return <PixelAgent id={id ?? label ?? "maya"} size={size} />;
  if (kind === "decision")
    return (
      <span className="flex shrink-0 justify-center" style={{ width: size }}>
        <Logo size={size} />
      </span>
    );
  return <Glyph name={GLYPH[kind]} size={size - 2} />;
}

export function OntologyScene() {
  const { ref, step, cycle, playing } = useScene(DURATIONS, SOURCE);
  const [picked, setPicked] = useState<Kind | null>(null);
  const round = QUESTIONS[cycle % QUESTIONS.length];
  const walked = step >= WALK && step < OUT ? Math.min(step - WALK + 1, 3) : 0;
  const lit = round.path.slice(0, walked) as Id[];

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-pane">
      <div ref={ref} aria-hidden className="grid grid-cols-[minmax(0,1fr)] text-[14px] leading-[1.45] xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="hidden px-6 py-10 md:block lg:px-10">
          <Map lit={lit} picked={picked} />
        </div>

        <div className="flex border-line p-4 sm:p-6 md:border-t xl:border-l xl:border-t-0">
          <div className="flex h-[520px] w-full flex-col rounded-lg border border-line bg-canvas p-4 md:h-[300px] xl:h-full">
            <div key={cycle} className={`flex min-h-0 flex-1 flex-col gap-4 transition-opacity duration-300 ${step === OUT ? "opacity-0" : ""}`}>
              {step >= SEND && (
                <div className="flex justify-end">
                  <Said className="enter">{round.q}</Said>
                </div>
              )}
              {step >= WALK && (
                <div className="md:hidden">
                  <Path path={round.path} walked={walked || 3} />
                </div>
              )}
              {step >= WALK && step < ANSWER && (
                <div className="hidden h-6 items-center gap-3 text-fg-2 md:flex">
                  <PixelAgent id="brain" size={24} running={playing} />
                  <span key={step} className="swap">
                    Checking {item(round.path[step - WALK]).label}
                  </span>
                </div>
              )}
              {step >= ANSWER && (
                <div className="flex gap-3">
                  <PixelAgent id="brain" size={24} running={playing && step === ANSWER} />
                  <div className="min-w-0 flex-1">
                    <p>
                      <Streamed animate={playing} text={round.a} ms={55} />
                    </p>
                    {step >= SOURCE && (
                      <div className="enter mt-3 flex items-center gap-2.5 rounded-md bg-raised px-2.5 py-2">
                        <BrainMark />
                        <span className="min-w-0 flex-1 truncate">{round.from}</span>
                        <span className="whitespace-nowrap text-fg-3">
                          {round.who}
                          <span className="hidden sm:inline">, {round.when}</span>
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="mt-3 flex h-10 shrink-0 items-center overflow-hidden whitespace-nowrap rounded-md bg-raised px-3">
              {step < SEND && playing ? <Typed key={cycle} text={round.q} /> : <span className="text-fg-3">Ask anything</span>}
            </div>
          </div>
        </div>
      </div>

      <dl className="grid gap-px border-t border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
        {KINDS.map(({ kind, name, text }) => (
          <div
            key={kind}
            onPointerEnter={() => setPicked(kind)}
            onPointerLeave={() => setPicked(null)}
            className="bg-pane p-5 transition-colors duration-150 ease-out last:sm:col-span-2 hover:bg-raised lg:p-6 last:lg:col-span-1"
          >
            <dt className="flex items-center gap-2.5 font-display text-[18px] font-medium">
              <span className="text-purple-mid">
                <KindMark kind={kind} size={18} />
              </span>
              {name}
            </dt>
            <dd className="mt-2 text-[15px] leading-normal text-fg-2">{text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Chip({ id, on, faded = false, children }: { id: Id; on: boolean; faded?: boolean; children?: ReactNode }) {
  const { kind, label, replaced } = item(id);
  return (
    <span
      className={`flex h-11 w-full items-center gap-2.5 overflow-hidden whitespace-nowrap rounded-lg border px-3 md:gap-1.5 md:px-2 transition-[background-color,border-color,color] duration-300 ease-out lg:gap-2.5 lg:px-3 ${
        on ? "border-purple-mid bg-purple text-white" : `border-line bg-canvas ${replaced ? "text-fg-3" : "text-fg"}`
      }`}
    >
      {kind === "person" && on ? (
        <span className="flex size-6 shrink-0 items-center justify-center rounded-[5px] bg-canvas">
          <PixelAgent id={id} size={16} />
        </span>
      ) : (
        <span className={`transition-opacity duration-300 ${faded ? "opacity-30" : ""} ${on ? "text-white" : replaced ? "text-fg-3" : "text-purple-mid"}`}>
          <KindMark id={id} kind={kind} size={18} />
        </span>
      )}
      <span className={`truncate transition-opacity duration-300 ${faded ? "opacity-30" : ""} ${replaced ? "line-through" : ""}`}>{label}</span>
      {children}
    </span>
  );
}

function Map({ lit, picked }: { lit: Id[]; picked: Kind | null }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const measure = useCallback(() => setWidth(box.current?.clientWidth ?? 0), []);
  useIsoLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, [measure]);

  const spot = (id: Id): [number, number] => {
    const [c, r] = item(id).at;
    return [Math.round(COLS[c] * width), TOP + r * ROW];
  };

  return (
    <div ref={box} className="relative text-[13px] lg:text-[14px]" style={{ height: HEIGHT }}>
      <svg className="absolute inset-0 size-full" fill="none">
        {width > 0 &&
          LINKS.map(({ a, b }) => {
            const ia = lit.indexOf(a);
            const ib = lit.indexOf(b);
            const on = ia >= 0 && ib >= 0 && Math.abs(ia - ib) === 1;
            const d = elbow(spot(a), spot(b));
            return (
              <g key={`${a}-${b}`}>
                <path d={d} className="stroke-active" strokeWidth={1.5} />
                <path
                  d={d}
                  pathLength={1}
                  className={`stroke-purple-mid ${on ? "transition-[stroke-dashoffset] duration-500 ease-in-out" : "transition-opacity duration-300"}`}
                  strokeWidth={2}
                  strokeDasharray="1 1"
                  // Runs the way the question is followed, whichever way round the link is stored.
                  strokeDashoffset={on ? 0 : walksForward(a, b, lit) ? 1 : -1}
                  opacity={on ? 1 : 0}
                />
              </g>
            );
          })}
      </svg>

      {width > 0 &&
        LINKS.map(({ a, b, says }) => {
          const [x1, y1] = spot(a);
          const [x2, y2] = spot(b);
          const on = lit.includes(a) && lit.includes(b) && Math.abs(lit.indexOf(a) - lit.indexOf(b)) === 1;
          // A link across two columns is labelled in the first gap, clear of what it passes.
          const far = Math.abs(item(a).at[0] - item(b).at[0]) > 1;
          const x = far ? Math.round(((COLS[0] + COLS[1]) / 2) * width) : (x1 + x2) / 2;
          return (
            <span
              key={`${a}-${b}`}
              className={`absolute whitespace-nowrap bg-pane px-1 text-[12px] leading-5 lg:px-1.5 lg:text-[13px] transition-colors duration-300 ${on ? "text-purple-light" : "text-fg-3"}`}
              style={{ left: x, top: (y1 + y2) / 2, transform: "translate(-50%, -50%)" }}
            >
              {says}
            </span>
          );
        })}

      {IDS.map((id) => {
        const { at, kind } = item(id);
        return (
          <div
            key={id}
            className="absolute w-[174px] lg:w-[198px] 2xl:w-[212px]"
            style={{ left: `${COLS[at[0]] * 100}%`, top: TOP + at[1] * ROW, transform: "translate(-50%, -50%)" }}
          >
            <Chip id={id} on={picked ? picked === kind : lit.includes(id)} faded={picked !== null && picked !== kind} />
          </div>
        );
      })}
    </div>
  );
}

function walksForward(a: Id, b: Id, lit: Id[]): boolean {
  for (const { path } of QUESTIONS) {
    const ia = path.indexOf(a);
    const ib = path.indexOf(b);
    if (ia >= 0 && ib >= 0 && (lit.length === 0 || path[0] === lit[0])) return ia < ib;
  }
  return true;
}

/** On a phone there is no room for the map, so the agent shows only the links it followed. */
function Path({ path, walked }: { path: [Id, Id, Id]; walked: number }) {
  return (
    <div className="flex flex-col pl-9">
      {path.map((id, i) => {
        const link = i > 0 ? LINKS.find((l) => (l.a === id && l.b === path[i - 1]) || (l.b === id && l.a === path[i - 1])) : undefined;
        return (
          <div key={id} className={i < walked ? "enter" : "opacity-0"}>
            {link && (
              <div className="ml-5 flex h-9 items-center gap-3 border-l-2 border-purple-mid pl-3 text-[13px] text-purple-light">
                {link.says}
              </div>
            )}
            <Chip id={id} on />
          </div>
        );
      })}
    </div>
  );
}
