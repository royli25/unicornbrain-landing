"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Logo } from "../Logo";
import { PixelField } from "../PixelField";
import { BrainMark, Caret, Said, Streamed, Typed, Who } from "./parts";
import { useScene } from "./useScene";

/*
 * The whole idea in one picture: someone decides something in their session, it goes to the brain, and a moment later
 * everyone else's agent acts on it. Each round someone else decides. The sessions keep their history, so the loop has
 * no seam.
 */

type Person = "maya" | "dan" | "priya";

const PEOPLE: Record<Person, { name: string; about: string }> = {
  maya: { name: "Maya", about: "Billing" },
  dan: { name: "Dan", about: "Web app" },
  priya: { name: "Priya", about: "Support" },
};

interface Round {
  from: Person;
  says: string;
  fact: string;
  does: Partial<Record<Person, string>>;
}

const ROUNDS: Round[] = [
  {
    from: "maya",
    says: "Decision: refunds go out within 24 hours.",
    fact: "Refunds go out within 24 hours",
    does: { dan: "Updated the refund page to say 24 hours.", priya: "Fixed the timing in 3 open replies." },
  },
  {
    from: "dan",
    says: "Decision: the free plan ends on Friday.",
    fact: "The free plan ends on Friday",
    does: { maya: "New free signups now stop on Friday. Current accounts keep access until their period ends.", priya: "Drafted a note to free plan customers." },
  },
  {
    from: "priya",
    says: "Decision: enterprise deals get a shared channel.",
    fact: "Enterprise deals get a shared channel",
    does: { maya: "Added a shared channel to the enterprise plan, so it’s set up with the first invoice.", dan: "Added it to the pricing page." },
  },
];
/** On a phone only two sessions fit. */
const PHONE_ROUNDS = ROUNDS.slice(0, 2);

const TYPE = 0;
const SEND = 1;
const SAVE = 2;
const LEARN = 3;
const SHARE = 4;
const LAND = 5;
const ACT = 6;
const ACT_2 = 7;
const DURATIONS = [2300, 550, 780, 420, 800, 650, 900, 3000];
const STILL = DURATIONS.length * 3 - 1;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function HeroScene() {
  const { ref, n, step, cycle, playing } = useScene(DURATIONS, STILL, { rewind: false });
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(max-width: 767px)");
    const update = () => setPhone(q.matches);
    update();
    q.addEventListener("change", update);
    return () => q.removeEventListener("change", update);
  }, []);

  const rounds = phone ? PHONE_ROUNDS : ROUNDS;
  const round = rounds[cycle % rounds.length];
  const learned = cycle + (step >= LEARN ? 1 : 0);

  const hub = useRef<HTMLDivElement>(null);
  const maya = useRef<HTMLDivElement>(null);
  const dan = useRef<HTMLDivElement>(null);
  const priya = useRef<HTMLDivElement>(null);

  const session = (who: Person) => ({ who, rounds, cycle, step, moving: n > STILL, playing });

  return (
    <div
      ref={ref}
      role="img"
      aria-label="Maya decides something in her session. Unicorn Brain saves it, and Dan’s and Priya’s agents act on it right away."
      className="relative isolate overflow-hidden rounded-2xl bg-purple"
    >
      <PixelField seed="stage-4" cols={20} rows={10} shift={learned} />
      <div className="relative grid gap-y-11 px-4 py-6 text-[14px] leading-[1.45] sm:px-8 md:h-[600px] md:grid-cols-[minmax(0,1fr)_132px_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)] md:gap-x-9 lg:gap-x-16 md:items-center md:px-8 md:py-8 lg:px-14 lg:text-[15px]" aria-hidden>
        <Wires hub={hub} cards={{ maya, dan, priya }} phone={phone} from={round.from} step={step} n={n} playing={playing} />

        <Session {...session("maya")} cardRef={maya} className="h-[236px] md:h-[400px]" />

        <div ref={hub} className="relative z-10 mx-auto flex items-center gap-4 rounded-2xl bg-white py-2.5 pl-3 pr-5 text-purple md:size-[132px] md:flex-col md:justify-center md:gap-2 md:p-0">
          <span key={step === LEARN ? `learn-${cycle}` : "rest"} className={step === LEARN ? "pulse-once" : ""}>
            <Logo size={56} />
          </span>
          <span className="flex gap-1 text-[14px] font-medium text-canvas">
            <span className="inline-block overflow-hidden tabular-nums">
              <span key={learned} className={`inline-block ${n > STILL ? "swap" : ""}`}>
                {118 + learned}
              </span>
            </span>
            decisions
          </span>
        </div>

        <div className="grid gap-6 md:h-full md:min-h-0 md:grid-rows-[minmax(0,1fr)_minmax(0,1fr)]">
          <Session {...session("dan")} cardRef={dan} className="h-[236px] md:h-auto" />
          <Session {...session("priya")} cardRef={priya} className="hidden md:flex" />
        </div>
      </div>
    </div>
  );
}

