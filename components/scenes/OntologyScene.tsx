"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Landscape } from "../Landscape";
import { Logo } from "../Logo";
import { PixelAgent } from "../PixelAgent";
import { BrainMark, Check, elbow, Glyph, Said, Streamed, Typed, type GlyphName } from "./parts";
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

const ASK = 1;
const SEND = 2;
const WALK = 3; // then 4 and 5: one thing on the path at each step
const ANSWER = 6;
const SOURCE = 7;
const OUT = 8;
const DURATIONS = [1100, 1900, 500, 750, 750, 850, 1700, 4600, 450];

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
    <div>
      <div ref={ref} aria-hidden className="relative isolate overflow-hidden rounded-lg text-[14px] leading-[1.45]">
        <Landscape layers={[["loose", "bottom"], ["hills", "bottom"]]} />
        <div className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_368px]">
          <div className="hidden px-6 pb-4 pt-10 md:block lg:px-8 xl:py-14">
            <Growing>{(grown) => <Map lit={lit} picked={picked} grown={grown} />}</Growing>
          </div>

          <div className="flex p-4 sm:p-6 xl:items-center xl:py-14 xl:pl-2 xl:pr-8">
            <div className="flex h-[500px] w-full flex-col rounded-xl border border-line-strong bg-canvas p-4 shadow-float md:h-[280px] xl:h-[400px]">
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
                  <div className="hidden flex-col gap-2.5 md:flex">
                    {round.path.slice(0, walked).map((id, i) => {
                      const now = i === walked - 1;
                      return (
                        <div key={id} className={`enter flex h-6 items-center gap-3 transition-colors duration-300 ${now ? "text-fg" : "text-fg-3"}`}>
                          {now ? <PixelAgent id="brain" size={20} running={playing} /> : <Check className="mx-0.5 text-purple-mid" />}
                          {item(id).label}
                        </div>
                      );
                    })}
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
                        <div className="enter -ml-9 mt-4 flex items-center gap-2.5 rounded-lg bg-raised px-3 py-2.5">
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
              <div className="mt-3 flex h-10 shrink-0 items-center overflow-hidden whitespace-nowrap rounded-lg bg-raised px-3">
                {step === ASK && playing ? <Typed key={cycle} text={round.q} /> : <span className="text-fg-3">Ask anything</span>}
              </div>
            </div>
          </div>
        </div>
      </div>

      <dl className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-5 lg:gap-x-0">
        {KINDS.map(({ kind, name, text }) => (
          <div
            key={kind}
            onPointerEnter={() => setPicked(kind)}
            onPointerLeave={() => setPicked(null)}
            className="group border-line lg:border-l lg:px-6 lg:py-1 lg:first:border-l-0 lg:first:pl-0 lg:last:pr-0"
          >
            <dt className="flex items-center gap-2.5 font-display text-[18px] font-medium transition-colors duration-150 ease-out group-hover:text-purple-light">
              <span className="text-purple-mid">
                <KindMark kind={kind} size={18} />
              </span>
              {name}
            </dt>
            <dd className="mt-1.5 text-[15px] leading-normal text-fg-2">{text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** The first time the map is scrolled to, it grows from its left edge. After that it is simply there. */
function Growing({ children }: { children: (grown: boolean) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [grown, setGrown] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < window.innerHeight) return;
    setGrown(false);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setGrown(true);
        io.disconnect();
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref}>{children(grown)}</div>;
}

function Chip({ id, on, faded = false, children }: { id: Id; on: boolean; faded?: boolean; children?: ReactNode }) {
  const { kind, label, replaced } = item(id);
  return (
    <span
      className={`flex h-12 w-full items-center gap-2.5 overflow-hidden whitespace-nowrap rounded-lg border px-3 shadow-float md:gap-1.5 md:px-2 transition-[background-color,border-color,color] duration-300 ease-out lg:gap-2.5 lg:px-3 ${
        on ? "border-purple-light bg-purple text-white" : `border-line-strong bg-canvas ${replaced ? "text-fg-3" : "text-fg"}`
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

function Map({ lit, picked, grown }: { lit: Id[]; picked: Kind | null; grown: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const measure = useCallback(() => setWidth(box.current?.clientWidth ?? 0), []);
  useIsoLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, [measure]);

  /** When a column, and the links that reach it, take their turn to grow. */
  const turn = (column: number, row = 0) => (grown ? column * 420 + row * 70 : 0);

  const spot = (id: Id): [number, number] => {
    const [c, r] = item(id).at;
    return [Math.round(COLS[c] * width), TOP + r * ROW];
  };

  // The labels change colour later on, and must not wait for their turn then.
  const [late, setLate] = useState(true);
  useEffect(() => {
    if (!grown) return setLate(true);
    const t = setTimeout(() => setLate(false), 2200);
    return () => clearTimeout(t);
  }, [grown]);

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
                <path
                  d={d}
                  pathLength={1}
                  className="stroke-purple-light/60 transition-[stroke-dashoffset] duration-600 ease-in-out"
                  strokeWidth={1.5}
                  strokeDasharray="1 1"
                  strokeDashoffset={grown ? 0 : 1}
                  style={{ transitionDelay: `${turn(item(a).at[0], item(a).at[1]) + 160}ms` }}
                />
                <path
                  d={d}
                  pathLength={1}
                  className={`stroke-white ${on ? "transition-[stroke-dashoffset] duration-500 ease-in-out" : "transition-opacity duration-300"}`}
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
              className={`absolute whitespace-nowrap rounded-[5px] px-1.5 text-[12px] leading-[22px] transition-[background-color,color,opacity] duration-300 lg:text-[13px] ${on ? "bg-white text-night" : "bg-night text-purple-light"} ${grown ? "" : "opacity-0"}`}
              style={{ left: x, top: (y1 + y2) / 2, transform: "translate(-50%, -50%)", transitionDelay: late ? `${turn(item(a).at[0], item(a).at[1]) + 420}ms` : undefined }}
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
            <div
              className={`transition-[opacity,transform] duration-500 ease-out ${grown ? "" : "scale-95 opacity-0"}`}
              style={{ transitionDelay: `${turn(at[0], at[1])}ms` }}
            >
              <Chip id={id} on={picked ? picked === kind : lit.includes(id)} faded={picked !== null && picked !== kind} />
            </div>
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
