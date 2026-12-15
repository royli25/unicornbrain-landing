import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { Nav } from "@/components/Nav";
import { PixelField } from "@/components/PixelField";
import { AskScene } from "@/components/scenes/AskScene";
import { BoardScene } from "@/components/scenes/BoardScene";
import { CaptureScene } from "@/components/scenes/CaptureScene";
import { CatchUpScene } from "@/components/scenes/CatchUpScene";
import { HeroScene } from "@/components/scenes/HeroScene";
import { LiveScene } from "@/components/scenes/LiveScene";
import { ReplaceScene } from "@/components/scenes/ReplaceScene";
import { WaitlistForm } from "@/components/WaitlistForm";

function Card({ title, text, wide = false, children }: { title: string; text: string; wide?: boolean; children: ReactNode }) {
  return (
    <section className={`flex min-w-0 flex-col justify-between gap-8 rounded-2xl bg-pane p-5 sm:p-7 ${wide ? "lg:col-span-7" : "lg:col-span-5"}`}>
      <div>
        <h3 className="text-[23px] leading-tight tracking-[-0.01em]">{title}</h3>
        <p className="mt-2 text-[16px] leading-normal text-fg-2">{text}</p>
      </div>
      <div className="text-[14px] leading-[1.45] lg:text-[15px]">{children}</div>
    </section>
  );
}

export default function Home() {
  return (
    <div id="top">
      <Nav />
      <main className="mx-auto max-w-[1248px] px-5 sm:px-6">
        <div className="pb-14 pt-14 sm:pb-16 sm:pt-20">
          <h1 className="max-w-[820px] text-[44px] leading-[1.04] tracking-[-0.025em] sm:text-[64px] lg:text-[76px]">One brain for every agent on your team.</h1>
          <p className="mt-6 text-[18px] leading-normal text-fg-2 sm:text-[20px]">Shared agent context for <span className="whitespace-nowrap">fast-moving</span> teams.</p>
          <div className="mt-8">
            <WaitlistForm inputId="hero-email" />
          </div>
        </div>

        <HeroScene />

        <h2 className="max-w-[760px] pb-12 pt-28 text-[34px] leading-[1.1] tracking-[-0.02em] sm:pt-36 sm:text-[48px]">
          Stop re-explaining your company to every new session.
        </h2>

        <div className="grid gap-4 lg:grid-cols-12">
          <Card wide title="Decisions save themselves" text="Settle something in a session and it’s kept, along with the reason.">
            <CaptureScene />
          </Card>
          <Card title="New sessions start caught up" text="They open knowing what the team has already decided.">
            <CatchUpScene />
          </Card>
          <Card title="Old answers step aside" text="When the team changes its mind, so does every agent.">
            <ReplaceScene />
          </Card>
          <Card wide title="Ask what the team knows" text="Every answer shows the decision behind it, who made it and when.">
            <AskScene />
          </Card>
          <Card wide title="Decisions turn into work" text="New tasks land on the board, ready for an agent or a teammate to pick up.">
            <BoardScene />
          </Card>
          <Card title="Follow every session live" text="See what each person’s agent is doing, as it happens.">
            <LiveScene />
          </Card>
        </div>

        <section id="waitlist" className="relative isolate mt-28 overflow-hidden rounded-2xl bg-purple px-5 py-20 sm:mt-36 sm:py-32">
          <PixelField seed="close-3" cols={20} rows={8} clear={0.45} />
          <div className="relative flex flex-col items-center text-center">
            <h2 className="max-w-[680px] text-[38px] leading-[1.06] tracking-[-0.02em] text-white sm:text-[60px]">Get your agents on the same page.</h2>
            <div className="mt-10 flex w-full justify-center">
              <WaitlistForm inputId="waitlist-email" onPurple />
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-[1248px] items-center justify-between px-5 py-10 text-[14px] text-fg-3 sm:px-6">
        <span className="flex items-center gap-2.5">
          <Logo size={20} className="text-fg-2" /> Unicorn Brain
        </span>
        <span>© 2026</span>
      </footer>
    </div>
  );
}