function Session({
  who,
  rounds,
  cycle,
  step,
  moving,
  playing,
  cardRef,
  className,
}: {
  who: Person;
  rounds: Round[];
  cycle: number;
  step: number;
  moving: boolean;
  playing: boolean;
  cardRef: RefObject<HTMLDivElement | null>;
  className: string;
}) {
  const now = rounds[cycle % rounds.length];
  const mine = now.from === who;
  const others = (Object.keys(PEOPLE) as Person[]).filter((p) => p !== now.from);
  const acts = others.indexOf(who) === 0 ? ACT : ACT_2;
  const working = mine ? step === SAVE : step === LAND || step === acts || (step === ACT && acts === ACT_2);

  const lines: ReactNode[] = [];
  for (let c = cycle - 2; c <= cycle; c++) {
    const r = rounds[((c % rounds.length) + rounds.length) % rounds.length];
    const past = c < cycle;
    const at = (s: number) => past || step >= s;
    // Lines of this round arrive; lines that were there when the page opened just are.
    const line = (key: string, node: ReactNode) => (
      <div key={`${c}-${key}`} className={`${moving && c > 2 ? "unfold" : "grid"} w-full transition-opacity duration-500 ${past ? "opacity-45" : ""}`}>
        <div className="min-h-0 overflow-hidden">
          <div className="pt-2.5">{node}</div>
        </div>
      </div>
    );
    if (r.from === who) {
      if (at(SEND)) lines.push(line("said", <Said>{r.says}</Said>));
      if (at(LEARN))
        lines.push(
          line(
            "kept",
            <span className="flex items-center gap-2.5 text-fg-2">
              <BrainMark />
              Saved for the whole team
            </span>,
          ),
        );
    } else {
      if (at(LAND))
        lines.push(
          line(
            "fact",
            <span className="flex gap-2.5 rounded-lg bg-purple-deep px-2.5 py-2 text-white">
              <BrainMark className="bg-white! text-purple!" />
              <span>{r.fact}</span>
            </span>,
          ),
        );
      const order = (Object.keys(PEOPLE) as Person[]).filter((p) => p !== r.from).indexOf(who);
      if (at(order === 0 ? ACT : ACT_2))
        lines.push(
          line(
            "did",
            <p className="text-fg">
              <Streamed text={r.does[who] ?? ""} animate={moving && c > 2} />
            </p>,
          ),
        );
    }
  }

  return (
    <div ref={cardRef} className={`relative z-10 flex flex-col overflow-hidden rounded-xl bg-canvas ${className}`}>
      <div className="flex h-12 shrink-0 items-center px-4">
        <Who id={who} {...PEOPLE[who]} running={playing && working} />
      </div>
      {/* Newest at the bottom. A line that no longer fits whole wraps into a second column, out of sight. */}
      <div className="mx-4 flex min-h-0 flex-1 flex-col-reverse flex-wrap content-start overflow-hidden">{lines.reverse()}</div>
      <div className="p-3 pt-3.5">
        <div className="flex h-10 items-center overflow-hidden whitespace-nowrap rounded-lg bg-raised px-3">
          {mine && step === TYPE && playing ? <Typed key={cycle} text={now.says} /> : <span className="text-fg-3">{mine && step === TYPE ? <Caret /> : "Message"}</span>}
        </div>
      </div>
    </div>
  );
}

