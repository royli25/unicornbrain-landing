import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { Nav } from "@/components/Nav";
import { PixelField } from "@/components/PixelField";
import { Questions } from "@/components/Questions";
import { BoardScene } from "@/components/scenes/BoardScene";
import { CaptureScene } from "@/components/scenes/CaptureScene";
import { CatchUpScene } from "@/components/scenes/CatchUpScene";
import { HeroScene } from "@/components/scenes/HeroScene";
import { LiveScene } from "@/components/scenes/LiveScene";
import { OntologyScene } from "@/components/scenes/OntologyScene";
import { ReplaceScene } from "@/components/scenes/ReplaceScene";
import { TeamScene } from "@/components/scenes/TeamScene";
import { Story } from "@/components/Story";
import { WaitlistForm } from "@/components/WaitlistForm";

const H2 = "text-[32px] leading-[1.12] tracking-[-0.02em] sm:text-[40px]";

const TOOLS = ["Claude Code", "Claude Desktop", "Cursor", "Codex", "OpenCode"];

function Cell({ title, text, className = "", children }: { title: string; text: string; className?: string; children: ReactNode }) {
  return (
    <div className={`flex min-w-0 flex-col gap-8 bg-pane p-5 sm:p-8 ${className}`}>
      <div>
        <h3 className="text-[20px] leading-snug">{title}</h3>
        <p className="mt-1.5 max-w-[440px] text-[16px] leading-normal text-fg-2">{text}</p>
      </div>
      <div className="mt-auto text-[14px] leading-[1.45]">{children}</div>
    </div>
  );
}

export default function Home() {
  return (
    <div id="top">
      <Nav />
      <main className="mx-auto flex max-w-[1440px] flex-col gap-28 px-5 sm:gap-40 sm:px-10">
        <div>
          <div className="pb-12 pt-14 sm:pt-24">
            <h1 className="max-w-[680px] text-[42px] leading-[1.06] tracking-[-0.025em] sm:text-[60px]">One brain for every agent on your team.</h1>
            <p className="mt-5 text-[18px] leading-normal text-fg-2">
              Shared agent context for <span className="whitespace-nowrap">fast-moving</span> teams.
            </p>
            <div className="mt-8">
              <WaitlistForm inputId="hero-email" />
            </div>
          </div>
          <HeroScene />
        </div>

        <Story
          id="how"
          title={
            <>
              Stop <span className="whitespace-nowrap">re-explaining</span> your company to every new session.
            </>
          }
          parts={[
            { title: "Decisions save themselves", text: "Settle something in a session and it’s kept, along with the reason.", scene: <CaptureScene /> },
            { title: "New sessions start caught up", text: "They open knowing what the team has already decided.", scene: <CatchUpScene /> },
            { title: "Old answers step aside", text: "When the team changes its mind, so does every agent.", scene: <ReplaceScene /> },
          ]}
        />

        <section id="ontology">
          <div className="grid gap-5 pb-10 lg:grid-cols-12 lg:items-end lg:gap-12">
            <h2 className={`${H2} lg:col-span-6`}>An ontology of your company, built as you work.</h2>
            <p className="max-w-[560px] text-[17px] leading-relaxed text-fg-2 lg:col-span-5 lg:col-start-8">
              A folder of documents doesn’t say who decided what, or what still holds. Unicorn Brain keeps the links between your people, customers, decisions and work, so agents follow them to an answer.
            </p>
          </div>
          <OntologyScene />
        </section>

        <section id="agents">
          <h2 className={`${H2} max-w-[620px] pb-10`}>From decided to done.</h2>
          <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line lg:grid-cols-12">
            <Cell className="lg:col-span-7" title="Decisions turn into work" text="New tasks land on the board, ready for an agent or a teammate to pick up.">
              <BoardScene />
            </Cell>
            <Cell className="lg:col-span-5" title="Follow every session live" text="See what each person’s agent is doing, as it happens.">
              <LiveScene />
            </Cell>
            <div className="grid gap-8 bg-pane p-5 sm:p-8 lg:col-span-12 lg:grid-cols-12 lg:items-center lg:gap-12">
              <div className="lg:col-span-4">
                <h3 className="text-[20px] leading-snug">Agents that work as a team</h3>
                <p className="mt-1.5 max-w-[440px] text-[16px] leading-normal text-fg-2">
                  Ask for something once. The chief of staff hands it to the right team, and they all work from the same brain.
                </p>
              </div>
              <div className="min-w-0 text-[14px] leading-[1.45] lg:col-span-8">
                <TeamScene />
              </div>
            </div>
          </div>
        </section>

        <section id="tools">
          <div className="grid gap-5 pb-10 lg:grid-cols-12 lg:items-end lg:gap-12">
            <h2 className={`${H2} lg:col-span-6`}>Keep the tools you already use.</h2>
            <p className="max-w-[560px] text-[17px] leading-relaxed text-fg-2 lg:col-span-5 lg:col-start-8">
              Claude Code gets context and saves decisions on its own. The others search the brain and add to it when they need to.
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {TOOLS.map((t) => (
              <li key={t} className="flex h-24 items-center justify-center rounded-lg border border-line bg-pane font-display text-[18px] font-medium last:col-span-2 last:lg:col-span-1">
                {t}
              </li>
            ))}
          </ul>
        </section>

        <section id="questions" className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <h2 className={`${H2} lg:col-span-4`}>Questions, answered.</h2>
          <div className="lg:col-span-8">
            <Questions />
          </div>
        </section>

        <section id="waitlist" className="relative isolate overflow-hidden rounded-xl bg-purple px-5 py-20 sm:py-28">
          <div className="hidden lg:block">
            <PixelField seed="close-3" cols={22} rows={7} clear={0.45} />
          </div>
          <div className="relative flex flex-col items-center text-center">
            <h2 className="max-w-[560px] text-[36px] leading-[1.08] tracking-[-0.02em] text-white sm:text-[52px]">Get your agents on the same page.</h2>
            <div className="mt-9 flex w-full justify-center">
              <WaitlistForm inputId="waitlist-email" onPurple />
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto mt-20 flex max-w-[1440px] items-center justify-between px-5 pb-10 text-[14px] text-fg-3 sm:px-10">
        <span className="flex items-center gap-2.5">
          <Logo size={20} className="text-fg-2" /> Unicorn Brain
        </span>
        <span>© 2026</span>
      </footer>
    </div>
  );
}
