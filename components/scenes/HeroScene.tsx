"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { Logo } from "../Logo";
import { PixelAgent } from "../PixelAgent";
import { BrainMark, Caret, Said, Streamed, Typed, Who } from "./parts";
import { useScene } from "./useScene";

/*
 * The whole idea in one window: someone decides something in their session, the decision is carried up to the brain, and
 * from there down into everyone else's session, where their agent acts on it. Each round someone else decides. The
 * sessions keep their history, so the loop has no seam.
 */

type Person = "maya" | "dan" | "priya";
const ALL: Person[] = ["maya", "dan", "priya"];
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
    fact: "Refunds go out in 24 hours",
    does: { dan: "Updated the refund page to say 24 hours.", priya: "Fixed the timing in 3 open replies." },
  },
  {
    from: "dan",
    says: "Decision: the free plan ends on Friday.",
    fact: "The free plan ends on Friday",
    does: { maya: "New free signups now stop on Friday.", priya: "Drafted a note to free plan customers." },
  },
  {
    from: "priya",
    says: "Decision: big deals get a shared channel.",
    fact: "Big deals get a channel",
    does: { maya: "Added the channel to the enterprise plan.", dan: "Added it to the pricing page." },
  },
];
/** On a small screen only two sessions fit. */
const SMALL_ROUNDS = ROUNDS.slice(0, 2);

const TYPE = 0;
const SEND = 1;
const SAVE = 2;
const LEARN = 3;
const SHARE = 4;
const LAND = 5;
const ACT = 6;
const ACT_2 = 7;
const DURATIONS = [2300, 600, 760, 520, 760, 420, 950, 3000];
const STILL = DURATIONS.length * 3 - 1;

/** The line a decision travels as, in the sessions and in the air: one line, this high. */
const LINE = 40;
/** From the top of a session's message box up to the top of its newest line. */
const SLOT = LINE + 14;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function HeroScene() {
  const { ref, n, step, cycle, playing } = useScene(DURATIONS, STILL, { rewind: false });
  const [small, setSmall] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(max-width: 1023px)");
    const update = () => setSmall(q.matches);
    update();
    q.addEventListener("change", update);
    return () => q.removeEventListener("change", update);
  }, []);

  const rounds = small ? SMALL_ROUNDS : ROUNDS;
  const round = rounds[cycle % rounds.length];
  const before = rounds[(cycle + rounds.length - 1) % rounds.length];
  const knows = step >= LEARN;
  const learned = cycle + (knows ? 1 : 0);
  const moving = n > STILL;

  const main = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const maya = useRef<HTMLDivElement>(null);
  const dan = useRef<HTMLDivElement>(null);
  const priya = useRef<HTMLDivElement>(null);
  const spots = useSpots(main, bar, { maya, dan, priya });

  const others = (small ? ALL.slice(0, 2) : ALL).filter((p) => p !== round.from);
  const session = (who: Person) => ({ who, rounds, cycle, step, moving, playing });

  return (
    <div
      ref={ref}
      role="img"
      aria-label="Three people’s sessions in Unicorn Brain. One of them decides something, the brain saves it, and the other two agents act on it right away."
      className="overflow-hidden rounded-t-xl border border-b-0 border-line-strong bg-canvas shadow-float"
    >
      <div aria-hidden className="flex text-[14px] leading-[1.45] lg:h-[600px]">
        <Sidebar />
        <div ref={main} className="relative flex min-w-0 flex-1 flex-col gap-3 bg-pane p-3 sm:p-4 xl:border-l xl:border-line">
          <div className="flex h-8 items-center justify-between px-1">
            <span className="font-display text-[17px] font-medium">Agents</span>
            <span className="text-fg-3">
              {small ? 2 : 3} working now
            </span>
          </div>

          <div ref={bar} className="flex h-14 shrink-0 items-center gap-3 rounded-lg bg-purple pl-3 pr-4 text-white">
            <span key={step === LEARN ? `learn-${cycle}` : "rest"} className={step === LEARN && moving ? "pulse-once" : ""}>
              <Logo size={30} />
            </span>
            <span className="min-w-0 flex-1 overflow-hidden">
              <span key={learned} className={`block truncate font-medium ${moving ? "swap" : ""}`}>
                {knows ? round.fact : before.fact}
              </span>
            </span>
            <span className="hidden shrink-0 items-baseline gap-1.5 min-[420px]:flex">
              <span className="overflow-hidden tabular-nums">
                <span key={learned} className={`inline-block ${moving ? "swap" : ""}`}>
                  {118 + learned}
                </span>
              </span>
              decisions
            </span>
          </div>

          <div className="grid min-h-0 flex-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            <Session {...session("maya")} boxRef={maya} className="flex" />
            <Session {...session("dan")} boxRef={dan} className="flex" />
            <Session {...session("priya")} boxRef={priya} className="hidden lg:flex" />
          </div>

          {playing && moving && spots && step === SAVE && <Carried key={n} fact={round.fact} from={spots[round.from]} to={spots.bar} />}
          {playing && moving && spots && step === SHARE && others.map((p) => <Carried key={`${n}-${p}`} fact={round.fact} from={spots.bar} to={spots[p]} />)}
        </div>
      </div>
    </div>
  );
}