/* Wires */

interface Wire {
  who: Person;
  d: string;
  /** The ends: at the session, then at the brain. */
  ends: [[number, number], [number, number]];
}

/** A line that only turns at right angles, with soft corners: along x, then y, then x again. */
function elbow([x1, y1]: [number, number], [x2, y2]: [number, number]): string {
  if (Math.abs(y1 - y2) < 2) return `M${x1} ${y1}H${x2}`;
  const mid = Math.round((x1 + x2) / 2);
  const r = Math.min(14, Math.abs(y2 - y1) / 2, Math.abs(x2 - x1) / 2);
  const sx = Math.sign(x2 - x1);
  const sy = Math.sign(y2 - y1);
  return `M${x1} ${y1}H${mid - sx * r}Q${mid} ${y1} ${mid} ${y1 + sy * r}V${y2 - sy * r}Q${mid} ${y2} ${mid + sx * r} ${y2}H${x2}`;
}

function Wires({
  hub,
  cards,
  phone,
  from,
  step,
  n,
  playing,
}: {
  hub: RefObject<HTMLDivElement | null>;
  cards: Record<Person, RefObject<HTMLDivElement | null>>;
  phone: boolean;
  from: Person;
  step: number;
  n: number;
  playing: boolean;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const [wires, setWires] = useState<Wire[]>([]);
  const { maya, dan, priya } = cards;

  const measure = useCallback(() => {
    const box = svg.current?.getBoundingClientRect();
    const h = hub.current?.getBoundingClientRect();
    if (!box || !h) return;
    const next: Wire[] = [];
    for (const [who, ref] of [["maya", maya], ["dan", dan], ["priya", priya]] as const) {
      const c = ref.current?.getBoundingClientRect();
      if (!c?.width) continue;
      let a: [number, number];
      let b: [number, number];
      if (phone) {
        const x = Math.round(h.left + h.width / 2 - box.left);
        const above = c.top < h.top;
        a = [x, Math.round((above ? c.bottom : c.top) - box.top)];
        b = [x, Math.round((above ? h.top : h.bottom) - box.top)];
      } else {
        const left = c.left < h.left;
        a = [Math.round((left ? c.right : c.left) - box.left), Math.round(c.top + c.height / 2 - box.top)];
        b = [Math.round((left ? h.left : h.right) - box.left), Math.round(h.top + h.height / 2 - box.top)];
      }
      next.push({ who, d: phone ? `M${a[0]} ${a[1]}V${b[1]}` : elbow(a, b), ends: [a, b] });
    }
    setWires(next);
  }, [hub, maya, dan, priya, phone]);

  useIsoLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (svg.current) ro.observe(svg.current);
    return () => ro.disconnect();
  }, [measure]);

  return (
    <svg ref={svg} className="pointer-events-none absolute inset-0 z-20 size-full" fill="none" aria-hidden>
      {wires.map(({ who, d, ends }) => {
        const sends = who === from;
        const lit = playing && (sends ? step === SAVE : step === SHARE);
        // The session's end lights when something leaves it or lands in it; the brain's end while it learns.
        const far = sends ? step === SEND || step === SAVE : step === LAND;
        const near = sends ? step === LEARN : step === SHARE;
        return (
          <g key={who}>
            <path d={d} className="stroke-purple-mid" strokeWidth={2} />
            {lit && (
              <path
                key={n}
                d={d}
                pathLength={1}
                className="signal stroke-white"
                strokeWidth={3}
                style={sends ? undefined : { animationDirection: "reverse" }}
              />
            )}
            {ends.map(([x, y], i) => (
              <rect
                key={i}
                x={x - 5}
                y={y - 5}
                width={10}
                height={10}
                rx={2}
                strokeWidth={2}
                className={`stroke-white transition-[fill] duration-200 ${playing && (i === 0 ? far : near) ? "fill-white" : "fill-purple"}`}
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}
