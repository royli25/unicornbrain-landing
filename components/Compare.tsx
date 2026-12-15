import type { ReactNode } from "react";
import { Landscape } from "./Landscape";
import { CompareScene, DecisionProof } from "./scenes/CompareScene";

const ROWS: Array<{ ask: string; looked: string; alone: string[]; agent: string; looks: [string, string, string]; answer: string; proof: ReactNode; sky: ReactNode }> = [
  {
    ask: "Write Northwind’s refund email.",
    looked: "Refund policy",
    alone: ["“Thanks for reaching out. Refunds usually take 5 to 7 business days.”", "I don’t have your refund policy, so I used a common one. You may want to check it."],
    agent: "priya",
    looks: ["Looking up Northwind", "Reading Refunds in 24 hours", "Skipping the one it replaced"],
    answer: "“Your refund will reach you within 24 hours, as you asked.”",
    proof: <DecisionProof title="Refunds in 24 hours" who="Maya" when="Dec 8" />,
    sky: <Landscape layers={[["loose", "center"]]} />,
  },
  {
    ask: "Add a retry queue to billing.",
    looked: "Billing queue",
    alone: ["I’ll add Redis for the queue and connect billing to it.", "If you already have something for this, let me know and I’ll start over."],
    agent: "dan",
    looks: ["Looking up Billing", "Reading Billing on Postgres", "Checking why it was picked"],
    answer: "Built on Postgres, like the rest of billing. Nothing new to run.",
    proof: <DecisionProof title="Billing on Postgres" who="Maya" when="Dec 4" />,
    sky: <Landscape layers={[["strands", "center"]]} />,
  },
  {
    ask: "Why did we drop the yearly plan?",
    looked: "Yearly plan",
    alone: ["I don’t have any record of that decision.", "Teams often drop yearly plans because of low uptake or churn. Is it possible one of those applied?"],
    agent: "maya",
    looks: ["Searching for the yearly plan", "Reading No yearly plan", "Reading the call it came from"],
    answer: "Refunds. Three customers left mid-year, and working out what they were owed took days.",
    proof: <DecisionProof title="No yearly plan" who="Priya" when="Nov 20" />,
    sky: <Landscape layers={[["bank", "center"]]} />,
  },
];

/** The same request twice: an agent that knows nothing about the company, and one with the brain. */
export function Compare() {
  return (
    <div className="flex flex-col gap-14 sm:gap-16">
      {ROWS.map(({ ask, looked, alone, sky, ...scene }) => (
        <article key={ask}>
          <h3 className="text-[20px] leading-snug">{ask}</h3>
          <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-2 lg:grid-cols-2">
            <div className="flex flex-col rounded-lg border border-line bg-pane p-3 pt-4 text-[14px] leading-[1.45] sm:p-8 lg:min-h-[388px] lg:text-[15px]">
              <p className="px-1 text-[15px] text-fg-3 sm:px-0">Without it</p>
              <div className="flex flex-1 items-center justify-center pt-5">
                <div className="flex w-full max-w-[440px] flex-col rounded-xl border border-line bg-canvas p-4 text-fg-2 sm:p-5 lg:h-[292px]">
                  <div className="flex items-center gap-3 text-fg-3">
                    <span className="flex w-5 justify-center">
                      <svg viewBox="0 0 16 16" className="size-4" stroke="currentColor" strokeWidth={1.75} aria-hidden>
                        <path d="M4 8h8" />
                      </svg>
                    </span>
                    <span className="min-w-0 flex-1 truncate">{looked}</span>
                    Not found
                  </div>
                  <div className="mt-4 flex gap-3 border-t border-line pt-4">
                    <span className="mt-0.5 size-5 shrink-0 rounded-[4px] bg-active" />
                    <div className="flex min-w-0 flex-1 flex-col gap-3">
                      {alone.map((a) => (
                        <p key={a}>{a}</p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative isolate flex flex-col overflow-hidden rounded-lg p-3 pt-4 text-[14px] leading-[1.45] sm:p-8 lg:min-h-[388px] lg:text-[15px]">
              {sky}
              <p className="px-1 text-[15px] text-white sm:px-0">With Unicorn Brain</p>
              <div className="flex flex-1 items-center justify-center pt-5">
                <CompareScene {...scene} />
              </div>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
