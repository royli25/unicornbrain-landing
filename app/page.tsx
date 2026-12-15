import type { ReactNode } from "react";
import { Compare } from "@/components/Compare";
import { Landscape } from "@/components/Landscape";
import { Logo } from "@/components/Logo";
import { JoinLink, Nav } from "@/components/Nav";
import { Questions } from "@/components/Questions";
import { ApproveScene } from "@/components/scenes/ApproveScene";
import { BoardScene } from "@/components/scenes/BoardScene";
import { CaptureScene } from "@/components/scenes/CaptureScene";
import { CatchUpScene } from "@/components/scenes/CatchUpScene";
import { HeroScene } from "@/components/scenes/HeroScene";
import { LiveScene } from "@/components/scenes/LiveScene";
import { OntologyScene } from "@/components/scenes/OntologyScene";
import { ReplaceScene } from "@/components/scenes/ReplaceScene";
import { TeamScene } from "@/components/scenes/TeamScene";
import { UploadScene } from "@/components/scenes/UploadScene";
import { Sharpen } from "@/components/Sharpen";
import { Story } from "@/components/Story";
import { Unicorn } from "@/components/Unicorn";
import { WaitlistForm } from "@/components/WaitlistForm";

const H2 = "text-[32px] leading-[1.15] tracking-[-0.02em] sm:text-[40px]";
const PAD = "px-5 py-20 sm:px-10 sm:py-28 lg:px-16 lg:py-32";

const TOOLS = ["Claude Code", "Claude Desktop", "Cursor", "Codex", "OpenCode"];

/** What it does in the first words, the rest in grey after them. */
function Says({ lead, children }: { lead: string; children: ReactNode }) {
  return (
    <h3 className="text-[20px] leading-[1.35] text-fg-2">
      <span className="text-fg">{lead}</span> {children}
    </h3>
  );
}

