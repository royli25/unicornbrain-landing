"use client";

import { useActionState, useEffect, useId, useRef } from "react";
import { joinWaitlist, type WaitlistState } from "@/app/actions";
import { PixelAgent } from "./PixelAgent";

const START: WaitlistState = { status: "idle", email: "" };

/** The one thing to do on the page. `onPurple` is for the closing block, where the field sits on colour. */
export function WaitlistForm({ inputId, onPurple = false }: { inputId: string; onPurple?: boolean }) {
  const [state, action, pending] = useActionState(joinWaitlist, START);
  const errorId = useId();
  const input = useRef<HTMLInputElement>(null);
  const failed = state.status === "error";

  useEffect(() => {
    if (state.status === "error") input.current?.focus();
  }, [state]);

  if (state.status === "joined") {
    return (
      <div className="enter flex min-h-13 items-center gap-3.5 text-left" role="status">
        <span className={`flex size-13 shrink-0 items-center justify-center rounded-xl ${onPurple ? "bg-canvas" : "bg-raised"}`}>
          <PixelAgent id={state.email} size={30} running />
        </span>
        <p className="min-w-0 text-[16px] leading-snug">
          You’re on the list.
          <span className={`block truncate ${onPurple ? "text-purple-light" : "text-fg-2"}`}>We’ll write to {state.email}</span>
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="w-full max-w-[460px]">
      <div
        className={`flex h-13 items-center rounded-xl pl-4 pr-1.5 transition-shadow duration-200 ${onPurple ? "bg-canvas" : "bg-raised"} ${
          failed ? "ring-2 ring-purple-light" : "focus-within:ring-2 focus-within:ring-purple-mid"
        }`}
      >
        <label htmlFor={inputId} className="sr-only">
          Work email
        </label>
        <input
          ref={input}
          id={inputId}
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          placeholder="Work email"
          defaultValue={state.email}
          key={state.email}
          aria-invalid={failed || undefined}
          aria-describedby={failed ? errorId : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-fg outline-none placeholder:text-fg-3"
        />
        <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] size-px opacity-0" />
        <button
          type="submit"
          disabled={pending}
          className="h-10 shrink-0 rounded-lg bg-fg px-4 text-[15px] font-medium text-canvas transition-[transform,background-color] duration-150 ease-out hover:bg-white active:scale-[0.97] disabled:bg-fg-2"
        >
          {pending ? "Joining" : "Join waitlist"}
        </button>
      </div>
      <p id={errorId} role="alert" className={`text-left text-[14px] ${failed ? "enter mt-3" : ""} ${onPurple ? "text-white" : "text-purple-light"}`}>
        {failed && state.message}
      </p>
    </form>
  );
}