/* What is in the air */

interface Spot {
  x: number;
  y: number;
  w: number;
}
type Spots = Record<Person | "bar", Spot>;

/** Where a decision leaves and lands, measured from the window itself: the newest line of each session, and the brain. */
function useSpots(main: RefObject<HTMLDivElement | null>, bar: RefObject<HTMLDivElement | null>, boxes: Record<Person, RefObject<HTMLDivElement | null>>): Spots | null {
  const [spots, setSpots] = useState<Spots | null>(null);
  const { maya, dan, priya } = boxes;
  const measure = useCallback(() => {
    const m = main.current?.getBoundingClientRect();
    const b = bar.current?.getBoundingClientRect();
    if (!m || !b) return;
    const spot = (r: RefObject<HTMLDivElement | null>): Spot => {
      const c = r.current?.getBoundingClientRect();
      return c?.width ? { x: c.left - m.left, y: c.top - m.top - SLOT, w: c.width } : { x: 0, y: 0, w: 0 };
    };
    setSpots({ maya: spot(maya), dan: spot(dan), priya: spot(priya), bar: { x: b.left - m.left + 4, y: b.top - m.top + (b.height - LINE) / 2, w: 0 } });
  }, [main, bar, maya, dan, priya]);
  useIsoLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (main.current) ro.observe(main.current);
    return () => ro.disconnect();
  }, [measure, main]);
  return spots;
}

function Carried({ fact, from, to }: { fact: string; from: Spot; to: Spot }) {
  const style = { "--x0": `${from.x}px`, "--x1": `${to.x}px`, "--y0": `${from.y}px`, "--y1": `${to.y}px`, width: from.w || to.w } as CSSProperties;
  return (
    <div className="carry-x pointer-events-none absolute left-0 top-0 z-20" style={style}>
      <div className="carry-y">
        <FactLine className="shadow-float ring-1 ring-purple-mid">{fact}</FactLine>
      </div>
    </div>
  );
}

