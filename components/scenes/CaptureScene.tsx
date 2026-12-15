"use client";

import { PixelAgent } from "../PixelAgent";
import { BrainMark, Said, Streamed, Typed, Who } from "./parts";
import { useScene } from "./useScene";

/*
 * A normal conversation. The moment something is settled the window moves over, and the decision comes out from behind it
 * with its reason, its owner and everyone who now has it.
 */

const REPLY = 1;
const SETTLE = 2;
const SAID = 3;
const RECORD = 4;
const WHY = 5;
const WHO = 6;
const SHARED = 7;
const OUT = 9;
const DURATIONS = [900, 2100, 1300, 650, 700, 700, 600, 900, 3200, 420];

const TEAM = ["dan", "priya", "noor", "kit"];

export function CaptureScene() {
  const { ref, step, cycle, playing } = useScene(DURATIONS, 8);
  const at = (s: number) => step >= s;
  const apart = at(RECORD);
  return (
    <div ref={ref} aria-hidden className={`@container w-full transition-opacity duration-400 ${step === OUT ? "opacity-0" : ""}`}>
      <div key={cycle} className="relative mx-auto h-[420px] max-w-[340px] @2xl:h-[340px] @2xl:max-w-[712px]">
        <div
          className={`absolute inset-x-0 top-0 z-10 flex h-[244px] flex-col overflow-hidden rounded-xl border border-line-strong bg-canvas shadow-float transition-transform duration-700 ease-in-out @2xl:right-auto @2xl:h-[340px] @2xl:w-[392px] ${
            apart ? "" : "translate-y-[88px] @2xl:translate-x-[160px] @2xl:translate-y-0"
          }`}
        >
          <div className="hidden h-12 shrink-0 items-center border-b border-line px-4 @2xl:flex">
            <Who id="maya" name="Maya" about="Billing" running={playing && step === REPLY} />
          </div>
          <div className="flex flex-1 flex-col gap-3 p-4">
            <div className="flex justify-end">
              <Said>Postgres or SQLite for billing?</Said>
            </div>
            {at(REPLY) && (
              <div className="enter flex gap-3">
                <PixelAgent id="maya" size={24} running={playing && step === REPLY} />
                <p className="min-w-0 flex-1">
                  <Streamed animate={playing} ms={50} text="Postgres. SQLite locks when two jobs write at once, and billing runs four." />
                </p>
              </div>
            )}
            {at(SAID) && (
              <div className="flex justify-end">
                <div className={`enter w-fit rounded-lg px-3 py-2 transition-colors duration-300 ${apart ? "bg-purple text-white" : "bg-active"}`}>Let’s go with Postgres.</div>
              </div>
            )}
          </div>
          <div className="px-3 pb-3">
            <div className="flex h-10 items-center overflow-hidden whitespace-nowrap rounded-lg bg-raised px-3">
              {step === SETTLE ? <Typed text="Let’s go with Postgres." /> : <span className="text-fg-3">Message</span>}
            </div>
          </div>
        </div>

        <div
          className={`absolute inset-x-4 bottom-0 flex flex-col rounded-xl border border-line-strong bg-canvas p-4 shadow-float transition-[transform,opacity] duration-700 ease-in-out @2xl:inset-x-auto @2xl:right-0 @2xl:top-1/2 @2xl:bottom-auto @2xl:h-[268px] @2xl:w-[348px] @2xl:-translate-y-1/2 @2xl:p-5 @2xl:pl-[62px] ${
            apart ? "" : "-translate-y-16 opacity-0 @2xl:-translate-x-[170px]"
          }`}
        >
          <div className="flex items-center gap-3 font-display text-[18px] font-medium leading-tight @2xl:block @2xl:text-[22px]">
            <BrainMark className="@2xl:mb-4 @2xl:size-7!" />
            Billing runs on Postgres
          </div>
          <dl className="mt-3 grid grid-cols-[64px_minmax(0,1fr)] gap-y-2.5 @2xl:mt-auto [&_dd]:min-h-5 [&_dt]:text-fg-3">
            <dt>Why</dt>
            <dd>{at(WHY) && <Streamed animate={playing} ms={45} text="SQLite locks, and billing runs four jobs" />}</dd>
            <dt>By</dt>
            <dd>
              {at(WHO) && (
                <span className="enter flex items-center gap-2">
                  <PixelAgent id="maya" size={18} /> Maya
                </span>
              )}
            </dd>
            <dt>Shared</dt>
            <dd className="flex items-center gap-2">
              {at(SHARED) &&
                TEAM.map((t, i) => (
                  <span key={t} className="enter" style={{ animationDelay: `${i * 90}ms` }}>
                    <PixelAgent id={t} size={18} />
                  </span>
                ))}
            </dd>
          </dl>
        </div>
      </div>
    </div>
  );
}