function Cell({ lead, text, className = "", children }: { lead: string; text: string; className?: string; children: ReactNode }) {
  return (
    <div className={`flex min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-pane ${className}`}>
      <div className="flex flex-1 flex-col justify-center p-5 text-[14px] leading-[1.45] sm:p-6">{children}</div>
      <div className="border-t border-line p-5 lg:min-h-[126px] sm:p-6">
        <Says lead={lead}>{text}</Says>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div id="top">
      <Nav />
      <div className="sm:px-6 xl:px-10">
        <main className="mx-auto max-w-[1360px] border-line sm:border-x">
          <section className="relative isolate overflow-hidden border-b border-line">
            <Landscape layers={[["loose", "top"], ["bank", "bottom"]]} />
            <div className="flex flex-col items-center px-5 pb-14 pt-16 text-center sm:pt-24">
              <h1 className="text-[40px] leading-[1.1] tracking-[-0.025em] sm:text-[56px]">
                <Sharpen now lines={["One brain for every", "agent on your team."]} />
              </h1>
              <p className="enter mt-5 text-[18px] leading-normal text-white [animation-delay:560ms]">
                Shared agent context for <span className="whitespace-nowrap">fast-moving</span> teams.
              </p>
              <div className="enter mt-8 flex w-full justify-center [animation-delay:680ms]">
                <WaitlistForm inputId="hero-email" />
              </div>
            </div>
            <div className="enter px-3 [animation-delay:820ms] sm:px-10 lg:px-16">
              <HeroScene />
            </div>
          </section>

          <Story
            id="how"
            title="Stop re-explaining your company."
            aside={<JoinLink />}
            parts={[
              {
                title: "Decisions save themselves",
                text: ["The reasons behind your work get lost in chats, calls and closed sessions.", "Settle something while you work and it’s kept, with why you chose it and who did."],
                sky: <Landscape layers={[["bank", "center"]]} />,
                scene: <CaptureScene />,
              },
              {
                title: "New sessions start caught up",
                text: ["Every new session used to start from nothing.", "Now it opens knowing what the team has decided, so the first answer is already right."],
                sky: <Landscape layers={[["strands", "center"]]} />,
                scene: <CatchUpScene />,
              },
              {
                title: "Old answers step aside",
                text: ["Documents go stale, and agents repeat what they find in them.", "When the team changes its mind, the old answer is marked replaced and every agent moves on."],
                sky: <Landscape layers={[["loose", "bottom"], ["hills", "bottom"]]} />,
                scene: <ReplaceScene />,
              },
            ]}
          />

          <section id="ontology" className={`border-b border-line ${PAD}`}>
            <div className="grid gap-5 pb-10 lg:grid-cols-12 lg:items-end lg:gap-12">
              <h2 className={`${H2} lg:col-span-6`}>An ontology of your company, built as you work.</h2>
              <p className="max-w-[560px] text-[17px] leading-relaxed text-fg-2 lg:col-span-5 lg:col-start-8">
                A folder of documents doesn’t say who decided what, or what still holds. Unicorn Brain keeps the links between your people, customers, decisions and work, so agents follow them to an answer.
              </p>
            </div>
            <OntologyScene />
          </section>

          <section id="agents" className={`border-b border-line ${PAD}`}>
            <h2 className={`${H2} pb-10`}>From decided to done.</h2>
            <div className="grid gap-2 lg:grid-cols-12">
              <div className="grid min-w-0 overflow-hidden rounded-lg border border-line bg-pane grid-cols-[minmax(0,1fr)] lg:col-span-7 xl:col-span-8 xl:grid-cols-[minmax(0,232px)_minmax(0,1fr)]">
                <div className="p-5 pb-0 sm:p-6 sm:pb-0 xl:pb-6">
                  <Says lead="Decisions turn into work.">New tasks land on the board, ready for an agent or a teammate.</Says>
                </div>
                {/* The board runs off the edge of its cell, as a window would. */}
                <div className="min-w-0 overflow-hidden p-5 text-[14px] leading-[1.45] sm:p-6 xl:border-l xl:border-line">
                  <BoardScene />
                </div>
              </div>
              <Cell className="lg:col-span-5 xl:col-span-4" lead="Follow every session live." text="See what each person’s agent is doing.">
                <LiveScene />
              </Cell>
              <Cell className="lg:col-span-4" lead="Ask once." text="The chief of staff hands it to the right team of agents.">
                <TeamScene />
              </Cell>
              <Cell className="lg:col-span-4" lead="Nothing goes out without your yes." text="Agents leave a draft and wait.">
                <ApproveScene />
              </Cell>
              <Cell className="lg:col-span-4" lead="Calls and whiteboards count too." text="Drop one in and get its decisions and to-dos.">
                <UploadScene />
              </Cell>
            </div>
          </section>

          <section id="tools" className="border-b border-line">
            <div className="grid gap-5 px-5 pb-12 pt-20 sm:px-10 lg:grid-cols-12 lg:items-end lg:gap-12 lg:px-16">
              <h2 className={`${H2} lg:col-span-6`}>Keep the tools you already use.</h2>
              <p className="max-w-[560px] text-[17px] leading-relaxed text-fg-2 lg:col-span-5 lg:col-start-8">
                Claude Code gets context and saves decisions on its own. The others search the brain and add to it when they need to.
              </p>
            </div>
            <ul className="grid grid-cols-2 gap-px border-t border-line bg-line lg:grid-cols-5">
              {TOOLS.map((t) => (
                <li key={t} className="flex h-28 items-center justify-center bg-canvas font-display text-[18px] font-medium last:col-span-2 last:lg:col-span-1">
                  {t}
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col items-center border-b border-line px-5 py-28 text-center sm:py-44">
            <h2 className="text-[36px] leading-[1.15] tracking-[-0.02em] sm:text-[48px]">
              <Sharpen lines={["Decide once.", "Every agent knows."]} />
            </h2>
            <p className="mt-5 max-w-[560px] text-[17px] leading-relaxed text-fg-2">
              Small teams settle things fast, often out loud, and the work moves on before anyone writes it down. Unicorn Brain keeps up, so the agents you rely on are never a week behind you.
            </p>
            <div className="mt-8">
              <JoinLink />
            </div>
          </section>

          <section id="compare" className={`border-b border-line ${PAD}`}>
            <h2 className={`${H2} max-w-[560px] pb-12 sm:pb-16`}>The same request, with and without a brain.</h2>
            <Compare />
          </section>

          <section id="questions" className={`grid gap-10 border-b border-line lg:grid-cols-12 lg:gap-12 ${PAD}`}>
            <h2 className={`${H2} lg:col-span-4`}>Questions, answered.</h2>
            <div className="lg:col-span-8">
              <Questions />
            </div>
          </section>

          <section id="waitlist" className="relative isolate overflow-hidden border-b border-line">
            <Landscape layers={[["loose", "bottom"], ["hills", "bottom"]]} />
            <Unicorn />
            <div className="relative px-5 pb-[420px] pt-20 sm:px-10 sm:pt-28 lg:flex lg:h-[720px] lg:flex-col lg:justify-center lg:px-16 lg:py-0">
              <h2 className="max-w-[560px] text-[40px] leading-[1.1] tracking-[-0.025em] text-white sm:text-[56px]">Get your agents on the same page.</h2>
              <div className="mt-9">
                <WaitlistForm inputId="waitlist-email" onPurple />
              </div>
            </div>
          </section>
        </main>

        <footer className="mx-auto flex max-w-[1360px] items-center justify-between border-line px-5 py-8 text-[14px] text-fg-3 sm:border-x sm:px-10 lg:px-16">
          <span className="flex items-center gap-2.5">
            <Logo size={20} className="text-fg-2" /> Unicorn Brain
          </span>
          <span>© 2026</span>
        </footer>
      </div>
    </div>
  );
}