function FactLine({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 rounded-lg bg-purple-deep px-2.5 text-white ${className}`} style={{ height: LINE }}>
      <BrainMark className="bg-white! text-purple!" />
      <span className="truncate">{children}</span>
    </div>
  );
}

/* The window */

const ICONS: Array<[string, string]> = [
  ["Team", "M2.5 13.5h11M4 10.5 7 7l2.5 2L13 4.5"],
  ["Board", "M2.5 3h3v10h-3zM6.5 3h3v6.5h-3zM10.5 3h3v8h-3z"],
  ["Ask", "M2.5 3.5h11v7.5h-6L4.5 13.5V11h-2z"],
  ["Library", "M8 4.5C6.5 3.2 4.5 3 2.5 3v9c2 0 4 .2 5.5 1.5M8 4.5C9.5 3.2 11.5 3 13.5 3v9c-2 0-4 .2-5.5 1.5zM8 4.5v9"],
  ["Agents", "M8.5 2 3.5 9H8l-.5 5 5-7H8z"],
];

function Sidebar() {
  return (
    <div className="hidden w-[200px] shrink-0 flex-col px-2.5 pb-4 text-[14px] text-fg-2 xl:flex">
      <div className="flex h-11 items-center gap-2 px-2">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-2.5 rounded-full bg-active" />
        ))}
      </div>
      <div className="flex items-center gap-2.5 px-2 pb-4 pt-1 font-medium text-fg">
        <Logo size={22} />
        Unicorn Brain
      </div>
      {ICONS.map(([name, d]) => (
        <span key={name} className={`flex h-9 items-center gap-2.5 rounded-md px-2.5 ${name === "Agents" ? "bg-raised text-fg" : ""}`}>
          <svg viewBox="0 0 16 16" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.25} strokeLinejoin="round" strokeLinecap="round">
            <path d={d} />
          </svg>
          {name}
        </span>
      ))}
      <span className="mt-auto flex items-center gap-2.5 px-2">
        <PixelAgent id="maya" size={20} />
        Maya
      </span>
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
  boxRef,
  className,
}: {
  who: Person;
  rounds: Round[];
  cycle: number;
  step: number;
  moving: boolean;
  playing: boolean;
  boxRef: RefObject<HTMLDivElement | null>;
  className: string;
}) {
  const now = rounds[cycle % rounds.length];
  const mine = now.from === who;
  const acts = ALL.filter((p) => p !== now.from).indexOf(who) === 0 ? ACT : ACT_2;
  const working = mine ? step === SAVE || step === LEARN : step === LAND || step === acts || (step === ACT && acts === ACT_2);

  const lines: ReactNode[] = [];
  for (let c = cycle - 3; c <= cycle; c++) {
    const r = rounds[((c % rounds.length) + rounds.length) % rounds.length];
    const past = c < cycle;
    const at = (s: number) => past || step >= s;
    // Lines of this round arrive; lines that were there when the page opened just are.
    const fresh = moving && c > 2;
    const line = (key: string, node: ReactNode) => (
      <div key={`${c}-${key}`} className={`${fresh ? "unfold" : "grid"} w-full transition-opacity duration-500 ${past ? "opacity-45" : ""}`}>
        <div className="min-h-0 overflow-hidden">
          <div className="pt-3">{node}</div>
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
      // Its place is made while it is still on its way; it takes over from the one in the air when that arrives.
      if (at(fresh ? SHARE : LAND)) lines.push(line("fact", <FactLine className={at(LAND) ? "" : "invisible"}>{r.fact}</FactLine>));
      const order = ALL.filter((p) => p !== r.from).indexOf(who);
      if (at(order === 0 ? ACT : ACT_2))
        lines.push(
          line(
            "did",
            <p className="min-h-10 text-fg">
              <Streamed text={r.does[who] ?? ""} animate={fresh} />
            </p>,
          ),
        );
    }
  }

  return (
    <div className={`h-[212px] min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-canvas md:h-[300px] lg:h-auto ${className}`}>
      <div className="flex h-12 shrink-0 items-center border-b border-line px-3.5">
        <Who id={who} {...PEOPLE[who]} running={playing && working} />
      </div>
      {/* Newest at the bottom. A line that no longer fits whole wraps into a second column, out of sight. */}
      <div className="mx-3 flex min-h-0 flex-1 flex-col-reverse flex-wrap content-start overflow-hidden">{lines.reverse()}</div>
      <div className="p-3 pt-3.5">
        <div ref={boxRef} className="flex h-10 items-center justify-end overflow-hidden whitespace-nowrap rounded-lg bg-raised px-3">
          {/* Text too long for the box shows its end, as a real one does. */}
          <div className="min-w-full shrink-0">{mine && step === TYPE && playing ? <Typed key={cycle} text={now.says} /> : <span className="text-fg-3">{mine && step === TYPE ? <Caret /> : "Message"}</span>}</div>
        </div>
      </div>
    </div>
  );
}
